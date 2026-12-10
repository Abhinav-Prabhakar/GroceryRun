import type { GroupPlan, TripStop } from '../engine/types';

/** Where a shopper is in their own route. Index counts stops already reached. */
export type ShopperStatus = 'shopping' | 'checkout' | 'done';

export type ShopperLive = {
  profileId: string;
  /** index of the next stop; plan.stops.length means “at the checkout” */
  index: number;
  status: ShopperStatus;
  updatedAt: number;
};

export type GroupRun = {
  code: string;
  startedAt: number;
  endedAt: number | null;
  auto: boolean;
  live: Record<string, ShopperLive>;
};

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function makeRoomCode(): string {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return code;
}

export function createGroupRun(group: GroupPlan, now = Date.now()): GroupRun {
  const live: Record<string, ShopperLive> = {};
  for (const shopper of group.shoppers) {
    live[shopper.profile.id] = {
      profileId: shopper.profile.id,
      index: 0,
      status: 'shopping',
      updatedAt: now,
    };
  }
  return { code: makeRoomCode(), startedAt: now, endedAt: null, auto: false, live };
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
  if (current.status === 'checkout' || current.index >= total) {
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

/** Merge two copies of a room by per-shopper timestamp; the newest edit wins. */
export function mergeRuns(local: GroupRun, incoming: GroupRun): GroupRun {
  if (incoming.code !== local.code) return local;
  if (incoming.startedAt > local.startedAt) return incoming;
  if (local.startedAt > incoming.startedAt) return local;
  const live: Record<string, ShopperLive> = { ...local.live };
  for (const [id, row] of Object.entries(incoming.live)) {
    const current = live[id];
    if (!current || row.updatedAt > current.updatedAt) live[id] = row;
  }
  return {
    ...local,
    live,
    endedAt: incoming.endedAt ?? local.endedAt,
    auto: incoming.endedAt ? false : local.auto,
  };
}

export function groupRunSnapshot(run: GroupRun): GroupRun {
  return { ...run, live: { ...run.live } };
}
