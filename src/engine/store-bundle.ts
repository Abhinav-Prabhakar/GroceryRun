/**
 * Store bundles: the portable, versioned description of a supermarket.
 *
 * A bundle is plain JSON: levels, walls, fixtures, zones, stops, checkouts and
 * vertical circulation. `compileStore` turns one into the runtime a solver
 * needs (nav grids, stop lookup, portals). Meridian Market is itself a bundle,
 * built from the same layout module the 3D scene uses, so the demo and a
 * studio-authored store travel the same path.
 *
 * Pure data + geometry. No DOM, no Three.js.
 */
import { NavGrid, SHELL_BLOCKS } from './nav';
import { INVENTORY, ORIGINAL_STOP_IDS } from './inventory';
import {
  CHECKOUT_STOPS, STOPS, STORE_ID, STORE_NAME, STORE_SIZE, STORE_VERSION,
} from './stops';
import {
  CAFE_TABLES, CHECKOUT, DEPARTMENTS, FRONT, MEZZANINE, VERTICAL,
  buildMezzObstacles, buildObstacles,
} from '../world/layout';
import type { DepartmentId, PortalKind, StopDef } from './types';

export const BUNDLE_SCHEMA = 1;

export type Rect = { x0: number; x1: number; z0: number; z1: number };

export type FixtureKind =
  | 'gondola' | 'wall-case' | 'table' | 'counter' | 'checkout' | 'block' | 'portal';

export type BundleFixture = Rect & {
  id: string;
  kind: FixtureKind;
  height?: number;
  label?: string;
};

export type BundleZone = {
  id: string;
  label: string;
  departments: string[];
  level: number;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  tone?: string;
};

export type BundleLevel = {
  id: number;
  label: string;
  short: string;
  elevation: number;
  /** sales-floor rectangle, used for drawing and framing */
  outline: Rect;
  /** nav grid bounds and inset */
  walk: Rect & { inset: number };
  fixtures: BundleFixture[];
  /** shell and other blockers that are not editable fixtures */
  walls: Rect[];
};

export type BundleStop = StopDef & {
  categories?: string[];
};

export type BundlePortal = {
  id: string;
  label: string;
  short: string;
  kind: PortalKind;
  fromLevel: number;
  toLevel: number;
  lower: { x: number; z: number };
  upper: { x: number; z: number };
  seconds: number;
  accessible: boolean;
};

export type BundleUnderlay = {
  name: string;
  src: string;
  x: number;
  z: number;
  width: number;
  height: number;
  opacity: number;
};

export type StoreBundle = {
  schema: number;
  id: string;
  name: string;
  size: string;
  version: string;
  /** 'demo' is bundled, 'studio' is authored locally, 'captured' is from a real market */
  source: 'demo' | 'studio' | 'captured';
  entranceId: string;
  cartStopId?: string;
  basketStopId?: string;
  rendezvousCheckoutId?: string;
  levels: BundleLevel[];
  stops: BundleStop[];
  checkouts: BundleStop[];
  portals: BundlePortal[];
  zones: BundleZone[];
  categoryStops: Record<string, string>;
  itemStops: Record<string, string>;
  underlay?: BundleUnderlay | null;
  notes?: string;
};

export type CompiledStore = {
  bundle: StoreBundle;
  levels: { id: number; label: string; short: string; elevation: number }[];
  nav: Record<number, NavGrid>;
  stops: BundleStop[];
  checkouts: BundleStop[];
  portals: BundlePortal[];
  stopById: Map<string, BundleStop>;
  entrance: BundleStop;
  cartStop?: BundleStop;
  basketStop?: BundleStop;
  rendezvous: BundleStop;
  categoryStops: Record<string, string>;
  itemStops: Record<string, string>;
  bounds: Rect;
};

export type StoreIssue = {
  code: string;
  severity: 'error' | 'warning';
  message: string;
  ref?: string;
  level?: number;
  point?: { x: number; z: number };
};

export const DEPARTMENT_LABEL: Record<string, string> = {
  produce: 'Produce', bakery: 'Bakery', deli: 'Deli & Cheese', meat: 'Meat & Fish',
  dairy: 'Dairy', frozen: 'Frozen', wine: 'Beer & Wine', beauty: 'Health & Beauty',
  pharmacy: 'Pharmacy', aisles: 'Aisles', mezzanine: 'Mezzanine', checkout: 'Checkout',
  entrance: 'Entrance', cafe: 'Café',
};

const rects = (fixtures: BundleFixture[]): Rect[] =>
  fixtures.map(({ x0, x1, z0, z1 }) => ({ x0, x1, z0, z1 }));

export function bundleBounds(bundle: StoreBundle): Rect {
  const levels = bundle.levels;
  return {
    x0: Math.min(...levels.map((level) => level.outline.x0)),
    x1: Math.max(...levels.map((level) => level.outline.x1)),
    z0: Math.min(...levels.map((level) => level.outline.z0)),
    z1: Math.max(...levels.map((level) => level.outline.z1)),
  };
}

