import * as THREE from 'three';
import { Batcher } from './batch';
import { Materials } from './materials';
import { addWallCase, addSign, addFlutedWall, canvasTextureFromSize, COLORS } from './fixtures';
import { ProductSystem, type CatalogProduct } from './products';
import { DEPARTMENTS } from './layout';
import { mulberry32, RNG } from '../utils/seed';

/**
 * Perimeter departments: the long refrigerated wall, the west chillers and
 * wine racks, and the east service counters. These give the store its
 * "back wall of light" and are the first thing you see down every aisle.
 */

export type CasesResult = { group: THREE.Group; products: number };

type Facing = 'south' | 'east' | 'west';

export function buildCases(mats: Materials, products: ProductSystem): CasesResult {
  const group = new THREE.Group();
  group.name = 'wall-cases';
  let placed = 0;

  const buildWallRun = (
    x0: number, x1: number, z: number, facing: 1 | -1,
    name: string, kicker: string,
    categories: string[],
    opts: { height?: number; depth?: number; doors?: boolean; body?: number; fascia?: number; accent?: number; shelves?: number[] } = {},
  ) => {
    const b = new Batcher();
    const glow = new Batcher();
    const glass = new Batcher();
    const sign = new Batcher();
    if (opts.doors !== false) {
      // build each door bay as its own wall case so fascia signs can repeat
      const w = x1 - x0;
      const bays = Math.max(1, Math.round(w / 5.4));
      const bw = w / bays;
      for (let i = 0; i < bays; i++) {
        const bx0 = x0 + i * bw;
        addWallCase(b, glow, mats, {
          x0: bx0 + 0.01, x1: bx0 + bw - 0.01, z, facing,
          name,
          kicker: i === 0 ? kicker : 'Meridian Market',
          bodyColor: opts.body,
          fasciaColor: opts.fascia,
          accent: opts.accent,
          height: opts.height,
          depth: opts.depth,
          shelves: opts.shelves,
        }, glass, sign);
      }
    } else {
      addWallCase(b, glow, mats, {
        x0, x1, z, facing, name, kicker,
        bodyColor: opts.body,
        fasciaColor: opts.fascia,
        accent: opts.accent,
        height: opts.height ?? 2.25,
        depth: opts.depth,
        doors: false,
        shelves: opts.shelves,
      }, glass, sign);
    }
    b.build(group, 'case-body');
    glow.build(group, 'case-glow');
    glass.build(group, 'case-glass');
    sign.build(group, 'case-sign');
    placed += fillSouthProducts(products, x0 + 0.06, x1 - 0.06, z, facing, categories, opts.shelves ?? [0.36, 0.76, 1.16, 1.56, 1.9], 0.35);
  };

  // ------------------------------------------------------------ north wall
  buildWallRun(
    -19.42, -11.28, -12.02, 1,
    'Frozen', 'Frozen & Ice Cream',
    ['Frozen'],
    { height: 2.38, body: COLORS.forest, fascia: COLORS.forest },
  );
  buildWallRun(
    -10.12, 0.52, -12.02, 1,
    'Dairy', 'Milk, Butter & Eggs',
    ['Dairy'],
    { height: 2.3, depth: 1.05, body: COLORS.forest, fascia: COLORS.forest },
  );

  // stock door recess
  const stock = new Batcher();
  stock.box(mats.fixturePaint, 0.0, 1.12, -13.9, 1.78, 2.24, 0.08, 0, 0x16332a);
  stock.box(mats.darkMetal, 0, 0.03, -13.85, 1.9, 0.06, 0.22, 0, 0x1d1f1c);
  for (let i = 0; i < 14; i++) {
    stock.box(mats.darkMetal, -0.86, 0.2 + i * 0.16, -13.85, 1.7, 0.012, 0.012, 0, 0x2c2f2a);
  }
  addSign(stock, mats, 0, 2.62, -13.8, 1.5, 0.26, 0, {
    title: 'Staff Only', kicker: 'Receiving', bg: '#0e2b21', fg: '#f3eee3', accent: '#c0603c',
  });
  stock.build(group, 'stock-door');

  buildWallRun(
    2.16, 7.2, -12.02, 1,
    'Meat', 'Butcher & Seafood',
    ['Meat', 'Seafood'],
    { height: 2.3, depth: 1.02, body: COLORS.forest, fascia: COLORS.forest },
  );
  // meat service case with glass sneeze guard
  buildServiceCase(group, mats, products, 7.5, 11.5, -12.0, 'Meat', ['Meat', 'Seafood'], placed, (n) => { placed += n; }, 'south');
  placed += fillSouthProducts(products, 2.2, 7.16, -12.0, 1, ['Meat', 'Seafood'], [0.36, 0.74, 1.12, 1.5, 1.86], 0.34);

  // deli service counter on the east north wall
  buildServiceCase(group, mats, products, 12.3, 16.6, -12.0, 'Deli', ['Deli'], placed, (n) => { placed += n; }, 'south');
  // cheese / salad self-service case
  const cheese = new Batcher();
  addFlutedWall(cheese, mats, 18.3, -12.9, 3.2, 2.9, 0, 0xf2e4cf, 0x24382f);
  addSign(cheese, mats, 18.3, 2.66, -12.84, 2.6, 0.28, 0, {
    title: 'Cheese & Charcuterie', kicker: 'Cut to order', bg: '#0e2b21', fg: '#f3eee3', accent: '#d9a441',
  });
  {
    const crng = mulberry32(921);
    for (const y of [1.32, 1.82, 2.22]) {
      cheese.box(mats.oak, 18.2, y, -12.62, 2.6, 0.04, 0.34, 0, 0xffffff);
      const count = y > 2.1 ? 5 : 7;
      for (let i = 0; i < count; i++) {
        const cxx = 18.6 - (count - 1) * 0.18 + i * 0.36;
        const tone = [0xe3c98d, 0xd9b26a, 0xc9924d, 0xf0e4c2][i % 4];
        cheese.cylinder(mats.fixturePaint, cxx, y + 0.09, -12.62, 0.12, 0.12, 0.13, 14, tone);
        cheese.cylinder(mats.paper, cxx, y + 0.16, -12.62, 0.105, 0.1, 0.01, 14, 0xf4efe4);
      }
      // small slate price cards on the shelf edge
      for (let i = 0; i < 3; i++) {
        cheese.box(mats.chalk, 17.1 + i * 0.85, y - 0.005, -12.44, 0.12, 0.002, 0.03, 0.02, 0x1d2520);
      }
    }
    // jars of preserves and a shallow bowl on the lower shelf
    for (let i = 0; i < 4; i++) {
      cheese.cylinder(mats.casePrint, 17.3 + i * 0.55, 1.44, -12.58, 0.055, 0.062, 0.15, 10, i % 2 ? 0x8a4a2f : 0xd8b46a);
      cheese.cylinder(mats.brass, 17.3 + i * 0.55, 1.53, -12.58, 0.05, 0.05, 0.012, 10, 0xb08d4e);
    }
    // hanging charcuterie board + knife rail
    cheese.box(mats.walnut, 18.15, 2.14, -12.86, 1.4, 0.06, 0.06, 0, 0x3d2c21);
    for (let i = 0; i < 4; i++) {
      cheese.cylinder(mats.walnut, 17.6 + i * 0.34, 2.08, -12.86, 0.012, 0.012, 0.12, 6, 0x3d2c21);
      cheese.box(mats.stainless, 17.6 + i * 0.34, 1.99, -12.86, 0.03, 0.14, 0.015, 0, 0xc9cdcb);
    }
    crng();
  }
  cheese.build(group, 'cheese-wall');

  // ------------------------------------------------------------ west wall
  const westZ = DEPARTMENTS.westChillZ;
  buildEastWestCase(group, mats, products, 'west', -19.0, westZ[0], westZ[1], 'Chilled', ['Dairy'], true, (n) => { placed += n; });
  const wineZ = DEPARTMENTS.westWineZ;
  buildWineRacks(group, mats, products, -19.55, wineZ[0], wineZ[1], (n) => { placed += n; });

  // ------------------------------------------------------------ east wall
  const eastDeli = DEPARTMENTS.eastDeliZ;
  buildEastWestService(group, mats, products, 18.55, eastDeli[0], eastDeli[1], 'Deli', ['Deli'], (n) => { placed += n; });

  const beauty = DEPARTMENTS.eastBeautyZ;
  buildBeauty(group, mats, products, 18.9, beauty[0], beauty[1], (n) => { placed += n; });
  const pharm = DEPARTMENTS.pharmacyZ;
  buildPharmacy(group, mats, products, 18.85, pharm[0], pharm[1], (n) => { placed += n; });

  return { group, products: placed };
}

