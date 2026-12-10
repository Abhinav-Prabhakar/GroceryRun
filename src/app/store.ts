import { levelOf, routeBetween } from '../engine/floors';
import { parseList, lineFromChoice, type ParsedList, type Unresolved } from '../engine/parse';
import { paceSpeed, planGroup, recommendedShoppers } from '../engine/group';
import { applyClaimsToGroup, applyRoutesToGroup } from '../engine/rebuild';
import {
  advanceShopper, claimNextItem, createGroupRun, handoffNextStop, leaveGroup, mergeRuns, rebalanceRemaining,
  recordClaim, recordHandoff, routesFromGroup,
  type ClaimResult, type GroupRun, type HandoffResult, type LeaveResult, type RebalanceResult, type RoomBrief,
} from './group-run';
import { solveRoute } from '../engine/solver';
import { activeStore } from '../engine/store-bundle';
import type {
  GroupPlan, LevelPoint, LineItem, RoutePlan, RouteProfileId, ShopperProfile, TripStop, Vec2,
} from '../engine/types';

export type Screen = 'home' | 'plan' | 'shop' | 'group' | 'group-live' | 'recap';

export type SkippedReason = 'skipped' | 'unavailable' | 'moved' | 'swapped';

export type SkippedRow = { item: LineItem; reason: SkippedReason };

export type Anchor = { id: string; label: string; point: Vec2; level: number };

export const DEMO_LIST = `milk, eggs, sourdough, 2 onions, garlic, 4 bananas,
avocados, cherry tomatoes, chicken breast, salmon,
frozen peas, ice cream, coffee, olive oil, pasta,
tomato sauce, cheddar, yoghurt, butter, dark chocolate,
sparkling water, laundry detergent, toilet paper`;

export const SAMPLES: { name: string; note: string; list: string }[] = [
  { name: 'The weekly shop', note: '23 lines · fresh to frozen', list: DEMO_LIST },
  {
    name: 'Weeknight pasta',
    note: '8 lines · one pot',
    list: 'spaghetti, tomato sauce, parmesan, garlic, basil, olive oil, salad, sparkling water',
  },
  {
    name: 'Breakfast restock',
    note: '7 lines · slow morning',
    list: 'sourdough, butter, eggs, milk, coffee, bananas, yoghurt',
  },
  {
    name: 'A small top-up',
    note: '5 lines · in and out',
    list: 'milk, bananas, toilet paper, dark chocolate, frozen peas',
  },
];

const PREFS_KEY = 'groceryrun:v1';

type Prefs = {
  rawList?: string;
  profile?: RouteProfileId;
  voiceOn?: boolean;
  pttOn?: boolean;
};

export type AppState = {
  screen: Screen;
  rawList: string;
  overrides: Record<string, string>;
  ignored: string[];
  items: LineItem[];
  unresolved: Unresolved[];
  profile: RouteProfileId;
  plans: Partial<Record<RouteProfileId, RoutePlan>>;
  plan: RoutePlan | null;
  initialItems: LineItem[];
  initialPlan: RoutePlan | null;
  // shop
  startedAt: number | null;
  entryDone: boolean;
  current: string | null;
  doneItems: Set<string>;
  doneStops: string[];
  skipped: SkippedRow[];
  trail: LevelPoint[];
  anchor: Anchor | null;
  voiceOn: boolean;
  pttOn: boolean;
  // group
  shoppers: ShopperProfile[];
  group: GroupPlan | null;
  groupRun: GroupRun | null;
  joiningRoom: string | null;
  roomBriefKey: string | null;
  syncStatus: 'local' | 'connecting' | 'live' | 'error';
  syncDetail: string;
  notice: string | null;
};

const prefs = readPrefs();

