import {
  applyClaimsToGroup, applyRoutesToGroup, bestClaimIndex, bestClaimPlacement, routeStart, type ItemClaim,
} from '../engine/rebuild';
import { paceSpeed } from '../engine/group';
import { estimateTravel, levelOf } from '../engine/floors';
import type { GroupPlan, LineItem, ShopperPlan, ShopperProfile, TripStop } from '../engine/types';

/** Where a shopper is in their own route. Index counts stops already reached. */
export type ShopperStatus = 'shopping' | 'checkout' | 'done' | 'left';

export type ShopperLive = {
  profileId: string;
  /** index of the next stop; plan.stops.length means “at the checkout” */
  index: number;
  status: ShopperStatus;
  updatedAt: number;
  /** extra seconds this shopper is behind, before the next replan */
  delay?: number;
};

/** The host's list and profiles, so a phone can join without retyping anything. */
export type RoomBrief = {
  version: 1;
  rawList: string;
  overrides: Record<string, string>;
  ignored: string[];
  shoppers: ShopperProfile[];
};

export type Handoff = {
  seq: number;
  stopId: string;
  from: string;
  to: string;
  at: number;
};

export type Rebalance = {
  seq: number;
  at: number;
  /** how many remaining stops changed hands */
  stops: number;
};

export type GroupRun = {
  code: string;
  startedAt: number;
  endedAt: number | null;
  auto: boolean;
  live: Record<string, ShopperLive>;
  /** the list and split travel with the room */
  brief?: RoomBrief;
  /** ordered stop ids per shopper; a handoff moves one between routes */
  routes?: Record<string, string[]>;
  handoffs?: Handoff[];
  /** single items moving between shoppers */
  claims?: ItemClaim[];
  /** live re-splits of the remaining stops */
  rebalances?: Rebalance[];
  /** route revision: the newest handoff or claim wins */
  seq?: number;
};

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function makeRoomCode(): string {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return code;
}

const cloneBrief = (brief?: RoomBrief): RoomBrief | undefined =>
  brief
    ? {
        ...brief,
        overrides: { ...brief.overrides },
        ignored: [...brief.ignored],
        shoppers: brief.shoppers.map((shopper) => ({
          ...shopper,
          favourites: [...shopper.favourites],
        })),
      }
    : undefined;

export function routesFromGroup(group: GroupPlan): Record<string, string[]> {
  const routes: Record<string, string[]> = {};
  for (const shopper of group.shoppers) {
    routes[shopper.profile.id] = shopper.plan.stops.map((stop) => stop.id);
  }
  return routes;
}

const cloneRoutes = (routes: Record<string, string[]>): Record<string, string[]> => {
  const out: Record<string, string[]> = {};
  for (const [id, list] of Object.entries(routes)) out[id] = [...list];
  return out;
};

export function createGroupRun(
  group: GroupPlan,
  now = Date.now(),
  brief?: RoomBrief,
  routes: Record<string, string[]> = routesFromGroup(group),
): GroupRun {
  const live: Record<string, ShopperLive> = {};
  for (const shopper of group.shoppers) {
    live[shopper.profile.id] = {
      profileId: shopper.profile.id,
      index: 0,
      status: 'shopping',
      updatedAt: now,
    };
  }
  return {
    code: makeRoomCode(),
    startedAt: now,
    endedAt: null,
    auto: false,
    live,
    brief: cloneBrief(brief),
    routes: cloneRoutes(routes),
    handoffs: [],
    claims: [],
    rebalances: [],
    seq: 0,
  };
}

export function shopperOf(group: GroupPlan, profileId: string) {
  return group.shoppers.find((row) => row.profile.id === profileId) ?? null;
}

/** Advances one shopper by one stop, then to the till, then to done. */
export function advanceShopper(
  run: GroupRun,
  group: GroupPlan,
  profileId: string,
  now = Date.now(),
): GroupRun {
  const shopper = shopperOf(group, profileId);
  const current = run.live[profileId];
  if (!shopper || !current || current.status === 'done' || current.status === 'left' || run.endedAt) return run;
  const total = shopper.plan.stops.length;

  let next: ShopperLive;
  if (current.status === 'checkout') {
    next = { ...current, index: total, status: 'done', updatedAt: now };
  } else if (current.index >= total - 1) {
    next = { ...current, index: total, status: 'checkout', updatedAt: now };
  } else {
    next = { ...current, index: current.index + 1, status: 'shopping', updatedAt: now };
  }

  const live = { ...run.live, [profileId]: next };
  const allDone = group.shoppers.every((row) => live[row.profile.id]?.status === 'done' || live[row.profile.id]?.status === 'left');
  return {
    ...run,
    live,
    endedAt: allDone ? now : run.endedAt,
    auto: allDone ? false : run.auto,
  };
}

