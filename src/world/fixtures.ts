import * as THREE from 'three';
import { Batcher } from './batch';
import { Materials } from './materials';
import { canvasTexture } from './textures';

/**
 * Shared retail fixture vocabulary: counters, refrigerated cases, glass door
 * runs, fascia signs and small hardware. Everything is merged by material so a
 * whole department costs a handful of draw calls.
 */

export const COLORS = {
  forest: 0x10382c,
  forestDeep: 0x0b2a20,
  cream: 0xf3eee3,
  chalk: 0xfbfaf6,
  terracotta: 0xc0603c,
  ochre: 0xd9a441,
  oak: 0xa9784c,
  walnut: 0x4a3428,
  ink: 0x151515,
  steel: 0xc9cdcd,
} as const;

export type SignSpec = {
  title: string;
  kicker?: string;
  note?: string;
  bg?: string;
  fg?: string;
  accent?: string;
  /** canvas aspect: width / height */
  aspect?: number;
  serif?: boolean;
};

const signCache = new Map<string, THREE.Texture>();

export function signTexture(spec: SignSpec): THREE.Texture {
  const key = JSON.stringify(spec);
  const cached = signCache.get(key);
  if (cached) return cached;
  const W = 1024;
  const H = Math.round(W / (spec.aspect ?? 4));
  const tex = canvasTextureFromSize(W, H, (ctx) => {
    const bg = spec.bg ?? '#10382c';
    const fg = spec.fg ?? '#f3eee3';
    const accent = spec.accent ?? '#d9a441';
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // hairline frame inset
    ctx.strokeStyle = 'rgba(243,238,227,0.18)';
    ctx.lineWidth = 2;
    ctx.strokeRect(H * 0.12, H * 0.16, W - H * 0.24, H - H * 0.32);

    const padX = H * 0.42;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    if (spec.serif !== false) {
      ctx.fillStyle = fg;
      ctx.font = `500 ${Math.round(H * 0.42)}px Fraunces`;
      ctx.fillText(spec.title, padX, H * 0.47);
    } else {
      ctx.fillStyle = fg;
      ctx.font = `600 ${Math.round(H * 0.4)}px Inter`;
      ctx.letterSpacing = `${H * 0.03}px`;
      ctx.fillText(spec.title.toUpperCase(), padX, H * 0.5);
      ctx.letterSpacing = '0px';
    }

    if (spec.kicker) {
      ctx.fillStyle = accent;
      ctx.font = `600 ${Math.round(H * 0.1)}px Inter`;
      ctx.letterSpacing = `${H * 0.03}px`;
      ctx.textAlign = 'right';
      ctx.fillText(spec.kicker.toUpperCase(), W - padX, H * 0.35);
      ctx.letterSpacing = '0px';
      ctx.textAlign = 'left';
    }
    if (spec.note) {
      ctx.fillStyle = 'rgba(243,238,227,0.62)';
      ctx.font = `400 ${Math.round(H * 0.095)}px Inter`;
      ctx.textAlign = 'right';
      ctx.fillText(spec.note, W - padX, H * 0.67);
      ctx.textAlign = 'left';
    }
    // accent rule
    ctx.fillStyle = accent;
    const ruleW = H * 0.9;
    ctx.fillRect(padX, H * 0.72, ruleW, Math.max(2, H * 0.012));
  });
  signCache.set(key, tex);
  return tex;
}

