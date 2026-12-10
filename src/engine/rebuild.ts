import { levelOf, navAt, routeBetween, WALK_SPEED, type TravelOptions } from './floors';
import type { GroupPlan, Leg, LevelPoint, RoutePlan, TripStop, Vec2 } from './types';

/**
 * Rebuild the geometry of an existing plan after its stops have been
 * reordered or moved between shoppers. The order is already decided; this
 * only walks it again so paths, ETAs, legs and floor changes stay honest.
 */
export function rebuildRoute(
  plan: RoutePlan,
  stops: TripStop[],
  start: { x: number; z: number; level?: number },
  options: { speed?: number; needsLift?: boolean; counterScale?: number } = {},
): RoutePlan {
  const speed = options.speed ?? WALK_SPEED;
  const travelOptions: TravelOptions = { liftOnly: options.needsLift };
  const startLevel = levelOf(start.level);
  const startId = plan.cartStop?.id ?? plan.start.id;

  let prev: Vec2 = { x: start.x, z: start.z };
  let prevLevel = startLevel;
  let prevId = startId;
  let t = 0;
  let walked = 0;
  const legs: Leg[] = [];
  const path: LevelPoint[] = [];
  const trip: TripStop[] = [];
  const pushPath = (points: LevelPoint[]) => {
    for (const point of points) {
      const last = path[path.length - 1];
      if (!last || last.level !== point.level || Math.hypot(last.x - point.x, last.z - point.z) > 0.01) {
        path.push(point);
      }
    }
  };

  for (const stop of stops) {
    const level = levelOf(stop.level);
    const hop = routeBetween(prev, prevLevel, { x: stop.x, z: stop.z }, level, travelOptions);
    const leg = makeLeg(prevId, stop.id, hop, prevLevel);
    legs.push(leg);
    pushPath(hop.path);
    walked += hop.distance;
    t += hop.distance / speed + (hop.extraSeconds ?? 0);
    const eta = t;
    const wait = stop.kind === 'service' ? (stop.serviceWait ?? 0) * (options.counterScale ?? 1) : 0;
    t += wait + stop.dwell;
    trip.push({ ...stop, eta, leave: t, walked, visit: trip.length + 1 });
    prev = { x: stop.x, z: stop.z };
    prevLevel = level;
    prevId = stop.id;
  }

  const checkoutHop = routeBetween(prev, prevLevel, { x: plan.checkout.x, z: plan.checkout.z }, levelOf(plan.checkout.level), travelOptions);
  legs.push(makeLeg(prevId, plan.checkout.id, checkoutHop, prevLevel));
  pushPath(checkoutHop.path);
  walked += checkoutHop.distance;
  t += checkoutHop.distance / speed + (checkoutHop.extraSeconds ?? 0);
  const checkoutArrival = t;
  t += (plan.checkout.serviceWait ?? 70) + plan.checkout.dwell;
  const checkout: TripStop = {
    ...plan.checkout,
    items: [],
    eta: checkoutArrival,
    leave: t,
    walked,
    visit: trip.length + 1,
  };

  const vertical = { up: 0, down: 0, lift: 0, stairs: 0, seconds: 0 };
  for (const leg of legs) {
    if (!leg.transfer) continue;
    if (leg.transfer.toLevel > leg.transfer.fromLevel) vertical.up++;
    else vertical.down++;
    if (leg.transfer.kind === 'lift') vertical.lift++;
    else vertical.stairs++;
    vertical.seconds += leg.transfer.seconds;
  }

  const levels = [...new Set([
    startLevel,
    ...trip.map((stop) => levelOf(stop.level)),
    levelOf(checkout.level),
  ])].sort((a, b) => a - b);

  const items = trip.flatMap((stop) => stop.items);
  const turn = legs.reduce((sum, leg) => sum + leg.turn, 0);
  const reversals = legs.reduce((sum, leg) => sum + leg.reversals, 0);

  return {
    ...plan,
    stops: trip,
    checkout,
    legs,
    path,
    items,
    duration: t,
    distance: walked,
    levels,
    vertical,
    breakdown: {
      ...plan.breakdown,
      distance: Math.round(walked * 10) / 10,
      reversals: Math.round(turn * 10) / 10,
      reversalsCount: reversals,
    },
  };
}