type Placed = (n: number) => void;

// ---------------------------------------------------------------------------
// Refrigerated product filling
// ---------------------------------------------------------------------------

function fillSouthProducts(
  products: ProductSystem,
  x0: number, x1: number,
  frontZ: number, facing: 1 | -1,
  categories: string[],
  shelves: number[],
  maxHeight: number,
) {
  let count = 0;
  const rng = mulberry32(3100 + Math.floor(x0 * 13) + Math.floor(frontZ));
  const yaw = facing > 0 ? 0 : Math.PI;
  const tints = ['#d9e6ea', '#f0e4c8', '#e8d3cd', '#dde7d4', '#e9dfe8', '#f2efe6'];
  for (let s = 0; s < shelves.length; s++) {
    const y = shelves[s];
    const clearance = s < shelves.length - 1 ? Math.min(shelves[s + 1] - y - 0.04, 0.42) : 0.36;
    if (clearance < 0.1) continue;
    let x = x0 + 0.05;
    let guard = 0;
    while (x < x1 - 0.06 && guard++ < 160) {
      const pool = products.productsFor(categories[Math.floor(rng() * categories.length)])
        .filter((p) => p.dims[1] <= clearance + 0.001);
      if (!pool.length) break;
      // pick something that fits the remaining gap instead of abandoning the shelf
      const room = x1 - x;
      const fits = pool.filter((p) => p.dims[0] <= room);
      if (!fits.length) break;
      fits.sort((a, b) => Math.abs(b.dims[0] - room) - Math.abs(a.dims[0] - room));
      const p = fits[Math.floor(rng() * Math.min(4, fits.length))];
      const fit = Math.min(1.42, (clearance * 0.82) / p.dims[1]);
      const scale = Math.max(0.98, fit) * (0.96 + rng() * 0.07);
      const w = p.dims[0] * scale;
      const deep = 0.15 + p.dims[2] * scale * 0.5;
      const z = frontZ - facing * (deep + rng() * 0.03);
      const tint = tints[Math.floor(rng() * tints.length)];
      products.addProductAt(p, x + w / 2, y + 0.003, z, yaw + (rng() - 0.5) * 0.04, scale, tint);
      count++;
      // second row behind, for a properly stocked case
      if (rng() < 0.7 && p.dims[2] * scale < 0.34) {
        const z2 = z - facing * (p.dims[2] * scale + 0.035);
        products.addProductAt(p, x + w / 2, y + 0.003, z2, yaw + (rng() - 0.5) * 0.05, scale * (0.96 + rng() * 0.05), tint);
        count++;
      }
      if (rng() < 0.22) {
        products.addTag(x + w / 2, y - 0.042, frontZ - facing * 0.03, facing > 0 ? 0 : Math.PI, undefined, Math.min(0.22, w * 1.1));
      }
      x += w + 0.008 + rng() * 0.01;
    }
  }
  return count;
}