export function canvasTextureFromSize(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** A printed fascia / department sign mounted on a surface. */
export function addSign(
  b: Batcher,
  mats: Materials,
  x: number, y: number, z: number,
  w: number, h: number,
  rotationY: number,
  spec: SignSpec,
) {
  const tex = signTexture(spec);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.86,
    metalness: 0,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.06,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const geo = new THREE.PlaneGeometry(w, h);
  const m = new THREE.Matrix4().makeRotationY(rotationY);
  m.setPosition(x, y, z);
  b.add(geo, mat, m);
}

export type CounterSpec = {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  h?: number;
  body?: number;
  top?: 'oak' | 'walnut' | 'quartz' | 'steel';
  kick?: number;
  endPanels?: boolean;
};

export function addCounter(b: Batcher, mats: Materials, spec: CounterSpec) {
  const { x0, x1, z0, z1 } = spec;
  const h = spec.h ?? 0.92;
  const body = spec.body ?? COLORS.forest;
  const topMat =
    spec.top === 'walnut' ? mats.walnut :
    spec.top === 'quartz' ? mats.quartz :
    spec.top === 'steel' ? mats.stainless : mats.oak;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const w = x1 - x0;
  const d = z1 - z0;
  // toe kick, body, oak top, thin recessed reveal
  b.box(mats.rubber, cx, 0.05, cz, w - 0.08, 0.1, d - 0.08, 0, 0x1d201d);
  b.box(mats.fixturePaint, cx, 0.05 + (h - 0.15) / 2, cz, w, h - 0.15, d, 0, body);
  b.box(topMat, cx, h - 0.025, cz, w + 0.04, 0.05, d + 0.04, 0, 0xffffff);
  b.box(mats.darkMetal, cx, h - 0.055, cz, w + 0.005, 0.012, d + 0.005, 0, 0x6b6a63);
  if (spec.endPanels !== false) {
    b.box(mats.fixturePaint, x0 - 0.02, h / 2, cz, 0.035, h, d + 0.02, 0, body);
    b.box(mats.fixturePaint, x1 + 0.02, h / 2, cz, 0.035, h, d + 0.02, 0, body);
  }
}

export type CaseSpec = {
  x0: number;
  x1: number;
  z: number;
  depth?: number;
  height?: number;
  facing: 1 | -1;
  name: string;
  kicker?: string;
  bodyColor?: number;
  fasciaColor?: number;
  accent?: number;
  doors?: boolean;
  shelves?: number[];
  productDepth?: number;
  openTop?: boolean;
};

/**
 * Tall refrigerated wall case. `z` is the front glass line; the case body
 * extends away from the aisle by `depth`. `facing: 1` faces +Z, `-1` faces -Z.
 */
export function addWallCase(
  b: Batcher,
  glow: Batcher,
  mats: Materials,
  spec: CaseSpec,
  glass: Batcher,
  sign: Batcher,
) {
  const depth = spec.depth ?? 1.0;
  const H = spec.height ?? 2.35;
  const frontZ = spec.z;
  const backZ = frontZ - spec.facing * depth;
  const cx = (spec.x0 + spec.x1) / 2;
  const w = spec.x1 - spec.x0;
  const midZ = (frontZ + backZ) / 2;
  const body = spec.bodyColor ?? COLORS.forest;
  const fascia = spec.fasciaColor ?? COLORS.forest;
  const accent = spec.accent ?? COLORS.ochre;

  // carcass
  b.box(mats.rubber, cx, 0.07, midZ, w, 0.14, depth - 0.04, 0, 0x191b19);
  b.box(mats.fixturePaint, spec.x0 + 0.02, H / 2, midZ, 0.04, H, depth, 0, body);
  b.box(mats.fixturePaint, spec.x1 - 0.02, H / 2, midZ, 0.04, H, depth, 0, body);
  // back panel + top
  b.box(mats.fixturePaint, cx, H / 2, backZ + spec.facing * 0.02, w, H, 0.04, 0, body);
  b.box(mats.fixturePaint, cx, H - 0.03, midZ, w, 0.06, depth, 0, body);
  // interior liner, slightly inset and warm
  b.box(mats.caseInterior, cx, H / 2 - 0.05, backZ + spec.facing * 0.07, w - 0.1, H - 0.4, 0.05, 0, 0xf3efe3);
  b.box(mats.caseInterior, cx, H / 2 - 0.05, midZ, w - 0.1, H - 0.4, 0.02, 0, 0xf3efe3);
  // interior side walls
  b.box(mats.caseInterior, spec.x0 + 0.08, H / 2 - 0.05, midZ, 0.03, H - 0.4, depth - 0.1, 0, 0xf3efe3);
  b.box(mats.caseInterior, spec.x1 - 0.08, H / 2 - 0.05, midZ, 0.03, H - 0.4, depth - 0.1, 0, 0xf3efe3);

  // interior light bars beside the doors
  glow.box(mats.caseGlow, cx, H - 0.16, frontZ - spec.facing * 0.05, w - 0.14, 0.035, 0.035, 0, 0xffffff);
  glow.box(mats.caseGlow, cx, 0.3, frontZ - spec.facing * 0.05, w - 0.14, 0.02, 0.02, 0, 0xffffff);

  // shelves
  const shelves = spec.shelves ?? [0.36, 0.76, 1.16, 1.56, 1.9];
  for (const y of shelves) {
    b.box(mats.stainless, cx, y, midZ + spec.facing * 0.04, w - 0.14, 0.016, depth - 0.22, 0, 0xd8dad9);
    b.box(mats.lightFrame, cx, y + 0.014, frontZ - spec.facing * (depth - 0.22) / 2 - spec.facing * 0.08, w - 0.14, 0.045, 0.018, 0, 0xe9e7df);
    // soft LED line under each shelf, aimed at the products below
    glow.box(mats.caseGlow, cx, y - 0.012, frontZ - spec.facing * 0.1, w - 0.18, 0.008, 0.02, 0, 0xfff6e6);
  }

  // glass doors
  if (spec.doors !== false) {
    const doorCount = Math.max(2, Math.round(w / 1.12));
    const dw = w / doorCount;
    for (let i = 0; i < doorCount; i++) {
      const dx = spec.x0 + dw * (i + 0.5);
      const m = new THREE.Matrix4().makeRotationY(spec.facing > 0 ? 0 : Math.PI);
      m.setPosition(dx, H / 2 - 0.02, frontZ);
      glass.add(new THREE.PlaneGeometry(dw - 0.05, H - 0.12), mats.glass, m);
      // frame: outer stiles, header, sill, handle
      b.box(mats.darkMetal, dx - dw / 2 + 0.02, H / 2, frontZ, 0.03, H - 0.06, 0.035, 0, 0x22251f);
      b.box(mats.darkMetal, dx + dw / 2 - 0.02, H / 2, frontZ, 0.03, H - 0.06, 0.035, 0, 0x22251f);
      b.box(mats.darkMetal, dx, 0.09, frontZ, dw, 0.03, 0.035, 0, 0x22251f);
      b.box(mats.darkMetal, dx, H - 0.08, frontZ, dw, 0.05, 0.035, 0, 0x22251f);
      const hx = dx + (i % 2 === 0 ? dw * 0.36 : -dw * 0.36);
      b.box(mats.darkMetal, hx, H * 0.52, frontZ + spec.facing * 0.02, 0.022, 0.62, 0.022, 0, 0x35382f);
    }
  } else {
    // open multideck: a discreet bumper rail and air deflector
    b.box(mats.darkMetal, cx, 1.98, frontZ, w - 0.06, 0.06, 0.04, 0, 0x2b2e26);
    b.box(mats.darkMetal, cx, 0.16, frontZ, w - 0.06, 0.08, 0.04, 0, 0x2b2e26);
  }

  // fascia band with department sign
  b.box(mats.fixturePaint, cx, H - 0.12, frontZ + spec.facing * 0.14 - spec.facing * 0.01, w, 0.42, 0.05, 0, fascia);
  b.box(mats.fixturePaint, cx, H - 0.35, frontZ + spec.facing * 0.13, w, 0.035, 0.06, 0, accent);
  addSign(sign, mats, cx, H - 0.12, frontZ + spec.facing * 0.17, Math.min(w - 0.2, 4.2), 0.3, spec.facing > 0 ? 0 : Math.PI, {
    title: spec.name,
    kicker: spec.kicker ?? 'Meridian Market',
    bg: '#10382c',
    fg: '#f3eee3',
    accent: '#d9a441',
  });

  // toe vent
  b.box(mats.darkMetal, cx, 0.13, frontZ - spec.facing * 0.02, w - 0.1, 0.06, 0.02, 0, 0x2a2c27);
}

/** Warm wooden produce table with a sloped crate deck. */
export function addProduceTable(
  b: Batcher,
  mats: Materials,
  x: number, z: number,
  w: number, d: number,
) {
  b.box(mats.rubber, x, 0.04, z, w - 0.12, 0.08, d - 0.12, 0, 0x1c1e1a);
  // low painted body with a fluted oak skirt
  b.box(mats.fixturePaint, x, 0.29, z, w, 0.46, d, 0, COLORS.forest);
  b.box(mats.walnut, x, 0.055, z, w + 0.02, 0.05, d + 0.02, 0, 0x3d2c21);
  b.box(mats.oak, x, 0.53, z, w + 0.1, 0.055, d + 0.1, 0, 0xffffff);
  for (let i = 0; i < Math.floor(w / 0.16); i++) {
    const px = x - w / 2 + 0.08 + i * 0.16;
    b.box(mats.oak, px, 0.3, z + d / 2 + 0.012, 0.085, 0.4, 0.02, 0, 0xd8c0a0);
  }
  b.box(mats.fixturePaint, x, 0.57, z, w, 0.04, d, 0, COLORS.forestDeep);
  // tiered deck: three low steps
  const stepW = w / 3;
  b.box(mats.oak, x - stepW, 0.62, z, stepW - 0.05, 0.05, d - 0.16, 0, 0xffffff);
  b.box(mats.oak, x, 0.7, z, stepW - 0.05, 0.05, d - 0.16, 0, 0xffffff);
  b.box(mats.oak, x + stepW, 0.62, z, stepW - 0.05, 0.05, d - 0.16, 0, 0xffffff);
  b.box(mats.brass, x, 1.22, z - d / 2 + 0.08, w - 0.2, 0.018, 0.018, 0, 0xb08d4e);
}

/** Slatted oak wall panelling. */
export function addFlutedWall(
  b: Batcher,
  mats: Materials,
  x: number, z: number,
  w: number, h: number,
  rotationY: number,
  color = 0xffffff,
  backColor = 0x1a1b18,
) {
  const slat = 0.055;
  const count = Math.floor(w / (slat * 1.55));
  const step = w / count;
  const m = new THREE.Matrix4().makeRotationY(rotationY);
  const dir = new THREE.Vector3(Math.sin(rotationY), 0, Math.cos(rotationY));
  const right = new THREE.Vector3(Math.cos(rotationY), 0, -Math.sin(rotationY));
  for (let i = 0; i < count; i++) {
    const offset = (i + 0.5) * step - w / 2;
    const px = x + right.x * offset + dir.x * 0.02;
    const pz = z + right.z * offset + dir.z * 0.02;
    const geo = new THREE.BoxGeometry(slat, h, 0.035);
    const mm = new THREE.Matrix4().makeRotationY(rotationY);
    mm.setPosition(px, h / 2, pz);
    b.add(geo, mats.oak, mm, color);
  }
  // dark backing
  const back = new THREE.BoxGeometry(w, h, 0.02);
  const bm = new THREE.Matrix4().makeRotationY(rotationY);
  bm.setPosition(x, h / 2, z);
  b.add(back, mats.darkMetal, bm, backColor);
}
