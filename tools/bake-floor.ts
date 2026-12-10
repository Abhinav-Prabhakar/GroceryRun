/**
 * Offline floor lightmap baker.
 *
 * A tiny irradiance renderer for the sales floor. It casts shadow rays from
 * every texel to the store's light emitters (ceiling strips, track spots,
 * refrigerated case interiors, pendants, glazing), accumulates warm pools on
 * the terrazzo, adds contact occlusion beside every fixture, and writes a
 * WebP that the floor shader multiplies into diffuse.
 *
 * Run: npm run bake
 */

import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AISLE_CENTRES, STORE, buildObstacles, type Obstacle } from '../src/world/layout';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'public/bake/floor-light.webp');

const W = 2048;
const H = Math.round((W * (STORE.zMax - STORE.zMin)) / (STORE.xMax - STORE.xMin));
const xToU = (x: number) => (x - STORE.xMin) / (STORE.xMax - STORE.xMin);
const zToV = (z: number) => (z - STORE.zMin) / (STORE.zMax - STORE.zMin);

type Emitter = {
  x: number;
  z: number;
  y: number;
  intensity: number;
  radius: number;
  color: [number, number, number];
  /** narrows the lobe downward (1 = isotropic) */
  down: number;
};

const emitters: Emitter[] = [];

const fixtureZ = [-10.6, -8.8, -7.0, -5.2, -3.4, -1.6, 0.2, 2.0, 3.8, 6.6, 8.4, 10.2, 12.0];
const woodProduce = { x0: -19.6, x1: -5.0, z0: 6.7, z1: 13.75 };
const woodBakery = { x0: 5.0, x1: 19.7, z0: 7.7, z1: 13.85 };
const inWood = (x: number, z: number) =>
  (x > woodProduce.x0 && x < woodProduce.x1 && z > woodProduce.z0 && z < woodProduce.z1) ||
  (x > woodBakery.x0 && x < woodBakery.x1 && z > woodBakery.z0 && z < woodBakery.z1);

// 1. Ceiling LED strips: a soft, even base layer.
for (const x of AISLE_CENTRES) {
  for (const z of fixtureZ) {
    if (inWood(x, z)) continue;
    emitters.push({
      x, z, y: 3.66,
      intensity: 2.5,
      radius: 7.4,
      color: [1.0, 0.945, 0.86],
      down: 0.9,
    });
    // a pair of samples along the 1.2 m fitting reads softer than one point
    emitters.push({
      x, z: z - 0.36, y: 3.66,
      intensity: 1.15, radius: 6.4,
      color: [1.0, 0.95, 0.88],
      down: 0.9,
    });
    emitters.push({
      x, z: z + 0.36, y: 3.66,
      intensity: 1.15, radius: 6.4,
      color: [1.0, 0.95, 0.88],
      down: 0.9,
    });
  }
}

// 2. Produce track spots under the oak cloud.
for (const z of [7.6, 10.2, 12.8]) {
  for (let x = -18.2; x <= -6.2; x += 1.6) {
    emitters.push({
      x, z, y: 3.02,
      intensity: 1.15,
      radius: 4.4,
      color: [1.0, 0.83, 0.58],
      down: 1.0,
    });
  }
}
// 3. Bakery and café pendants.
for (let i = 0; i < 5; i++) {
  emitters.push({
    x: 6.0 + i * 1.35, z: 10.05, y: 2.8,
    intensity: 1.35, radius: 5.2,
    color: [1.0, 0.78, 0.5],
    down: 1.0,
  });
}
for (const [x, z] of [[14.6, 11.1], [17.6, 11.1], [18.2, 11.1]]) {
  emitters.push({ x, z, y: 2.66, intensity: 1.15, radius: 4.8, color: [1.0, 0.76, 0.46], down: 1.0 });
}
// 4. North refrigerated wall.
for (let x = -18.8; x < 19.4; x += 1.1) {
  // leave the stock door gap dark
  if (x > -1.2 && x < 1.2) continue;
  const frozen = x < -11.2;
  emitters.push({
    x, z: -12.35, y: 1.55,
    intensity: frozen ? 0.9 : 0.8,
    radius: 4.6,
    color: frozen ? [0.9, 0.97, 1.0] : [1.0, 0.96, 0.86],
    down: 0.35,
  });
}
// 5. West chillers + wine racks.
for (let z = -11.0; z < 3.0; z += 1.15) {
  emitters.push({
    x: -19.2, z, y: 1.55,
    intensity: z > -3.2 ? 0.75 : 0.85,
    radius: 4.4,
    color: z > -3.2 ? [1.0, 0.82, 0.55] : [0.94, 0.98, 1.0],
    down: 0.35,
  });
}
// 6. East wall: deli, beauty, pharmacy.
for (let z = -11.2; z < 5.0; z += 1.25) {
  emitters.push({
    x: 19.15, z, y: 1.5,
    intensity: 0.7,
    radius: 4.2,
    color: [1.0, 0.93, 0.8],
    down: 0.35,
  });
}
// 7. Bakery glass case and cake fridge.
for (let x = 6.2; x < 11.8; x += 0.9) {
  emitters.push({ x, z: 10.65, y: 1.25, intensity: 0.55, radius: 3.0, color: [1.0, 0.86, 0.64], down: 0.6 });
}
// 8. Entrance dusk spill.
for (let x = -3.0; x <= 3.0; x += 1.0) {
  emitters.push({ x, z: 13.6, y: 2.5, intensity: 0.42, radius: 5.2, color: [0.72, 0.82, 1.0], down: 0.7 });
}
emitters.push({ x: 8.0, z: 13.4, y: 2.4, intensity: 0.25, radius: 5.5, color: [0.78, 0.86, 1.0], down: 0.7 });
emitters.push({ x: -9.0, z: 13.4, y: 2.4, intensity: 0.25, radius: 5.5, color: [0.78, 0.86, 1.0], down: 0.7 });