function fillEastWestProducts(
  products: ProductSystem,
  x: number,
  z0: number, z1: number,
  facing: 1 | -1,
  categories: string[],
  shelves: number[],
  maxHeight: number,
) {
  let count = 0;
  const rng = mulberry32(5200 + Math.floor(x * 17) + Math.floor(z0 * 7));
  const yaw = facing > 0 ? Math.PI / 2 : -Math.PI / 2;
  for (let s = 0; s < shelves.length; s++) {
    const y = shelves[s];
    const clearance = s < shelves.length - 1 ? Math.min(shelves[s + 1] - y - 0.04, 0.42) : 0.36;
    if (clearance < 0.1) continue;
    let z = z0 + 0.05;
    let guard = 0;
    while (z < z1 - 0.06 && guard++ < 80) {
      const pool = products.productsFor(categories[Math.floor(rng() * categories.length)])
        .filter((p) => p.dims[1] <= clearance + 0.001);
      if (!pool.length) break;
      const p = pool[Math.floor(rng() * pool.length)];
      const w = p.dims[0];
      if (w > z1 - z) break;
      const px = x + facing * (0.15 + p.dims[2] * 0.5 + rng() * 0.04);
      products.addProductAt(p, px, y + 0.003, z + w / 2, yaw + (rng() - 0.5) * 0.04);
      count++;
      if (rng() < 0.25) {
        products.addTag(x + facing * 0.02, y - 0.042, z + w / 2, facing > 0 ? Math.PI / 2 : -Math.PI / 2, undefined, Math.min(0.22, w * 1.1));
      }
      z += w + 0.012 + rng() * 0.012;
    }
  }
  return count;
}

// ---------------------------------------------------------------------------
// Service counters with glass display
// ---------------------------------------------------------------------------

