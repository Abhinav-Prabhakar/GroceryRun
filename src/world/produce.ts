import * as THREE from 'three';
import { Batcher } from './batch';
import { Materials } from './materials';
import { addProduceTable, canvasTextureFromSize, COLORS } from './fixtures';
import { getProduceTables } from './layout';
import { mulberry32, RNG } from '../utils/seed';

/**
 * Produce: tiered oak tables, wooden crates and a few thousand instanced
 * fruit and vegetables with per-instance colour. One draw call per kind.
 */

type Kind = {
  name: string;
  price: string;
  geometry: 'sphere' | 'pear' | 'banana' | 'cone' | 'leafy' | 'grapes' | 'pineapple' | 'mushroom';
  colors: string[];
  size: [number, number]; // diameter in metres
  spacing: number;
  layer: number;
  roughness: number;
  squash?: number;
  stack?: number;
};

const KINDS: Kind[] = [
  { name: 'Honeycrisp Apples', price: '$4.29 / lb', geometry: 'sphere', colors: ['#b03028', '#c04338', '#a62b24', '#c95a44'], size: [0.082, 0.098], spacing: 0.095, layer: 0.085, roughness: 0.38 },
  { name: 'Granny Smith Apples', price: '$3.99 / lb', geometry: 'sphere', colors: ['#7f9b45', '#8fa94f', '#6f8b3c'], size: [0.08, 0.094], spacing: 0.092, layer: 0.083, roughness: 0.38 },
  { name: 'Navel Oranges', price: '$1.29 / lb', geometry: 'sphere', colors: ['#dd8428', '#e69132', '#cf7722'], size: [0.082, 0.096], spacing: 0.094, layer: 0.086, roughness: 0.52 },
  { name: 'Meyer Lemons', price: '$2.49 / lb', geometry: 'sphere', colors: ['#e2c342', '#e8cf54', '#d7b838'], size: [0.062, 0.072], spacing: 0.072, layer: 0.066, roughness: 0.46, squash: 0.85 },
  { name: 'Limes', price: '$0.89 / ea', geometry: 'sphere', colors: ['#759739', '#86a343', '#68882f'], size: [0.05, 0.058], spacing: 0.06, layer: 0.055, roughness: 0.42 },
  { name: 'Vine Tomatoes', price: '$3.49 / lb', geometry: 'sphere', colors: ['#c23a2a', '#ce4a32', '#b43225'], size: [0.068, 0.082], spacing: 0.082, layer: 0.074, roughness: 0.34, squash: 0.88 },
  { name: 'Hass Avocados', price: '$1.79 / ea', geometry: 'pear', colors: ['#3c4a25', '#46552b', '#333f20'], size: [0.07, 0.085], spacing: 0.09, layer: 0.078, roughness: 0.64 },
  { name: 'Bartlett Pears', price: '$2.79 / lb', geometry: 'pear', colors: ['#b3ad52', '#c2bb5e', '#a49c46'], size: [0.072, 0.086], spacing: 0.088, layer: 0.08, roughness: 0.4 },
  { name: 'White Peaches', price: '$4.99 / lb', geometry: 'sphere', colors: ['#dda183', '#e8b39a', '#d18d70'], size: [0.075, 0.088], spacing: 0.088, layer: 0.08, roughness: 0.44 },
  { name: 'Black Plums', price: '$2.99 / lb', geometry: 'sphere', colors: ['#5b3348', '#6a3d54', '#4c2a3c'], size: [0.056, 0.066], spacing: 0.068, layer: 0.062, roughness: 0.32 },
  { name: 'Red Onions', price: '$1.49 / lb', geometry: 'sphere', colors: ['#8e4a63', '#9d5770', '#7e4057'], size: [0.075, 0.09], spacing: 0.09, layer: 0.082, roughness: 0.5, squash: 0.92 },
  { name: 'Yellow Onions', price: '$0.99 / lb', geometry: 'sphere', colors: ['#c29a5f', '#cfab6f', '#b48a50'], size: [0.078, 0.092], spacing: 0.092, layer: 0.084, roughness: 0.52, squash: 0.92 },
  { name: 'Russet Potatoes', price: '$0.89 / lb', geometry: 'sphere', colors: ['#ab8350', '#b99058', '#9c7444'], size: [0.085, 0.11], spacing: 0.1, layer: 0.09, roughness: 0.7, squash: 0.8 },
  { name: 'Sweet Potatoes', price: '$1.69 / lb', geometry: 'sphere', colors: ['#9c5537', '#ad6243', '#8a4a2e'], size: [0.08, 0.12], spacing: 0.1, layer: 0.088, roughness: 0.68, squash: 0.76 },
  { name: 'Garlic', price: '$0.69 / ea', geometry: 'sphere', colors: ['#e9e1cd', '#f0e8d6', '#ded4bd'], size: [0.05, 0.06], spacing: 0.062, layer: 0.058, roughness: 0.62, squash: 0.85 },
  { name: 'Carrots', price: '$1.39 / lb', geometry: 'cone', colors: ['#d97a2f', '#e28437', '#c96c24'], size: [0.04, 0.05], spacing: 0.052, layer: 0.06, roughness: 0.6 },
  { name: 'Red Peppers', price: '$2.49 / lb', geometry: 'sphere', colors: ['#b5332a', '#c44134', '#a32a22'], size: [0.08, 0.095], spacing: 0.095, layer: 0.085, roughness: 0.3, squash: 0.88 },
  { name: 'Yellow Peppers', price: '$2.49 / lb', geometry: 'sphere', colors: ['#d8a534', '#e4b444', '#c79626'], size: [0.08, 0.095], spacing: 0.095, layer: 0.085, roughness: 0.3, squash: 0.88 },
  { name: 'Eggplant', price: '$2.99 / lb', geometry: 'pear', colors: ['#4a2b4a', '#54345a', '#3f233f'], size: [0.075, 0.105], spacing: 0.095, layer: 0.085, roughness: 0.3 },
  { name: 'Green Cabbage', price: '$0.79 / lb', geometry: 'leafy', colors: ['#7c9b5a', '#89a664', '#6d8b4d'], size: [0.13, 0.15], spacing: 0.155, layer: 0.13, roughness: 0.6 },
  { name: 'Red Cabbage', price: '$0.99 / lb', geometry: 'leafy', colors: ['#5d3a5a', '#694469', '#51304f'], size: [0.13, 0.15], spacing: 0.155, layer: 0.13, roughness: 0.58 },
  { name: 'Romaine Lettuce', price: '$1.99 / ea', geometry: 'leafy', colors: ['#6f9b46', '#7fa851', '#5f8b3a'], size: [0.09, 0.11], spacing: 0.12, layer: 0.095, roughness: 0.55 },
  { name: 'Broccoli', price: '$2.29 / lb', geometry: 'leafy', colors: ['#3f6b35', '#4a7a3d', '#365e2c'], size: [0.1, 0.13], spacing: 0.13, layer: 0.105, roughness: 0.6 },
  { name: 'Cauliflower', price: '$2.99 / ea', geometry: 'leafy', colors: ['#e7e1c8', '#f0ead4', '#ded6ba'], size: [0.11, 0.13], spacing: 0.13, layer: 0.105, roughness: 0.66 },
  { name: 'Watermelon', price: '$0.59 / lb', geometry: 'sphere', colors: ['#3f6b3a', '#4a7a44', '#355e31'], size: [0.2, 0.26], spacing: 0.29, layer: 0.24, roughness: 0.42, squash: 0.86, stack: 1 },
  { name: 'Pineapple', price: '$3.99 / ea', geometry: 'pineapple', colors: ['#b98a3a', '#c79442', '#a87b2f'], size: [0.15, 0.17], spacing: 0.2, layer: 0.11, roughness: 0.55, stack: 1 },
  { name: 'Bananas', price: '$0.69 / lb', geometry: 'banana', colors: ['#d8b84a', '#e3c557', '#c9a93d'], size: [0.16, 0.18], spacing: 0.19, layer: 0.075, roughness: 0.44, stack: 2 },
  { name: 'Red Grapes', price: '$3.99 / lb', geometry: 'grapes', colors: ['#6a4a73', '#795780', '#5d3d66'], size: [0.21, 0.24], spacing: 0.19, layer: 0.1, roughness: 0.3 },
  { name: 'Green Grapes', price: '$3.99 / lb', geometry: 'grapes', colors: ['#a9b968', '#b8c776', '#9aab58'], size: [0.21, 0.24], spacing: 0.19, layer: 0.1, roughness: 0.3 },
  { name: 'Cremini Mushrooms', price: '$3.49 / lb', geometry: 'mushroom', colors: ['#cbbda6', '#d6c9b3', '#bfb097'], size: [0.05, 0.062], spacing: 0.062, layer: 0.05, roughness: 0.68, squash: 0.82 },
  { name: 'Ginger Root', price: '$2.99 / lb', geometry: 'sphere', colors: ['#bd9562', '#c9a16e', '#b08854'], size: [0.05, 0.07], spacing: 0.075, layer: 0.06, roughness: 0.72, squash: 0.72 },
];