export function runIsDone(run: GroupRun, group: GroupPlan): boolean {
  return Boolean(run.endedAt) || group.shoppers.every((row) => run.live[row.profile.id]?.status === 'done' || run.live[row.profile.id]?.status === 'left');
}

export function nextTripStop(shopper: GroupPlan['shoppers'][number], live: ShopperLive): TripStop | null {
  if (live.status === 'done' || live.status === 'left') return null;
  if (live.status === 'checkout' || live.index >= shopper.plan.stops.length) return shopper.plan.checkout;
  return shopper.plan.stops[live.index] ?? shopper.plan.checkout;
}

export function shopperPosition(
  shopper: GroupPlan['shoppers'][number],
  live: ShopperLive,
): { x: number; z: number; level: number; label: string } {
  if (live.status === 'left') {
    const last = shopper.plan.stops[Math.max(0, Math.min(live.index, shopper.plan.stops.length) - 1)];
    const start = shopper.plan.cartStop ?? shopper.plan.start;
    const point = last ?? start;
    return { x: point.x, z: point.z, level: point.level ?? 0, label: 'Left the room' };
  }
  const stop = nextTripStop(shopper, live);
  if (!stop) {
    const checkout = shopper.plan.checkout;
    return { x: checkout.x, z: checkout.z, level: checkout.level ?? 0, label: checkout.short };
  }
  return { x: stop.x, z: stop.z, level: stop.level ?? 0, label: stop.short };
}

export function stopsDone(shopper: GroupPlan['shoppers'][number], live: ShopperLive): number {
  if (live.status === 'checkout' || live.status === 'done') return shopper.plan.stops.length;
  return Math.min(live.index, shopper.plan.stops.length);
}

export function itemsPicked(shopper: GroupPlan['shoppers'][number], live: ShopperLive): number {
  const done = stopsDone(shopper, live);
  return shopper.plan.stops.slice(0, done).reduce((sum, stop) => sum + stop.items.length, 0);
}

export function remainingSeconds(
  shopper: GroupPlan['shoppers'][number],
  live: ShopperLive,
): number {
  if (live.status === 'done' || live.status === 'left') return 0;
  const delay = live.delay ?? 0;
  if (live.status === 'checkout') return Math.max(60, shopper.plan.duration - shopper.plan.checkout.eta) + delay;
  const done = stopsDone(shopper, live);
  const previous = shopper.plan.stops[done - 1];
  const elapsed = previous ? previous.leave : 0;
  return Math.max(0, shopper.plan.duration - elapsed) + delay;
}

export type HandoffResult = {
  group: GroupPlan;
  routes: Record<string, string[]>;
  stop: TripStop;
  from: ShopperProfile;
  to: ShopperProfile;
};

/**
 * Hand the next stop from one shopper to another. The stop moves to the front
 * of the receiver's remaining route; both routes are rebuilt from the door in
 * their new order. Only the next stop can move, so nobody's finished prefix
 * of stops is disturbed.
 */
export function handoffNextStop(
  group: GroupPlan,
  run: GroupRun,
  fromId: string,
  toId: string,
): HandoffResult | null {
  if (run.endedAt || fromId === toId) return null;
  const fromLive = run.live[fromId];
  const toLive = run.live[toId];
  if (!fromLive || !toLive) return null;
  if (fromLive.status !== 'shopping' || toLive.status !== 'shopping') return null;
  const fromShopper = shopperOf(group, fromId);
  const toShopper = shopperOf(group, toId);
  if (!fromShopper || !toShopper) return null;
  const stop = fromShopper.plan.stops[fromLive.index];
  if (!stop) return null;

  const routes = cloneRoutes(run.routes ?? routesFromGroup(group));
  const fromRoute = routes[fromId];
  const toRoute = routes[toId];
  if (!fromRoute || !toRoute) return null;
  const at = fromRoute.indexOf(stop.id);
  if (at < 0) return null;
  fromRoute.splice(at, 1);
  toRoute.splice(Math.min(toLive.index, toRoute.length), 0, stop.id);

  const nextGroup = applyRoutesToGroup(group, routes, { speedFor: paceSpeed });
  return {
    group: nextGroup,
    routes,
    stop,
    from: fromShopper.profile,
    to: toShopper.profile,
  };
}