function buildServiceCase(
  group: THREE.Group,
  mats: Materials,
  products: ProductSystem,
  x0: number, x1: number, z: number,
  name: string,
  categories: string[],
  _placed: number,
  placed: Placed,
  facing: Facing,
) {
  const b = new Batcher();
  const glass = new Batcher();
  const glow = new Batcher();
  const front = z + 0.02;
  const back = z - 1.05;
  const cx = (x0 + x1) / 2;
  const w = x1 - x0;

  // service base: forest green with oak top and white ceramic deck
  b.box(mats.rubber, cx, 0.05, (front + back) / 2, w, 0.1, 1.05, 0, 0x1d1f1c);
  b.box(mats.fixturePaint, cx, 0.45, (front + back) / 2, w, 0.7, 1.0, 0, COLORS.forest);
  b.box(mats.oak, cx, 0.82, (front + back) / 2, w + 0.06, 0.06, 1.06, 0, 0xffffff);
  b.box(mats.quartz, cx, 0.87, (front + back) / 2, w - 0.04, 0.04, 0.9, 0, 0xf0ede6);
  // case glass: two tiers, front and back
  const glassH = 0.62;
  const m = new THREE.Matrix4();
  m.makeTranslation(cx, 0.87 + glassH / 2 + 0.04, front - 0.02);
  glass.add(new THREE.PlaneGeometry(w - 0.08, glassH), mats.glass, m);
  const mm = new THREE.Matrix4();
  mm.makeTranslation(cx, 0.87 + glassH / 2 + 0.04, back + 0.02);
  mm.multiply(new THREE.Matrix4().makeRotationY(Math.PI));
  glass.add(new THREE.PlaneGeometry(w - 0.08, glassH), mats.glass, mm);
  // end glass
  for (const sx of [x0, x1]) {
    const g = new THREE.Matrix4();
    g.makeRotationY(Math.PI / 2);
    g.setPosition(sx, 0.87 + glassH / 2 + 0.04, (front + back) / 2);
    glass.add(new THREE.PlaneGeometry(1.0, glassH), mats.glass, g);
  }
  // brass trim + wood cap
  b.box(mats.brass, cx, 0.91, front - 0.02, w, 0.025, 0.025, 0, 0xb08d4e);
  b.box(mats.brass, cx, 0.91, back + 0.02, w, 0.025, 0.025, 0, 0xb08d4e);
  b.box(mats.darkMetal, cx, 0.9, (front + back) / 2, w - 0.04, 0.012, 0.02, 0, 0x3b3d37);
  // little deck rails holding trays
  b.box(mats.stainless, cx, 0.88, (front + back) / 2, w - 0.1, 0.015, 0.7, 0, 0xd6d8d5);
  // lit display: warm bars top and bottom of the case
  glow.box(mats.caseGlow, cx, 1.47, front - 0.03, w - 0.16, 0.02, 0.025, 0, 0xffe7c2);
  glow.box(mats.caseGlow, cx, 1.47, back + 0.03, w - 0.16, 0.02, 0.025, 0, 0xffe7c2);
  glow.box(mats.caseGlow, cx, 0.925, front - 0.06, w - 0.2, 0.014, 0.02, 0, 0xfff0d8);

  // frame uprights + top rail
  for (const gx of [x0 + 0.05, cx, x1 - 0.05]) {
    b.box(mats.brass, gx, 1.2, front - 0.02, 0.02, 0.62, 0.02, 0, 0xb08d4e);
  }
  b.box(mats.brass, cx, 1.51, front - 0.02, w - 0.08, 0.025, 0.03, 0, 0xb08d4e);

  // counter card: what the counter does, not the department name again
  const counterTitle = name === 'Deli' ? 'Prepared Here' : "Butcher's Cuts";
  const counterKicker = name === 'Deli' ? 'Salads · Sides · Sandwiches' : 'Dry-aged · Local';
  addSign(b, mats, cx, 2.2, back + 0.02, Math.min(w - 0.3, 4.0), 0.34, 0, {
    title: counterTitle, note: counterKicker, bg: '#0e2b21', fg: '#f3eee3', accent: '#d9a441',
  });
  // scale
  b.box(mats.stainless, cx - w * 0.3, 0.95, back + 0.2, 0.36, 0.1, 0.3, 0, 0xd2d4d2);
  b.box(mats.darkMetal, cx - w * 0.3, 1.01, back + 0.18, 0.26, 0.03, 0.18, 0, 0x2c2e2b);

  // oak apron rail so the dark body reads as joinery, not a void
  b.box(mats.oak, cx, 0.24, front - 0.02, w + 0.01, 0.05, 0.035, 0, 0xffffff);
  b.box(mats.brass, cx, 0.7, front - 0.015, w + 0.01, 0.012, 0.025, 0, 0xb08d4e);

  b.build(group, 'service-case');
  glass.build(group, 'service-glass');
  glow.build(group, 'service-glow');

  // deli trays of food: salads, cold cuts, cheese and prepared dishes
  const food = new Batcher();
  const rng = mulberry32(880 + Math.floor(x0 * 3));
  const trayY = 0.9;
  let px = x0 + 0.18;
  const palette = [0xd9b878, 0xb85a4a, 0xe4d5b6, 0x8a9a52, 0xd07a5c, 0xf0e6cf, 0xa94a3a, 0x7f8f4f];
  while (px < x1 - 0.22) {
    const tw = 0.46 + rng() * 0.3;
    const cxT = px + tw / 2;
    food.box(mats.stainless, cxT, trayY, z - 0.52, tw, 0.028, 0.86, 0, 0xd8dad8);
    // two rows of composed items per tray, front and back
    for (let row = 0; row < 2; row++) {
      const items = 2;
      for (let i = 0; i < items; i++) {
        const color = palette[Math.floor(rng() * palette.length)];
        const ox = (i - (items - 1) / 2) * (tw / 2.6);
        const oz = z - 0.32 - row * 0.38;
        const k = (i + row) % 3;
        if (k === 0) {
          food.cylinder(mats.fixturePaint, cxT + ox, trayY + 0.085, oz, 0.145 + rng() * 0.03, 0.105, 0.16, 14, color);
          food.cylinder(mats.paper, cxT + ox, trayY + 0.163, oz, 0.125, 0.115, 0.012, 14, 0xf2ecdd);
          // herb garnish so the bowls read as food, not discs
          food.box(mats.fixturePaint, cxT + ox + 0.02, trayY + 0.174, oz, 0.05, 0.018, 0.04, 0.4, 0x5f7a3a);
        } else if (k === 1) {
          for (let s2 = 0; s2 < 4; s2++) {
            food.cylinder(mats.fixturePaint, cxT + ox, trayY + 0.028 + s2 * 0.02, oz, 0.135 - s2 * 0.004, 0.125, 0.014, 16, 0xb65a4b - s2 * 0x030303);
          }
          food.cylinder(mats.fixturePaint, cxT + ox, trayY + 0.024, oz, 0.15, 0.15, 0.012, 16, 0x8a3a30);
        } else {
          food.box(mats.fixturePaint, cxT + ox, trayY + 0.06, oz, 0.21, 0.1, 0.16, rng() * 0.4, color);
          food.box(mats.paper, cxT + ox, trayY + 0.113, oz, 0.2, 0.006, 0.15, rng() * 0.4, 0xf4efe4);
        }
      }
    }
    // label card clipped to the glass
    food.box(mats.paper, cxT, trayY + 0.1, z - 0.99, 0.16, 0.1, 0.02, 0, 0xf4efe4);
    px += tw + 0.06;
  }
  // raised rear deck: salads, olives and deli sides above the trays
  food.box(mats.oak, cx, 1.18, z - 0.78, w - 0.1, 0.04, 0.34, 0, 0xffffff);
  food.box(mats.quartz, cx, 1.205, z - 0.78, w - 0.14, 0.01, 0.3, 0, 0xf0ede6);
  const upper = [0x7f8f4f, 0xd9c7a4, 0xd07a5c, 0x8a9a52, 0xf0e6cf, 0xa94a3a, 0xd9b878, 0x8fa06a];
  for (let i = 0; i < 8; i++) {
    const ux = x0 + 0.48 + i * ((w - 0.96) / 7);
    const col = upper[i % upper.length];
    food.cylinder(mats.fixturePaint, ux, 1.29, z - 0.78, 0.11, 0.095, 0.12, 12, col);
    food.cylinder(mats.paper, ux, 1.355, z - 0.78, 0.1, 0.085, 0.012, 12, 0xf4efe4);
    food.box(mats.fixturePaint, ux + 0.02, 1.36, z - 0.78, 0.05, 0.018, 0.04, 0.5, 0x5f7a3a);
  }
  // a couple of whole hams / slicers behind
  food.cylinder(mats.fixturePaint, x0 + 0.55, 1.04, z - 0.88, 0.14, 0.17, 0.26, 14, 0x9c5a44);
  food.cylinder(mats.stainless, x0 + 0.55, 0.91, z - 0.88, 0.19, 0.19, 0.02, 16, 0xc9cdcb);
  food.build(group, 'service-food');
  placed(0);
}

