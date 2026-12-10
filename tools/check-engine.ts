/**
 * Local engine smoke check. No CI — run this before committing app changes:
 *   npm run check:engine
 */
import { estimateTravel, levelOf, PORTALS, routeBetween } from '../src/engine/floors';
import { parseList } from '../src/engine/parse';
import { planGroup, recommendedShoppers } from '../src/engine/group';
import { advanceShopper, createGroupRun, handoffNextStop, mergeRuns, recordHandoff, routesFromGroup } from '../src/app/group-run';
import { solveAllProfiles, solveRoute } from '../src/engine/solver';
import { ALL_STOPS, STOP_BY_ID } from '../src/engine/stops';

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
  (PORTALS.find((p) => p.kind === 'stairs')?.seconds ?? 0) < (PORTALS.find((p) => p.kind === 'lift')?.seconds ?? 0),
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