/** The runtime a store contributes to the engine. */
export function compileStore(bundle: StoreBundle): CompiledStore {
  const nav: Record<number, NavGrid> = {};
  for (const level of bundle.levels) {
    nav[level.id] = new NavGrid({
      x0: level.walk.x0,
      x1: level.walk.x1,
      z0: level.walk.z0,
      z1: level.walk.z1,
      inset: level.walk.inset,
      obstacles: [...level.walls, ...rects(level.fixtures)],
      shell: false,
    });
  }
  const stops = bundle.stops;
  const checkouts = bundle.checkouts;
  const stopById = new Map([...stops, ...checkouts].map((stop) => [stop.id, stop]));
  const entrance =
    stopById.get(bundle.entranceId) ??
    stops.find((stop) => stop.kind === 'entrance') ??
    stops[0];
  const cartStop =
    (bundle.cartStopId ? stopById.get(bundle.cartStopId) : undefined) ??
    stops.find((stop) => stop.kind === 'cart');
  const basketStop =
    (bundle.basketStopId ? stopById.get(bundle.basketStopId) : undefined) ??
    stops.filter((stop) => stop.kind === 'cart')[1] ??
    cartStop;
  const rendezvous =
    (bundle.rendezvousCheckoutId ? stopById.get(bundle.rendezvousCheckoutId) : undefined) ??
    checkouts[Math.min(2, checkouts.length - 1)] ??
    checkouts[0];

  return {
    bundle,
    levels: bundle.levels.map(({ id, label, short, elevation }) => ({ id, label, short, elevation })),
    nav,
    stops,
    checkouts,
    portals: bundle.portals,
    stopById,
    entrance,
    cartStop,
    basketStop,
    rendezvous,
    categoryStops: bundle.categoryStops,
    itemStops: bundle.itemStops,
    bounds: bundleBounds(bundle),
  };
}

// ---------------------------------------------------------------- active store

let ACTIVE: CompiledStore | null = null;

/** The store every solver call reads. Defaults to Meridian Market. */
export function activeStore(): CompiledStore {
  if (!ACTIVE) ACTIVE = compileStore(meridianBundle());
  return ACTIVE;
}

/** Install a bundle for this page. Rebind the catalogue to its shelves. */
export function useStore(bundle: StoreBundle): CompiledStore {
  const compiled = compileStore(bundle);
  ACTIVE = compiled;
  bindInventory(compiled);
  return compiled;
}

/** Back to the bundled demo store. */
export function useMeridian(): CompiledStore {
  ACTIVE = compileStore(meridianBundle());
  bindInventory(ACTIVE);
  return ACTIVE;
}

function bindInventory(store: CompiledStore) {
  const fallback =
    store.stops.find((stop) => stop.kind === 'shelf')?.id ??
    store.stops.find((stop) => stop.kind === 'produce')?.id ??
    store.stops[0]?.id;
  for (const item of INVENTORY) {
    const stopId = store.itemStops[item.id] ?? store.categoryStops[item.category] ?? fallback;
    if (stopId) item.stopId = stopId;
  }
}

// ---------------------------------------------------------------- validation

const inside = (rect: Rect, x: number, z: number, pad = 0) =>
  x >= rect.x0 - pad && x <= rect.x1 + pad && z >= rect.z0 - pad && z <= rect.z1 + pad;

const overlaps = (a: Rect, b: Rect) =>
  a.x0 < b.x1 - 0.02 && a.x1 > b.x0 + 0.02 && a.z0 < b.z1 - 0.02 && a.z1 > b.z0 + 0.02;

function levelDistance(
  store: CompiledStore,
  from: { x: number; z: number },
  fromLevel: number,
  to: { x: number; z: number },
  toLevel: number,
  liftOnly = false,
): number {
  if (fromLevel === toLevel) return store.nav[fromLevel]?.distance(from, to) ?? Infinity;
  let best = Infinity;
  for (const portal of store.portals) {
    if (liftOnly && !portal.accessible) continue;
    const forward = fromLevel === portal.fromLevel && toLevel === portal.toLevel;
    const backward = fromLevel === portal.toLevel && toLevel === portal.fromLevel;
    if (!forward && !backward) continue;
    const a = backward ? portal.upper : portal.lower;
    const b = backward ? portal.lower : portal.upper;
    const distance =
      (store.nav[fromLevel]?.distance(from, a) ?? Infinity) +
      (store.nav[toLevel]?.distance(b, to) ?? Infinity);
    if (distance < best) best = distance;
  }
  return best;
}