function buildEastWestCase(
  group: THREE.Group,
  mats: Materials,
  products: ProductSystem,
  side: 'west' | 'east',
  x: number,
  z0: number, z1: number,
  name: string,
  categories: string[],
  doors: boolean,
  placed: Placed,
) {
  const b = new Batcher();
  const glow = new Batcher();
  const glass = new Batcher();
  const sign = new Batcher();
  const facing = side === 'west' ? 1 : -1;
  const depth = 0.95;
  const H = 2.42;
  const frontX = x;
  const backX = x - facing * depth;
  const midX = (frontX + backX) / 2;
  const cx = midX;
  const cz = (z0 + z1) / 2;
  const len = z1 - z0;

  b.box(mats.rubber, cx, 0.07, cz, depth - 0.04, 0.14, len, 0, 0x191b19);
  b.box(mats.fixturePaint, frontX - facing * 0.02, H / 2, cz, 0.04, H, len, 0, COLORS.forest);
  b.box(mats.fixturePaint, frontX - facing * (depth - 0.02), H / 2, cz, 0.04, H, len, 0, COLORS.forest);
  b.box(mats.fixturePaint, cx, H - 0.03, cz, depth, 0.06, len, 0, COLORS.forest);
  b.box(mats.caseInterior, cx - facing * 0.02, H / 2 - 0.05, cz, depth - 0.12, H - 0.46, len - 0.1, 0, 0xf3efe3);
  // interior light strips
  glow.box(mats.caseGlow, frontX - facing * 0.07, H - 0.18, cz, 0.02, 0.03, len - 0.12, 0, 0xffffff);
  for (const y of [0.36, 0.76, 1.16, 1.56, 1.9]) {
    b.box(mats.stainless, cx - facing * 0.02, y, cz, depth - 0.18, 0.016, len - 0.14, 0, 0xd8dad9);
    b.box(mats.lightFrame, frontX - facing * 0.1, y + 0.014, cz, 0.02, 0.045, len - 0.14, 0, 0xe9e7df);
    glow.box(mats.caseGlow, frontX - facing * 0.085, y - 0.012, cz, 0.018, 0.008, len - 0.18, 0, 0xfff6e6);
    // product fill on each shelf (east/west)
    if (y < 1.6) {
      const n = fillEastWestProducts(products, frontX - facing * 0.35, z0 + 0.06, z1 - 0.06, facing, categories, [y], 0.35);
      placed(n);
    }
  }
  if (doors) {
    const doorCount = Math.max(2, Math.round(len / 1.1));
    const dw = len / doorCount;
    for (let i = 0; i < doorCount; i++) {
      const dz = z0 + dw * (i + 0.5);
      const m = new THREE.Matrix4().makeRotationY(facing > 0 ? Math.PI / 2 : -Math.PI / 2);
      m.setPosition(frontX, H / 2 - 0.02, dz);
      glass.add(new THREE.PlaneGeometry(dw - 0.05, H - 0.12), mats.glass, m);
      b.box(mats.darkMetal, frontX, H / 2, dz - dw / 2 + 0.02, 0.035, H - 0.06, 0.03, 0, 0x22251f);
      b.box(mats.darkMetal, frontX, H / 2, dz + dw / 2 - 0.02, 0.035, H - 0.06, 0.03, 0, 0x22251f);
      b.box(mats.darkMetal, frontX, 0.09, dz, 0.035, 0.03, dw, 0, 0x22251f);
      b.box(mats.darkMetal, frontX, H - 0.08, dz, 0.035, 0.05, dw, 0, 0x22251f);
    }
  }
  b.box(mats.fixturePaint, frontX - facing * 0.14, H - 0.12, cz, 0.05, 0.42, len, 0, COLORS.forest);
  addSign(sign, mats, frontX - facing * 0.18, H - 0.12, cz, Math.min(len - 0.3, 3.4), 0.28, facing > 0 ? Math.PI / 2 : -Math.PI / 2, {
    title: name, kicker: 'Meridian Market', bg: '#10382c', fg: '#f3eee3', accent: '#d9a441',
  });
  b.build(group, 'side-case');
  glow.build(group, 'side-case-glow');
  glass.build(group, 'side-case-glass');
  sign.build(group, 'side-case-sign');
}