export function recordHandoff(
  run: GroupRun,
  routes: Record<string, string[]>,
  stopId: string,
  from: string,
  to: string,
  now = Date.now(),
): GroupRun {
  const seq = (run.seq ?? 0) + 1;
  return {
    ...run,
    routes: cloneRoutes(routes),
    seq,
    handoffs: [...(run.handoffs ?? []), { seq, stopId, from, to, at: now }],
  };
}

export type ClaimResult = {
  group: GroupPlan;
  routes: Record<string, string[]>;
  claim: ItemClaim;
  item: LineItem;
  stop: TripStop;
  from: ShopperProfile;
  to: ShopperProfile;
  emptied: boolean;
};

/**
 * Move a single line from one shopper's next stop to another shopper. The
 * item lands where it costs the receiver least; the source keeps the stop
 * only if other items remain on it.
 */
export function claimNextItem(
  group: GroupPlan,
  run: GroupRun,
  fromId: string,
  toId: string,
  itemKey: string,
  now = Date.now(),
): ClaimResult | null {
  if (run.endedAt || fromId === toId) return null;
  const fromLive = run.live[fromId];
  const toLive = run.live[toId];
  if (!fromLive || !toLive) return null;
  if (fromLive.status !== 'shopping' || toLive.status !== 'shopping') return null;
  const fromShopper = shopperOf(group, fromId);
  const toShopper = shopperOf(group, toId);
  if (!fromShopper || !toShopper) return null;
  const stop = fromShopper.plan.stops[fromLive.index];
  if (!stop) return null;
  const item = stop.items.find((row) => row.key === itemKey);
  if (!item) return null;

  const seq = (run.seq ?? 0) + 1;
  const routes = cloneRoutes(run.routes ?? routesFromGroup(group));
  const targetRoute = routes[toId] ?? [];
  const insertAt = targetRoute.includes(stop.id) && targetRoute.indexOf(stop.id) >= toLive.index
    ? targetRoute.indexOf(stop.id)
    : bestClaimIndex(toShopper.plan, toLive.index, stop, toShopper.profile.needsLift);
  const claim: ItemClaim = {
    seq,
    itemKey,
    stopId: stop.id.replace(/~\d+$/, ''),
    from: fromId,
    to: toId,
    at: now,
    insertAt,
  };
  const applied = applyClaimsToGroup(group, routes, [claim], { speedFor: paceSpeed });
  const target = shopperOf(applied.group, toId);
  const landed = target?.plan.stops.find((row) => row.items.some((entry) => entry.key === itemKey));
  if (!target || !landed) return null;
  const source = shopperOf(applied.group, fromId);
  return {
    group: applied.group,
    routes: applied.routes,
    claim,
    item,
    stop: landed,
    from: fromShopper.profile,
    to: toShopper.profile,
    emptied: Boolean(source && !source.plan.stops.some((row) => row.id === stop.id)),
  };
}

export function recordClaim(run: GroupRun, routes: Record<string, string[]>, claim: ItemClaim): GroupRun {
  return {
    ...run,
    routes: cloneRoutes(routes),
    seq: claim.seq,
    claims: [...(run.claims ?? []), claim],
  };
}

const prefersCart = (stop: TripStop): boolean =>
  stop.items.some((item) => item.def.heavy || item.def.bulky);

const stopWeight = (stop: TripStop): number =>
  stop.items.reduce((sum, item) => sum + item.def.weight * item.qty, 0);

function findStop(group: GroupPlan, stopId: string): TripStop | null {
  for (const shopper of group.shoppers) {
    const stop = shopper.plan.stops.find((row) => row.id === stopId);
    if (stop) return stop;
  }
  return null;
}

function currentPoint(shopper: ShopperPlan, live: ShopperLive) {
  const done = Math.min(live.index, shopper.plan.stops.length);
  const last = done > 0 ? shopper.plan.stops[done - 1] : null;
  return last ?? routeStart(shopper.plan);
}

/** Nearest-neighbour order for a block of stops from where the shopper stands. */
function orderStops(
  stops: TripStop[],
  start: { x: number; z: number; level?: number },
  speed: number,
  needsLift: boolean,
): TripStop[] {
  const left = [...stops];
  const out: TripStop[] = [];
  let current = { x: start.x, z: start.z, level: levelOf(start.level) };
  while (left.length) {
    let best = 0;
    let bestScore = Infinity;
    for (let i = 0; i < left.length; i++) {
      const hop = estimateTravel(current, current.level, { x: left[i].x, z: left[i].z }, levelOf(left[i].level), {
        liftOnly: needsLift,
      });
      const score = hop.distance / speed + (hop.extraSeconds ?? 0);
      if (score < bestScore) {
        bestScore = score;
        best = i;
      }
    }
    const [next] = left.splice(best, 1);
    out.push(next);
    current = { x: next.x, z: next.z, level: levelOf(next.level) };
  }
  return out;
}

