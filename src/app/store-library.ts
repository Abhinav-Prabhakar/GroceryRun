/**
 * Local store library shared by Store Studio and the planner.
 * Bundles live in localStorage; the published id decides which store the
 * planner boots into. No server, no account.
 */
import {
  BUNDLE_SCHEMA, activeStore, lakeviewBundle, meridianBundle, useMeridian, useStore,
  type BundleStop, type StoreBundle,
} from '../engine/store-bundle';

export const LIBRARY_KEY = 'groceryrun:studio:v1';
export const PUBLISHED_KEY = 'groceryrun:store:v1';
const LIBRARY_VERSION = 1;

export type StoreLibrary = {
  version: number;
  bundles: StoreBundle[];
  updatedAt: number;
};

export function emptyLibrary(): StoreLibrary {
  return { version: LIBRARY_VERSION, bundles: [], updatedAt: 0 };
}

export function loadLibrary(): StoreLibrary {
  try {
    const raw = localStorage.getItem(LIBRARY_KEY);
    if (!raw) return emptyLibrary();
    const parsed = JSON.parse(raw) as StoreLibrary;
    if (!parsed || parsed.version !== LIBRARY_VERSION || !Array.isArray(parsed.bundles)) return emptyLibrary();
    return {
      version: LIBRARY_VERSION,
      bundles: parsed.bundles.filter((bundle) => bundle && bundle.schema === BUNDLE_SCHEMA),
      updatedAt: parsed.updatedAt ?? 0,
    };
  } catch {
    return emptyLibrary();
  }
}

export function saveLibrary(library: StoreLibrary): boolean {
  try {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify({ ...library, version: LIBRARY_VERSION, updatedAt: Date.now() }));
    return true;
  } catch {
    return false;
  }
}

/** The bundled demo store plus anything authored locally. */
export function allStores(library = loadLibrary()): StoreBundle[] {
  return [meridianBundle(), ...library.bundles.filter((bundle) => bundle.id !== 'meridian-market')];
}

export function findStore(id: string, library = loadLibrary()): StoreBundle | null {
  if (id === 'meridian-market') return meridianBundle();
  const local = library.bundles.find((bundle) => bundle.id === id);
  if (local) return local;
  // A shared twin link should work on a fresh browser before Studio is opened.
  if (id === lakeviewBundle().id) return lakeviewBundle();
  return null;
}

export function publishedStoreId(): string {
  try {
    return localStorage.getItem(PUBLISHED_KEY) ?? 'meridian-market';
  } catch {
    return 'meridian-market';
  }
}

export function publishStore(id: string) {
  try {
    localStorage.setItem(PUBLISHED_KEY, id);
  } catch {
    /* private mode — the studio still previews */
  }
}

/**
 * Install the store the planner should boot into. Meridian is the fallback for
 * a missing or broken local bundle.
 */
export function installPublishedStore(): StoreBundle {
  const id = publishedStoreId();
  if (id !== 'meridian-market') {
    const bundle = findStore(id);
    if (bundle) {
      useStore(bundle);
      return bundle;
    }
  }
  useMeridian();
  return activeStore().bundle;
}

export function publishedStore(): StoreBundle {
  return activeStore().bundle;
}

