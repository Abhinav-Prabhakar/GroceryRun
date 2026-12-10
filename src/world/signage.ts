import * as THREE from 'three';
import { Batcher } from './batch';
import { Materials } from './materials';
import { AISLE_CENTRES, DEPARTMENTS, FRONT, STORE } from './layout';
import { asset } from '../utils/base';

/**
 * Environmental graphics. The signage set is delivered as print-ready WebP
 * artboards; this module mounts them as lit panels, hangs the aisle markers
 * from the ceiling grid, and dresses the walls with posters and price boards.
 */

type SignEntry = {
  id: string;
  label: string;
  file: string;
  width: number;
  height: number;
  category: string;
  variant?: string;
};

type Manifest = { entries: SignEntry[] };

export class SignLibrary {
  private entries = new Map<string, SignEntry>();
  private textures = new Map<string, THREE.Texture>();
  private materials = new Map<string, THREE.MeshStandardMaterial>();
  loaded = false;

  async load(): Promise<void> {
    try {
      const res = await fetch(asset('signs/manifest.json'));
      if (!res.ok) return;
      const m = (await res.json()) as Manifest;
      for (const e of m.entries) this.entries.set(e.id, e);
      this.loaded = this.entries.size > 0;
    } catch {
      // signage is decorative; carry on with the procedural band signs
    }
  }

  get(id: string): SignEntry | undefined {
    return this.entries.get(id);
  }

  texture(id: string): THREE.Texture | null {
    const cached = this.textures.get(id);
    if (cached) return cached;
    const e = this.entries.get(id);
    if (!e) return null;
    const t = new THREE.TextureLoader().load(asset(`signs/${e.file}`));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    this.textures.set(id, t);
    return t;
  }

  material(id: string): THREE.MeshStandardMaterial | null {
    const cached = this.materials.get(id);
    if (cached) return cached;
    const tex = this.texture(id);
    if (!tex) return null;
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.82,
      metalness: 0,
      emissive: 0xffffff,
      emissiveMap: tex,
      emissiveIntensity: 0.05,
      envMapIntensity: 0.25,
    });
    this.materials.set(id, mat);
    return mat;
  }

  /** Builds a framed panel. Returns null when the sign file is missing. */
  panel(id: string, w: number, h: number, x: number, y: number, z: number, yaw: number): THREE.Group | null {
    const mat = this.material(id);
    if (!mat) return null;
    const g = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.name = `sign-${id}`;
    g.add(mesh);
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    return g;
  }
}

// ---------------------------------------------------------------------------
// Aisle markers
// ---------------------------------------------------------------------------

const AISLE_SIGN_H = 0.44;

export function buildSignage(signs: SignLibrary, mats: Materials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'signage';
  const frames = new Batcher();
  const rods = new Batcher();

  // one marker at each end of each aisle, double sided
  AISLE_CENTRES.forEach((x, i) => {
    const id = `aisle-${String(i + 1).padStart(2, '0')}`;
    const w = AISLE_SIGN_H * (3200 / 880);
    for (const [z, yaw] of [[3.42, 0], [-7.42, Math.PI]] as const) {
      const y = 2.92;
      addHangingPanel(group, signs, mats, frames, rods, id, w, AISLE_SIGN_H, x, y, z, yaw);
    }
  });

  // ------------------------------------------------------------ north wall
  const northBand = (id: string, x0: number, x1: number) => {
    const w = Math.min(3.3, (x1 - x0) * 0.52);
    addPanel(group, signs, mats, id, w, w / (3200 / 1200), (x0 + x1) / 2, 3.28, STORE.zMin + 0.06, 0);
  };
  northBand('dept-frozen', DEPARTMENTS.frozen.x0, DEPARTMENTS.frozen.x1);
  northBand('dept-dairy', DEPARTMENTS.dairy.x0, DEPARTMENTS.dairy.x1);
  northBand('dept-meat-seafood', DEPARTMENTS.meat.x0, DEPARTMENTS.meat.x1);
  northBand('dept-deli', DEPARTMENTS.deli.x0, DEPARTMENTS.deli.x1);

  // ------------------------------------------------------------ west wall
  addPanel(group, signs, mats, 'dept-produce', 3.8, 3.8 * (1200 / 3200), -19.79, 2.42, 10.0, Math.PI / 2);
  addPanel(group, signs, mats, 'poster-produce', 0.95, 1.42, -19.79, 2.6, 6.1, Math.PI / 2);
  addPanel(group, signs, mats, 'poster-fresh-cut-fruit', 0.95, 1.42, -19.79, 1.0, 6.1, Math.PI / 2);
  addPanel(group, signs, mats, 'dept-beer-wine', 2.7, 2.7 * (1200 / 3200), -19.79, 3.52, -0.9, Math.PI / 2);
  addPanel(group, signs, mats, 'poster-wine', 0.85, 1.28, -19.79, 2.35, -5.3, Math.PI / 2);
  addFramedPanel(group, signs, mats, frames, 'poster-wine', 0.95, 1.42, -19.79, 2.05, 4.62, Math.PI / 2);

  // ------------------------------------------------------------ east wall
  addPanel(group, signs, mats, 'dept-health-beauty', 2.9, 2.9 * (1200 / 3200), 19.79, 3.1, -0.15, -Math.PI / 2);
  addPanel(group, signs, mats, 'dept-pharmacy', 2.6, 2.6 * (1200 / 3200), 19.79, 3.1, 3.7, -Math.PI / 2);
  frames.box(mats.fixturePaint, 19.8, 2.15, 10.4, 0.03, 2.0, 3.22, 0, 0x10382c);
  addFramedPanel(group, signs, mats, frames, 'menu-cafe', 2.9, 2.9 * (2400 / 4000), 19.75, 2.15, 10.4, -Math.PI / 2);
  addPanel(group, signs, mats, 'poster-coffee', 0.8, 1.2, 19.79, 2.5, 5.4, -Math.PI / 2);

  // ------------------------------------------------------------ bakery / cafe
  addPanel(group, signs, mats, 'dept-bakery', 3.0, 3.0 * (1200 / 3200), 7.6, 2.98, 8.58, 0);
  addHangingPanel(group, signs, mats, frames, rods, 'menu-bread', 1.34, 1.34 * (2000 / 3200), 11.55, 2.78, 8.58, 0);
  addPanel(group, signs, mats, 'poster-bakery', 0.66, 0.99, 12.7, 2.72, 8.58, 0);
  addPanel(group, signs, mats, 'dept-cafe', 2.7, 2.7 * (1200 / 3200), 17.4, 3.1, 13.72, Math.PI);

  // ------------------------------------------------------------ entrance
  addPanel(group, signs, mats, 'window-open-hours', 0.72, 1.05, -7.9, 1.75, 13.94, Math.PI);
  addPanel(group, signs, mats, 'wayfinding-cart-return', 0.55, 0.55, -3.9, 2.2, 13.9, Math.PI);
  addPanel(group, signs, mats, 'dept-checkout', 3.0, 3.0 * (1200 / 3200), 9.6, 2.75, 4.06, Math.PI);

  frames.build(group, 'sign-frames');
  rods.build(group, 'sign-rods');
  return group;
}