// ---------------------------------------------------------------------------
// Wine: oak racks with upright bottles
// ---------------------------------------------------------------------------

function buildWineRacks(
  group: THREE.Group,
  mats: Materials,
  products: ProductSystem,
  x: number,
  z0: number, z1: number,
  placed: Placed,
) {
  const b = new Batcher();
  const cz = (z0 + z1) / 2;
  const len = z1 - z0;
  // fluted oak backing
  addFlutedWall(b, mats, x - 0.18, cz, len, 3.0, Math.PI / 2, 0xf2e4cf);
  // dark base and bays
  b.box(mats.rubber, x + 0.18, 0.06, cz, 0.7, 0.12, len, 0, 0x1d1f1c);
  const bays = 5;
  const bayW = len / bays;
  for (let i = 0; i <= bays; i++) {
    b.box(mats.walnut, x + 0.25, 1.2, z0 + i * bayW, 0.68, 2.4, 0.05, 0, 0x3d2c21);
  }
  const shelfYs = [0.24, 0.62, 1.0, 1.38, 1.76, 2.1];
  for (let bay = 0; bay < bays; bay++) {
    for (let s = 0; s < shelfYs.length; s++) {
      const y = shelfYs[s];
      const z = z0 + bay * bayW + bayW / 2;
      b.box(mats.oak, x + 0.5, y, z, 0.5, 0.045, bayW - 0.06, 0, 0xffffff);
      b.box(mats.darkMetal, x + 0.27, y - 0.02, z, 0.015, 0.05, bayW - 0.06, 0, 0x2c2e29);
      // bottles
      const pools = products.productsFor(s < 2 ? 'Beer' : 'Wine').filter((p) => p.shape === 'bottle' || p.shape === 'can');
      const pool = pools.length ? pools : products.productsFor('Wine');
      if (!pool.length) continue;
      const rng = mulberry32(770 + bay * 31 + s * 7);
      const tints = s < 2 ? ['#c98d3f', '#3f5c34', '#d9c9a2', '#7a3a26'] : ['#31432f', '#3c2430', '#e4d8b6', '#5a2a28'];
      let zz = z - bayW / 2 + 0.09;
      let guard = 0;
      let pick = 0;
      while (zz < z + bayW / 2 - 0.08 && guard++ < 16) {
        const p = pool[(pick++ * 7 + Math.floor(rng() * pool.length)) % pool.length];
        if (p.dims[1] > shelfYs[Math.min(s + 1, shelfYs.length - 1)] - y + 0.4) { zz += 0.08; continue; }
        products.addProductAt(p, x + 0.48, y + 0.026, zz, Math.PI / 2 + (rng() - 0.5) * 0.08, 1, tints[Math.floor(rng() * tints.length)]);
        placed(1);
        zz += Math.max(0.085, p.dims[2] * 0.7 + 0.035);
      }
    }
  }
  // stock crates and a chalkboard in the corner beside the racks
  {
    const stackRng = mulberry32(881);
    for (let i = 0; i < 5; i++) {
      const ox = -0.15 + (i % 2) * 0.42 + (stackRng() - 0.5) * 0.06;
      const oz = 4.35 + Math.floor(i / 2) * 0.34 + (stackRng() - 0.5) * 0.05;
      const oy = i < 2 ? 0.16 : i < 4 ? 0.48 : 0.8;
      b.box(mats.cardboard, x + 0.7 + ox, oy, oz, 0.34, 0.32, 0.3, (stackRng() - 0.5) * 0.1, 0xd8c4a2);
    }
    const chalkTex = canvasTextureFromSize(512, 720, (ctx, w, h) => {
      ctx.fillStyle = '#23302a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(243,238,227,0.5)';
      ctx.lineWidth = 3;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = '#f3eee3';
      ctx.textAlign = 'center';
      ctx.font = '500 66px Georgia, serif';
      ctx.fillText('Natural Wine', w / 2, 150);
      ctx.font = '500 66px Georgia, serif';
      ctx.fillText('Tasting', w / 2, 232);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(w / 2 - 70, 270, 140, 4);
      ctx.fillStyle = 'rgba(243,238,227,0.85)';
      ctx.font = '500 38px Helvetica, Arial, sans-serif';
      ctx.fillText('Friday  ·  6 – 9 pm', w / 2, 352);
      ctx.font = 'italic 500 32px Georgia, serif';
      ctx.fillStyle = 'rgba(243,238,227,0.6)';
      ctx.fillText('six growers, twelve pours', w / 2, 416);
      ctx.fillText('ask at the counter', w / 2, 462);
    });
    const chalk = new THREE.MeshStandardMaterial({
      map: chalkTex, roughness: 0.92, metalness: 0, emissive: 0xffffff, emissiveMap: chalkTex, emissiveIntensity: 0.04,
    });
    b.box(mats.walnut, x + 0.82, 0.02, 5.35, 0.5, 0.06, 0.06, 0, 0x3d2c21);
    const m = new THREE.Matrix4().makeRotationY(Math.PI / 2);
    m.setPosition(x + 0.86, 0.62, 5.32);
    b.add(new THREE.PlaneGeometry(0.52, 0.74), chalk, m);
    b.box(mats.walnut, x + 0.86, 0.06, 5.32, 0.04, 0.12, 0.62, 0, 0x3d2c21);
  }

  // top timber + sign
  b.box(mats.walnut, x + 0.5, 2.36, cz, 0.62, 0.16, len, 0, 0x3d2c21);
  // warm strip lights under each oak shelf
  const glow = new Batcher();
  for (const y of shelfYs) {
    glow.box(mats.caseGlow, x + 0.24, y - 0.045, cz, 0.012, 0.012, len - 0.2, 0, 0xffe6bd);
  }
  b.build(group, 'wine-racks');
  glow.build(group, 'wine-glow');
}