type Assignment = {
  routes: Record<string, string[]>;
  live: Record<string, ShopperLive>;
  moved: number;
  stops: number;
};

/**
 * Give a pool of remaining stops to the shoppers still on the floor, keeping
 * every completed prefix untouched. Heavier stops prefer a cart, and each
 * shopper's new block is ordered from where they actually stand.
 */
function assignRemaining(
  group: GroupPlan,
  run: GroupRun,
  routes: Record<string, string[]>,
  pool: TripStop[],
  targets: ShopperPlan[],
  now: number,
): Assignment {
  const nextRoutes = cloneRoutes(routes);
  const live = { ...run.live };
  const assigned = new Map<string, TripStop[]>(targets.map((row) => [row.profile.id, []]));
  const projected = new Map<string, number>();
  for (const shopper of targets) {
    const row = live[shopper.profile.id]!;
    projected.set(shopper.profile.id, remainingSeconds(shopper, row));
  }

  const cartTargets = targets.filter((row) => row.profile.hasCart);
  for (const stop of [...pool].sort((a, b) => stopWeight(b) - stopWeight(a))) {
    const eligible = prefersCart(stop) && cartTargets.length ? cartTargets : targets;
    let best = eligible[0];
    let bestScore = Infinity;
    for (const shopper of eligible) {
      const row = live[shopper.profile.id]!;
      const placement = bestClaimPlacement(
        shopper.plan, row.index, stop, shopper.profile.needsLift,
      );
      const score = projected.get(shopper.profile.id)! + placement.extra / paceSpeed(shopper.profile) + stop.dwell;
      if (score < bestScore) {
        bestScore = score;
        best = shopper;
      }
    }
    assigned.get(best.profile.id)!.push(stop);
    projected.set(best.profile.id, bestScore);
  }

  const oldOwner = new Map<string, string>();
  for (const [id, ids] of Object.entries(routes)) for (const stopId of ids) oldOwner.set(stopId, id);
  let moved = 0;
  let count = 0;
  for (const shopper of targets) {
    const row = live[shopper.profile.id]!;
    const block = orderStops(
      assigned.get(shopper.profile.id)!,
      currentPoint(shopper, row),
      paceSpeed(shopper.profile),
      shopper.profile.needsLift,
    );
    nextRoutes[shopper.profile.id]?.push(...block.map((stop) => stop.id));
    for (const stop of block) {
      count++;
      if (oldOwner.get(stop.id) !== shopper.profile.id) moved++;
    }
    if (row.status === 'shopping' && (nextRoutes[shopper.profile.id]?.length ?? 0) <= row.index) {
      live[shopper.profile.id] = { ...row, index: nextRoutes[shopper.profile.id]?.length ?? 0, status: 'checkout', updatedAt: now };
    }
  }
  return { routes: nextRoutes, live, moved, stops: count };
}

export type RebalanceResult = {
  group: GroupPlan;
  routes: Record<string, string[]>;
  live: Record<string, ShopperLive>;
  rebalance: Rebalance;
  moved: number;
  longest: number;
};

/** Re-split every unvisited stop across the shoppers still on the floor. */
export function rebalanceRemaining(group: GroupPlan, run: GroupRun, now = Date.now()): RebalanceResult | null {
  if (run.endedAt) return null;
  const routes = cloneRoutes(run.routes ?? routesFromGroup(group));
  const targets = group.shoppers.filter((row) => {
    const live = run.live[row.profile.id];
    return live?.status === 'shopping' && live.index < (routes[row.profile.id]?.length ?? 0);
  });
  if (targets.length < 1) return null;
  const pool: TripStop[] = [];
  for (const shopper of targets) {
    const live = run.live[shopper.profile.id]!;
    const route = routes[shopper.profile.id] ?? [];
    const remaining = route.slice(live.index);
    route.splice(live.index);
    for (const stopId of remaining) {
      const stop = findStop(group, stopId);
      if (stop) pool.push(stop);
    }
  }
  if (!pool.length) return null;
  const applied = assignRemaining(group, run, routes, pool, targets, now);
  const nextGroup = applyRoutesToGroup(group, applied.routes, { speedFor: paceSpeed });
  const longest = Math.max(...nextGroup.shoppers.map((row) => row.finish));
  const seq = (run.seq ?? 0) + 1;
  return {
    group: nextGroup,
    routes: applied.routes,
    live: applied.live,
    rebalance: { seq, at: now, stops: applied.stops },
    moved: applied.moved,
    longest,
  };
}

