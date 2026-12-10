import { estimateTravel, levelOf, WALK_SPEED } from './floors';
import { solveRoute, aggregateItems, needsCart } from './solver';
import { activeStore } from './store-bundle';
import { itemWeight } from './parse';
import type { GroupPlan, LineItem, RoutePlan, ShopperPlan, ShopperProfile, StopDef } from './types';

type Agg = ReturnType<typeof aggregateItems>[number];

const rendezvousStop = () => activeStore().rendezvous;

function speedFor(profile: ShopperProfile): number {
  return profile.pace === 'brisk' ? 1.18 : profile.pace === 'gentle' ? 0.86 : 1;
}

/** metres per second for this shopper */
export const paceSpeed = (profile: ShopperProfile): number => WALK_SPEED * speedFor(profile);

function matchesFavourite(stop: StopDef, favourites: string[]): boolean {
  const hay = `${stop.zoneLabel} ${stop.zone} aisle ${stop.aisle ?? ''} ${stop.short}`.toLowerCase();
  return favourites.some((f) => f && hay.includes(f.toLowerCase()));
}

function estimate(stops: Agg[], shopper: ShopperProfile, cart: boolean): number {
  const store = activeStore();
  let t = cart ? 18 : 12;
  const entry = (cart ? store.cartStop : store.basketStop) ?? store.entrance;
  let current: { x: number; z: number; level: number } = {
    x: entry.x, z: entry.z, level: levelOf(entry.level),
  };
  const left = [...stops];
  const speed = 1.15 * speedFor(shopper);
  while (left.length) {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < left.length; i++) {
      const hop = estimateTravel(
        current, current.level,
        { x: left[i].def.x, z: left[i].def.z }, levelOf(left[i].def.level),
        { liftOnly: shopper.needsLift },
      );
      if (hop.distance + hop.extraSeconds * 1.15 < bestD) {
        bestD = hop.distance + hop.extraSeconds * 1.15;
        best = i;
      }
    }
    const agg = left[best];
    const hop = estimateTravel(
      current, current.level,
      { x: agg.def.x, z: agg.def.z }, levelOf(agg.def.level),
      { liftOnly: shopper.needsLift },
    );
    t += hop.distance / speed + hop.extraSeconds;
    t += agg.def.dwell + (agg.def.serviceWait ?? 0) + (agg.def.kind === 'service' ? 0 : 0);
    current = { x: agg.def.x, z: agg.def.z, level: levelOf(agg.def.level) };
    left.splice(best, 1);
  }
  const checkout = rendezvousStop();
  const last = estimateTravel(
    current, current.level,
    { x: checkout.x, z: checkout.z }, levelOf(checkout.level),
    { liftOnly: shopper.needsLift },
  );
  t += last.distance / speed + last.extraSeconds;
  t += (checkout.serviceWait ?? 70) + checkout.dwell;
  const weight = stops.reduce((s, a) => s + a.weight, 0);
  if (weight > shopper.carryLimit) t += (weight - shopper.carryLimit) * 500;
  if (shopper.lowSensory) t += stops.filter((s) => s.def.zone === 'aisles' || s.def.zone === 'mezzanine').length * 18;
  return t;
}

function totalWeight(stops: Agg[]): number {
  return stops.reduce((s, a) => s + a.weight, 0);
}

function personalPenalty(stop: Agg, shopper: ShopperProfile, all: ShopperProfile[]): number {
  let p = 0;
  if (matchesFavourite(stop.def, shopper.favourites)) p -= 45;
  for (const other of all) {
    if (other.id !== shopper.id && matchesFavourite(stop.def, other.favourites)) p += 30;
  }
  if (shopper.lowSensory && (stop.def.zone === 'aisles' || stop.def.zone === 'mezzanine')) p += 25;
  if (!shopper.hasCart && stop.fragile >= 0.6) p += 30;
  if (!shopper.hasCart && stop.volume > 12) p += 20;
  return p;
}

function requiresCart(stop: Agg): boolean {
  // Heavy and bulky are hard: only a cart can take them. Fragile is a strong
  // preference for the cart holder, not a reason to make a route infeasible.
  return stop.heavyMass > 0 || stop.volume > 22;
}