export const S: AppState = {
  screen: 'home',
  rawList: prefs.rawList ?? '',
  overrides: {},
  ignored: [],
  items: [],
  unresolved: [],
  profile: prefs.profile ?? 'quickest',
  plans: {},
  plan: null,
  initialItems: [],
  initialPlan: null,
  startedAt: null,
  entryDone: false,
  current: null,
  doneItems: new Set(),
  doneStops: [],
  skipped: [],
  trail: [],
  anchor: null,
  voiceOn: prefs.voiceOn ?? true,
  pttOn: prefs.pttOn ?? true,
  shoppers: [],
  group: null,
  groupRun: null,
  joiningRoom: null,
  roomBriefKey: null,
  syncStatus: 'local',
  syncDetail: 'This browser',
  notice: null,
};

function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Prefs;
  } catch {
    return {};
  }
}

export function savePrefs() {
  try {
    localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({ rawList: S.rawList, profile: S.profile, voiceOn: S.voiceOn, pttOn: S.pttOn }),
    );
  } catch {
    /* private mode — the demo still runs */
  }
}

export const activeItems = (): LineItem[] => S.items.filter((item) => !S.doneItems.has(item.key));

export const currentStop = (): TripStop | null => {
  if (!S.plan || !S.current) return null;
  return S.plan.stops.find((stop) => stop.id === S.current) ?? null;
};

export const currentIndex = (): number => {
  if (!S.plan || !S.current) return -1;
  return S.plan.stops.findIndex((stop) => stop.id === S.current);
};

export const initialStopCount = (): number =>
  S.initialPlan?.stops.length ?? S.plan?.stops.length ?? 0;

export const progress = (): number => {
  if (!S.items.length) return 0;
  const done = S.doneItems.size;
  return Math.max(0, Math.min(1, done / S.items.length));
};

export const isAtCheckout = (): boolean => activeItems().length === 0;

export const hasRun = (): boolean => S.initialPlan !== null;

export function listForPreview(raw: string): ParsedList {
  return parseList(raw, S.overrides);
}

export function parseCurrent(): ParsedList {
  const parsed = parseList(S.rawList, S.overrides);
  S.items = parsed.items;
  S.unresolved = parsed.unresolved;
  S.ignored = S.ignored.filter((raw) => parsed.unresolved.some((u) => u.raw === raw));
  return parsed;
}

/** Parse a list and solve the first route, ready for the plan screen. */
export function createPlan(raw: string, profile: RouteProfileId = S.profile): RoutePlan | null {
  S.rawList = raw;
  S.profile = profile;
  const parsed = parseCurrent();
  if (!parsed.items.length) return null;
  const plan = solveRoute(parsed.items, profile);
  resetRun();
  S.plan = plan;
  S.initialPlan = plan;
  S.initialItems = parsed.items.map((item) => ({ ...item }));
  S.plans = { [profile]: plan };
  S.screen = 'plan';
  savePrefs();
  return plan;
}

export function resetRun() {
  S.startedAt = null;
  S.entryDone = false;
  S.current = null;
  S.doneItems = new Set();
  S.doneStops = [];
  S.skipped = [];
  S.trail = [];
  S.anchor = null;
  S.notice = null;
}

export function setProfile(profile: RouteProfileId): RoutePlan | null {
  S.profile = profile;
  const cached = S.plans[profile];
  if (cached && !S.startedAt) {
    S.plan = cached;
    return cached;
  }
  if (!S.items.length) return null;
  if (S.startedAt) {
    const plan = solveRemainder();
    S.plans = { ...S.plans, [profile]: plan };
    savePrefs();
    return plan;
  }
  const plan = solveRoute(S.items, profile);
  S.plan = plan;
  S.plans = { ...S.plans, [profile]: plan };
  savePrefs();
  return plan;
}

/** Compute the other two profiles in the background for the comparison card. */
export function warmProfiles(onDone: () => void) {
  const order: RouteProfileId[] = ['quickest', 'gentlest', 'bagging'];
  let i = 0;
  const step = () => {
    while (i < order.length && S.plans[order[i]]) i++;
    if (i >= order.length) return;
    const id = order[i];
    if (S.startedAt) return;
    if (!S.items.length) return;
    const plan = solveRoute(S.items, id);
    S.plans = { ...S.plans, [id]: plan };
    onDone();
    i++;
    window.setTimeout(step, 80);
  };
  window.setTimeout(step, 120);
}