/** A first pass at a blank store that already has doors and somewhere to pay. */
export function blankStore(name: string, width = 24, depth = 18, levels = 1): StoreBundle {
  const x0 = -width / 2;
  const x1 = width / 2;
  const z0 = -depth / 2;
  const z1 = depth / 2;
  const id = slug(name) || `store-${Date.now().toString(36)}`;
  const groundFixtures = [
    { id: 'cart-corral', kind: 'block' as const, x0: x0 + 2.4, x1: x0 + 4.4, z0: z1 - 3.2, z1: z1 - 2.4, height: 1, label: 'Cart corral' },
    { id: 'basket-stack', kind: 'block' as const, x0: x1 - 4.4, x1: x1 - 3.7, z0: z1 - 3.2, z1: z1 - 2.6, height: 0.7, label: 'Basket stack' },
    { id: 'lane-1', kind: 'checkout' as const, x0: -3.2, x1: -2.3, z0: z1 - 7, z1: z1 - 6.1, height: 1.1, label: 'Lane 1 belt' },
    { id: 'lane-2', kind: 'checkout' as const, x0: -0.5, x1: 0.4, z0: z1 - 7, z1: z1 - 6.1, height: 1.1, label: 'Lane 2 belt' },
    { id: 'gondola-1', kind: 'gondola' as const, x0: -2.6, x1: -1.5, z0: -2, z1: 1.9, height: 1.9, label: 'First gondola' },
  ];
  const stops: BundleStop[] = [
    {
      id: 'entrance', name: 'The doors', short: 'Entrance', zone: 'entrance', zoneLabel: 'Entrance',
      x: 0, z: z1 - 0.6, kind: 'entrance' as const, dwell: 4,
    },
    {
      id: 'carts', name: 'Cart corral', short: 'Carts', zone: 'entrance' as const, zoneLabel: 'Entrance',
      x: x0 + 3.4, z: z1 - 3.8, kind: 'cart' as const, dwell: 16,
    },
    {
      id: 'baskets', name: 'Basket stack', short: 'Baskets', zone: 'entrance' as const, zoneLabel: 'Entrance',
      x: x1 - 4.05, z: z1 - 3.8, kind: 'cart' as const, dwell: 10,
    },
    {
      id: 'first-shelf', name: 'First shelf', short: 'First shelf', zone: 'aisles' as const, zoneLabel: 'Aisles',
      side: 'west' as const, shelf: 'West face · drag me along the shelf', x: -3.05, z: 0.5, kind: 'shelf' as const, dwell: 9,
    },
  ];
  const checkouts = [-2.75, 0.05].map((x, index) => ({
    id: `checkout-${index}`, name: `Checkout · lane ${index + 1}`, short: `Lane ${index + 1}`,
    zone: 'checkout' as const, zoneLabel: 'Checkout', side: 'south' as const,
    shelf: 'Belt lane · queue from the south', x, z: z1 - 7.6, kind: 'checkout' as const,
    dwell: 90, serviceWait: 50 + index * 15, service: `Lane ${index + 1}`,
  }));
  const levelsOut: StoreBundle['levels'] = [
    {
      id: 0, label: 'Ground floor', short: 'Ground', elevation: 0,
      outline: { x0, x1, z0, z1 },
      walk: { x0: x0 + 0.3, x1: x1 - 0.3, z0: z0 + 0.3, z1: z1 - 0.3, inset: 0.06 },
      fixtures: groundFixtures,
      walls: shellFor(width, depth),
    },
  ];
  const portals: StoreBundle['portals'] = [];
  if (levels > 1) {
    const mx0 = 1.5;
    const mx1 = Math.min(x1 - 1, 11);
    const mz0 = z0 + 0.2;
    const mz1 = mz0 + 4.2;
    levelsOut.push({
      id: 1, label: 'Mezzanine', short: 'Mezzanine', elevation: 4.1,
      outline: { x0: mx0, x1: mx1, z0: mz0, z1: mz1 },
      walk: { x0: mx0, x1: mx1, z0: mz0, z1: mz1, inset: 0.15 },
      fixtures: [
        { id: 'm-stair', kind: 'portal', x0: mx0 + 0.35, x1: mx0 + 1.9, z0: mz0 + 0.3, z1: mz1 - 1.7, height: 1.05, label: 'Stair void' },
        { id: 'm-lift', kind: 'portal', x0: mx0 + 2.2, x1: mx0 + 3.3, z0: mz0 + 0.3, z1: mz1 - 1.9, height: 1.05, label: 'Lift void' },
      ],
      walls: [],
    });
    const stairX = mx0 + 1.1;
    const stairZ = mz1 - 1.2;
    const liftX = mx0 + 2.75;
    const liftZ = mz1 - 1.1;
    levelsOut[0].fixtures.push(
      { id: 'stair-core', kind: 'portal', x0: mx0 + 0.35, x1: mx0 + 1.9, z0: mz0 + 0.3, z1: mz1 - 1.7, height: 4.1, label: 'Stairs' },
      { id: 'lift-core', kind: 'portal', x0: mx0 + 2.2, x1: mx0 + 3.3, z0: mz0 + 0.3, z1: mz1 - 1.9, height: 4.1, label: 'Lift' },
    );
    portals.push(
      {
        id: 'stairs', label: 'Mezzanine stairs', short: 'Stairs', kind: 'stairs',
        fromLevel: 0, toLevel: 1, lower: { x: stairX, z: stairZ + 0.35 }, upper: { x: stairX, z: stairZ - 0.35 },
        seconds: 30, accessible: false,
      },
      {
        id: 'lift', label: 'Passenger lift', short: 'Lift', kind: 'lift',
        fromLevel: 0, toLevel: 1, lower: { x: liftX, z: liftZ }, upper: { x: liftX, z: liftZ },
        seconds: 44, accessible: true,
      },
    );
    stops.push({
      id: 'mezz-bulk', name: 'Mezzanine · bulk', short: 'Bulk', zone: 'mezzanine', zoneLabel: 'Mezzanine',
      level: 1, x: (mx0 + mx1) / 2 + 1.2, z: (mz0 + mz1) / 2, kind: 'shelf', dwell: 10,
    });
  }
  return {
    schema: BUNDLE_SCHEMA,
    id, name, size: `${round1(width)} × ${round1(depth)} m · ${levels > 1 ? 'two levels' : 'one level'}`,
    version: '0.1.0', source: 'studio', entranceId: 'entrance', cartStopId: 'carts', basketStopId: 'baskets',
    rendezvousCheckoutId: 'checkout-0', levels: levelsOut, stops, checkouts, portals,
    zones: [], categoryStops: {}, itemStops: {}, underlay: null,
    notes: 'A blank store. Import a floor plan, trace the departments, then validate.',
  };
}

function shellFor(width: number, depth: number): StoreBundle['levels'][number]['walls'] {
  const x0 = -width / 2;
  const x1 = width / 2;
  const z0 = -depth / 2;
  const z1 = depth / 2;
  const door = 2.2;
  return [
    { x0: x0 - 0.4, x1: x0 + 0.18, z0: z0 - 0.2, z1: z1 + 0.2 },
    { x0: x1 - 0.18, x1: x1 + 0.4, z0: z0 - 0.2, z1: z1 + 0.2 },
    { x0: x0 - 0.4, x1: x1 + 0.4, z0: z0 - 0.2, z1: z0 + 0.02 },
    { x0: x0 - 0.4, x1: -door, z0: z1 - 0.22, z1: z1 + 0.4 },
    { x0: door, x1: x1 + 0.4, z0: z1 - 0.22, z1: z1 + 0.4 },
    { x0: -door - 0.35, x1: -door + 0.08, z0: z1 - 1.72, z1: z1 + 0.1 },
    { x0: door - 0.08, x1: door + 0.35, z0: z1 - 1.72, z1: z1 + 0.1 },
  ];
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function slug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
}

/** Seed the studio library with Lakeview on first visit. */
export function seededLibrary(): StoreLibrary {
  const library = loadLibrary();
  if (library.bundles.length) return library;
  const seeded: StoreLibrary = {
    version: LIBRARY_VERSION,
    bundles: [lakeviewBundle()],
    updatedAt: Date.now(),
  };
  saveLibrary(seeded);
  return seeded;
}
