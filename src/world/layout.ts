/**
 * Meridian Market floor plan. This module is intentionally free of three.js
 * imports so the offline lightmap baker and the browser scene can share it.
 * Units: metres. X = west->east, Z = south->north (entrance at +Z), Y = up.
 */

export const STORE = {
  xMin: -20,
  xMax: 20,
  zMin: -14,
  zMax: 14,
  wallHeight: 4.4,
  ceilingY: 3.85,
  entranceCeilingY: 4.3,
  featureCeilingY: 3.32,
  doorX0: -3.2,
  doorX1: 3.2,
  vestibuleZ0: 12.4,
  vestibuleZ1: 14,
} as const;

export type Obstacle = {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  /** top height in metres */
  h: number;
  /** base height, for suspended signs etc. */
  y?: number;
  tag: string;
};

/**
 * Demo mezzanine. A compact upper sales floor tucked above the rear-east
 * cases, reached by a switchback stair and a passenger lift. It gives the
 * planner a real second level to solve against while a measured two-floor
 * store is still being captured.
 */
export const MEZZANINE = {
  x0: 2.2,
  x1: 18.0,
  z0: -13.9,
  z1: -8.0,
  deckY: 4.28,
  ceilingY: 7.0,
  wallHeight: 7.15,
} as const;

/** Stair and lift cores, in plan. The upper landings face south into the aisle. */
export const VERTICAL = {
  stairs: {
    id: 'stairs',
    x0: 2.62,
    x1: 5.12,
    z0: -12.18,
    z1: -8.58,
    lower: { x: 4.55, z: -7.92 },
    upper: { x: 4.55, z: -8.34 },
    seconds: 34,
  },
  lift: {
    id: 'lift',
    x0: 5.55,
    x1: 7.25,
    z0: -12.18,
    z1: -10.28,
    lower: { x: 6.4, z: -9.78 },
    upper: { x: 6.4, z: -9.78 },
    seconds: 50,
  },
} as const;

export const MEZZ_SHELVES = [
  { id: 'mezz-north', x0: 5.7, x1: 17.55, z0: -13.5, z1: -12.72, h: 1.9 },
  { id: 'mezz-home', x0: 6.05, x1: 9.05, z0: -11.86, z1: -10.92, h: 1.55 },
  { id: 'mezz-paper', x0: 10.25, x1: 13.25, z0: -11.86, z1: -10.92, h: 1.75 },
  { id: 'mezz-pet', x0: 14.45, x1: 17.25, z0: -11.86, z1: -10.92, h: 1.5 },
] as const;

/** Obstacles specific to the upper level. */
export function buildMezzObstacles(): Obstacle[] {
  const out: Obstacle[] = [
    { ...VERTICAL.stairs, h: 1.05, tag: 'stair-void' },
    { ...VERTICAL.lift, h: 1.05, tag: 'lift-void' },
    ...MEZZ_SHELVES.map((shelf) => ({
      x0: shelf.x0, x1: shelf.x1, z0: shelf.z0, z1: shelf.z1, h: shelf.h, tag: shelf.id,
    })),
  ];
  return out;
}

export const GONDOLA_XS = [-14, -10, -6, -2, 2, 6, 10, 14] as const;
export const GONDOLA = {
  z0: -7.5,
  z1: 3.5,
  width: 1.22,
  height: 1.95,
  baseHeight: 0.16,
  shelfYs: [0.24, 0.63, 1.02, 1.41, 1.7],
  depth: 0.5,
} as const;

/** Lane centres west -> east. These are the 9 walkable aisles. */
export const AISLE_CENTRES = [-17, -12, -8, -4, 0, 4, 8, 12, 17] as const;

export const AISLE_SIGNS = [
  { n: 1, title: 'Frozen · Beer & Wine', cats: ['Frozen', 'Beer', 'Wine'] },
  { n: 2, title: 'Cereal · Breakfast · Coffee', cats: ['Cereal', 'Coffee', 'Tea'] },
  { n: 3, title: 'Snacks · Candy · Drinks', cats: ['Snacks', 'Candy', 'Beverages'] },
  { n: 4, title: 'Pasta · Rice · Sauces', cats: ['Pasta', 'Sauces', 'Canned'] },
  { n: 5, title: 'International · Baking', cats: ['International', 'Baking', 'Condiments'] },
  { n: 6, title: 'Home · Paper · Cleaning', cats: ['Household', 'Paper'] },
  { n: 7, title: 'Health · Beauty · Baby', cats: ['Personal Care', 'Baby'] },
  { n: 8, title: 'Pet · Home & Kitchen', cats: ['Pet', 'Home'] },
  { n: 9, title: 'Deli · Cheese · Produce', cats: ['Deli', 'Dairy'] },
] as const;