export type LeaveResult = {
  group: GroupPlan;
  routes: Record<string, string[]>;
  live: Record<string, ShopperLive>;
  moved: number;
  left: ShopperProfile;
};

/** Take one shopper out and give their unvisited stops to the floor. */
export function leaveGroup(group: GroupPlan, run: GroupRun, profileId: string, now = Date.now()): LeaveResult | null {
  if (run.endedAt) return null;
  const shopper = shopperOf(group, profileId);
  const live = run.live[profileId];
  if (!shopper || !live || live.status !== 'shopping') return null;
  const routes = cloneRoutes(run.routes ?? routesFromGroup(group));
  const route = routes[profileId] ?? [];
  const remainingIds = route.slice(live.index);
  route.splice(live.index);
  const remaining = remainingIds
    .map((stopId) => findStop(group, stopId))
    .filter((stop): stop is TripStop => Boolean(stop));
  const targets = group.shoppers.filter((row) => {
    const rowLive = run.live[row.profile.id];
    return row.profile.id !== profileId && rowLive?.status === 'shopping';
  });

  const nextLive: Record<string, ShopperLive> = {
    ...run.live,
    [profileId]: { ...live, index: route.length, status: 'left', updatedAt: now },
  };
  if (!targets.length) return null;
  const applied = assignRemaining(group, { ...run, live: nextLive }, routes, remaining, targets, now);
  const nextGroup = applyRoutesToGroup(group, applied.routes, { speedFor: paceSpeed });
  return {
    group: nextGroup,
    routes: applied.routes,
    live: { ...applied.live, [profileId]: { ...live, index: route.length, status: 'left', updatedAt: now } },
    moved: applied.moved,
    left: shopper.profile,
  };
}

/** Merge two copies of a room by per-shopper timestamp; the newest edit wins. */
export function mergeRuns(local: GroupRun, incoming: GroupRun): GroupRun {
  if (incoming.code !== local.code) return local;
  const incomingNewer = incoming.startedAt > local.startedAt;
  const base = incomingNewer ? incoming : local;
  const live: Record<string, ShopperLive> = { ...local.live };
  for (const [id, row] of Object.entries(incoming.live)) {
    const current = live[id];
    if (!current || row.updatedAt > current.updatedAt) live[id] = row;
  }

  const localSeq = local.seq ?? 0;
  const incomingSeq = incoming.seq ?? 0;
  const takeIncomingRoutes =
    Boolean(incoming.routes) &&
    (incomingSeq > localSeq || (incomingSeq === localSeq && incomingNewer));
  const handoffs = new Map<number, Handoff>();
  for (const row of [...(local.handoffs ?? []), ...(incoming.handoffs ?? [])]) {
    handoffs.set(row.seq, row);
  }
  const claims = new Map<number, ItemClaim>();
  for (const row of [...(local.claims ?? []), ...(incoming.claims ?? [])]) {
    claims.set(row.seq, row);
  }
  const rebalances = new Map<number, Rebalance>();
  for (const row of [...(local.rebalances ?? []), ...(incoming.rebalances ?? [])]) {
    rebalances.set(row.seq, row);
  }

  return {
    ...base,
    live,
    endedAt: incoming.endedAt ?? local.endedAt,
    auto: incoming.endedAt || local.endedAt ? false : base.auto,
    brief: cloneBrief(base.brief ?? incoming.brief ?? local.brief),
    routes: takeIncomingRoutes ? cloneRoutes(incoming.routes!) : local.routes ? cloneRoutes(local.routes) : undefined,
    seq: Math.max(localSeq, incomingSeq),
    handoffs: [...handoffs.values()].sort((a, b) => a.seq - b.seq),
    claims: [...claims.values()].sort((a, b) => a.seq - b.seq),
    rebalances: [...rebalances.values()].sort((a, b) => a.seq - b.seq),
  };
}

export function groupRunSnapshot(run: GroupRun): GroupRun {
  return {
    ...run,
    live: { ...run.live },
    brief: cloneBrief(run.brief),
    routes: run.routes ? cloneRoutes(run.routes) : undefined,
    handoffs: run.handoffs ? run.handoffs.map((row) => ({ ...row })) : undefined,
    claims: run.claims ? run.claims.map((row) => ({ ...row })) : undefined,
    rebalances: run.rebalances ? run.rebalances.map((row) => ({ ...row })) : undefined,
  };
}