// ---------------------------------------------------------------------------
// Shadow proxies
// ---------------------------------------------------------------------------

const obstacles: Obstacle[] = buildObstacles();
// black out the small stuff that barely matters for floor shadows
const shadowers = obstacles.filter((o) => o.h > 0.35);
// case interiors are the fixtures themselves; keep them as blockers so light
// does not leak through the back of the boxes.

function blocked(px: number, pz: number, ex: number, ez: number, ey: number): boolean {
  // ray from floor point toward the emitter; test against each AABB (slab test)
  const dx = ex - px;
  const dz = ez - pz;
  const dy = ey - 0.02;
  for (let i = 0; i < shadowers.length; i++) {
    const o = shadowers[i];
    // quick reject: the segment's xz bounding box vs the obstacle
    if (Math.min(px, ex) > o.x1 || Math.max(px, ex) < o.x0) continue;
    if (Math.min(pz, ez) > o.z1 || Math.max(pz, ez) < o.z0) continue;
    let tmin = 0;
    let tmax = 1;
    // X slab
    if (Math.abs(dx) < 1e-6) {
      if (px < o.x0 || px > o.x1) continue;
    } else {
      let t1 = (o.x0 - px) / dx;
      let t2 = (o.x1 - px) / dx;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }
    // Z slab
    if (Math.abs(dz) < 1e-6) {
      if (pz < o.z0 || pz > o.z1) continue;
    } else {
      let t1 = (o.z0 - pz) / dz;
      let t2 = (o.z1 - pz) / dz;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }
    // Y slab
    const oy0 = 0.0;
    const oy1 = o.h;
    if (Math.abs(dy) < 1e-6) {
      if (0.02 < oy0 || 0.02 > oy1) continue;
    } else {
      let t1 = (oy0 - 0.02) / dy;
      let t2 = (oy1 - 0.02) / dy;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }
    if (tmax > 0.002 && tmin < 0.998) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Accumulate
// ---------------------------------------------------------------------------

const buf = new Float32Array(W * H * 3);
const base: [number, number, number] = [0.118, 0.105, 0.09];

for (let py = 0; py < H; py++) {
  const z = STORE.zMin + ((py + 0.5) / H) * (STORE.zMax - STORE.zMin);
  for (let px = 0; px < W; px++) {
    const x = STORE.xMin + ((px + 0.5) / W) * (STORE.xMax - STORE.xMin);
    const i = (py * W + px) * 3;
    let r = base[0];
    let g = base[1];
    let b = base[2];
    for (let e = 0; e < emitters.length; e++) {
      const em = emitters[e];
      const dx = x - em.x;
      const dz = z - em.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > em.radius * em.radius) continue;
      const dist = Math.sqrt(d2 + em.y * em.y);
      // soft inverse-square with a floor so pools stay gentle
      let att = 1 / (1 + (dist * dist) / (em.radius * em.radius * 0.62));
      // downward bias: steep rays deposit more energy on the floor
      const cos = em.y / dist;
      att *= 1 - em.down * (1 - cos) * 0.55;
      if (att < 0.012) continue;
      if (em.y > 0.5 && blocked(x, z, em.x, em.z, em.y)) continue;
      const v = att * em.intensity * 0.26;
      r += v * em.color[0];
      g += v * em.color[1];
      b += v * em.color[2];
    }
    buf[i] = r;
    buf[i + 1] = g;
    buf[i + 2] = b;
  }
}

// ---------------------------------------------------------------------------
// Contact occlusion: darken the floor immediately beside fixtures and walls.
// ---------------------------------------------------------------------------

const aoObstacles = obstacles.filter((o) => o.h > 0.2);
const AO_R = 0.85;
for (const o of aoObstacles) {
  const px0 = Math.max(0, Math.floor(xToU(o.x0 - AO_R) * W) - 1);
  const px1 = Math.min(W - 1, Math.ceil(xToU(o.x1 + AO_R) * W) + 1);
  const py0 = Math.max(0, Math.floor(zToV(o.z0 - AO_R) * H) - 1);
  const py1 = Math.min(H - 1, Math.ceil(zToV(o.z1 + AO_R) * H) + 1);
  for (let py = py0; py <= py1; py++) {
    const z = STORE.zMin + ((py + 0.5) / H) * (STORE.zMax - STORE.zMin);
    for (let px = px0; px <= px1; px++) {
      const x = STORE.xMin + ((px + 0.5) / W) * (STORE.xMax - STORE.xMin);
      const dx = Math.max(o.x0 - x, 0, x - o.x1);
      const dz = Math.max(o.z0 - z, 0, z - o.z1);
      const d = Math.hypot(dx, dz);
      if (d >= AO_R) continue;
      const k = 1 - d / AO_R;
      const f = 1 - k * 0.55;
      const i = (py * W + px) * 3;
      buf[i] *= f;
      buf[i + 1] *= f;
      buf[i + 2] *= f;
    }
  }
}
// wall contact darkening
for (let py = 0; py < H; py++) {
  const z = STORE.zMin + ((py + 0.5) / H) * (STORE.zMax - STORE.zMin);
  for (let px = 0; px < W; px++) {
    const x = STORE.xMin + ((px + 0.5) / W) * (STORE.xMax - STORE.xMin);
    const wall = Math.min(x - STORE.xMin, STORE.xMax - x, z - STORE.zMin, STORE.zMax - z);
    if (wall >= 0.75) continue;
    const i = (py * W + px) * 3;
    const f = 1 - (1 - wall / 0.75) * 0.42;
    buf[i] *= f;
    buf[i + 1] *= f;
    buf[i + 2] *= f;
  }
}

// ---------------------------------------------------------------------------
// Normalise, soften, encode.
// ---------------------------------------------------------------------------

// Tone-map: find the median irradiance, then expose so it lands mid-floor.
const lum = new Float32Array(W * H);
for (let py = 0; py < H; py++) {
  for (let px = 0; px < W; px++) {
    const i = (py * W + px) * 3;
    lum[py * W + px] = buf[i] * 0.2126 + buf[i + 1] * 0.7152 + buf[i + 2] * 0.0722;
  }
}
const sorted = Float32Array.from(lum).sort();
const pct = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))];
const med = Math.max(0.02, pct(0.5));
const exposure = 0.45 / (0.55 * med);
console.log(`median ${med.toFixed(3)} -> exposure ${exposure.toFixed(3)}, p95 ${pct(0.95).toFixed(3)}`);