export function startShop() {
  if (!S.plan || !S.items.length) return;
  if (!S.startedAt) {
    S.initialPlan = S.initialPlan ?? S.plan;
    S.initialItems = S.initialItems.length ? S.initialItems : S.items.map((item) => ({ ...item }));
    S.startedAt = Date.now();
    S.entryDone = !S.plan.cartStop;
    const start = S.plan.cartStop ?? S.plan.start;
    S.anchor = {
      id: start.id,
      label: start.short,
      point: { x: start.x, z: start.z },
      level: levelOf(start.level),
    };
    S.current = S.plan.stops[0]?.id ?? null;
    S.trail = [];
  }
  S.screen = 'shop';
  savePrefs();
}

export function takeCart() {
  if (!S.plan) return;
  const entry = S.plan.cartStop;
  S.entryDone = true;
  if (entry) {
    S.anchor = {
      id: entry.id,
      label: entry.short,
      point: { x: entry.x, z: entry.z },
      level: levelOf(entry.level),
    };
  }
  if (!S.current) S.current = S.plan.stops[0]?.id ?? null;
}

/** Move the “you are here” pin to the stop the shopper is working on. */
export function arriveAtCurrent() {
  const stop = currentStop();
  if (!stop || !S.anchor) return;
  if (S.anchor.id === stop.id) return;
  const route = routeBetween(
    S.anchor.point, S.anchor.level,
    { x: stop.x, z: stop.z }, levelOf(stop.level),
  );
  appendTrail(route.path);
  S.anchor = {
    id: stop.id,
    label: stop.short,
    point: { x: stop.x, z: stop.z },
    level: levelOf(stop.level),
  };
}

function appendTrail(path: LevelPoint[]) {
  for (const p of path) {
    const last = S.trail[S.trail.length - 1];
    if (!last || last.level !== p.level || Math.hypot(last.x - p.x, last.z - p.z) > 0.05) S.trail.push(p);
  }
}

function anchorForSolve(): Anchor {
  if (S.anchor) return S.anchor;
  const fallback = S.plan?.start ?? { id: 'entrance', x: 0, z: 12.85, short: 'Entrance', level: 0 };
  return {
    id: fallback.id,
    label: 'The doors',
    point: { x: fallback.x, z: fallback.z },
    level: levelOf(fallback.level),
  };
}

export function solveRemainder(): RoutePlan | null {
  if (!S.plan) return null;
  const items = activeItems();
  if (!items.length) {
    S.current = null;
    return null;
  }
  const anchor = anchorForSolve();
  // Once a cart or basket is in hand, keep that choice through every replan.
  // The remaining volume shrinks as items are ticked off, but you are not
  // suddenly carrying a basket instead of the cart you collected.
  const chosen = S.initialPlan?.bagPlan;
  const container = chosen ? (chosen.cart ? 'cart' : 'basket') : undefined;
  const plan = solveRoute(items, S.profile, {
    start: { point: anchor.point, id: anchor.id, label: anchor.label, level: anchor.level },
    previous: S.plan,
    container,
  });
  S.plan = plan;
  S.current = plan.stops[0]?.id ?? null;
  return plan;
}

/** Finish the current stop, re-solve the remainder from here, move on. */
export function doneAtCurrent() {
  if (S.plan?.cartStop && !S.entryDone) {
    takeCart();
    return;
  }
  const stop = currentStop();
  if (!stop) return;
  arriveAtCurrent();
  for (const item of stop.items) S.doneItems.add(item.key);
  if (!S.doneStops.includes(stop.id)) S.doneStops.push(stop.id);
  S.anchor = {
    id: stop.id,
    label: stop.short,
    point: { x: stop.x, z: stop.z },
    level: levelOf(stop.level),
  };
  solveRemainder();
  if (S.current) {
    S.current = S.plan?.stops[0]?.id ?? null;
  }
}