function distribute(aggs: Agg[], shoppers: ShopperProfile[]): Map<string, Agg[]> {
  const assignment = new Map<string, Agg[]>(shoppers.map((s) => [s.id, []]));
  const cartShoppers = shoppers.filter((s) => s.hasCart);
  const ordered = [...aggs].sort((a, b) => {
    const ca = requiresCart(a) ? 1 : 0;
    const cb = requiresCart(b) ? 1 : 0;
    if (ca !== cb) return cb - ca;
    return b.weight - a.weight;
  });

  for (const stop of ordered) {
    const eligible = requiresCart(stop) && cartShoppers.length ? cartShoppers : shoppers;
    let best = eligible[0];
    let bestScore = Infinity;
    for (const shopper of eligible) {
      const current = assignment.get(shopper.id)!;
      const next = [...current, stop];
      const score =
        estimate(next, shopper, shopper.hasCart) +
        personalPenalty(stop, shopper, shoppers) +
        (totalWeight(next) > shopper.carryLimit ? (totalWeight(next) - shopper.carryLimit) * 400 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = shopper;
      }
    }
    assignment.get(best.id)!.push(stop);
  }

  // Never leave a shopper standing at the door.
  for (const shopper of shoppers) {
    const list = assignment.get(shopper.id)!;
    if (!list.length && aggs.length > shoppers.length) {
      const donor = shoppers
        .map((s) => ({ s, list: assignment.get(s.id)! }))
        .sort((a, b) => b.list.length - a.list.length)[0];
      if (donor.list.length > 1) list.push(donor.list.pop()!);
    }
  }

  // Balance by moving or swapping stops between the longest and shortest
  // routes until the group is close to finishing together.
  for (let pass = 0; pass < 14; pass++) {
    const scored = shoppers.map((s) => ({
      shopper: s,
      list: assignment.get(s.id)!,
      time: estimate(assignment.get(s.id)!, s, s.hasCart),
    }));
    scored.sort((a, b) => b.time - a.time);
    const longest = scored[0];
    const shortest = scored[scored.length - 1];
    if (longest.shopper.id === shortest.shopper.id) break;
    if ((longest.time - shortest.time) / Math.max(1, longest.time) < 0.08) break;

    const longList = longest.list;
    const shortList = shortest.list;
    const longShopper = longest.shopper;
    const shortShopper = shortest.shopper;
    const baseMax = longest.time;
    const baseSpread = longest.time - shortest.time;

    type Op = { kind: 'move' | 'swap'; a: Agg; b?: Agg; max: number; spread: number };
    let best: Op | null = null;
    const consider = (op: Op) => {
      if (op.max < baseMax - 1 || (op.max < baseMax + 3 && op.spread < baseSpread - 10)) {
        if (!best || op.max < best.max - 0.5 || (Math.abs(op.max - best.max) < 0.5 && op.spread < best.spread)) best = op;
      }
    };

    for (const stop of longList) {
      if (requiresCart(stop) && !shortShopper.hasCart) continue;
      const longNext = longList.filter((s) => s !== stop);
      const shortNext = [...shortList, stop];
      const lt = estimate(longNext, longShopper, longShopper.hasCart);
      const st = estimate(shortNext, shortShopper, shortShopper.hasCart);
      consider({ kind: 'move', a: stop, max: Math.max(lt, st), spread: Math.abs(lt - st) });
    }

    let swaps = 0;
    for (const a of longList) {
      for (const b of shortList) {
        if (swaps++ > 36) break;
        if (requiresCart(a) && !shortShopper.hasCart) continue;
        if (requiresCart(b) && !longShopper.hasCart) continue;
        const longNext = longList.map((s) => (s === a ? b : s));
        const shortNext = shortList.map((s) => (s === b ? a : s));
        const lt = estimate(longNext, longShopper, longShopper.hasCart);
        const st = estimate(shortNext, shortShopper, shortShopper.hasCart);
        consider({ kind: 'swap', a, b, max: Math.max(lt, st), spread: Math.abs(lt - st) });
      }
    }

    if (!best) break;
    const chosen = best as Op;
    if (chosen.kind === 'move') {
      const i = longList.indexOf(chosen.a);
      if (i >= 0) longList.splice(i, 1);
      shortList.push(chosen.a);
    } else if (chosen.b) {
      const ia = longList.indexOf(chosen.a);
      const ib = shortList.indexOf(chosen.b);
      if (ia >= 0 && ib >= 0) {
        longList[ia] = chosen.b;
        shortList[ib] = chosen.a;
      }
    }
  }

  return assignment;
}