type Crate = {
  x: number;
  z: number;
  y: number;
  rotY: number;
  kind: number;
};

export type ProduceResult = {
  group: THREE.Group;
  count: number;
};

export function buildProduce(mats: Materials): ProduceResult {
  const group = new THREE.Group();
  group.name = 'produce';

  const tables = getProduceTables().map((t) => ({ x: t.x, z: t.z, w: t.w, d: t.d }));
  const b = new Batcher();
  for (const t of tables) addProduceTable(b, mats, t.x, t.z, t.w, t.d);

  // crates: two per tier, three tiers each table
  const crates: Crate[] = [];
  const rng = mulberry32(2026);
  let kindCursor = 0;
  const tierHeights = [0.645, 0.725, 0.645];
  for (const t of tables) {
    for (let tier = 0; tier < 3; tier++) {
      const tx = t.x - t.w / 2 + (tier + 0.5) * (t.w / 3);
      for (const dz of [-0.56, 0, 0.56]) {
        kindCursor = (kindCursor + 1 + Math.floor(rng() * 3)) % KINDS.length;
        crates.push({
          x: tx + (rng() - 0.5) * 0.03,
          z: t.z + dz,
          y: tierHeights[tier],
          rotY: (rng() - 0.5) * 0.04,
          kind: kindCursor,
        });
      }
    }
  }

  // build crates and their fruit
  const produce = new ProduceInstances();
  for (const c of crates) {
    addCrate(b, mats, c.x, c.y, c.z, 0.88, 0.5, c.rotY, 0.17);
    produce.fill(KINDS[c.kind], c.x, c.y + 0.03, c.z, 0.78, 0.42, c.rotY, rng, 1, 0.16);
  }

  // east wall: crates on a stepped green shelf, plus flower buckets
  const wallKinds = [0, 3, 6, 9, 12, 17, 20, 23, 26, 4];
  for (let i = 0; i < wallKinds.length; i++) {
    const z = 7.1 + i * 0.62;
    addCrate(b, mats, -19.25, 0.56 + (i % 2) * 0.5, z, 0.5, 0.46, Math.PI / 2, 0.16);
    produce.fill(KINDS[wallKinds[i]], -19.25, 0.6 + (i % 2) * 0.5, z, 0.38, 0.4, Math.PI / 2, rng, 1, 0.15);
  }
  // simple stepped shelf underneath the wall crates
  for (let i = 0; i < 10; i++) {
    const z = 7.1 + i * 0.62;
    b.box(mats.metalPaint, -19.55, 0.28, z, 0.6, 0.56, 0.58, 0, COLORS.forest);
    b.box(mats.oak, -19.25, 0.565, z, 0.56, 0.05, 0.56, 0, 0xffffff);
    if (i % 2 === 1) b.box(mats.oak, -19.25, 1.065, z, 0.56, 0.05, 0.56, 0, 0xffffff);
  }

  // promo island between produce and the entrance: two round oak bins
  const promos = [
    { x: -4.3, z: 9.15, kind: 2, label: 'Navel Oranges', price: '3 for $5' },
    { x: -4.3, z: 11.35, kind: 0, label: 'Honeycrisp Apples', price: '$4.29 / lb' },
  ];
  for (const promo of promos) {
    const { x, z, kind } = promo;
    b.cylinder(mats.rubber, x, 0.045, z, 0.52, 0.52, 0.09, 22, 0x1b1d1a);
    b.cylinder(mats.walnut, x, 0.3, z, 0.56, 0.48, 0.46, 22, 0x4a3428);
    b.cylinder(mats.oak, x, 0.55, z, 0.6, 0.6, 0.05, 22, 0xffffff);
    b.cylinder(mats.darkMetal, x, 0.585, z, 0.545, 0.545, 0.012, 22, 0x2a2c27);
    produce.fill(KINDS[kind], x, 0.56, z, 0.76, 0.76, 0, rng, 1, 0.16);
    addPriceCard(b, x, 0.9, z + 0.18, promo.label, promo.price);
  }
  // a low stack of spare crates beside the promo island
  addCrate(b, mats, -5.35, 0.02, 10.3, 0.62, 0.46, 0.08, 0.3);
  addCrate(b, mats, -5.33, 0.32, 10.31, 0.58, 0.44, -0.05, 0.28);

  // flowers in zinc buckets near the entrance corner
  const buckets = [-9.4, -8.75, -8.1];
  for (let i = 0; i < buckets.length; i++) {
    const x = buckets[i];
    b.cylinder(mats.stainless, x, 0.4, 11.9, 0.16, 0.14, 0.8, 12, 0xc5c8c7);
    b.cylinder(mats.rubber, x, 0.44, 11.9, 0.155, 0.14, 0.55, 12, 0x2a2b28);
    produce.fillStems(x, 11.9, i);
  }
  b.box(mats.metalPaint, -8.75, 0.12, 11.9, 1.9, 0.24, 0.52, 0, COLORS.forest);

  b.build(group);
  produce.build(group);

  // price cards on the table ends
  const cardBatch = new Batcher();
  let cardIndex = 0;
  for (const t of tables) {
    for (const tier of [-1, 0, 1]) {
      const kind = KINDS[(cardIndex * 5 + 3) % KINDS.length];
      addPriceCard(cardBatch, t.x + tier * (t.w / 3), 0.72, t.z - (t.d / 2 + 0.1), kind.name, kind.price);
      cardIndex++;
    }
  }
  cardBatch.build(group, 'produce-cards');

  // overhead misting line (thin brass pipe with nozzles)
  const mist = new Batcher();
  for (const t of tables) {
    mist.box(mats.brass, t.x, 2.62, t.z, t.w - 0.3, 0.022, 0.022, 0, 0xb08d4e);
    for (let i = 0; i < 5; i++) {
      const x = t.x - t.w / 2 + 0.4 + i * 0.65;
      mist.box(mats.brass, x, 2.57, t.z, 0.016, 0.1, 0.016, 0, 0xb08d4e);
    }
  }
  mist.build(group, 'misting');

  return { group, count: produce.total };
}

