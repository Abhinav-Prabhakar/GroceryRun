import { NavGrid } from './nav';
import { activeStore, type BundlePortal } from './store-bundle';
import type { LevelPoint, PortalKind, Vec2, VerticalTransfer } from './types';

export const WALK_SPEED = 1.15;

export const GROUND = 0;
export const MEZZANINE_LEVEL = 1;

export type PortalDef = BundlePortal;

/** Levels, nav grids and portals come from whichever store is installed. */
export const levels = () => activeStore().levels;
export const portals = (): PortalDef[] => activeStore().portals;

export const levelOf = (level?: number): number => level ?? 0;

export const levelLabel = (level?: number): string =>
  levels().find((row) => row.id === levelOf(level))?.label ?? 'Ground floor';

export const levelShort = (level?: number): string =>
  levels().find((row) => row.id === levelOf(level))?.short ?? 'Ground';

export const levelElevation = (level?: number): number =>
  levels().find((row) => row.id === levelOf(level))?.elevation ?? 0;

export const navAt = (level?: number): NavGrid => {
  const store = activeStore();
  return store.nav[levelOf(level)] ?? store.nav[store.levels[0]?.id ?? 0];
};

const portalAccess = (portal: PortalDef, level: number): Vec2 =>
  level === portal.fromLevel ? portal.lower : portal.upper;

export type TravelOptions = {
  /** only use step-free portals (group profile: lift-friendly) */
  liftOnly?: boolean;
  /** cost multiplier for stair seconds, used by the gentlest profile */
  stairCost?: number;
};

export type TravelEstimate = {
  distance: number;
  extraSeconds: number;
  fromLevel: number;
  toLevel: number;
  portalId?: string;
  kind?: PortalKind;
};

const INFINITE: TravelEstimate = {
  distance: Infinity,
  extraSeconds: Infinity,
  fromLevel: 0,
  toLevel: 0,
};

/** Cheap matrix estimate between two points, including a vertical transfer. */
export function estimateTravel(
  a: Vec2,
  aLevel: number,
  b: Vec2,
  bLevel: number,
  options: TravelOptions = {},
): TravelEstimate {
  const from = levelOf(aLevel);
  const to = levelOf(bLevel);
  if (from === to) {
    const distance = navAt(from).distance(a, b);
    return { distance, extraSeconds: 0, fromLevel: from, toLevel: to };
  }

  let best = INFINITE;
  let bestScore = Infinity;
  for (const portal of portals()) {
    if (options.liftOnly && !portal.accessible) continue;
    const forward = from === portal.fromLevel && to === portal.toLevel;
    const backward = from === portal.toLevel && to === portal.fromLevel;
    if (!forward && !backward) continue;
    const aAccess = backward ? portal.upper : portal.lower;
    const bAccess = backward ? portal.lower : portal.upper;
    const distance = navAt(from).distance(a, aAccess) + navAt(to).distance(bAccess, b);
    if (!Number.isFinite(distance)) continue;
    const stairCost = portal.kind === 'stairs' ? (options.stairCost ?? 1) : 1;
    const score = distance + portal.seconds * stairCost * WALK_SPEED;
    if (score < bestScore) {
      bestScore = score;
      best = {
        distance,
        extraSeconds: portal.seconds,
        fromLevel: from,
        toLevel: to,
        portalId: portal.id,
        kind: portal.kind,
      };
    }
  }
  return best;
}

export function travelSeconds(
  estimate: TravelEstimate,
  speed: number,
  options: TravelOptions = {},
): number {
  const stairCost = estimate.kind === 'stairs' ? (options.stairCost ?? 1) : 1;
  return estimate.distance / speed + estimate.extraSeconds * stairCost;
}

export type FloorRoute = {
  path: LevelPoint[];
  distance: number;
  extraSeconds: number;
  transfer: VerticalTransfer | null;
  fromLevel: number;
  toLevel: number;
};

const withLevel = (points: Vec2[], level: number): LevelPoint[] =>
  points.map((p) => ({ x: p.x, z: p.z, level }));

/** Full route between two floors, ready for the map and the 3D rail. */
export function routeBetween(
  a: Vec2,
  aLevel: number,
  b: Vec2,
  bLevel: number,
  options: TravelOptions = {},
): FloorRoute {
  const from = levelOf(aLevel);
  const to = levelOf(bLevel);
  if (from === to) {
    const path = navAt(from).findPath(a, b);
    return {
      path: withLevel(path, from),
      distance: navAt(from).pathLength(path),
      extraSeconds: 0,
      transfer: null,
      fromLevel: from,
      toLevel: to,
    };
  }

  const estimate = estimateTravel(a, from, b, to, options);
  const portal = portals().find((row) => row.id === estimate.portalId);
  if (!portal) {
    return {
      path: [{ ...a, level: from }, { ...b, level: to }],
      distance: estimate.distance,
      extraSeconds: estimate.extraSeconds,
      transfer: null,
      fromLevel: from,
      toLevel: to,
    };
  }

  const backward = from === portal.toLevel && to === portal.fromLevel;
  const aAccess = backward ? portal.upper : portal.lower;
  const bAccess = backward ? portal.lower : portal.upper;
  const pathA = navAt(from).findPath(a, aAccess);
  const pathB = navAt(to).findPath(bAccess, b);
  const path = [
    ...withLevel(pathA, from),
    { ...aAccess, level: from },
    { ...bAccess, level: to },
    ...withLevel(pathB, to),
  ];
  const deduped = dedupePath(path);
  const transfer: VerticalTransfer = {
    portalId: portal.id,
    kind: portal.kind,
    fromLevel: from,
    toLevel: to,
    lower: { ...portal.lower },
    upper: { ...portal.upper },
    seconds: portal.seconds,
  };
  return {
    path: deduped,
    distance: navAt(from).pathLength(pathA) + navAt(to).pathLength(pathB),
    extraSeconds: portal.seconds,
    transfer,
    fromLevel: from,
    toLevel: to,
  };
}

function dedupePath(points: LevelPoint[]): LevelPoint[] {
  const out: LevelPoint[] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (!last || last.level !== p.level || Math.hypot(last.x - p.x, last.z - p.z) > 0.015) out.push(p);
  }
  return out;
}

/** Filter a mixed-level path to one floor and produce an SVG path string. */
export function pathForLevel(points: LevelPoint[], level: number): LevelPoint[] {
  const out: LevelPoint[] = [];
  let run: LevelPoint[] = [];
  const flush = () => {
    if (run.length > 1) out.push(...run);
    run = [];
  };
  for (const point of points) {
    if (levelOf(point.level) === level) run.push(point);
    else flush();
  }
  flush();
  return out;
}