function makeLeg(
  from: string,
  to: string,
  hop: ReturnType<typeof routeBetween>,
  fromLevel: number,
): Leg {
  let turn = 0;
  let reversals = 0;
  let run: Vec2[] = [];
  let runLevel = hop.path[0]?.level ?? fromLevel;
  const flush = () => {
    if (run.length > 1) {
      const analysis = navAt(runLevel).turnAnalysis(run);
      turn += analysis.turn;
      reversals += analysis.reversals;
    }
    run = [];
  };
  for (const point of hop.path) {
    if (point.level !== runLevel) {
      flush();
      runLevel = point.level;
    }
    run.push({ x: point.x, z: point.z });
  }
  flush();
  return {
    from,
    to,
    distance: hop.distance,
    path: hop.path,
    turn,
    reversals,
    extraSeconds: hop.extraSeconds,
    transfer: hop.transfer,
    level: hop.fromLevel,
    toLevel: hop.toLevel,
  };
}

export function routeStart(plan: RoutePlan): { x: number; z: number; level: number } {
  const start = plan.cartStop ?? plan.start;
  return { x: start.x, z: start.z, level: levelOf(start.level) };
}

/** Apply a room's stop ownership to a group, keeping every stop's items. */
export function applyRoutesToGroup(
  group: GroupPlan,
  routes: Record<string, string[]>,
  options: { speedFor?: (profile: GroupPlan['shoppers'][number]['profile']) => number } = {},
): GroupPlan {
  const byId = new Map<string, TripStop>();
  for (const shopper of group.shoppers) {
    for (const stop of shopper.plan.stops) byId.set(stop.id, stop);
  }

  const shoppers = group.shoppers.map((shopper) => {
    const ids = routes[shopper.profile.id];
    if (!ids) return shopper;
    // A claimed stop can exist on two routes with different items, so prefer
    // this shopper's own copy before the global fallback.
    const own = new Map(shopper.plan.stops.map((stop) => [stop.id, stop]));
    const stops = ids
      .map((id) => own.get(id) ?? byId.get(id))
      .filter((stop): stop is TripStop => Boolean(stop))
      .map((stop) => ({ ...stop, items: [...stop.items] }));
    const plan = rebuildRoute(shopper.plan, stops, routeStart(shopper.plan), {
      speed: options.speedFor?.(shopper.profile),
      needsLift: shopper.profile.needsLift,
      counterScale: 0.45,
    });
    return { ...shopper, plan, items: plan.items.length, finish: plan.duration };
  });

  const finishes = shoppers.map((shopper) => shopper.finish);
  const max = Math.max(...finishes);
  const min = Math.min(...finishes);
  return {
    ...group,
    shoppers,
    finishSpread: max > 0 ? (max - min) / max : 0,
    rendezvous: max,
  };
}

/**
 * One item moving between shoppers. The route map carries the stop ids; a
 * claim moves a single line, and creates a per-claim stop id when the receiver
 * does not already visit that shelf.
 */
export type ItemClaim = {
  seq: number;
  itemKey: string;
  /** the shelf the item sits on, independent of who owns it now */
  stopId: string;
  from: string;
  to: string;
  at: number;
  /** where the claimed stop should go in the receiver's route */
  insertAt?: number;
};

export const claimStopId = (claim: Pick<ItemClaim, 'stopId' | 'seq'>): string =>
  `${claim.stopId}~${claim.seq}`;

const cloneGroupForClaims = (group: GroupPlan): GroupPlan => ({
  ...group,
  shoppers: group.shoppers.map((shopper) => ({
    ...shopper,
    plan: {
      ...shopper.plan,
      stops: shopper.plan.stops.map((stop) => ({ ...stop, items: [...stop.items] })),
    },
  })),
});

const cloneRouteMap = (routes: Record<string, string[]>): Record<string, string[]> => {
  const out: Record<string, string[]> = {};
  for (const [id, list] of Object.entries(routes)) out[id] = [...list];
  return out;
};

/**
 * Apply item claims on top of a route map, then rebuild every affected plan.
 * Claims are keyed by the list line, so replaying the same claim is a no-op:
 * a phone that reconnects cannot duplicate or lose the item.
 */