function mergeSimple(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let count = 0;
  for (const g of geos) count += g.attributes.position.count;
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  let off = 0;
  for (const g of geos) {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const t = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      pos[(off + i) * 3] = p.getX(i);
      pos[(off + i) * 3 + 1] = p.getY(i);
      pos[(off + i) * 3 + 2] = p.getZ(i);
      nor[(off + i) * 3] = n.getX(i);
      nor[(off + i) * 3 + 1] = n.getY(i);
      nor[(off + i) * 3 + 2] = n.getZ(i);
      if (t) {
        uv[(off + i) * 2] = t.getX(i);
        uv[(off + i) * 2 + 1] = t.getY(i);
      }
    }
    off += p.count;
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return merged;
}

/** Spiky crown that sits on top of a pineapple (unit space, origin at body base). */
function pineappleCrown(): THREE.BufferGeometry {
  const leaves: THREE.BufferGeometry[] = [];
  const rng = mulberry32(909);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + rng() * 0.3;
    const h = 0.62 + rng() * 0.32;
    const leaf = new THREE.ConeGeometry(0.06, h, 4);
    leaf.translate(0, h / 2, 0);
    const m = new THREE.Matrix4().makeRotationY(a);
    const tilt = new THREE.Matrix4().makeRotationZ(0.38 + rng() * 0.3);
    m.multiply(tilt);
    leaf.applyMatrix4(m);
    leaf.translate(0, 0.72, 0);
    leaves.push(leaf);
  }
  return mergeSimple(leaves);
}