export function toggleItem(key: string) {
  if (S.doneItems.has(key)) S.doneItems.delete(key);
  else S.doneItems.add(key);
}

export function skipItem(key: string, reason: SkippedReason = 'skipped'): LineItem | null {
  const item = S.items.find((row) => row.key === key);
  if (!item) return null;
  arriveAtCurrent();
  S.doneItems.add(key);
  S.skipped.push({ item, reason });
  solveRemainder();
  return item;
}

export function swapItem(key: string, next: LineItem['def']): LineItem | null {
  const index = S.items.findIndex((row) => row.key === key);
  if (index < 0) return null;
  arriveAtCurrent();
  const before = S.items[index];
  S.skipped.push({ item: before, reason: 'swapped' });
  S.items = S.items.map((row) =>
    row.key === key ? { ...row, def: next, raw: next.name } : row,
  );
  solveRemainder();
  return S.items[index];
}

export function substituteLine(raw: string, def: LineItem['def']): LineItem {
  return lineFromChoice(raw, def);
}

export function moveItem(key: string, stopId: string): LineItem | null {
  const index = S.items.findIndex((row) => row.key === key);
  if (index < 0) return null;
  const stop = activeStore().stopById.get(stopId);
  if (!stop) return null;
  arriveAtCurrent();
  S.items = S.items.map((row) =>
    row.key === key
      ? { ...row, def: { ...row.def, stopId, category: row.def.category } }
      : row,
  );
  solveRemainder();
  return S.items[index];
}

export function reanchor(stopId: string) {
  const stop = activeStore().stopById.get(stopId);
  if (!stop) return;
  S.anchor = {
    id: stop.id,
    label: stop.short,
    point: { x: stop.x, z: stop.z },
    level: levelOf(stop.level),
  };
  S.entryDone = true;
  solveRemainder();
}

export function finishRun() {
  if (!S.current && !isAtCheckout()) return;
  S.current = null;
  S.screen = 'recap';
}

export function setScreen(screen: Screen) {
  S.screen = screen;
}

export function setVoice(on: boolean) {
  S.voiceOn = on;
  savePrefs();
}

export function setPtt(on: boolean) {
  S.pttOn = on;
  savePrefs();
}

export function ensureShoppers(): ShopperProfile[] {
  if (!S.shoppers.length) S.shoppers = recommendedShoppers();
  return S.shoppers;
}

export function refreshGroup() {
  ensureShoppers();
  const items = S.startedAt && activeItems().length ? activeItems() : S.items;
  S.group = planGroup(items, S.shoppers);
  return S.group;
}

export function openGroup() {
  const items = S.startedAt && activeItems().length ? activeItems() : S.items;
  if (!items.length) return null;
  ensureShoppers();
  S.group = planGroup(items, S.shoppers);
  S.screen = 'group';
  return S.group;
}

export function startGroupRun(): GroupRun | null {
  if (!S.group) refreshGroup();
  if (!S.group) return null;
  const brief = roomBrief();
  S.roomBriefKey = briefKey(brief);
  S.groupRun = createGroupRun(S.group, Date.now(), brief, routesFromGroup(S.group));
  S.joiningRoom = null;
  S.screen = 'group-live';
  return S.groupRun;
}

export function roomBrief(): RoomBrief {
  ensureShoppers();
  return {
    version: 1,
    rawList: S.rawList,
    overrides: { ...S.overrides },
    ignored: [...S.ignored],
    shoppers: S.shoppers.map((shopper) => ({ ...shopper, favourites: [...shopper.favourites] })),
  };
}

export function briefKey(brief: RoomBrief): string {
  return JSON.stringify([brief.rawList, brief.overrides, brief.ignored, brief.shoppers]);
}

/**
 * Join a room without a local plan. The room's first snapshot carries the
 * host's list and split; until then the live screen waits for it.
 */
