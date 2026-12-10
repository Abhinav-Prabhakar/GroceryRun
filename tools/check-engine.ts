/**
 * Local engine smoke check. No CI — run this before committing app changes:
 *   npm run check:engine
 */
import { estimateTravel, levelOf, portals, routeBetween } from '../src/engine/floors';
import { NAV } from '../src/engine/nav';
import { parseList } from '../src/engine/parse';
import { ORIGINAL_STOP_IDS } from '../src/engine/inventory';
import { paceSpeed, planGroup, recommendedShoppers } from '../src/engine/group';
import { advanceShopper, claimNextItem, createGroupRun, handoffNextStop, leaveGroup, mergeRuns, rebalanceRemaining, recordClaim, recordHandoff, remainingSeconds, routesFromGroup } from '../src/app/group-run';
import { applyClaimsToGroup } from '../src/engine/rebuild';
import { solveAllProfiles, solveRoute } from '../src/engine/solver';
import { ALL_STOPS, STOP_BY_ID } from '../src/engine/stops';
import {
  SAMPLE_STUDIO_LIST, activeStore, categoryCoverage, compileStore, lakeviewBundle, meridianBundle,
  useMeridian, useStore, validateStore, type StoreBundle,
} from '../src/engine/store-bundle';

const LIST = `milk, eggs, sourdough, 2 onions, garlic, 4 bananas,
avocados, cherry tomatoes, chicken breast, salmon,
frozen peas, ice cream, coffee, olive oil, pasta,
tomato sauce, cheddar, yoghurt, butter, dark chocolate,
sparkling water, laundry detergent, toilet paper`;

let failures = 0;