class ProduceInstances {
  private groups = new Map<string, { kind: Kind; matrices: THREE.Matrix4[]; colors: THREE.Color[] }>();
  private crowns: THREE.Matrix4[] = [];
  private cache = new Map<string, THREE.BufferGeometry>();
  total = 0;
  private stemMat = new THREE.MeshStandardMaterial({ color: 0x486b34, roughness: 0.6 });
  private flowerMats = [
    new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.5 }),
    new THREE.MeshStandardMaterial({ color: 0xc0603c, roughness: 0.5 }),
    new THREE.MeshStandardMaterial({ color: 0xe8d5c4, roughness: 0.5 }),
    new THREE.MeshStandardMaterial({ color: 0xa45a82, roughness: 0.5 }),
  ];

  fill(kind: Kind, x: number, y: number, z: number, w: number, d: number, rotY: number, rng: RNG, density = 1, rim = 0.2) {
    const [minS, maxS] = kind.size;
    const spacing = kind.spacing;
    const cols = Math.max(1, Math.floor(w / spacing));
    const rows = Math.max(1, Math.floor(d / spacing));
    const dx = w / cols;
    const dz = d / rows;
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const geo = this.geometry(kind);
    geo.computeBoundingBox();
    const baseY = -(geo.boundingBox?.min.y ?? 0);
    const layers = kind.stack ?? (kind.geometry === 'banana' || kind.geometry === 'grapes' ? 1 : 3);
    for (let layer = 0; layer < layers; layer++) {
      const ly = y + 0.042 + layer * kind.layer * 0.6;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const topDensity = ly + kind.layer > y + rim ? 0.86 : 0.97;
          if (rng() > topDensity * density) continue;
          const lx = -w / 2 + dx * (i + 0.5) + (rng() - 0.5) * dx * 0.35 + (layer % 2) * dx * 0.3;
          const lz = -d / 2 + dz * (j + 0.5) + (rng() - 0.5) * dz * 0.35;
          const px = x + lx * cos - lz * sin;
          const pz = z + lx * sin + lz * cos;
          const s = minS + rng() * (maxS - minS);
          const m = new THREE.Matrix4();
          const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(
            kind.geometry === 'banana' || kind.geometry === 'cone' ? (rng() - 0.5) * 0.7 : 0,
            rng() * Math.PI * 2,
            kind.geometry === 'cone' ? Math.PI / 2 + (rng() - 0.5) * 0.3 : (rng() - 0.5) * 0.3,
          ));
          m.compose(
            new THREE.Vector3(px, ly + baseY * s, pz),
            q,
            new THREE.Vector3(s, s * (kind.squash ?? 1), s),
          );
          if (kind.geometry === 'pineapple') this.crowns.push(m.clone());
          const key = `${kind.geometry}-${kind.roughness}`;
          let g = this.groups.get(key);
          if (!g) {
            g = { kind, matrices: [], colors: [] };
            this.groups.set(key, g);
          }
          g.matrices.push(m);
          const c = new THREE.Color(kind.colors[Math.floor(rng() * kind.colors.length)]);
          c.offsetHSL((rng() - 0.5) * 0.02, (rng() - 0.5) * 0.06, (rng() - 0.5) * 0.07);
          g.colors.push(c);
          this.total++;
        }
      }
    }
  }

  fillStems(x: number, z: number, variant: number) {
    const flowerMat = this.flowerMats[variant % this.flowerMats.length];
    const stemGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.45, 4);
    const headGeo = new THREE.SphereGeometry(0.05, 8, 6);
    const stems = new THREE.InstancedMesh(stemGeo, this.stemMat, 24);
    const heads = new THREE.InstancedMesh(headGeo, flowerMat, 24);
    const rng = mulberry32(711 + variant);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 24; i++) {
      const a = rng() * Math.PI * 2;
      const r = rng() * 0.11;
      const px = x + Math.cos(a) * r;
      const pz = z + Math.sin(a) * r;
      const h = 0.3 + rng() * 0.35;
      m.makeTranslation(px, 0.82 + h / 2, pz);
      stems.setMatrixAt(i, m);
      m.makeTranslation(px, 0.82 + h, pz);
      heads.setMatrixAt(i, m);
    }
    // added to scene by caller via parent; use a static group attached to document
    stems.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;
    stems.frustumCulled = false;
    heads.frustumCulled = false;
    this.pendingStems.push(stems, heads);
  }

  pendingStems: THREE.Mesh[] = [];

  build(parent: THREE.Group) {
    const materials: Record<string, THREE.MeshStandardMaterial> = {};
    for (const [key, g] of this.groups) {
      const geo = this.geometry(g.kind);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: g.kind.roughness,
        metalness: 0.02,
        envMapIntensity: 0.35,
      });
      materials[key] = mat;
      const mesh = new THREE.InstancedMesh(geo, mat, g.matrices.length);
      g.matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
      g.colors.forEach((c, i) => mesh.setColorAt(i, c));
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.name = `produce-${key}`;
      parent.add(mesh);
    }
    if (this.crowns.length) {
      const crownGeo = pineappleCrown();
      const crownMat = new THREE.MeshStandardMaterial({ color: 0x33532a, roughness: 0.6, metalness: 0.02, envMapIntensity: 0.3 });
      const mesh = new THREE.InstancedMesh(crownGeo, crownMat, this.crowns.length);
      this.crowns.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.name = 'produce-crowns';
      parent.add(mesh);
    }
    for (const mesh of this.pendingStems) parent.add(mesh);
  }

  private geometry(kind: Kind): THREE.BufferGeometry {
    const cached = this.cache.get(kind.geometry);
    if (cached) return cached;
    let geo: THREE.BufferGeometry;
    switch (kind.geometry) {
      case 'pear': {
        const pts: THREE.Vector2[] = [
          new THREE.Vector2(0.02, 0),
          new THREE.Vector2(0.32, 0.08),
          new THREE.Vector2(0.46, 0.3),
          new THREE.Vector2(0.4, 0.56),
          new THREE.Vector2(0.22, 0.82),
          new THREE.Vector2(0.12, 1),
        ];
        geo = new THREE.LatheGeometry(pts, 10);
        break;
      }
      case 'banana': {
        const parts: THREE.BufferGeometry[] = [];
        for (let i = 0; i < 3; i++) {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.62, 0.09 + i * 0.045, -0.13 + i * 0.13),
            new THREE.Vector3(-0.24, 0.03 + i * 0.045, -0.05 + i * 0.11),
            new THREE.Vector3(0.24, 0.03 + i * 0.045, 0.05 + i * 0.09),
            new THREE.Vector3(0.62, 0.1 + i * 0.045, 0.13 + i * 0.07),
          ]);
          parts.push(new THREE.TubeGeometry(curve, 8, 0.055, 6, false));
        }
        geo = mergeSimple(parts);
        break;
      }
      case 'cone':
        geo = new THREE.ConeGeometry(0.16, 1, 8);
        break;
      case 'leafy': {
        const sphere = new THREE.SphereGeometry(0.5, 10, 8);
        const pos = sphere.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
          const n = 1 + (Math.sin(v.x * 23 + v.y * 17) + Math.cos(v.z * 19 + v.x * 11)) * 0.06;
          v.multiplyScalar(n);
          pos.setXYZ(i, v.x, v.y * 0.85, v.z);
        }
        sphere.computeVertexNormals();
        geo = sphere;
        break;
      }
      case 'grapes': {
        const geos: THREE.BufferGeometry[] = [];
        const rng = mulberry32(505);
        for (let i = 0; i < 30; i++) {
          const s = new THREE.SphereGeometry(0.115, 6, 5);
          const a = rng() * Math.PI * 2;
          const rr = Math.sqrt(rng()) * 0.32;
          const h = 0.12 + (1 - rr / 0.32) * 0.5 + rng() * 0.08;
          s.translate(Math.cos(a) * rr, h, Math.sin(a) * rr);
          geos.push(s);
        }
        geo = mergeSimple(geos);
        break;
      }
      case 'pineapple': {
        const body = new THREE.CylinderGeometry(0.36, 0.24, 0.72, 12, 6);
        const pos = body.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const a = Math.atan2(pos.getZ(i), pos.getX(i));
          const y = pos.getY(i);
          const bump = 1 + Math.sin(a * 9 + y * 22) * 0.055 + Math.sin(y * 34) * 0.02;
          pos.setX(i, pos.getX(i) * bump);
          pos.setZ(i, pos.getZ(i) * bump);
        }
        body.computeVertexNormals();
        geo = body;
        break;
      }
      case 'mushroom': {
        const cap = new THREE.SphereGeometry(0.48, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
        cap.scale(1, 0.62, 1);
        const stem = new THREE.CylinderGeometry(0.14, 0.18, 0.36, 8);
        stem.translate(0, -0.16, 0);
        const capPos = cap.attributes.position;
        const stemPos = stem.attributes.position;
        const total = capPos.count + stemPos.count;
        const pos = new Float32Array(total * 3);
        const nor = new Float32Array(total * 3);
        for (let i = 0; i < capPos.count; i++) {
          pos[i * 3] = capPos.getX(i); pos[i * 3 + 1] = capPos.getY(i); pos[i * 3 + 2] = capPos.getZ(i);
          nor[i * 3] = cap.attributes.normal.getX(i); nor[i * 3 + 1] = cap.attributes.normal.getY(i); nor[i * 3 + 2] = cap.attributes.normal.getZ(i);
        }
        for (let i = 0; i < stemPos.count; i++) {
          const o = capPos.count + i;
          pos[o * 3] = stemPos.getX(i); pos[o * 3 + 1] = stemPos.getY(i); pos[o * 3 + 2] = stemPos.getZ(i);
          nor[o * 3] = stem.attributes.normal.getX(i); nor[o * 3 + 1] = stem.attributes.normal.getY(i); nor[o * 3 + 2] = stem.attributes.normal.getZ(i);
        }
        const merged = new THREE.BufferGeometry();
        merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        merged.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        geo = merged;
        break;
      }
      default:
        geo = new THREE.SphereGeometry(0.5, 10, 8);
    }
    geo.translate(0, 0.42, 0);
    this.cache.set(kind.geometry, geo);
    return geo;
  }
}