/** Check a bundle before it is saved, published or routed. */
export function validateStore(bundle: StoreBundle): StoreIssue[] {
  const issues: StoreIssue[] = [];
  const add = (
    code: string, severity: StoreIssue['severity'], message: string,
    extra: Omit<StoreIssue, 'code' | 'severity' | 'message'> = {},
  ) => issues.push({ code, severity, message, ...extra });

  if (bundle.schema !== BUNDLE_SCHEMA) {
    add('schema', 'error', `Bundle schema ${bundle.schema} is not ${BUNDLE_SCHEMA}. Export it again from this build.`);
  }
  if (!bundle.id.trim()) add('id', 'error', 'Give the store an id before publishing.');
  if (!bundle.name.trim()) add('id', 'error', 'Give the store a name.');
  if (!bundle.levels.length) add('levels', 'error', 'A store needs at least one sales floor.');

  const levelIds = new Set(bundle.levels.map((level) => level.id));
  if (levelIds.size !== bundle.levels.length) add('levels', 'error', 'Two levels share the same id.');
  if (levelIds.size > 1 && !bundle.portals.length) {
    add('portal', 'error', 'A two-level store needs a lift or a staircase.');
  }
  const compiled = compileStore(bundle);
  for (const portal of bundle.portals) {
    if (!levelIds.has(portal.fromLevel) || !levelIds.has(portal.toLevel)) {
      add('portal-level', 'error', `${portal.label} connects a level that does not exist.`, { ref: portal.id });
    }
    for (const [side, point, level] of [
      ['lower', portal.lower, portal.fromLevel],
      ['upper', portal.upper, portal.toLevel],
    ] as const) {
      const nav = compiled.nav[level];
      if (!nav) continue;
      const cell = nav.nearestCell(point.x, point.z);
      const centre = nav.centreFor(cell);
      if (Math.hypot(centre.x - point.x, centre.z - point.z) > 0.8) {
        add('portal-walk', 'error', `${portal.label}: the ${side} landing is not on the walkable floor.`, {
          ref: portal.id, level, point,
        });
      }
    }
  }

  const stops = [...bundle.stops, ...bundle.checkouts];
  const seen = new Set<string>();
  for (const stop of stops) {
    if (seen.has(stop.id)) {
      add('stop-id', 'error', `Two stops share the id “${stop.id}”.`, { ref: stop.id, level: stop.level ?? 0 });
    }
    seen.add(stop.id);
    const level = stop.level ?? 0;
    if (!levelIds.has(level)) {
      add('stop-level', 'error', `${stop.name} sits on level ${level}, which does not exist.`, { ref: stop.id });
      continue;
    }
    const floor = bundle.levels.find((row) => row.id === level)!;
    if (!inside(floor.outline, stop.x, stop.z, 0.1)) {
      add('stop-outline', 'error', `${stop.name} is outside the sales floor.`, {
        ref: stop.id, level, point: { x: stop.x, z: stop.z },
      });
    }
  }
  if (!bundle.stops.some((stop) => stop.kind === 'entrance') && !bundle.entranceId) {
    add('entrance', 'error', 'Place an entrance before routing a list. This is where every run starts.');
  }
  if (!bundle.checkouts.length) {
    add('checkout', 'error', 'Place at least one checkout. The route needs somewhere to finish.');
  }
  if (bundle.rendezvousCheckoutId && !bundle.checkouts.some((c) => c.id === bundle.rendezvousCheckoutId)) {
    add('rendezvous', 'warning', 'The rendezvous lane is not a checkout in this store.');
  }

  const dupFixture = new Set<string>();
  for (const level of bundle.levels) {
    for (const fixture of level.fixtures) {
      if (dupFixture.has(fixture.id)) {
        add('fixture-id', 'error', `Two fixtures share the id “${fixture.id}”.`, { ref: fixture.id, level: level.id });
      }
      dupFixture.add(fixture.id);
      if (!inside(level.outline, (fixture.x0 + fixture.x1) / 2, (fixture.z0 + fixture.z1) / 2, 0.6)) {
        add('fixture-outline', 'warning', `${fixture.label ?? fixture.id} hangs outside the floor.`, {
          ref: fixture.id, level: level.id, point: { x: (fixture.x0 + fixture.x1) / 2, z: (fixture.z0 + fixture.z1) / 2 },
        });
      }
      const stopsInside = stops.filter((stop) => (stop.level ?? 0) === level.id && inside(fixture, stop.x, stop.z, 0.04));
      for (const stop of stopsInside) {
        add('stop-in-fixture', 'error', `${stop.name} is inside ${fixture.label ?? fixture.id}.`, {
          ref: stop.id, level: level.id, point: { x: stop.x, z: stop.z },
        });
      }
    }
    for (let i = 0; i < level.fixtures.length; i++) {
      for (let j = i + 1; j < level.fixtures.length; j++) {
        const a = level.fixtures[i];
        const b = level.fixtures[j];
        if (overlaps(a, b)) {
          add('fixture-overlap', 'warning', `${a.label ?? a.id} overlaps ${b.label ?? b.id}.`, {
            ref: a.id, level: level.id, point: { x: (a.x0 + b.x0) / 2, z: (a.z0 + b.z0) / 2 },
          });
        }
      }
    }
  }

  for (const door of [compiled.entrance, compiled.cartStop, compiled.basketStop].filter(Boolean) as BundleStop[]) {
    const nav = compiled.nav[door.level ?? 0];
    if (!nav) continue;
    const cell = nav.nearestCell(door.x, door.z);
    const centre = nav.centreFor(cell);
    if (Math.hypot(centre.x - door.x, centre.z - door.z) > 0.9) {
      add('door-walk', 'error', `${door.name} is not on walkable floor.`, {
        ref: door.id, level: door.level ?? 0, point: { x: door.x, z: door.z },
      });
    }
  }
  if (compiled.entrance) {
    for (const stop of stops) {
      if (stop.id === compiled.entrance.id) continue;
      const distance = levelDistance(compiled, compiled.entrance, compiled.entrance.level ?? 0, stop, stop.level ?? 0);
      if (!Number.isFinite(distance) || distance > 400) {
        add('stop-unreachable', 'error', `${stop.name} cannot be reached from the entrance.`, {
          ref: stop.id, level: stop.level ?? 0, point: { x: stop.x, z: stop.z },
        });
      }
    }
  }

  const categoryUse = new Map<string, number>();
  for (const item of INVENTORY) {
    if (bundle.itemStops[item.id]) continue;
    categoryUse.set(item.category, (categoryUse.get(item.category) ?? 0) + 1);
  }
  const mappedCategories = [...categoryUse.keys()].filter((category) => bundle.categoryStops[category]).length;
  if (categoryUse.size && mappedCategories === 0) {
    add('category', 'warning', `No category is mapped yet: all ${categoryUse.size} fall back to the first shelf. Open List coverage to place them.`);
  }
  for (const [category, count] of categoryUse) {
    const stopId = bundle.categoryStops[category];
    if (!stopId) {
      if (mappedCategories > 0) {
        add('category', 'warning', `${count} ${category.replace(/-/g, ' ')} lines have no shelf in this store.`, {
          ref: category,
        });
      }
      continue;
    }
    const stop = compiled.stopById.get(stopId);
    if (!stop) {
      add('category-stop', 'error', `“${category}” points at “${stopId}”, which is not a stop.`, { ref: category });
    } else {
      const distance = levelDistance(compiled, compiled.entrance, compiled.entrance.level ?? 0, stop, stop.level ?? 0);
      if (!Number.isFinite(distance) || distance > 400) {
        add('category-unreachable', 'error', `“${category}” lands on ${stop.name}, which cannot be reached.`, {
          ref: stop.id, level: stop.level ?? 0, point: { x: stop.x, z: stop.z },
        });
      }
    }
  }

  if (bundle.levels.length > 1) {
    for (const level of bundle.levels) {
      const hasStop = stops.some((stop) => (stop.level ?? 0) === level.id);
      if (!hasStop) continue;
      const portal = bundle.portals.some((row) => row.fromLevel === level.id || row.toLevel === level.id);
      if (!portal) add('level-portal', 'error', `${level.label} has stops but no way up or down.`, { level: level.id });
    }
  }

  return issues;
}