export function beginJoinRoom(code: string): string {
  const clean = code.trim().toUpperCase().slice(0, 8);
  S.joiningRoom = clean;
  S.groupRun = null;
  S.group = null;
  S.roomBriefKey = null;
  S.screen = 'group-live';
  return clean;
}

export function cancelJoinRoom(): void {
  S.joiningRoom = null;
  S.groupRun = null;
  S.screen = S.group ? 'group' : 'home';
}

function applyRoomBrief(brief: RoomBrief): GroupPlan | null {
  S.rawList = brief.rawList;
  S.overrides = { ...brief.overrides };
  S.ignored = [...brief.ignored];
  S.shoppers = brief.shoppers.map((shopper) => ({ ...shopper, favourites: [...shopper.favourites] }));
  S.roomBriefKey = briefKey(brief);
  const parsed = parseCurrent();
  if (!parsed.items.length) return null;
  const plan = solveRoute(parsed.items, S.profile);
  resetRun();
  S.items = parsed.items;
  S.plan = plan;
  S.initialPlan = plan;
  S.initialItems = parsed.items.map((item) => ({ ...item }));
  S.plans = { [S.profile]: plan };
  S.group = planGroup(parsed.items, S.shoppers);
  savePrefs();
  return S.group;
}

export function advanceGroupShopper(profileId: string): GroupRun | null {
  if (!S.group || !S.groupRun) return null;
  S.groupRun = advanceShopper(S.groupRun, S.group, profileId);
  return S.groupRun;
}

export function setGroupAuto(auto: boolean): GroupRun | null {
  if (!S.groupRun) return null;
  S.groupRun = { ...S.groupRun, auto, endedAt: auto ? null : S.groupRun.endedAt };
  return S.groupRun;
}

/** Mark how far behind one shopper is; the live re-split will route around it. */
export function setGroupDelay(profileId: string, seconds: number): GroupRun | null {
  if (!S.groupRun) return null;
  const live = S.groupRun.live[profileId];
  if (!live || live.status !== 'shopping') return null;
  S.groupRun = {
    ...S.groupRun,
    live: {
      ...S.groupRun.live,
      [profileId]: { ...live, delay: Math.max(0, Math.round(seconds)), updatedAt: Date.now() },
    },
  };
  return S.groupRun;
}

/** Re-enter the room without losing a handoff made since the plan screen. */
export function resumeGroupRun(): GroupRun | null {
  if (!S.groupRun) return null;
  if (S.groupRun.routes) {
    const group = S.group ?? refreshGroup();
    if (group) S.group = applyRoutesToGroup(group, S.groupRun.routes, { speedFor: paceSpeed });
  }
  S.screen = 'group-live';
  return S.groupRun;
}

export function finishGroupRun(now = Date.now()): GroupRun | null {
  if (!S.groupRun) return null;
  S.groupRun = { ...S.groupRun, endedAt: now, auto: false };
  return S.groupRun;
}

/** Hand one shopper's next stop to another and rebuild both routes. */
export function handoffGroupNext(fromId: string, toId: string): HandoffResult | null {
  if (!S.group || !S.groupRun) return null;
  const result = handoffNextStop(S.group, S.groupRun, fromId, toId);
  if (!result) return null;
  S.group = result.group;
  S.groupRun = recordHandoff(S.groupRun, result.routes, result.stop.id, fromId, toId);
  const source = S.group.shoppers.find((row) => row.profile.id === fromId);
  const live = S.groupRun.live[fromId];
  if (source && live && !source.plan.stops.length && live.status === 'shopping') {
    S.groupRun = {
      ...S.groupRun,
      live: { ...S.groupRun.live, [fromId]: { ...live, index: 0, status: 'checkout', updatedAt: Date.now() } },
    };
  }
  return result;
}