/** Categories assigned to each shelving face, by aisle lane index. */
export const GONDOLA_FACE_CATEGORIES: Record<number, { west: string[]; east: string[] }> = {
  0: { west: ['Frozen', 'Dairy'], east: ['Beer', 'Wine'] },
  1: { west: ['Beer', 'Wine'], east: ['Cereal', 'Breakfast'] },
  2: { west: ['Cereal', 'Breakfast'], east: ['Snacks', 'Candy'] },
  3: { west: ['Snacks', 'Candy'], east: ['Pasta', 'Rice'] },
  4: { west: ['Pasta', 'Rice'], east: ['Sauces', 'Canned'] },
  5: { west: ['Sauces', 'Canned'], east: ['International', 'Baking'] },
  6: { west: ['International', 'Baking'], east: ['Household', 'Paper'] },
  7: { west: ['Household', 'Paper'], east: ['Personal Care', 'Baby'] },
};

/** Z ranges of departments along the front and back. */
export const FRONT = {
  produceX0: -19.5,
  produceX1: -5.4,
  produceZ0: 6.6,
  produceZ1: 13.6,
  bakeryX0: 5.4,
  bakeryX1: 12.6,
  bakeryZ0: 7.9,
  bakeryZ1: 13.6,
  cafeX0: 12.6,
  cafeX1: 19.6,
  cafeZ0: 8.0,
  cafeZ1: 13.7,
};

export const CHECKOUT = {
  z0: 4.15,
  z1: 7.2,
  lanes: [-15.2, -12.4, -9.6, -6.8, -4.0, -1.2] as const,
  laneWidth: 2.8,
  beltZ0: 4.55,
  beltZ1: 6.35,
  selfX: [2.1, 4.4, 6.7, 9.0] as const,
  serviceX0: 13.6,
  serviceX1: 17.2,
};

export const DEPARTMENTS = {
  northWallZ0: -14,
  northWallZ1: -12.0,
  frozen: { x0: -19.5, x1: -11.2 },
  dairy: { x0: -10.2, x1: 0.6 },
  meat: { x0: 2.0, x1: 11.6 },
  deli: { x0: 12.2, x1: 19.5 },
  stockDoor: { x0: -0.9, x1: 0.9 },
  westChillZ: [-11.2, -3.2] as const,
  westWineZ: [-3.2, 3.0] as const,
  eastDeliZ: [-11.6, -2.2] as const,
  eastBeautyZ: [-2.2, 1.9] as const,
  pharmacyZ: [2.3, 5.0] as const,
};