// ---------------------------------------------------------------------------
// East wall: deli, beauty, pharmacy
// ---------------------------------------------------------------------------

function buildEastWestService(
  group: THREE.Group,
  mats: Materials,
  products: ProductSystem,
  x: number,
  z0: number, z1: number,
  name: string,
  categories: string[],
  placed: Placed,
) {
  const b = new Batcher();
  const glass = new Batcher();
  const cz = (z0 + z1) / 2;
  const len = z1 - z0;
  const frontX = x;
  const backX = x + 0.95;
  // body faces west into the store
  b.box(mats.rubber, x + 0.48, 0.05, cz, 0.95, 0.1, len, 0, 0x1d1f1c);
  b.box(mats.fixturePaint, x + 0.48, 0.45, cz, 0.9, 0.7, len, 0, COLORS.forest);
  b.box(mats.oak, x + 0.48, 0.82, cz, 1.0, 0.06, len + 0.06, 0, 0xffffff);
  b.box(mats.quartz, x + 0.48, 0.87, cz, 0.84, 0.04, len - 0.04, 0, 0xf0ede6);
  const g = new THREE.Matrix4();
  g.makeRotationY(-Math.PI / 2);
  g.setPosition(frontX, 1.18, cz);
  glass.add(new THREE.PlaneGeometry(len - 0.08, 0.62), mats.glass, g);
  b.box(mats.brass, frontX, 1.51, cz, 0.025, 0.03, len - 0.08, 0, 0xb08d4e);
  addSign(b, mats, backX + 0.02, 2.24, cz, Math.min(len - 0.3, 3.4), 0.32, -Math.PI / 2, {
    title: name, kicker: 'Cut to order', bg: '#0e2b21', fg: '#f3eee3', accent: '#d9a441',
  });
  // food trays along the counter
  const food = new Batcher();
  const rng = mulberry32(650);
  const palette = [0xc7a46a, 0xa34c3d, 0xd9c7a4, 0x7d8b4c, 0xbb6b4e, 0xe0d3b3];
  for (let z = z0 + 0.25; z < z1 - 0.2; z += 0.55) {
    food.box(mats.stainless, x + 0.45, 0.9, z, 0.7, 0.03, 0.46, 0, 0xd8dad8);
    food.cylinder(mats.fixturePaint, x + 0.45, 0.97, z, 0.16, 0.1, 0.12, 12, palette[Math.floor(rng() * palette.length)]);
  }
  // slicer and scale
  b.box(mats.stainless, x + 0.5, 1.0, z0 + 0.35, 0.5, 0.22, 0.4, 0, 0xd2d4d2);
  b.box(mats.darkMetal, x + 0.5, 1.15, z0 + 0.35, 0.38, 0.12, 0.3, 0, 0x2c2e2b);
  b.build(group, 'east-service');
  glass.build(group, 'east-service-glass');
  food.build(group, 'east-service-food');
  placed(0);
}