function addCrate(
  b: Batcher, mats: Materials,
  x: number, y: number, z: number,
  w: number, d: number, rotY: number,
  h = 0.24,
) {
  const slat = 0.045;
  const m = new THREE.Matrix4().makeRotationY(rotY);
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const at = (lx: number, lz: number, ly: number) => ({
    x: x + lx * cos - lz * sin,
    y: y + ly,
    z: z + lx * sin + lz * cos,
  });
  // pale pine slat crate with visible gaps; wood tones vary per crate
  const tone = 0xc9ad84 + Math.floor(((Math.abs(x * 7.3 + z * 3.1) * 97) % 1) * 18) * 0x010101;
  const toneDark = 0x9a7a54;
  // bottom deck: three boards with small gaps so the crate reads hollow
  for (let i = 0; i < 3; i++) {
    const p = at(0, -d / 2 + (d / 3) * (i + 0.5), 0.022);
    b.box(mats.oak, p.x, p.y, p.z, w - 0.05, 0.024, d / 3 - 0.025, rotY, tone);
  }
  // corner posts
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p = at(sx * (w / 2 - 0.016), sz * (d / 2 - 0.016), h / 2);
      b.box(mats.walnut, p.x, p.y, p.z, 0.03, h, 0.03, rotY, toneDark);
    }
  }
  // slats on all sides: three rails with real daylight between them
  const rows = 3;
  for (let i = 0; i < rows; i++) {
    const ly = 0.045 + i * ((h - 0.085) / (rows - 1));
    for (const sz of [-1, 1]) {
      const p = at(0, sz * (d / 2 - 0.014), ly);
      b.box(mats.oak, p.x, p.y, p.z, w - 0.02, slat, 0.02, rotY, tone);
    }
    for (const sx of [-1, 1]) {
      const p = at(sx * (w / 2 - 0.014), 0, ly);
      b.box(mats.oak, p.x, p.y, p.z, 0.02, slat, d - 0.02, rotY, tone);
    }
  }
  // rim: four rails, never a solid lid
  const ry = h - 0.016;
  for (const sz of [-1, 1]) {
    const p = at(0, sz * (d / 2 - 0.016), ry);
    b.box(mats.walnut, p.x, p.y, p.z, w + 0.03, 0.032, 0.038, rotY, toneDark);
  }
  for (const sx of [-1, 1]) {
    const p = at(sx * (w / 2 - 0.016), 0, ry);
    b.box(mats.walnut, p.x, p.y, p.z, 0.038, 0.032, d - 0.045, rotY, toneDark);
  }
}

function addPriceCard(b: Batcher, x: number, y: number, z: number, name: string, price: string) {
  const tex = canvasTextureFromSize(512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#11231b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(243,238,227,0.22)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#f3eee3';
    ctx.font = '500 50px Fraunces';
    ctx.textAlign = 'center';
    ctx.fillText(name, w / 2, 120);
    ctx.fillStyle = '#d9a441';
    ctx.font = '600 74px Inter';
    ctx.fillText(price, w / 2, 240);
    ctx.fillStyle = 'rgba(243,238,227,0.6)';
    ctx.font = '500 26px Inter';
    ctx.fillText('MERIDIAN SELECT', w / 2, 310);
  });
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.9,
    metalness: 0,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.08,
  });
  const geo = new THREE.PlaneGeometry(0.34, 0.255);
  const m = new THREE.Matrix4().makeRotationX(-0.18);
  m.setPosition(x, y + 0.2, z + 0.05);
  b.add(geo, mat, m);
  // little oak frame
  b.box(new THREE.MeshStandardMaterial({ color: 0x5a3f2c, roughness: 0.6 }), x, y + 0.2, z + 0.04, 0.36, 0.28, 0.012, 0, 0x5a3f2c);
}