export function applyClaimsToGroup(
  group: GroupPlan,
  routes: Record<string, string[]>,
  claims: ItemClaim[],
  options: { speedFor?: (profile: GroupPlan['shoppers'][number]['profile']) => number } = {},
): { group: GroupPlan; routes: Record<string, string[]> } {
  const next = cloneGroupForClaims(group);
  const nextRoutes = cloneRouteMap(routes);
  const shopperById = new Map(next.shoppers.map((row) => [row.profile.id, row]));

  for (const claim of [...claims].sort((a, b) => a.seq - b.seq)) {
    const target = shopperById.get(claim.to);
    if (!target) continue;
    const syntheticId = claimStopId(claim);

    // Claims are always their own stop id. That keeps a claimed line intact
    // when a whole stop is later handed to someone else.
    const targetStop = target.plan.stops.find((stop) => stop.id === syntheticId);
    if (targetStop?.items.some((row) => row.key === claim.itemKey)) continue;

    // The line may have moved since the claim was written (a stop handoff, an
    // earlier claim), so find the holder by item rather than trusting `from`.
    let holder: GroupPlan['shoppers'][number] | null = null;
    let heldStop: TripStop | null = null;
    for (const shopper of next.shoppers) {
      for (const stop of shopper.plan.stops) {
        if (stop.items.some((item) => item.key === claim.itemKey)) {
          holder = shopper;
          heldStop = stop;
          break;
        }
      }
      if (holder) break;
    }
    if (!holder || !heldStop) continue;

    const item = heldStop.items.find((row) => row.key === claim.itemKey)!;
    heldStop.items = heldStop.items.filter((row) => row.key !== claim.itemKey);
    const holderRoute = nextRoutes[holder.profile.id];
    if (heldStop.items.length === 0 && holderRoute) {
      const at = holderRoute.indexOf(heldStop.id);
      if (at >= 0) holderRoute.splice(at, 1);
    }

    const synthetic: TripStop = {
      ...heldStop,
      id: syntheticId,
      name: heldStop.name,
      items: [{ ...item }],
      eta: 0,
      leave: 0,
      walked: 0,
      visit: 0,
    };
    const existing = target.plan.stops.find((stop) => stop.id === syntheticId);
    if (existing) existing.items = [...existing.items, { ...item }];
    else target.plan.stops.push(synthetic);
    const routed = Object.values(nextRoutes).some((ids) => ids.includes(syntheticId));
    if (!routed) {
      const route = nextRoutes[claim.to] ?? [];
      route.splice(Math.min(claim.insertAt ?? route.length, route.length), 0, syntheticId);
      nextRoutes[claim.to] = route;
    }
  }

  return { group: applyRoutesToGroup(next, nextRoutes, options), routes: nextRoutes };
}

/** Insertion point for a claimed item, measured against the receiver's walk. */
export function bestClaimPlacement(
  plan: RoutePlan,
  fromIndex: number,
  stop: Pick<TripStop, 'x' | 'z' | 'level'>,
  needsLift = false,
): { index: number; extra: number } {
  const options: TravelOptions = { liftOnly: needsLift };
  const start = routeStart(plan);
  const point = (row: { x: number; z: number; level?: number }) =>
    ({ x: row.x, z: row.z, level: levelOf(row.level) });
  const travel = (a: { x: number; z: number; level?: number }, b: { x: number; z: number; level?: number }) => {
    const hop = routeBetween(point(a), levelOf(a.level), point(b), levelOf(b.level), options);
    return hop.distance + (hop.extraSeconds ?? 0) * WALK_SPEED;
  };
  const at = Math.max(0, Math.min(fromIndex, plan.stops.length));
  let best = at;
  let bestExtra = Infinity;
  for (let i = at; i <= plan.stops.length; i++) {
    const before = i === 0 ? start : point(plan.stops[i - 1]);
    const after = i < plan.stops.length ? point(plan.stops[i]) : point(plan.checkout);
    const extra = travel(before, point(stop)) + travel(point(stop), after) - travel(before, after);
    if (extra < bestExtra) {
      bestExtra = extra;
      best = i;
    }
  }
  return { index: best, extra: bestExtra };
}

export function bestClaimIndex(
  plan: RoutePlan,
  fromIndex: number,
  stop: Pick<TripStop, 'x' | 'z' | 'level'>,
  needsLift = false,
): number {
  return bestClaimPlacement(plan, fromIndex, stop, needsLift).index;
}