function addPanel(
  group: THREE.Group,
  signs: SignLibrary,
  mats: Materials,
  id: string,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  yaw: number,
): void {
  const p = signs.panel(id, w, h, x, y, z, yaw);
  if (!p) return;
  group.add(p);
}

function addFramedPanel(
  group: THREE.Group,
  signs: SignLibrary,
  mats: Materials,
  frames: Batcher,
  id: string,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  yaw: number,
): void {
  const p = signs.panel(id, w, h, x, y, z, yaw);
  if (!p) return;
  group.add(p);
  const t = 0.045;
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const at = (dx: number, dy: number) => [x + dx * cos, y + dy, z - dx * sin] as const;
  let q = at(0, h / 2 + t / 2);
  frames.box(mats.walnut, q[0], q[1], q[2], w + t * 2, t, 0.035, yaw, 0x4a3428);
  q = at(0, -h / 2 - t / 2);
  frames.box(mats.walnut, q[0], q[1], q[2], w + t * 2, t, 0.035, yaw, 0x4a3428);
  q = at(-w / 2 - t / 2, 0);
  frames.box(mats.walnut, q[0], q[1], q[2], t, h + t * 2, 0.035, yaw, 0x4a3428);
  q = at(w / 2 + t / 2, 0);
  frames.box(mats.walnut, q[0], q[1], q[2], t, h + t * 2, 0.035, yaw, 0x4a3428);
}

function addHangingPanel(
  group: THREE.Group,
  signs: SignLibrary,
  mats: Materials,
  frames: Batcher,
  rods: Batcher,
  id: string,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  yaw: number,
): void {
  // the art is printed on both faces of a slim aluminium blade
  const front = signs.panel(id, w, h, x, y, z + 0.016, yaw);
  const back = signs.panel(id, w, h, x, y, z - 0.016, yaw + Math.PI);
  if (!front || !back) return;
  group.add(front, back);

  const t = 0.03;
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const px = (dx: number, dy: number, dz: number): [number, number, number] => [
    x + dx * cos + dz * sin,
    y + dy,
    z - dx * sin + dz * cos,
  ];
  // blade edge and frame
  const edgeMat = mats.darkMetal;
  let p = px(0, 0, 0);
  frames.box(edgeMat, p[0], p[1] + h / 2 + 0.012, p[2], w + 0.03, t, 0.055, yaw, 0x2a2c28);
  p = px(0, 0, 0);
  frames.box(edgeMat, p[0], p[1] - h / 2 - 0.012, p[2], w + 0.03, t, 0.055, yaw, 0x2a2c28);
  p = px(-w / 2 - 0.012, 0, 0);
  frames.box(edgeMat, p[0], p[1], p[2], t, h + 0.05, 0.055, yaw, 0x2a2c28);
  p = px(w / 2 + 0.012, 0, 0);
  frames.box(edgeMat, p[0], p[1], p[2], t, h + 0.05, 0.055, yaw, 0x2a2c28);

  // suspension: two rods from the top rail to the ceiling
  const ceiling = STORE.ceilingY;
  for (const dx of [-w * 0.33, w * 0.33]) {
    const q = px(dx, 0, 0);
    const top = y + h / 2 + 0.02;
    const len = ceiling - top;
    rods.box(mats.stainless, q[0], top + len / 2, q[2], 0.012, len, 0.012, 0, 0xb9bcba);
  }
}