// ---------------------------------------------------------------- Meridian

function fixtureKind(tag: string): FixtureKind {
  if (tag.startsWith('gondola')) return 'gondola';
  if (tag.includes('checkout') || tag.startsWith('self')) return 'checkout';
  if (tag.includes('counter') || tag === 'service-desk' || tag === 'cafe-bar') return 'counter';
  if (tag.includes('wall') || tag.includes('cases')) return 'wall-case';
  if (tag.includes('table') || tag.includes('produce') || tag.includes('promo') || tag.includes('crate')) return 'table';
  if (tag.includes('stair') || tag.includes('lift')) return 'portal';
  return 'block';
}

const titleCase = (tag: string) =>
  tag.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

function fixtureFrom(obstacle: { x0: number; x1: number; z0: number; z1: number; h: number; tag: string }, index: number, level: number): BundleFixture {
  return {
    id: `${level ? 'mezz-' : ''}${obstacle.tag}${index ? `-${index}` : ''}`,
    x0: obstacle.x0, x1: obstacle.x1, z0: obstacle.z0, z1: obstacle.z1,
    height: obstacle.h,
    kind: fixtureKind(obstacle.tag),
    label: titleCase(obstacle.tag),
  };
}

/** Meridian Market expressed as a bundle, generated from the live layout. */
export function meridianBundle(): StoreBundle {
  const groundFixtures = buildObstacles().map((row, index) => fixtureFrom(row, index, 0));
  const mezzFixtures = buildMezzObstacles().map((row, index) => fixtureFrom(row, index, 1));

  const zones: BundleZone[] = [
    { id: 'z-frozen', label: 'Frozen', departments: ['frozen'], level: 0, x0: -19.5, x1: -11.2, z0: -12.1, z1: -8.0, tone: 'frost' },
    { id: 'z-dairy', label: 'Dairy', departments: ['dairy'], level: 0, x0: -10.2, x1: 0.6, z0: -12.1, z1: -8.0, tone: 'milk' },
    { id: 'z-meat', label: 'Meat & Fish', departments: ['meat'], level: 0, x0: 2.0, x1: 11.6, z0: -12.1, z1: -8.0, tone: 'meat' },
    { id: 'z-deli', label: 'Deli & Cheese', departments: ['deli'], level: 0, x0: 12.2, x1: 19.5, z0: -12.1, z1: -8.0, tone: 'deli' },
    { id: 'z-produce', label: 'Produce', departments: ['produce'], level: 0, x0: FRONT.produceX0, x1: FRONT.produceX1, z0: FRONT.produceZ0, z1: FRONT.produceZ1, tone: 'leaf' },
    { id: 'z-bakery', label: 'Bakery', departments: ['bakery'], level: 0, x0: FRONT.bakeryX0, x1: FRONT.bakeryX1, z0: FRONT.bakeryZ0, z1: FRONT.bakeryZ1, tone: 'wheat' },
    { id: 'z-cafe', label: 'Café', departments: ['cafe'], level: 0, x0: FRONT.cafeX0, x1: FRONT.cafeX1, z0: FRONT.cafeZ0, z1: FRONT.cafeZ1, tone: 'wheat' },
    { id: 'z-aisles', label: 'The aisles', departments: ['aisles'], level: 0, x0: -15.2, x1: 15.2, z0: -7.5, z1: 3.5, tone: 'aisle' },
    { id: 'z-checkout', label: 'Checkout', departments: ['checkout'], level: 0, x0: CHECKOUT.lanes[0] - 1.5, x1: CHECKOUT.selfX[3] + 1.5, z0: 4.0, z1: 7.6, tone: 'checkout' },
    { id: 'z-mezz', label: 'Mezzanine · bulk', departments: ['mezzanine'], level: 1, x0: MEZZANINE.x0 + 0.2, x1: MEZZANINE.x1 - 0.2, z0: MEZZANINE.z0 + 0.2, z1: MEZZANINE.z1 - 0.2, tone: 'aisle' },
  ];

  const categoryStops: Record<string, string> = {
    cereal: 'aisle-cereal', snacks: 'aisle-snacks', beverages: 'beer-wine', canned: 'aisle-canned',
    'pasta-rice': 'aisle-pasta', 'sauces-oils': 'aisle-sauces', baking: 'aisle-baking',
    'coffee-tea': 'aisle-coffee', dairy: 'dairy', frozen: 'frozen', household: 'mezz-home',
    'personal-care': 'aisle-personal', pet: 'mezz-pet', baby: 'aisle-baby',
    international: 'aisle-international', candy: 'aisle-candy', condiments: 'aisle-condiments',
    'paper-goods': 'mezz-paper', produce: 'produce-fruit', bakery: 'bakery', deli: 'deli',
    cheese: 'cheese', meat: 'meat', wine: 'beer-wine', beer: 'beer-wine', pharmacy: 'pharmacy',
  };

  const stops: BundleStop[] = STOPS.map((stop) => ({
    ...stop,
    categories: Object.entries(categoryStops).filter(([, id]) => id === stop.id).map(([category]) => category),
  }));
  const checkouts: BundleStop[] = CHECKOUT_STOPS.map((stop) => ({ ...stop }));

  return {
    schema: BUNDLE_SCHEMA,
    id: STORE_ID,
    name: STORE_NAME,
    size: STORE_SIZE,
    version: STORE_VERSION,
    source: 'demo',
    entranceId: 'entrance',
    cartStopId: 'carts',
    basketStopId: 'baskets',
    rendezvousCheckoutId: 'checkout-2',
    levels: [
      {
        id: 0, label: 'Ground floor', short: 'Ground', elevation: 0,
        outline: { x0: -20, x1: 20, z0: -14, z1: 14 },
        walk: { x0: -19.7, x1: 19.7, z0: -13.75, z1: 13.75, inset: 0.06 },
        fixtures: groundFixtures,
        walls: SHELL_BLOCKS.map((row) => ({ ...row })),
      },
      {
        id: 1, label: 'Mezzanine', short: 'Mezzanine', elevation: MEZZANINE.deckY,
        outline: { x0: MEZZANINE.x0, x1: MEZZANINE.x1, z0: MEZZANINE.z0, z1: MEZZANINE.z1 },
        walk: { x0: MEZZANINE.x0, x1: MEZZANINE.x1, z0: MEZZANINE.z0, z1: MEZZANINE.z1, inset: 0.15 },
        fixtures: mezzFixtures,
        walls: [],
      },
    ],
    stops,
    checkouts,
    portals: [
      {
        id: 'lift', label: 'Passenger lift', short: 'Lift', kind: 'lift',
        fromLevel: 0, toLevel: 1,
        lower: { ...VERTICAL.lift.lower }, upper: { ...VERTICAL.lift.upper },
        seconds: VERTICAL.lift.seconds, accessible: true,
      },
      {
        id: 'stairs', label: 'Mezzanine stairs', short: 'Stairs', kind: 'stairs',
        fromLevel: 0, toLevel: 1,
        lower: { ...VERTICAL.stairs.lower }, upper: { ...VERTICAL.stairs.upper },
        seconds: VERTICAL.stairs.seconds, accessible: false,
      },
    ],
    zones,
    categoryStops,
    itemStops: { ...ORIGINAL_STOP_IDS },
    underlay: null,
    notes: 'The 40 × 28 m demo store. One mezzanine over the rear-east, reached by a switchback stair or an adjacent lift.',
  };
}