function buildBeauty(
  group: THREE.Group,
  mats: Materials,
  products: ProductSystem,
  x: number,
  z0: number, z1: number,
  placed: Placed,
) {
  const b = new Batcher();
  const cz = (z0 + z1) / 2;
  const len = z1 - z0;
  // cream shelving against the east wall, oak trim
  b.box(mats.fixturePaint, x + 0.2, 0.08, cz, 0.4, 0.16, len, 0, 0xf1ebdf);
  for (let s = 0; s < 5; s++) {
    const y = 0.28 + s * 0.4;
    b.box(mats.oak, x + 0.08, y, cz, 0.55, 0.04, len - 0.08, 0, 0xfaf4e6);
    b.box(mats.fixturePaint, x + 0.33, y + 0.2, cz, 0.04, 0.4, len - 0.08, 0, 0xece4d4);
    const n = fillEastWestProducts(products, x + 0.15, z0 + 0.08, z1 - 0.08, -1, ['Personal Care', 'Baby'], [y + 0.02], 0.3);
    placed(n);
  }
  // vertical dividers
  for (let i = 0; i <= 4; i++) {
    b.box(mats.walnut, x + 0.1, 1.12, z0 + (len / 4) * i, 0.5, 2.24, 0.04, 0, 0x4a3428);
  }
  b.box(mats.walnut, x + 0.12, 2.3, cz, 0.62, 0.16, len + 0.05, 0, 0x4a3428);
  addSign(b, mats, x - 0.03, 2.32, cz, Math.min(len - 0.2, 3.2), 0.28, -Math.PI / 2, {
    title: 'Health & Beauty', kicker: 'Everyday essentials', bg: '#10382c', fg: '#f3eee3', accent: '#c0603c',
  });
  b.build(group, 'beauty');
}

function buildPharmacy(
  group: THREE.Group,
  mats: Materials,
  products: ProductSystem,
  x: number,
  z0: number, z1: number,
  placed: Placed,
) {
  const b = new Batcher();
  const cz = (z0 + z1) / 2;
  const len = z1 - z0;
  // counter
  b.box(mats.rubber, x + 0.35, 0.05, cz, 0.7, 0.1, len - 0.1, 0, 0x1d1f1c);
  b.box(mats.fixturePaint, x + 0.35, 0.45, cz, 0.66, 0.7, len - 0.12, 0, 0xf1ebdf);
  b.box(mats.quartz, x + 0.35, 0.82, cz, 0.72, 0.05, len - 0.06, 0, 0xf0ede6);
  b.box(mats.walnut, x + 0.35, 0.66, cz, 0.68, 0.03, len - 0.1, 0, 0x4a3428);
  // register
  b.box(mats.darkMetal, x + 0.34, 0.9, cz - len * 0.22, 0.3, 0.08, 0.24, 0, 0x262825);
  b.box(new THREE.MeshBasicMaterial({ color: 0x9fbfa8 }), x + 0.34, 1.06, cz - len * 0.22, 0.26, 0.2, 0.02, 0.3, 0xa9c9b2);
  // back shelving with health products
  for (let s = 0; s < 4; s++) {
    const y = 0.3 + s * 0.42;
    b.box(mats.oak, x + 0.75, y, cz, 0.4, 0.04, len - 0.15, 0, 0xfaf4e6);
  }
  addSign(b, mats, x + 0.9, 2.18, cz, Math.min(len - 0.2, 2.6), 0.28, -Math.PI / 2, {
    title: 'Pharmacy', kicker: 'Ask our pharmacist', bg: '#10382c', fg: '#f3eee3', accent: '#d9a441',
  });
  b.build(group, 'pharmacy');
  placed(fillEastWestProducts(products, x + 0.6, z0 + 0.1, z1 - 0.1, -1, ['Personal Care'], [0.86], 0.35));
}