function check(name: string, ok: boolean, detail = '') {
  if (ok) {
    console.log(`  ✓ ${name}${detail ? ` — ${detail}` : ''}`);
  } else {
    failures++;
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

function section(name: string) {
  console.log(`\n${name}`);
}

section('Parsing');
const parsed = parseList(LIST);
check('23 lines resolve', parsed.items.length === 23, `${parsed.items.length} items`);
check('nothing unresolved', parsed.unresolved.length === 0, parsed.unresolved.map((u) => u.raw).join(', '));
check(
  'quantities survive',
  parsed.items.some((i) => i.def.name.includes('Bananas') && i.qty === 4),
  parsed.items.find((i) => i.def.name.includes('Bananas'))?.qty + '× bananas',
);

section('Nav & stops');
const entrance = { x: 0, z: 12.85 };
const lane = STOP_BY_ID.get('checkout-2')!;
let unreachable = 0;
for (const stop of ALL_STOPS) {
  const level = levelOf(stop.level);
  const fromDoor = estimateTravel(entrance, 0, { x: stop.x, z: stop.z }, level);
  const toLane = estimateTravel({ x: stop.x, z: stop.z }, level, { x: lane.x, z: lane.z }, levelOf(lane.level));
  if (!Number.isFinite(fromDoor.distance) || !Number.isFinite(toLane.distance)) {
    unreachable++;
    console.error(`    unreachable: ${stop.id} (${stop.x}, ${stop.z}, level ${level})`);
  }
}
check('every stop is walkable from the doors', unreachable === 0, `${ALL_STOPS.length} stops checked`);
check(
  'the mezzanine has its own stops',
  ALL_STOPS.some((s) => levelOf(s.level) === 1) && ALL_STOPS.some((s) => levelOf(s.level) === 0),
  `${ALL_STOPS.filter((s) => levelOf(s.level) === 1).length} upstairs`,
);

const liftHop = routeBetween({ x: 3.15, z: -7.92 }, 0, { x: 8.3, z: -9.4 }, 1, { liftOnly: true });
check('step-free travel uses the lift', liftHop.transfer?.kind === 'lift', liftHop.transfer?.portalId ?? 'none');
check('step-free travel is finite', Number.isFinite(liftHop.distance) && liftHop.distance > 0, `${liftHop.distance.toFixed(1)} m`);
const stairHop = routeBetween({ x: 3.15, z: -7.92 }, 0, { x: 8.3, z: -9.4 }, 1);
check('stairs are the quick way up here', stairHop.transfer?.kind === 'stairs', stairHop.transfer?.portalId ?? 'none');
const levelChanges = stairHop.path.filter((p, i) => i > 0 && levelOf(p.level) !== levelOf(stairHop.path[i - 1].level));
check('a vertical path changes floor exactly once', levelChanges.length === 1, `${stairHop.path.length} points`);
check(
  'the stairs are quicker than the lift',
  (portals().find((p) => p.kind === 'stairs')?.seconds ?? 0) < (portals().find((p) => p.kind === 'lift')?.seconds ?? 0),
);

section('Solver');
const t0 = performance.now();
const all = solveAllProfiles(parsed.items);
const solveMs = performance.now() - t0;
for (const [id, plan] of Object.entries(all)) {
  const sane = plan.stops.length >= 8 && plan.duration > 300 && plan.duration < 1800;
  check(
    `${id} plan is sane and complete`,
    sane && plan.items.length === parsed.items.length,
    `${plan.stops.length} stops · ${plan.distance.toFixed(0)} m · ${(plan.duration / 60).toFixed(1)} min · ${Math.round(solveMs)} ms all`,
  );
  check(
    `${id} route path is continuous`,
    plan.path.length > 10 && plan.legs.length === plan.stops.length + (plan.cartStop ? 2 : 1),
    `${plan.legs.length} legs`,
  );
  check(
    `${id} route starts at the entrance`,
    Math.hypot(plan.path[0].x, plan.path[0].z - 12.85) < 0.1 && levelOf(plan.path[0].level) === 0,
    `${plan.path[0].x.toFixed(1)}, ${plan.path[0].z.toFixed(1)}`,
  );
  check(
    `${id} route stays on valid floors`,
    plan.legs.every((leg) => {
      if (leg.transfer) return leg.path.some((p) => p.level === 0) && leg.path.some((p) => p.level === 1);
      const levels = new Set(leg.path.map((p) => levelOf(p.level)));
      return levels.size === 1;
    }),
  );
}
check('all three profiles solve under 1.5 s', solveMs < 1500, `${Math.round(solveMs)} ms`);

const quick = all.quickest;
check(
  'the list really needs the mezzanine',
  quick.levels.includes(1) && quick.vertical.seconds > 0,
  `${quick.vertical.lift} lift · ${quick.vertical.stairs} stairs`,
);
const liftOnly = solveRoute(parsed.items, 'gentlest', { needsLift: true });
check(
  'a lift-only shopper never takes the stairs',
  liftOnly.levels.includes(1) && liftOnly.vertical.lift > 0 && liftOnly.vertical.stairs === 0,
  `${liftOnly.vertical.lift} lift · ${liftOnly.vertical.stairs} stairs`,
);
check(
  'bag plan calls for a cart',
  quick.bagPlan.cart && /cart/i.test(quick.bagPlan.summary),
  quick.bagPlan.summary,
);
check('chemicals get their own bag', quick.bagPlan.bags.some((b) => b.kind === 'chemical'));
check('cold items are bagged together', quick.bagPlan.bags.some((b) => b.kind === 'cold'));

section('Replanning');
const startStop = quick.stops[3];
const remaining = parsed.items.filter((item) => !quick.stops.slice(0, 4).some((s) => s.items.some((i) => i.key === item.key)));
const replanned = solveRoute(remaining, 'quickest', {
  start: { point: { x: startStop.x, z: startStop.z }, id: startStop.id, label: startStop.short, level: levelOf(startStop.level) },
  previous: quick,
  container: quick.bagPlan.cart ? 'cart' : 'basket',
});
check('replan from mid-run starts at the anchor', replanned.legs[0].from === startStop.id, replanned.legs[0].from);
check('replan drops visited items', replanned.items.length === remaining.length, `${replanned.items.length} items`);
check('replan keeps the chosen container', replanned.bagPlan.cart === quick.bagPlan.cart);
check(
  'replan keeps the anchor floor',
  levelOf(replanned.legs[0].path[0]?.level) === levelOf(startStop.level),
  `level ${levelOf(startStop.level)}`,
);

section('Group');
const shoppers = recommendedShoppers();
const group = planGroup(parsed.items, shoppers);
const assigned = group.shoppers.reduce((sum, s) => sum + s.plan.items.length, 0);
check('three shoppers', group.shoppers.length === 3);
check('every line assigned once', assigned === parsed.items.length, `${assigned} / ${parsed.items.length}`);
check('finish spread ≤ 12%', group.finishSpread <= 0.12, `${(group.finishSpread * 100).toFixed(1)}%`);
check(
  'everyone rendezvous at the same lane',
  group.shoppers.every((s) => s.plan.checkout.id === 'checkout-2'),
  group.lane,
);
check('heavy items land with a cart', group.shoppers.every((s) => {
  const heavy = s.plan.items.some((i) => i.def.heavy || i.def.bulky);
  return !heavy || s.profile.hasCart || s.plan.bagPlan.cart;
}));
const liftShopper = group.shoppers.find((s) => s.profile.needsLift);
check(
  'a lift-only shopper is routed by lift',
  !liftShopper || liftShopper.plan.vertical.stairs === 0,
  liftShopper?.profile.name ?? 'none',
);

section('Live room');
const run = createGroupRun(group, 1000);
check('room code is short and unambiguous', /^[A-Z0-9]{4}$/.test(run.code), run.code);
const alex = group.shoppers[0];
let live = run;
for (let i = 0; i < alex.plan.stops.length; i++) live = advanceShopper(live, group, alex.profile.id, 1100 + i);
check('last stop moves the shopper to the till', live.live[alex.profile.id].status === 'checkout');
live = advanceShopper(live, group, alex.profile.id, 2000);
check('the till closes the shopper out', live.live[alex.profile.id].status === 'done');
const newer = {
  ...run,
  live: { ...run.live, [alex.profile.id]: { profileId: alex.profile.id, index: 2, status: 'shopping' as const, updatedAt: 5000 } },
};
const merged = mergeRuns(run, newer);
check('a newer snapshot wins per shopper', merged.live[alex.profile.id].index === 2);
check('an older snapshot cannot rewind', mergeRuns(merged, run).live[alex.profile.id].index === 2);

section('Handoff');
const sam = group.shoppers[1];
const itemsBefore = group.shoppers.reduce((sum, row) => sum + row.plan.items.length, 0);
const handoff = handoffNextStop(group, run, alex.profile.id, sam.profile.id);
check('a handoff finds the next stop', Boolean(handoff), handoff?.stop.short ?? 'none');
if (handoff) {
  const sourceRoute = handoff.routes[alex.profile.id];
  const targetRoute = handoff.routes[sam.profile.id];
  check('the source route loses the stop', !sourceRoute.includes(handoff.stop.id));
  check('the target route starts with it', targetRoute[0] === handoff.stop.id, targetRoute[0]);
  const itemsAfter = handoff.group.shoppers.reduce((sum, row) => sum + row.plan.items.length, 0);
  check('a handoff preserves every item', itemsAfter === itemsBefore, `${itemsBefore} → ${itemsAfter}`);
  check(
    'both routes rebuild from the new order',
    handoff.group.shoppers.every((row) => row.plan.duration > 0 && row.plan.legs.length === row.plan.stops.length + 1),
  );
  const verticalSource = group.shoppers.find((row) => levelOf(row.plan.stops[0]?.level) === 1);
  const verticalTarget = group.shoppers.find((row) => row.profile.id !== verticalSource?.profile.id);
  const verticalHandoff = verticalSource && verticalTarget
    ? handoffNextStop(group, run, verticalSource.profile.id, verticalTarget.profile.id)
    : null;
  check(
    'an upstairs stop stays upstairs after a handoff',
    Boolean(verticalHandoff) && levelOf(verticalHandoff!.stop.level) === 1 && verticalHandoff!.group.shoppers
      .find((row) => row.profile.id === verticalTarget!.profile.id)!.plan.levels.includes(1),
    verticalHandoff?.stop.short ?? 'none',
  );

  const handed = recordHandoff(run, handoff.routes, handoff.stop.id, alex.profile.id, sam.profile.id, 2200);
  check('a handoff carries a route revision', handed.seq === 1 && handed.handoffs?.length === 1);
  check('a stale snapshot cannot erase a handoff', mergeRuns(handed, run).routes?.[sam.profile.id][0] === handoff.stop.id);
  const mergedRoute = mergeRuns(
    handed,
    { ...run, live: { ...run.live, [sam.profile.id]: { ...run.live[sam.profile.id], index: 1, updatedAt: 9000 } } },
  );
  check('route ownership and live progress merge independently', mergedRoute.routes?.[sam.profile.id][0] === handoff.stop.id);
}

section('List handoff');
const brief = {
  version: 1 as const,
  rawList: LIST,
  overrides: {},
  ignored: [],
  shoppers: recommendedShoppers(),
};
const withBrief = createGroupRun(group, 3000, brief);
check('the room carries the list and profiles', withBrief.brief?.rawList === LIST && withBrief.brief?.shoppers.length === 3);
check('the room starts with the full route map', Object.keys(withBrief.routes ?? {}).length === 3);
const briefMerged = mergeRuns({ ...withBrief, brief: undefined }, withBrief);
check('a snapshot restores a missing brief', briefMerged.brief?.rawList === LIST);
check('every shopper gets an ordered route', Object.values(routesFromGroup(group)).every((ids) => ids.length > 0));

section('Item claims');
const alexShopper = group.shoppers[0];
const samShopper = group.shoppers[1];
const alexNext = alexShopper.plan.stops[0];
const claimKey = alexNext.items[0]?.key;
const claimsRun = createGroupRun(group, 4000, brief, routesFromGroup(group));
const claim = claimKey ? claimNextItem(group, claimsRun, alexShopper.profile.id, samShopper.profile.id, claimKey, 4100) : null;
check('a line can be claimed from the next stop', Boolean(claim), claim?.item.def.name ?? 'none');
if (claim) {
  const held = claim.group.shoppers.reduce((sum, row) => sum + row.plan.items.length, 0);
  check('a claim preserves every line', held === parsed.items.length, `${parsed.items.length} → ${held}`);
  const targetHas = claim.group.shoppers.find((row) => row.profile.id === samShopper.profile.id)!
    .plan.stops.some((stop) => stop.items.some((item) => item.key === claimKey));
  check('the receiver gets the line', targetHas);
  const sourceStops = claim.group.shoppers.find((row) => row.profile.id === alexShopper.profile.id)!.plan.stops;
  check(
    'the giver keeps the stop only if lines remain',
    alexNext.items.length > 1 ? sourceStops.some((stop) => stop.id === alexNext.id) : !sourceStops.some((stop) => stop.id === alexNext.id),
  );
  check('the claim lands in the receiver route', claim.routes[samShopper.profile.id].some((id) => id === claim.stop.id || id.startsWith(`${claim.stop.id}~`)));
  const claimedOnce = claim.group;
  const claimedTwice = applyClaimsToGroup(claimedOnce, claim.routes, [claim.claim], { speedFor: paceSpeed });
  const countOnce = claimedOnce.shoppers.reduce((sum, row) => sum + row.plan.items.length, 0);
  const countTwice = claimedTwice.group.shoppers.reduce((sum, row) => sum + row.plan.items.length, 0);
  check('a replayed claim cannot duplicate the line', countOnce === countTwice && countOnce === parsed.items.length);
  const recorded = recordClaim(claimsRun, claim.routes, claim.claim);
  const mergedClaims = mergeRuns(recorded, claimsRun);
  check('a stale snapshot cannot erase a claim', mergedClaims.claims?.length === 1);
  check('a claim advances the route revision', recorded.seq === claim.claim.seq && recorded.seq === 1);
}

section('Live re-split');
const liveStart = createGroupRun(group, 5000, brief, routesFromGroup(group));
const walked = advanceShopper(liveStart, group, alexShopper.profile.id, 5100);
const alexLive = walked.live[alexShopper.profile.id];
check('a delay moves the shopper ETA', remainingSeconds(alexShopper, { ...alexLive, delay: 120 }) === remainingSeconds(alexShopper, alexLive) + 120);
const rebalanced = rebalanceRemaining(group, walked, 5200);
check('a live re-split returns a room', Boolean(rebalanced), rebalanced ? `${rebalanced.rebalance.stops} stops` : 'none');
if (rebalanced) {
  const totalAgain = rebalanced.group.shoppers.reduce((sum, row) => sum + row.plan.items.length, 0);
  check('a re-split keeps every line', totalAgain === parsed.items.length, `${parsed.items.length} → ${totalAgain}`);
  const prefixKept = rebalanced.routes[alexShopper.profile.id][0] === routesFromGroup(group)[alexShopper.profile.id][0];
  check('a re-split leaves finished stops alone', prefixKept);
  const allIds = Object.values(rebalanced.routes).flat();
  check('no stop appears twice after a re-split', new Set(allIds).size === allIds.length, `${allIds.length} stops`);
  const heavyOffCart = rebalanced.group.shoppers.some((shopper) => {
    if (shopper.profile.hasCart) return false;
    return shopper.plan.stops.some((stop) => stop.items.some((item) => item.def.heavy || item.def.bulky));
  });
  check('heavy stops still sit with a cart', !heavyOffCart);
  check('a re-split carries a route revision', rebalanced.rebalance.seq === 1 && Boolean(rebalanced.group.rendezvous));
}

section('Leaving the room');
const leaveStart = advanceShopper(liveStart, group, alexShopper.profile.id, 5300);
const left = leaveGroup(group, leaveStart, samShopper.profile.id, 5400);
check('a shopper can leave the room', Boolean(left), left?.left.name ?? 'none');
if (left) {
  check('the leaver keeps only the finished prefix', left.routes[samShopper.profile.id].length === 0);
  const leftLive = left.live[samShopper.profile.id];
  check('the leaver is marked out', leftLive.status === 'left');
  const reassigned = left.group.shoppers.reduce((sum, row) => sum + row.plan.items.length, 0);
  check('leaving hands over every unvisited line', reassigned === parsed.items.length, `${parsed.items.length} → ${reassigned}`);
  const ids = Object.values(left.routes).flat();
  check('leaving does not duplicate a stop', new Set(ids).size === ids.length, `${ids.length} stops`);
  check('the room keeps a shopper on the floor', left.group.shoppers.some((row) => left.live[row.profile.id]?.status === 'shopping'));

  if (claim) {
    const claimedRoom = createGroupRun(group, 6000, brief, routesFromGroup(group));
    const claimedRun = recordClaim(claimedRoom, claim.routes, claim.claim);
    const leftAfterClaim = leaveGroup(claim.group, { ...claimedRun, live: walked.live }, samShopper.profile.id, 6100);
    check('a claim survives a leave', Boolean(leftAfterClaim));
    if (leftAfterClaim) {
      const reb = rebalanceRemaining(leftAfterClaim.group, {
        ...claimedRun, live: leftAfterClaim.live, routes: leftAfterClaim.routes,
      }, 6200);
      check('a claimed room can re-split', Boolean(reb));
      if (reb) {
        const canonical = applyClaimsToGroup(
          planGroup(parsed.items, recommendedShoppers()),
          reb.routes,
          [claim.claim],
          { speedFor: paceSpeed },
        ).group;
        const canonicalTotal = canonical.shoppers.reduce((sum, row) => sum + row.plan.items.length, 0);
        const leftItems = canonical.shoppers.find((row) => row.profile.id === samShopper.profile.id)!.plan.items.length;
        check('a reconnecting phone rebuilds a claimed, leaver-free room', canonicalTotal === parsed.items.length && leftItems === 0, `${canonicalTotal} lines · leaver ${leftItems}`);
      }
    }
  }
}

section('Store bundles');
const demo = meridianBundle();
const demoIssues = validateStore(demo);
check('Meridian is a valid bundle', demoIssues.every((issue) => issue.severity !== 'error'), `${demoIssues.length} issues`);
check(
  'the Meridian bundle is the same store',
  demo.id === activeStore().bundle.id && demo.stops.length + demo.checkouts.length === ALL_STOPS.length,
  `${demo.stops.length} stops + ${demo.checkouts.length} lanes`,
);
const demoCompiled = compileStore(demo);
check(
  'the bundle rebuilds the walkable floor',
  Math.abs(demoCompiled.nav[0].distance({ x: 0, z: 12.85 }, { x: 18, z: -7 }) - NAV.distance({ x: 0, z: 12.85 }, { x: 18, z: -7 })) < 0.01,
  'ground distances match',
);
check(
  'the bundle carries a walkable mezzanine',
  demoCompiled.nav[1].distance({ x: 5.2, z: -8.1 }, { x: 11.7, z: -10.2 }) > 0,
  `${demoCompiled.nav[1].distance({ x: 5.2, z: -8.1 }, { x: 11.7, z: -10.2 }).toFixed(1)} m`,
);

const studio = lakeviewBundle();
const studioIssues = validateStore(studio);
check(
  'Lakeview passes validation with no errors',
  studioIssues.every((issue) => issue.severity !== 'error'),
  `${studioIssues.filter((issue) => issue.severity === 'error').length} errors · ${studioIssues.filter((issue) => issue.severity === 'warning').length} warnings`,
);
check('Lakeview has every catalogue category mapped', categoryCoverage(studio).every((row) => row.stopId), `${categoryCoverage(studio).length} categories`);
check('Lakeview has two floors and both ways up', studio.levels.length === 2 && studio.portals.some((p) => p.kind === 'lift') && studio.portals.some((p) => p.kind === 'stairs'));

const studioStore = useStore(studio);
const studioParsed = parseList(SAMPLE_STUDIO_LIST);
const studioPlan = solveRoute(studioParsed.items, 'quickest');
check('a studio store parses the weekly shop', studioParsed.items.length === 23 && studioParsed.unresolved.length === 0, `${studioParsed.items.length} lines`);
check('the studio route covers every line once', studioPlan.items.length === 23 && studioPlan.stops.length > 6, `${studioPlan.stops.length} stops`);
check('the studio route starts at its own doors', Math.hypot(studioPlan.path[0].x - studioStore.entrance.x, studioPlan.path[0].z - studioStore.entrance.z) < 0.1);
check('the studio route uses its mezzanine', studioPlan.levels.includes(1), studioPlan.levels.join(', '));
check('the studio route is a real route, not list order', studioPlan.distance < studioPlan.listOrderDistance, `${studioPlan.distance.toFixed(0)} m vs ${studioPlan.listOrderDistance.toFixed(0)} m`);
const studioHop = routeBetween(studioStore.entrance, 0, studioStore.stopById.get('mezz-paper')!, 1);
check('the studio stair is the quick way up', studioHop.transfer?.kind === 'stairs', `${studioHop.distance.toFixed(1)} m`);

const studioGroup = planGroup(studioParsed.items, recommendedShoppers());
check('the studio group meets at its own lane', studioGroup.lane === studioStore.rendezvous.name, studioGroup.lane);
check(
  'every studio shopper walks to the same till',
  studioGroup.shoppers.every((shopper) => shopper.plan.checkout.id === studioStore.rendezvous.id),
  studioStore.rendezvous.id,
);
check(
  'every studio shopper starts at the doors',
  studioGroup.shoppers.every((shopper) => Math.hypot(shopper.plan.path[0].x - studioStore.entrance.x, shopper.plan.path[0].z - studioStore.entrance.z) < 0.1),
);
check('the studio group assigns every line', studioGroup.shoppers.reduce((sum, shopper) => sum + shopper.items, 0) === studioParsed.items.length, `${studioGroup.shared.length} shared`);

useMeridian();
check('the demo store is restored after a studio preview', activeStore().bundle.id === 'meridian-market');
check(
  'the demo bundle keeps every item on its old shelf',
  Object.entries(ORIGINAL_STOP_IDS).every(([itemId, stopId]) => meridianBundle().itemStops[itemId] === stopId),
  `${Object.keys(ORIGINAL_STOP_IDS).length} items`,
);

const broken: StoreBundle = { ...studio, checkouts: [] };
check('validation blocks a store with no checkout', validateStore(broken).some((issue) => issue.code === 'checkout'));
const duplicated: StoreBundle = {
  ...studio,
  stops: [...studio.stops, { ...studio.stops.find((stop) => stop.id === 'produce-fruit')! }],
};
check('validation blocks duplicate stop ids', validateStore(duplicated).some((issue) => issue.code === 'stop-id'));
const walled: StoreBundle = {
  ...studio,
  levels: studio.levels.map((level) =>
    level.id === 0
      ? {
          ...level,
          walls: [
            ...level.walls,
            { x0: -10.3, x1: -8.3, z0: 6.1, z1: 6.3 },
            { x0: -10.3, x1: -8.3, z0: 8.0, z1: 8.2 },
            { x0: -10.3, x1: -10.1, z0: 6.1, z1: 8.2 },
            { x0: -8.5, x1: -8.3, z0: 6.1, z1: 8.2 },
          ],
        }
      : level,
  ),
};
check('validation blocks a walled-off shelf', validateStore(walled).some((issue) => issue.code === 'stop-unreachable'), 'unreachable stop found');
check('validation rejects a future schema', validateStore({ ...studio, schema: 99 }).some((issue) => issue.code === 'schema'));

section('Store data');
const dupes = new Set<string>();
let duplicateStops = 0;
for (const stop of ALL_STOPS) {
  if (dupes.has(stop.id)) duplicateStops++;
  dupes.add(stop.id);
}
check('stop ids are unique', duplicateStops === 0);
check('no duplicate coordinates', new Set(ALL_STOPS.map((s) => `${s.x.toFixed(2)},${s.z.toFixed(2)}`)).size === ALL_STOPS.length);

console.log('');
if (failures) {
  console.error(`${failures} check${failures === 1 ? '' : 's'} failed.`);
  process.exit(1);
}
console.log('All engine checks passed.');