/** Big solid volumes used for floor-shadow baking. */
export function buildObstacles(): Obstacle[] {
  const out: Obstacle[] = [];

  // Central gondola runs
  for (const x of GONDOLA_XS) {
    out.push({
      x0: x - GONDOLA.width / 2,
      x1: x + GONDOLA.width / 2,
      z0: GONDOLA.z0,
      z1: GONDOLA.z1,
      h: GONDOLA.height,
      tag: `gondola-${x}`,
    });
  }

  // North wall cases (leave stock door gap)
  out.push({
    x0: DEPARTMENTS.frozen.x0,
    x1: DEPARTMENTS.dairy.x1,
    z0: DEPARTMENTS.northWallZ0,
    z1: DEPARTMENTS.northWallZ1,
    h: 2.35,
    tag: 'north-cases-west',
  });
  out.push({
    x0: DEPARTMENTS.meat.x0,
    x1: DEPARTMENTS.deli.x1,
    z0: DEPARTMENTS.northWallZ0,
    z1: DEPARTMENTS.northWallZ1,
    h: 2.35,
    tag: 'north-cases-east',
  });

  // West wall
  out.push({ x0: -20, x1: -18.8, z0: -11.2, z1: 3.0, h: 2.4, tag: 'west-wall-cases' });
  // East wall deli / beauty / pharmacy
  out.push({ x0: 18.8, x1: 20, z0: -11.6, z1: 5.0, h: 2.4, tag: 'east-wall-cases' });

  // Produce tables
  const produceTables = getProduceTables();
  for (const t of produceTables) {
    out.push({ x0: t.x - t.w / 2, x1: t.x + t.w / 2, z0: t.z - t.d / 2, z1: t.z + t.d / 2, h: 0.92, tag: t.id });
  }
  out.push({ x0: -19.8, x1: -18.7, z0: 6.8, z1: 13.5, h: 1.5, tag: 'produce-wall' });
  // entrance promo island and spare crates
  out.push({ x0: -4.95, x1: -3.65, z0: 8.5, z1: 9.8, h: 1.0, tag: 'promo-oranges' });
  out.push({ x0: -4.95, x1: -3.65, z0: 10.7, z1: 12.0, h: 1.0, tag: 'promo-apples' });
  out.push({ x0: -5.7, x1: -4.95, z0: 9.95, z1: 10.66, h: 0.9, tag: 'spare-crates' });
  // A-frame sign
  out.push({ x0: -1.85, x1: -0.9, z0: 10.1, z1: 11.0, h: 1.0, tag: 'a-frame' });
  // parked trolleys inside the doors
  out.push({ x0: -3.6, x1: -2.6, z0: 10.6, z1: 11.5, h: 1.0, tag: 'parked-cart-1' });

  // Bakery counter + bread wall + cafe bar
  out.push({ x0: 5.7, x1: 12.35, z0: 10.12, z1: 11.18, h: 1.6, tag: 'bakery-counter' });
  out.push({ x0: 3.7, x1: 6.3, z0: 8.8, z1: 10.0, h: 0.8, tag: 'market-table' });
  out.push({ x0: 5.7, x1: 12.55, z0: 7.95, z1: 8.6, h: 2.2, tag: 'bakery-back' });
  out.push({ x0: 17.75, x1: 19.75, z0: 7.85, z1: 8.75, h: 1.2, tag: 'cafe-bar' });
  // banquette along the south glass
  out.push({ x0: 13.1, x1: 19.5, z0: 13.1, z1: 13.85, h: 1.1, tag: 'cafe-banquette' });
  // cafe tables
  for (const t of CAFE_TABLES) {
    out.push({ x0: t.x - 0.46, x1: t.x + 0.46, z0: t.z - 0.46, z1: t.z + 0.46, h: 0.78, tag: 'cafe-table' });
  }

  // Checkout: belts / counters
  for (let i = 0; i < CHECKOUT.lanes.length; i++) {
    const cx = CHECKOUT.lanes[i];
    out.push({ x0: cx - 0.46, x1: cx + 0.46, z0: 4.5, z1: CHECKOUT.z1 + 0.05, h: 1.12, tag: `checkout-${i}` });
    out.push({ x0: cx - 0.78, x1: cx - 0.25, z0: 6.95, z1: 7.4, h: 1.5, tag: `checkout-candy-${i}` });
  }
  // Self checkout pods
  for (const x of CHECKOUT.selfX) {
    out.push({ x0: x - 0.48, x1: x + 0.48, z0: 5.3, z1: 6.25, h: 1.85, tag: 'self-checkout' });
  }
  // Customer service counter + back wall
  out.push({ x0: 13.85, x1: 17.35, z0: 5.25, z1: 6.35, h: 1.5, tag: 'service-desk' });
  out.push({ x0: 17.5, x1: 18.9, z0: 5.5, z1: 6.3, h: 2.2, tag: 'service-back' });

  // Flowers and bulk bins
  out.push({ x0: -9.8, x1: -7.9, z0: 11.6, z1: 12.2, h: 1.25, tag: 'floral' });

  // Cart corral and basket stack
  out.push({ x0: -6.5, x1: -4.0, z0: 11.65, z1: 12.75, h: 1.0, tag: 'carts' });
  out.push({ x0: 4.25, x1: 4.95, z0: 11.85, z1: 12.35, h: 0.7, tag: 'baskets' });
  // Market table just inside the doors, and one trolley left in an aisle
  out.push({ x0: 3.7, x1: 6.3, z0: 8.8, z1: 10.0, h: 0.9, tag: 'market-table' });
  out.push({ x0: 0.5, x1: 1.2, z0: -1.8, z1: -1.0, h: 1.0, tag: 'cart-aisle' });

  // The stair and lift enclosures at the back-east. They read as two solid
  // cores on the floor plan, with shopper access points on their south side.
  out.push({ ...VERTICAL.stairs, h: MEZZANINE.deckY, tag: 'stair-core' });
  out.push({ ...VERTICAL.lift, h: MEZZANINE.deckY, tag: 'lift-core' });

  return out;
}