// ---------------------------------------------------------------- Lakeview

const lv = (x0: number, x1: number, z0: number, z1: number) => ({ x0, x1, z0, z1 });

const shelf = (
  id: string, name: string, short: string, zone: DepartmentId, zoneLabel: string,
  x: number, z: number, categories: string[], aisle?: number, shelfName?: string,
): BundleStop => ({
  id, name, short, zone, zoneLabel, aisle, side: 'centre', shelf: shelfName,
  x, z, kind: 'shelf', dwell: 9, categories,
});

/**
 * Lakeview Grocers — the studio's own demo market. 24 × 18 m, a small
 * mezzanine for paper and pet, four gondola runs, a produce hall and a
 * bakery on the east front. Every coordinate is editable in Store Studio.
 */
export function lakeviewBundle(): StoreBundle {
  const groundFixtures: BundleFixture[] = [
    // four gondola runs, north ends clear for the rear cross-aisle
    { id: 'g1', kind: 'gondola', x0: -8.05, x1: -6.95, z0: -5.4, z1: 2.2, height: 1.9, label: 'Aisle 1 · gondola' },
    { id: 'g2', kind: 'gondola', x0: -4.55, x1: -3.45, z0: -5.4, z1: 2.2, height: 1.9, label: 'Aisle 2 · gondola' },
    { id: 'g3', kind: 'gondola', x0: -1.05, x1: 0.05, z0: -5.4, z1: 2.2, height: 1.9, label: 'Aisle 3 · gondola' },
    { id: 'g4', kind: 'gondola', x0: 2.45, x1: 3.55, z0: -5.4, z1: 2.2, height: 1.9, label: 'Aisle 4 · gondola' },
    // rear wall cases: frozen, dairy, meat, deli
    { id: 'north-west', kind: 'wall-case', x0: -11.6, x1: -6.2, z0: -9.0, z1: -7.55, height: 2.3, label: 'Frozen cases' },
    { id: 'north-mid', kind: 'wall-case', x0: -5.6, x1: 0.4, z0: -9.0, z1: -7.55, height: 2.3, label: 'Dairy wall' },
    { id: 'north-meat', kind: 'wall-case', x0: 6.4, x1: 8.75, z0: -9.0, z1: -7.55, height: 2.3, label: 'Meat & fish counter' },
    { id: 'north-deli', kind: 'wall-case', x0: 9.2, x1: 11.6, z0: -9.0, z1: -7.55, height: 2.3, label: 'Deli & cheese' },
    // side walls
    { id: 'west-wine', kind: 'wall-case', x0: -11.9, x1: -10.8, z0: -6.4, z1: 2.2, height: 2.35, label: 'Beer & wine' },
    { id: 'east-beauty', kind: 'wall-case', x0: 10.8, x1: 11.9, z0: -6.2, z1: 2.2, height: 2.35, label: 'Health & beauty' },
    // produce tables
    { id: 'produce-1', kind: 'table', x0: -10.6, x1: -8.0, z0: 4.9, z1: 6.3, height: 0.92, label: 'Fruit tables' },
    { id: 'produce-2', kind: 'table', x0: -7.3, x1: -5.1, z0: 5.4, z1: 6.8, height: 0.92, label: 'Vegetable tables' },
    { id: 'produce-3', kind: 'table', x0: -10.6, x1: -8.2, z0: 7.5, z1: 8.7, height: 0.92, label: 'Herb crates' },
    { id: 'floral', kind: 'table', x0: -2.45, x1: -1.35, z0: 7.55, z1: 8.65, height: 1.1, label: 'Flowers' },
    // bakery, east front
    { id: 'bakery-wall', kind: 'wall-case', x0: 5.2, x1: 10.6, z0: 4.95, z1: 5.55, height: 2.1, label: 'Bread wall' },
    { id: 'bakery-counter', kind: 'counter', x0: 5.2, x1: 10.6, z0: 6.6, z1: 7.5, height: 1.5, label: 'Bakery counter' },
    // service desk / pharmacy
    { id: 'service-desk', kind: 'counter', x0: 9.7, x1: 11.4, z0: 2.8, z1: 3.7, height: 1.4, label: 'Pharmacy desk' },
    // checkouts
    { id: 'lane-1', kind: 'checkout', x0: -7.25, x1: -6.35, z0: 4.1, z1: 5.0, height: 1.1, label: 'Lane 1 belt' },
    { id: 'lane-2', kind: 'checkout', x0: -4.85, x1: -3.95, z0: 4.1, z1: 5.0, height: 1.1, label: 'Lane 2 belt' },
    { id: 'lane-3', kind: 'checkout', x0: -2.45, x1: -1.55, z0: 4.1, z1: 5.0, height: 1.1, label: 'Lane 3 belt' },
    { id: 'self-1', kind: 'checkout', x0: -0.05, x1: 0.85, z0: 4.15, z1: 5.0, height: 1.8, label: 'Self checkout 1' },
    { id: 'self-2', kind: 'checkout', x0: 1.75, x1: 2.65, z0: 4.15, z1: 5.0, height: 1.8, label: 'Self checkout 2' },
    // cart corrals
    { id: 'cart-corral', kind: 'block', x0: -5.6, x1: -3.4, z0: 8.1, z1: 8.9, height: 1.0, label: 'Cart corral' },
    { id: 'basket-stack', kind: 'block', x0: 3.1, x1: 3.8, z0: 8.2, z1: 8.8, height: 0.7, label: 'Basket stack' },
    // stair and lift cores
    { id: 'stair-core', kind: 'portal', x0: 2.3, x1: 4.3, z0: -8.7, z1: -6.4, height: 4.1, label: 'Stairs' },
    { id: 'lift-core', kind: 'portal', x0: 4.9, x1: 6.2, z0: -8.7, z1: -7.2, height: 4.1, label: 'Lift' },
  ];

  const mezzFixtures: BundleFixture[] = [
    { id: 'm-stair', kind: 'portal', x0: 2.3, x1: 4.3, z0: -8.7, z1: -6.4, height: 1.05, label: 'Stair void' },
    { id: 'm-lift', kind: 'portal', x0: 4.9, x1: 6.2, z0: -8.7, z1: -7.2, height: 1.05, label: 'Lift void' },
    { id: 'm-paper', kind: 'gondola', x0: 6.6, x1: 8.9, z0: -8.5, z1: -7.7, height: 1.7, label: 'Paper & bulk' },
    { id: 'm-pet', kind: 'gondola', x0: 9.2, x1: 10.7, z0: -8.5, z1: -7.7, height: 1.5, label: 'Pet & garden' },
  ];

  const stops: BundleStop[] = [
    {
      id: 'entrance', name: 'The doors', short: 'Entrance', zone: 'entrance', zoneLabel: 'Entrance',
      x: 0, z: 8.95, kind: 'entrance', dwell: 4,
    },
    {
      id: 'carts', name: 'Cart corral', short: 'Carts', zone: 'entrance', zoneLabel: 'Entrance',
      x: -4.5, z: 7.55, kind: 'cart', dwell: 16, shelf: 'West of the doors',
    },
    {
      id: 'baskets', name: 'Basket stack', short: 'Baskets', zone: 'entrance', zoneLabel: 'Entrance',
      x: 3.45, z: 7.6, kind: 'cart', dwell: 10, shelf: 'East of the doors',
    },
    {
      id: 'produce-fruit', name: 'Produce · fruit tables', short: 'Fruit', zone: 'produce', zoneLabel: 'Produce',
      x: -9.3, z: 7.15, kind: 'produce', dwell: 11, categories: ['produce'], shelf: 'Fruit tables · west front',
    },
    {
      id: 'produce-veg', name: 'Produce · west tables', short: 'Vegetables', zone: 'produce', zoneLabel: 'Produce',
      x: -5.9, z: 7.5, kind: 'produce', dwell: 11, categories: ['produce'], shelf: 'West vegetable tables',
    },
    {
      id: 'produce-herbs', name: 'Produce · herbs & greens', short: 'Herbs', zone: 'produce', zoneLabel: 'Produce',
      x: -3.5, z: 7.1, kind: 'produce', dwell: 9, categories: ['produce'], shelf: 'Herb crates · centre front',
    },
    {
      id: 'bakery', name: 'Bakery · bread wall', short: 'Bakery', zone: 'bakery', zoneLabel: 'Bakery',
      x: 10.6, z: 6.05, kind: 'shelf', dwell: 11, categories: ['bakery'], shelf: 'Bread wall · east front',
    },
    {
      id: 'frozen', name: 'Frozen cases', short: 'Frozen', zone: 'frozen', zoneLabel: 'Frozen',
      x: -8.9, z: -6.65, kind: 'shelf', dwell: 9, categories: ['frozen'], shelf: 'North wall · west end',
    },
    {
      id: 'dairy', name: 'Dairy wall', short: 'Dairy', zone: 'dairy', zoneLabel: 'Dairy',
      x: -2.6, z: -6.65, kind: 'shelf', dwell: 9, categories: ['dairy'], shelf: 'North wall · centre',
    },
    {
      id: 'meat', name: 'Meat & seafood', short: 'Meat', zone: 'meat', zoneLabel: 'Meat & Fish',
      x: 7.55, z: -6.65, kind: 'service', dwell: 22, serviceWait: 120, service: 'Meat counter', categories: ['meat'], shelf: 'North counter · meat bay',
    },
    {
      id: 'deli', name: 'Deli counter', short: 'Deli', zone: 'deli', zoneLabel: 'Deli & Cheese',
      x: 9.55, z: -6.65, kind: 'service', dwell: 24, serviceWait: 150, service: 'Deli counter', categories: ['deli'], shelf: 'North counter · deli bay',
    },
    {
      id: 'cheese', name: 'Cheese & charcuterie', short: 'Cheese', zone: 'deli', zoneLabel: 'Deli & Cheese',
      x: 10.95, z: -6.65, kind: 'service', dwell: 20, serviceWait: 90, service: 'Cheese counter', categories: ['cheese'], shelf: 'North counter · cheese bay',
    },
    {
      id: 'wine', name: 'Beer & wine wall', short: 'Beer & Wine', zone: 'wine', zoneLabel: 'Beer & Wine',
      x: -9.85, z: -2.0, kind: 'shelf', dwell: 10, categories: ['wine', 'beer', 'beverages'], shelf: 'West wall · beer & wine',
    },
    {
      id: 'beauty', name: 'Health & beauty', short: 'Health & Beauty', zone: 'beauty', zoneLabel: 'Health & Beauty',
      x: 9.85, z: -1.4, kind: 'shelf', dwell: 9, categories: ['personal-care', 'baby'], shelf: 'East wall · health & beauty',
    },
    {
      id: 'pharmacy', name: 'Pharmacy counter', short: 'Pharmacy', zone: 'pharmacy', zoneLabel: 'Pharmacy',
      x: 9.35, z: 2.25, kind: 'service', dwell: 24, serviceWait: 120, service: 'Pharmacy', categories: ['pharmacy'], shelf: 'East desk · near the bakery',
    },
    // aisle faces
    shelf('aisle-cereal', 'Cereal & breakfast', 'Cereal', 'aisles', 'Aisle 1', -8.45, -3.2, ['cereal', 'coffee-tea', 'baking'], 1, 'Aisle 1 · west face'),
    shelf('aisle-snacks', 'Snacks & candy', 'Snacks', 'aisles', 'Aisle 1', -6.55, 0.2, ['snacks', 'candy', 'condiments'], 1, 'Aisle 1 · east face'),
    shelf('aisle-pasta', 'Pasta, rice & sauces', 'Pasta & Rice', 'aisles', 'Aisle 2', -4.95, -3.2, ['pasta-rice', 'sauces-oils', 'canned'], 2, 'Aisle 2 · west face'),
    shelf('aisle-home', 'Household & international', 'Household', 'aisles', 'Aisle 3', -3.05, 0.2, ['household', 'international'], 3, 'Aisle 3 · east face'),
    shelf('aisle-care', 'Health & personal care', 'Personal Care', 'aisles', 'Aisle 4', -1.45, -3.2, ['personal-care'], 4, 'Aisle 4 · west face'),
    // mezzanine
    {
      id: 'mezz-paper', name: 'Mezzanine · paper & bulk', short: 'Paper & Bulk', zone: 'mezzanine', zoneLabel: 'Mezzanine',
      level: 1, x: 7.75, z: -6.65, kind: 'shelf', dwell: 10, categories: ['paper-goods'], shelf: 'Mezzanine · paper aisle',
    },
    {
      id: 'mezz-pet', name: 'Mezzanine · pet & garden', short: 'Pet & Garden', zone: 'mezzanine', zoneLabel: 'Mezzanine',
      level: 1, x: 9.95, z: -6.65, kind: 'shelf', dwell: 10, categories: ['pet'], shelf: 'Mezzanine · east island',
    },
  ];

  const checkouts: BundleStop[] = [
    ...[-6.8, -4.4, -2.0].map((x, index) => ({
      id: `checkout-${index}`,
      name: `Checkout · lane ${index + 1}`,
      short: `Lane ${index + 1}`,
      zone: 'checkout' as const,
      zoneLabel: 'Checkout',
      side: 'south' as const,
      shelf: 'Belt lane · queue from the south',
      x, z: 3.55, kind: 'checkout' as const, dwell: 85,
      serviceWait: 45 + index * 15, service: `Lane ${index + 1}`,
    })),
    ...[0.4, 2.2].map((x, index) => ({
      id: `self-${index}`,
      name: `Self-checkout ${index + 1}`,
      short: `Self ${index + 1}`,
      zone: 'checkout' as const,
      zoneLabel: 'Checkout',
      side: 'south' as const,
      shelf: 'Self-serve pod',
      x, z: 3.55, kind: 'checkout' as const, dwell: 95,
      serviceWait: 25, service: `Self-checkout ${index + 1}`,
    })),
  ];

  const categoryStops: Record<string, string> = {
    produce: 'produce-fruit', bakery: 'bakery', deli: 'deli', cheese: 'cheese', meat: 'meat',
    wine: 'wine', beer: 'wine', beverages: 'wine', pharmacy: 'pharmacy',
    'personal-care': 'beauty', baby: 'beauty',
    cereal: 'aisle-cereal', 'coffee-tea': 'aisle-cereal', baking: 'aisle-cereal',
    snacks: 'aisle-snacks', candy: 'aisle-snacks', condiments: 'aisle-snacks',
    'pasta-rice': 'aisle-pasta', 'sauces-oils': 'aisle-pasta', canned: 'aisle-pasta',
    household: 'aisle-home', international: 'aisle-home',
    'paper-goods': 'mezz-paper', pet: 'mezz-pet',
    dairy: 'dairy', frozen: 'frozen',
  };

  return {
    schema: BUNDLE_SCHEMA,
    id: 'lakeview-grocers',
    name: 'Lakeview Grocers',
    size: '24 × 18 m · two levels',
    version: '1.0.0',
    source: 'studio',
    entranceId: 'entrance',
    cartStopId: 'carts',
    basketStopId: 'baskets',
    rendezvousCheckoutId: 'checkout-1',
    levels: [
      {
        id: 0, label: 'Ground floor', short: 'Ground', elevation: 0,
        outline: { x0: -12, x1: 12, z0: -9, z1: 9 },
        walk: { x0: -11.7, x1: 11.7, z0: -8.75, z1: 8.75, inset: 0.06 },
        fixtures: groundFixtures,
        walls: [
          lv(-12.4, -11.82, -9.2, 9.2),
          lv(11.82, 12.4, -9.2, 9.2),
          lv(-12.4, 12.4, -9.2, -8.98),
          lv(-12.4, -2.2, 8.78, 9.4),
          lv(2.2, 12.4, 8.78, 9.4),
          lv(-2.55, -2.12, 7.28, 9.1),
          lv(2.12, 2.55, 7.28, 9.1),
        ],
      },
      {
        id: 1, label: 'Mezzanine', short: 'Mezzanine', elevation: 4.1,
        outline: { x0: 2, x1: 11, z0: -8.9, z1: -4.6 },
        walk: { x0: 2.05, x1: 10.95, z0: -8.85, z1: -4.65, inset: 0.22 },
        fixtures: mezzFixtures,
        walls: [],
      },
    ],
    stops,
    checkouts,
    portals: [
      {
        id: 'stairs', label: 'Mezzanine stairs', short: 'Stairs', kind: 'stairs',
        fromLevel: 0, toLevel: 1, lower: { x: 3.3, z: -5.95 }, upper: { x: 3.3, z: -5.55 },
        seconds: 30, accessible: false,
      },
      {
        id: 'lift', label: 'Passenger lift', short: 'Lift', kind: 'lift',
        fromLevel: 0, toLevel: 1, lower: { x: 5.55, z: -6.75 }, upper: { x: 5.55, z: -6.75 },
        seconds: 44, accessible: true,
      },
    ],
    zones: [
      { id: 'z-produce', label: 'Produce', departments: ['produce'], level: 0, x0: -11.4, x1: -2.4, z0: 4.4, z1: 8.9, tone: 'leaf' },
      { id: 'z-bakery', label: 'Bakery', departments: ['bakery'], level: 0, x0: 4.8, x1: 11.2, z0: 4.4, z1: 8.0, tone: 'wheat' },
      { id: 'z-frozen', label: 'Frozen', departments: ['frozen'], level: 0, x0: -11.7, x1: -6.1, z0: -9.0, z1: -7.2, tone: 'frost' },
      { id: 'z-dairy', label: 'Dairy', departments: ['dairy'], level: 0, x0: -5.7, x1: 0.5, z0: -9.0, z1: -7.2, tone: 'milk' },
      { id: 'z-fresh', label: 'Meat & deli', departments: ['meat', 'deli'], level: 0, x0: 1.4, x1: 11.7, z0: -9.0, z1: -7.2, tone: 'meat' },
      { id: 'z-aisles', label: 'Aisles 1–4', departments: ['aisles'], level: 0, x0: -9.0, x1: 4.4, z0: -5.6, z1: 2.4, tone: 'aisle' },
      { id: 'z-checkout', label: 'Checkout', departments: ['checkout'], level: 0, x0: -7.7, x1: 3.1, z0: 3.0, z1: 5.5, tone: 'checkout' },
      { id: 'z-mezz', label: 'Paper & pet', departments: ['mezzanine'], level: 1, x0: 2.2, x1: 10.8, z0: -8.8, z1: -4.8, tone: 'aisle' },
    ],
    categoryStops,
    itemStops: {},
    underlay: null,
    notes: 'A compact two-level neighbourhood market, authored in Store Studio. Not a captured store yet: geometry and departments are demo data.',
  };
}

// ---------------------------------------------------------------- helpers

/** Every catalogue category, with the stop a bundle maps it to. */
export function categoryCoverage(bundle: StoreBundle): { category: string; count: number; stopId: string | null }[] {
  const counts = new Map<string, number>();
  for (const item of INVENTORY) counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  return [...counts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, count]) => ({ category, count, stopId: bundle.categoryStops[category] ?? null }));
}

export const SAMPLE_STUDIO_LIST = `milk, eggs, sourdough, 2 onions, garlic, 4 bananas,
avocados, cherry tomatoes, chicken breast, salmon,
frozen peas, ice cream, coffee, olive oil, pasta,
tomato sauce, cheddar, yoghurt, butter, dark chocolate,
sparkling water, laundry detergent, toilet paper`;