const linear = new Float32Array(W * H * 3);
for (let i = 0; i < W * H; i++) {
  const j = i * 3;
  const L = (buf[j] * 0.2126 + buf[j + 1] * 0.7152 + buf[j + 2] * 0.0722) * exposure;
  // Reinhard shoulder keeps highlight rolloff gentle instead of clipping
  const y = L / (1 + L);
  const k = y / Math.max(1e-4, L);
  linear[j] = buf[j] * exposure * k;
  linear[j + 1] = buf[j + 1] * exposure * k;
  linear[j + 2] = buf[j + 2] * exposure * k;
}

// separable box blur, radius 9 at 2k for soft edges
const tmp = new Float32Array(linear.length);
const R = 9;
for (let py = 0; py < H; py++) {
  for (let px = 0; px < W; px++) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let k = -R; k <= R; k++) {
      const sx = px + k;
      if (sx < 0 || sx >= W) continue;
      const i = (py * W + sx) * 3;
      r += linear[i]; g += linear[i + 1]; b += linear[i + 2]; n++;
    }
    const o = (py * W + px) * 3;
    tmp[o] = r / n; tmp[o + 1] = g / n; tmp[o + 2] = b / n;
  }
}
const out = Buffer.alloc(W * H * 3);
for (let py = 0; py < H; py++) {
  for (let px = 0; px < W; px++) {
    const i = (py * W + px) * 3;
    let r = 0, g = 0, b = 0, n = 0;
    for (let k = -R; k <= R; k++) {
      const sy = py + k;
      if (sy < 0 || sy >= H) continue;
      const j = (sy * W + px) * 3;
      r += tmp[j]; g += tmp[j + 1]; b += tmp[j + 2]; n++;
    }
    // sRGB encode with a hint of dither to kill 8-bit banding
    const d = (hash(px, py) - 0.5) * 0.006;
    out[i] = enc(r / n + d);
    out[i + 1] = enc(g / n + d);
    out[i + 2] = enc(b / n + d);
  }
}

function enc(v: number) {
  const x = Math.max(0, Math.min(1, v));
  return Math.round((x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055) * 255);
}
function hash(x: number, y: number) {
  let h = x * 374761393 + y * 668265263;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

await mkdir(dirname(OUT), { recursive: true });
await sharp(out, { raw: { width: W, height: H, channels: 3 } })
  .webp({ quality: 90, effort: 5 })
  .toFile(OUT);
console.log(`wrote ${OUT} (${W}x${H})`);
