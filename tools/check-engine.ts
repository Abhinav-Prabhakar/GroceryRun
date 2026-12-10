/**
 * Local engine smoke check. No CI — run this before committing app changes:
 *   npm run check:engine
 */
import { NAV } from '../src/engine/nav';
import { parseList } from '../src/engine/parse';
import { planGroup, recommendedShoppers } from '../src/engine/group';
import { advanceShopper, createGroupRun, mergeRuns } from '../src/app/group-run';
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
let unreachable = 0;
for (const stop of ALL_STOPS) {
  const fromDoor = NAV.distance(entrance, { x: stop.x, z: stop.z });
  const toLane = NAV.distance({ x: stop.x, z: stop.z }, { x: STOP_BY_ID.get('checkout-2')!.x, z: STOP_BY_ID.get('checkout-2')!.z });
  if (!Number.isFinite(fromDoor) || !Number.isFinite(toLane)) {
    unreachable++;
    console.error(`    unreachable: ${stop.id} (${stop.x}, ${stop.z})`);
  }
}
check('every stop is walkable from the doors', unreachable === 0, `${ALL_STOPS.length} stops checked`);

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
}
check('all three profiles solve under 1.5 s', solveMs < 1500, `${Math.round(solveMs)} ms`);

const quick = all.quickest;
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
  start: { point: { x: startStop.x, z: startStop.z }, id: startStop.id, label: startStop.short },
  previous: quick,
  container: quick.bagPlan.cart ? 'cart' : 'basket',
});
check('replan from mid-run starts at the anchor', replanned.legs[0].from === startStop.id, replanned.legs[0].from);
check('replan drops visited items', replanned.items.length === remaining.length, `${replanned.items.length} items`);
check('replan keeps the chosen container', replanned.bagPlan.cart === quick.bagPlan.cart);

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