export type ProduceTable = {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  angle?: number;
};

export function getProduceTables(): ProduceTable[] {
  return [
    { id: 'produce-t1', x: -17.0, z: 9.0, w: 3.6, d: 1.9 },
    { id: 'produce-t2', x: -17.0, z: 12.0, w: 3.6, d: 1.9 },
    { id: 'produce-t3', x: -12.0, z: 9.0, w: 3.4, d: 1.9 },
    { id: 'produce-t4', x: -12.0, z: 12.0, w: 3.4, d: 1.9 },
    { id: 'produce-t5', x: -7.6, z: 9.1, w: 2.8, d: 1.8 },
    { id: 'produce-t6', x: -7.6, z: 12.0, w: 2.8, d: 1.8 },
  ];
}

export const CAFE_TABLES = [
  { x: 15.0, z: 12.8 },
  { x: 17.9, z: 12.8 },
  { x: 15.0, z: 10.6 },
  { x: 17.9, z: 10.6 },
  { x: 15.0, z: 8.7 },
  { x: 17.9, z: 8.7 },
] as const;

/** Player spawn and screenshot poses. yaw 0 looks north (into the store). */
export const POSES: Record<string, { x: number; z: number; yaw: number; pitch?: number; level?: number }> = {
  entrance: { x: 0, z: 11.2, yaw: 0, pitch: -0.02 },
  hero: { x: 0.2, z: 13.25, yaw: 0.04, pitch: 0.015 },
  produce: { x: -9.5, z: 10.5, yaw: 1.15, pitch: -0.05 },
  bakery: { x: 10.1, z: 13.15, yaw: 0.16, pitch: -0.02 },
  aisles: { x: -8, z: 5.4, yaw: 0, pitch: 0.01 },
  checkout: { x: -2.2, z: 9.8, yaw: 0.15, pitch: -0.03 },
  wine: { x: -15.2, z: 2.4, yaw: 1.42, pitch: 0.02 },
  dairy: { x: -4.6, z: -9.0, yaw: 0.05, pitch: 0.02 },
  deli: { x: 10.8, z: -7.0, yaw: -0.35, pitch: 0.03 },
  cafe: { x: 13.3, z: 11.0, yaw: -1.35, pitch: 0 },
  exterior: { x: 0, z: 25.0, yaw: 0, pitch: 0.03 },
  mezzanine: { x: 8.3, z: -8.55, yaw: 0.12, pitch: 0, level: 1 },
  // kept for the existing walkthrough routes
  'mezzanine-lift': { x: 6.4, z: -9.3, yaw: 0.08, pitch: 0, level: 1 },
};

export type ZoneId =
  | 'entrance' | 'produce' | 'bakery' | 'cafe' | 'checkout' | 'aisles'
  | 'frozen' | 'dairy' | 'meat' | 'deli' | 'wine' | 'beauty' | 'pharmacy' | 'back';

export function zoneAt(x: number, z: number): ZoneId {
  if (z > 12.2) return 'entrance';
  if (x < -5.2 && z > 6.4) return 'produce';
  if (x > 5.2 && z > 7.6 && x < 12.7) return 'bakery';
  if (x >= 12.7 && z > 7.6) return 'cafe';
  if (z > 4.0 && z < 7.4) return x > 1.5 && x < 13.5 ? 'checkout' : x < 1.5 ? 'checkout' : 'cafe';
  if (z < -11.4) {
    if (x < -11) return 'frozen';
    if (x < 1) return 'dairy';
    if (x < 12) return 'meat';
    return 'deli';
  }
  if (x < -18.4) return z < -3 ? 'frozen' : 'wine';
  if (x > 18.4) {
    if (z < -2.2) return 'deli';
    if (z < 2.3) return 'beauty';
    return 'pharmacy';
  }
  if (z < -8.2) return 'back';
  return 'aisles';
}

/** Interior point test, with the vestibule allowed. */
export function isInsideStore(x: number, z: number): boolean {
  if (x < STORE.xMin + 0.35 || x > STORE.xMax - 0.35) return false;
  if (z > STORE.zMax - 0.25) return false;
  if (z < STORE.zMin + 0.35) return false;
  return true;
}

export function rectOverlaps(
  a: { x0: number; x1: number; z0: number; z1: number },
  b: { x0: number; x1: number; z0: number; z1: number },
): boolean {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;
}
