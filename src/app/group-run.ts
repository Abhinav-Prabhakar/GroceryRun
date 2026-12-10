import { applyRoutesToGroup } from '../engine/rebuild';
import { paceSpeed } from '../engine/group';
import type { GroupPlan, ShopperProfile, TripStop } from '../engine/types';

/** Where a shopper is in their own route. Index counts stops already reached. */
export type ShopperStatus = 'shopping' | 'checkout' | 'done';

export type ShopperLive = {
  profileId: string;
  /** index of the next stop; plan.stops.length means “at the checkout” */
  index: number;
  status: ShopperStatus;
  updatedAt: number;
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
  /** route revision: the newest handoff wins */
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
  if (!shopper || !current || current.status === 'done' || run.endedAt) return run;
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
  const allDone = group.shoppers.every((row) => live[row.profile.id]?.status === 'done');
  return {
    ...run,
    live,
    endedAt: allDone ? now : run.endedAt,
    auto: allDone ? false : run.auto,
  };
}

export function runIsDone(run: GroupRun, group: GroupPlan): boolean {
  return Boolean(run.endedAt) || group.shoppers.every((row) => run.live[row.profile.id]?.status === 'done');
}

export function nextTripStop(shopper: GroupPlan['shoppers'][number], live: ShopperLive): TripStop | null {
  if (live.status === 'done') return null;
  if (live.status === 'checkout' || live.index >= shopper.plan.stops.length) return shopper.plan.checkout;
  return shopper.plan.stops[live.index] ?? shopper.plan.checkout;
}

export function shopperPosition(
  shopper: GroupPlan['shoppers'][number],
  live: ShopperLive,
): { x: number; z: number; level: number; label: string } {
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
  if (live.status === 'done') return 0;
  if (live.status === 'checkout') return Math.max(60, shopper.plan.duration - shopper.plan.checkout.eta);
  const done = stopsDone(shopper, live);
  const previous = shopper.plan.stops[done - 1];
  const elapsed = previous ? previous.leave : 0;
  return Math.max(0, shopper.plan.duration - elapsed);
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

  return {
    ...base,
    live,
    endedAt: incoming.endedAt ?? local.endedAt,
    auto: incoming.endedAt || local.endedAt ? false : base.auto,
    brief: cloneBrief(base.brief ?? incoming.brief ?? local.brief),
    routes: takeIncomingRoutes ? cloneRoutes(incoming.routes!) : local.routes ? cloneRoutes(local.routes) : undefined,
    seq: Math.max(localSeq, incomingSeq),
    handoffs: [...handoffs.values()].sort((a, b) => a.seq - b.seq),
  };
}

export function groupRunSnapshot(run: GroupRun): GroupRun {
  return {
    ...run,
    live: { ...run.live },
    brief: cloneBrief(run.brief),
    routes: run.routes ? cloneRoutes(run.routes) : undefined,
    handoffs: run.handoffs ? run.handoffs.map((row) => ({ ...row })) : undefined,
  };
}