/** Merge a room snapshot from another tab or phone. */
export function adoptGroupRun(run: GroupRun): GroupRun | null {
  if (run.brief) {
    const key = briefKey(run.brief);
    if (S.roomBriefKey !== key) {
      const group = applyRoomBrief(run.brief);
      if (!group) return null;
    }
  } else if (!S.group) {
    return null;
  }
  if (!S.group) return null;

  const known = new Set(S.group.shoppers.map((row) => row.profile.id));
  if (!Object.keys(run.live).every((id) => known.has(id))) return null;
  const previous = S.groupRun;
  const next = previous && previous.code === run.code ? mergeRuns(previous, run) : run;
  const claimsBefore = JSON.stringify(previous?.claims ?? []);
  const claimsAfter = JSON.stringify(next.claims ?? []);
  const routesAdvanced = !previous || (next.seq ?? 0) > (previous.seq ?? 0);
  if (next.routes) {
    if (claimsBefore !== claimsAfter) {
      // Claims are item-level ownership. Rebuild them on a clean split so a
      // replayed claim cannot re-add a line that has since moved again.
      const base = S.items.length ? planGroup(S.items, S.shoppers) : S.group;
      S.group = applyClaimsToGroup(base, next.routes, next.claims ?? [], {
        speedFor: paceSpeed,
      }).group;
    } else if (routesAdvanced) {
      S.group = applyRoutesToGroup(S.group, next.routes, { speedFor: paceSpeed });
    }
  }
  S.groupRun = next;
  S.joiningRoom = null;
  S.screen = 'group-live';
  return next;
}

/** Move one line from a shopper's next stop to someone else. */
export function claimGroupItem(fromId: string, toId: string, itemKey: string): ClaimResult | null {
  if (!S.group || !S.groupRun) return null;
  const result = claimNextItem(S.group, S.groupRun, fromId, toId, itemKey);
  if (!result) return null;
  S.group = result.group;
  S.groupRun = recordClaim(S.groupRun, result.routes, result.claim);
  return result;
}

/** Re-solve every unvisited stop across the shoppers still on the floor. */
export function rebalanceGroupRun(now = Date.now()): RebalanceResult | null {
  if (!S.group || !S.groupRun) return null;
  const result = rebalanceRemaining(S.group, S.groupRun, now);
  if (!result) return null;
  S.group = result.group;
  S.groupRun = {
    ...S.groupRun,
    routes: result.routes,
    live: result.live,
    seq: result.rebalance.seq,
    rebalances: [...(S.groupRun.rebalances ?? []), result.rebalance],
  };
  return result;
}

/** Take a shopper out; their unvisited stops go to everyone still walking. */
export function leaveGroupRun(profileId: string, now = Date.now()): LeaveResult | null {
  if (!S.group || !S.groupRun) return null;
  const result = leaveGroup(S.group, S.groupRun, profileId, now);
  if (!result) return null;
  S.group = result.group;
  S.groupRun = {
    ...S.groupRun,
    routes: result.routes,
    live: result.live,
    seq: (S.groupRun.seq ?? 0) + 1,
  };
  return result;
}

export function setSyncStatus(status: AppState['syncStatus'], detail: string) {
  S.syncStatus = status;
  S.syncDetail = detail;
}

export function toggleShopperCart(id: string) {
  S.shoppers = S.shoppers.map((shopper) =>
    shopper.id === id ? { ...shopper, hasCart: !shopper.hasCart } : shopper,
  );
  return refreshGroup();
}

export function cycleShopperPace(id: string) {
  const order: ShopperProfile['pace'][] = ['gentle', 'steady', 'brisk'];
  S.shoppers = S.shoppers.map((shopper) => {
    if (shopper.id !== id) return shopper;
    const i = order.indexOf(shopper.pace);
    return { ...shopper, pace: order[(i + 1) % order.length] };
  });
  return refreshGroup();
}

export const checkoutStop = () =>
  S.plan?.checkout ?? S.initialPlan?.checkout ?? activeStore().checkouts[0];

export const suggestionRows = (raw: string): LineItem['def'][] => {
  const parsed = parseList(raw);
  return parsed.unresolved[0]?.suggestions ?? [];
};