function solveShopper(shopper: ShopperProfile, aggs: Agg[]): RoutePlan {
  const items: LineItem[] = aggs.flatMap((a) => a.items);
  const container = shopper.hasCart || needsCart(items) ? 'cart' : 'basket';
  return solveRoute(items, 'quickest', {
    container,
    checkoutId: rendezvousStop().id,
    speed: speedFor(shopper),
    counterScale: 0.45,
    needsLift: shopper.needsLift,
  });
}

export function planGroup(items: LineItem[], shoppers: ShopperProfile[]): GroupPlan {
  const aggs = aggregateItems(items);
  const assignment = distribute(aggs, shoppers);

  let plans = new Map<string, RoutePlan>();
  for (const shopper of shoppers) {
    plans.set(shopper.id, solveShopper(shopper, assignment.get(shopper.id)!));
  }

  // Re-check with the real optimised durations and try one more transfer if
  // the group is badly out of balance.
  const durations = () => shoppers.map((s) => ({ s, d: plans.get(s.id)!.duration }));
  for (let pass = 0; pass < 3; pass++) {
    const sorted = durations().sort((a, b) => b.d - a.d);
    const longest = sorted[0];
    const shortest = sorted[sorted.length - 1];
    if (!longest || !shortest || longest.s.id === shortest.s.id) break;
    const spread = (longest.d - shortest.d) / Math.max(1, longest.d);
    if (spread <= 0.12) break;
    const longAggs = assignment.get(longest.s.id)!;
    let improved = false;
    for (const stop of longAggs) {
      if (requiresCart(stop) && !shortest.s.hasCart) continue;
      const candLong = longAggs.filter((s) => s !== stop);
      const candShort = [...assignment.get(shortest.s.id)!, stop];
      const pLong = solveShopper(longest.s, candLong);
      const pShort = solveShopper(shortest.s, candShort);
      const before = Math.max(longest.d, shortest.d);
      const after = Math.max(pLong.duration, pShort.duration);
      if (after < before - 8) {
        assignment.set(longest.s.id, candLong);
        assignment.set(shortest.s.id, candShort);
        plans.set(longest.s.id, pLong);
        plans.set(shortest.s.id, pShort);
        improved = true;
        break;
      }
    }
    if (!improved) break;
  }

  const shopperPlans: ShopperPlan[] = shoppers.map((profile) => {
    const plan = plans.get(profile.id)!;
    return {
      profile,
      plan,
      items: plan.items.length,
      finish: plan.duration,
    };
  });
  const finishes = shopperPlans.map((s) => s.finish);
  const max = Math.max(...finishes);
  const min = Math.min(...finishes);
  const finishSpread = max > 0 ? (max - min) / max : 0;
  const lane = rendezvousStop();

  const shared: string[] = [];
  for (const shopper of shopperPlans) {
    const services = shopper.plan.stops.filter((s) => s.kind === 'service');
    if (services.length) shared.push(`${services.map((s) => s.short).join(' + ')} claimed by ${shopper.profile.name}.`);
  }
  if (shopperPlans.some((s) => s.profile.hasCart)) {
    shared.push('Heavy and fragile items stay with the cart.');
  }
  if (shopperPlans.some((s) => s.profile.needsLift)) {
    shared.push('Lift-only route held for the mezzanine.');
  }
  if (shopperPlans.some((s) => s.profile.lowSensory)) {
    shared.push('Quiet aisles preferred for the low-stimulation profile.');
  }

  return {
    shoppers: shopperPlans,
    finishSpread,
    rendezvous: max,
    lane: lane.name,
    shared,
  };
}

export function recommendedShoppers(names: string[] = ['Alex', 'Sam', 'Rae']): ShopperProfile[] {
  const colours = ['#c0603c', '#6f8b3c', '#d9a441', '#4f7180'];
  const paces: ShopperProfile['pace'][] = ['steady', 'brisk', 'gentle', 'steady'];
  return names.map((name, i) => ({
    id: `shopper-${i + 1}`,
    name,
    initials: name.slice(0, 1).toUpperCase(),
    colour: colours[i % colours.length],
    hasCart: i < 2,
    pace: paces[i % paces.length],
    needsLift: i === 2,
    lowSensory: i === 2,
    favourites: i === 0 ? ['Frozen', 'Dairy'] : i === 1 ? ['Produce', 'Bakery'] : ['Deli', 'Aisle 7'],
    carryLimit: i < 2 ? 30 : 8,
  }));
}

export const groupRendezvousId = () => rendezvousStop().id;

export { itemWeight };
