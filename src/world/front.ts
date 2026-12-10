import * as THREE from 'three';
import { Batcher } from './batch';
import { Materials } from './materials';
import { addCounter, addSign, canvasTextureFromSize, COLORS } from './fixtures';
import { CAFE_TABLES, CHECKOUT, FRONT } from './layout';
import { mulberry32 } from '../utils/seed';


let customerScreen: THREE.MeshStandardMaterial | null = null;
function customerScreenMaterial(lane: number): THREE.MeshStandardMaterial {
  if (customerScreen) return customerScreen;
  const tex = canvasTextureFromSize(384, 240, (ctx, w, h) => {
    ctx.fillStyle = '#f7f3e9';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#10382c';
    ctx.fillRect(0, 0, w, 42);
    ctx.fillStyle = '#f3eee3';
    ctx.font = '600 24px Helvetica, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MERIDIAN', 18, 29);
    ctx.font = '500 18px Helvetica, Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('WELCOME', w - 18, 29);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#3f4a42';
    ctx.font = '500 20px Helvetica, Arial, sans-serif';
    ctx.fillText('Scan · Bag · Pay', w / 2, 86);
    ctx.fillStyle = '#10382c';
    ctx.font = '700 62px Georgia, serif';
    ctx.fillText('$42.18', w / 2, 162);
    ctx.fillStyle = '#c0603c';
    ctx.fillRect(w / 2 - 60, 182, 120, 5);
    ctx.fillStyle = '#6b7268';
    ctx.font = '500 15px Helvetica, Arial, sans-serif';
    ctx.fillText('Thank you · Lane ' + lane, w / 2, 216);
  });
  customerScreen = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.6,
    metalness: 0,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.26,
    envMapIntensity: 0.2,
  });
  return customerScreen;
}

let selfCheckoutMat: THREE.MeshStandardMaterial | null = null;
function selfCheckoutMaterial(): THREE.MeshStandardMaterial {
  if (selfCheckoutMat) return selfCheckoutMat;
  const tex = canvasTextureFromSize(640, 200, (ctx, w, h) => {
    ctx.fillStyle = '#10382c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(0, 0, w, 8);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f3eee3';
    ctx.font = '600 58px Georgia, serif';
    ctx.fillText('SELF CHECKOUT', w / 2, 92);
    ctx.fillStyle = 'rgba(243,238,227,0.72)';
    ctx.font = '500 30px Helvetica, Arial, sans-serif';
    ctx.fillText('S C A N   ·   B A G   ·   P A Y', w / 2, 150);
  });
  selfCheckoutMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.72,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.3,
  });
  return selfCheckoutMat;
}

const bladeMats = new Map<number, THREE.MeshStandardMaterial>();
function laneBladeMaterial(n: number): THREE.MeshStandardMaterial {
  const cached = bladeMats.get(n);
  if (cached) return cached;
  const tex = canvasTextureFromSize(512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#10382c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(0, 0, w, 10);
    ctx.fillStyle = 'rgba(243,238,227,0.72)';
    ctx.font = '600 34px Helvetica, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LANE', w / 2, 62);
    ctx.fillStyle = '#f3eee3';
    ctx.font = '700 230px Georgia, serif';
    ctx.fillText(String(n), w / 2, 288);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(w / 2 - 36, 312, 72, 6);
  });
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.7,
    metalness: 0,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.34,
    envMapIntensity: 0.2,
  });
  bladeMats.set(n, mat);
  return mat;
}


/**
 * Front-of-house: bakery and café on the east, the checkout hall in the
 * middle, and all the small tabletop detail that sells the scale of the room.
 */

export type FrontResult = { group: THREE.Group };

export function buildFront(mats: Materials): FrontResult {
  const group = new THREE.Group();
  group.name = 'front-of-house';
  buildBakery(group, mats);
  buildCafe(group, mats);
  buildCheckout(group, mats);
  buildEntrance(group, mats);
  return { group };
}

// ---------------------------------------------------------------------------
// Bakery
// ---------------------------------------------------------------------------

function buildBakery(group: THREE.Group, mats: Materials) {
  const b = new Batcher();
  const glass = new Batcher();
  const signs = new Batcher();
  const { bakeryX0, bakeryX1, bakeryZ0 } = FRONT;

  // bread wall along the back of the department
  const wallZ = bakeryZ0 + 0.35;
  const wx0 = bakeryX0 + 0.45;
  const wx1 = bakeryX1 - 0.1;
  b.box(mats.fixturePaint, (wx0 + wx1) / 2, 0.1, wallZ, wx1 - wx0, 0.2, 0.55, 0, COLORS.forest);
  // dark green back panel so the bread reads against it
  b.box(mats.fixturePaint, (wx0 + wx1) / 2, 1.32, wallZ - 0.22, wx1 - wx0 - 0.06, 2.24, 0.05, 0, 0x0d2a21);
  const glow = new Batcher();
  for (let i = 0; i < 4; i++) {
    const y = 0.42 + i * 0.42;
    // walnut shelf board with a lit front edge
    b.box(mats.walnut, (wx0 + wx1) / 2, y, wallZ, wx1 - wx0, 0.05, 0.5, 0, 0x4a3428);
    b.box(mats.oak, (wx0 + wx1) / 2, y + 0.028, wallZ + 0.02, wx1 - wx0, 0.012, 0.46, 0, 0xffffff);
    glow.box(mats.caseGlow, (wx0 + wx1) / 2, y + 0.35, wallZ - 0.26, wx1 - wx0 - 0.1, 0.008, 0.014, 0, 0xffe6b8);
    // little price-rail strip
    b.box(mats.brass, (wx0 + wx1) / 2, y - 0.01, wallZ + 0.25, wx1 - wx0 - 0.08, 0.02, 0.02, 0, 0xb08d4e);
  }
  for (let x = wx0; x <= wx1; x += 1.0) {
    b.box(mats.walnut, x, 1.05, wallZ, 0.045, 1.5, 0.5, 0, 0x4a3428);
  }
  b.box(mats.walnut, (wx0 + wx1) / 2, 2.12, wallZ, wx1 - wx0 + 0.08, 0.12, 0.56, 0, 0x4a3428);
  addSign(signs, mats, (wx0 + wx1) / 2, 2.35, wallZ - 0.3, 3.6, 0.34, 0, {
    title: 'Bakery', kicker: 'Baked here at 4am', bg: '#4a3428', fg: '#f3eee3', accent: '#d9a441',
  });
  b.build(group, 'bakery-wall');
  glow.build(group, 'bakery-wall-glow');
  signs.build(group, 'bakery-wall-sign');

  // service counter
  const cx0 = bakeryX0 + 0.4;
  const cx1 = bakeryX1 - 0.35;
  const cz0 = 10.2;
  const cz1 = 11.1;
  addCounter(b, mats, { x0: cx0, x1: cx1, z0: cz0, z1: cz1, h: 0.94, body: COLORS.forest, top: 'quartz' });
  // glass pastry case on the counter, with a brass frame
  const gx0 = cx0 + 0.12;
  const gx1 = cx0 + 2.45;
  const gz0 = cz0 + 0.1;
  const gz1 = cz1 - 0.04;
  const gy = 0.965;
  const gh = 0.66;
  b.box(mats.stainless, (gx0 + gx1) / 2, gy - 0.02, (gz0 + gz1) / 2, gx1 - gx0, 0.04, gz1 - gz0, 0, 0xd4d6d4);
  const gp = (w: number, h: number, x: number, y: number, z: number, ry: number) => {
    const m = new THREE.Matrix4().makeRotationY(ry);
    m.setPosition(x, y, z);
    glass.add(new THREE.PlaneGeometry(w, h), mats.glass, m);
  };
  gp(gx1 - gx0, gh, (gx0 + gx1) / 2, gy + gh / 2, gz1, 0);
  gp(gx1 - gx0, gh, (gx0 + gx1) / 2, gy + gh / 2, gz0, Math.PI);
  gp(gz1 - gz0, gh, gx0, gy + gh / 2, (gz0 + gz1) / 2, Math.PI / 2);
  gp(gz1 - gz0, gh, gx1, gy + gh / 2, (gz0 + gz1) / 2, -Math.PI / 2);
  // top glass
  const gt = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
  gt.setPosition((gx0 + gx1) / 2, gy + gh, (gz0 + gz1) / 2);
  glass.add(new THREE.PlaneGeometry(gx1 - gx0, gz1 - gz0), mats.glass, gt);
  // brass rails
  for (const gy2 of [gy, gy + gh]) {
    b.box(mats.brass, (gx0 + gx1) / 2, gy2, gz1, gx1 - gx0, 0.018, 0.018, 0, 0xb08d4e);
    b.box(mats.brass, (gx0 + gx1) / 2, gy2, gz0, gx1 - gx0, 0.018, 0.018, 0, 0xb08d4e);
    b.box(mats.brass, gx0, gy2, (gz0 + gz1) / 2, 0.018, 0.018, gz1 - gz0, 0, 0xb08d4e);
    b.box(mats.brass, gx1, gy2, (gz0 + gz1) / 2, 0.018, 0.018, gz1 - gz0, 0, 0xb08d4e);
  }
  for (const gx of [gx0, gx1]) {
    for (const gz of [gz0, gz1]) {
      b.box(mats.brass, gx, gy + gh / 2, gz, 0.018, gh, 0.018, 0, 0xb08d4e);
    }
  }
  // interior mid-glass shelf
  b.box(mats.stainless, (gx0 + gx1) / 2, gy + 0.3, (gz0 + gz1) / 2, gx1 - gx0 - 0.04, 0.012, gz1 - gz0 - 0.04, 0, 0xd8dad8);

  // espresso machine at the east end
  b.box(mats.stainless, cx1 - 1.0, 1.08, (cz0 + cz1) / 2, 0.85, 0.36, 0.55, 0, 0xd2d4d2);
  b.box(mats.darkMetal, cx1 - 1.0, 1.28, (cz0 + cz1) / 2, 0.7, 0.08, 0.4, 0, 0x262825);
  b.box(mats.brass, cx1 - 1.25, 1.03, cz1 - 0.12, 0.08, 0.16, 0.08, 0, 0xb08d4e);
  b.box(mats.brass, cx1 - 0.75, 1.03, cz1 - 0.12, 0.08, 0.16, 0.08, 0, 0xb08d4e);
  // grinder + cups
  b.box(mats.darkMetal, cx1 - 1.9, 1.1, (cz0 + cz1) / 2, 0.22, 0.3, 0.26, 0, 0x2b2d29);
  for (let i = 0; i < 8; i++) {
    b.cylinder(mats.paper, cx1 - 2.4 + (i % 4) * 0.1, 1.0, cz0 + 0.25 + Math.floor(i / 4) * 0.12, 0.04, 0.035, 0.09, 10, 0xf6f1e5);
  }
  // cake fridge at the west end, glowing
  b.box(mats.fixturePaint, cx0 - 0.55, 1.1, (cz0 + cz1) / 2, 0.7, 2.0, 0.9, 0, 0x16332a);
  b.box(mats.caseInterior, cx0 - 0.5, 1.1, (cz0 + cz1) / 2, 0.55, 1.8, 0.75, 0, 0xf3efe3);
  b.box(mats.caseGlow, cx0 - 0.14, 1.9, (cz0 + cz1) / 2, 0.02, 0.04, 0.6, 0, 0xfff2d8);
  for (let i = 0; i < 3; i++) {
    b.box(mats.stainless, cx0 - 0.5, 0.55 + i * 0.5, (cz0 + cz1) / 2, 0.52, 0.02, 0.72, 0, 0xd8dad8);
  }

  // fluted oak apron across the counter front: warms the big dark body
  const apronZ = cz1 + 0.014;
  b.box(mats.walnut, (cx0 + cx1) / 2, 0.56, apronZ - 0.03, cx1 - cx0, 0.84, 0.03, 0, 0x2a1e17);
  for (let x = cx0 + 0.04; x < cx1 - 0.02; x += 0.093) {
    b.box(mats.oak, x, 0.56, apronZ, 0.058, 0.76, 0.024, 0, 0xc9a878);
  }
  b.box(mats.walnut, (cx0 + cx1) / 2, 0.985, apronZ + 0.01, cx1 - cx0 + 0.02, 0.05, 0.055, 0, 0x3d2c21);
  b.box(mats.walnut, (cx0 + cx1) / 2, 0.155, apronZ + 0.01, cx1 - cx0 + 0.02, 0.05, 0.055, 0, 0x3d2c21);
  // props: a serving board, paper bags and a little chalk card
  b.box(mats.walnut, 9.6, 0.99, cz1 - 0.16, 0.9, 0.04, 0.4, 0.04, 0x6a4a33);
  b.box(mats.paper, 9.38, 1.02, cz1 - 0.16, 0.46, 0.012, 0.28, 0.04, 0xf3e8d2);
  b.box(mats.stainless, 9.95, 1.01, cz1 - 0.16, 0.016, 0.012, 0.22, 0.26, 0xc9ccca);
  for (let i = 0; i < 4; i++) {
    b.box(mats.paper, 8.55, 0.96 + i * 0.015, cz1 - 0.28, 0.32, 0.013, 0.22, 0.05, 0xf1e8d6);
  }
  b.box(mats.chalk, 10.95, 1.03, cz1 - 0.34, 0.36, 0.18, 0.02, -0.16, 0x14231c);
  b.box(mats.brass, 10.95, 0.94, cz1 - 0.34, 0.4, 0.014, 0.05, -0.16, 0xb08d4e);

  // stacked cake boxes tied with terracotta ribbon, waiting for collection
  for (let i = 0; i < 3; i++) {
    const bx = 10.55 + (i % 2) * 0.02;
    const bz = cz1 - 0.3 - i * 0.16;
    b.box(mats.paper, bx, 1.0 + i * 0.075, bz, 0.3, 0.065, 0.3, 0.04, 0xf4efe4);
    b.box(mats.fixturePaint, bx, 1.0 + i * 0.075, bz, 0.31, 0.02, 0.035, 0.04, COLORS.terracotta);
    b.box(mats.fixturePaint, bx, 1.0 + i * 0.075, bz, 0.035, 0.02, 0.31, 0.04, COLORS.terracotta);
  }
  b.box(mats.brass, 10.55, 1.19, cz1 - 0.38, 0.3, 0.012, 0.012, 0.04, 0xb08d4e);
  // chalkboard menu above the counter
  addSign(b, mats, (cx0 + cx1) / 2, 2.2, cz0 - 0.12, 3.4, 0.8, Math.PI, {
    title: 'Today at the Bakehouse', kicker: 'Sourdough · Rye · Baguette',
    note: 'Butter croissant · Pain au chocolat · Cinnamon knot',
    bg: '#11231b', fg: '#f3eee3', accent: '#d9a441', aspect: 4.6,
  });

  b.build(group, 'bakery-fittings');
  glass.build(group, 'bakery-glass');

  // bread and pastry displays
  const breads = new BreadDisplay();
  breads.buildWall(group, mats, wx0, wx1, wallZ - 0.2, [0.47, 0.89, 1.31, 1.73]);
  breads.buildPastryCase(group, mats, gx0 + 0.08, gx1 - 0.08, gz0 + 0.08, gz1 - 0.08, gy + 0.01);
  breads.buildCounterBreads(group, mats, cx1 - 2.4, cz0 + 0.34, 1.55, 0.96);
  breads.finalize(group, mats);
}

class BreadDisplay {
  private loaves: THREE.Matrix4[] = [];
  private colors: THREE.Color[] = [];
  private rng = mulberry32(404);
  private baguettes: THREE.Matrix4[] = [];
  private pastries: THREE.Matrix4[] = [];
  private pastryColors: THREE.Color[] = [];

  buildWall(group: THREE.Group, mats: Materials, x0: number, x1: number, z: number, ys: number[]) {
    const rng = this.rng;
    const b = new Batcher();
    for (let s = 0; s < ys.length; s++) {
      const y = ys[s];
      for (const rowZ of [-0.1, 0.1]) {
        let x = x0 + 0.1;
        while (x < x1 - 0.1) {
          const w = 0.16 + rng() * 0.1;
          // loaf shape
          const m = new THREE.Matrix4();
          const scale = 0.9 + rng() * 0.55;
          const q = new THREE.Quaternion().setFromEuler(new THREE.Euler((rng() - 0.5) * 0.08, (rng() - 0.5) * 0.95, (rng() - 0.5) * 0.1));
          m.compose(
            new THREE.Vector3(x + w / 2, y + 0.062 * scale, z + rowZ + (rng() - 0.5) * 0.05),
            q,
            new THREE.Vector3(0.26 * scale, 0.15 * scale, 0.17 * scale),
          );
          this.loaves.push(m);
          this.colors.push(new THREE.Color().setHSL(0.062 + rng() * 0.024, 0.55 + rng() * 0.12, 0.27 + rng() * 0.1));
          x += w + 0.004;
          if (rng() < 0.14 && rowZ > 0) {
            const bm = new THREE.Matrix4();
            bm.compose(
              new THREE.Vector3(x + 0.15, y + 0.045, z + 0.24),
              new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (rng() - 0.5) * 0.2, Math.PI / 2)),
              new THREE.Vector3(0.08, 0.55, 0.08),
            );
            this.baguettes.push(bm);
            this.colors.push(new THREE.Color().setHSL(0.07 + rng() * 0.02, 0.56, 0.3 + rng() * 0.08));
            x += 0.36;
          }
        }
      }
      // wooden tray with a paper liner
      b.box(mats.oak, (x0 + x1) / 2, y, z, x1 - x0, 0.035, 0.5, 0, 0xf3e4cc);
      b.box(mats.paper, (x0 + x1) / 2, y + 0.019, z, x1 - x0 - 0.06, 0.004, 0.44, 0, 0xfbf6ea);
    }
    // shelf edges + basket rows
    b.build(group, 'bread-wall');
  }

  buildPastryCase(group: THREE.Group, mats: Materials, x0: number, x1: number, z0: number, z1: number, y: number) {
    const rng = this.rng;
    const b = new Batcher();
    for (const level of [0, 1]) {
      const ly = y + level * 0.3;
      // two staggered rows deep, so the case reads full from the aisle
      for (const depth of [0.3, 0.68]) {
        let x = x0 + 0.06;
        while (x < x1 - 0.08) {
          const m = new THREE.Matrix4();
          const s = 0.8 + rng() * 0.5;
          m.compose(
            new THREE.Vector3(x, ly + 0.045, z0 + (z1 - z0) * depth + (rng() - 0.5) * 0.09),
            new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rng() * Math.PI, 0)),
            new THREE.Vector3(0.17 * s, 0.09 * s, 0.15 * s),
          );
          this.pastries.push(m);
          const warm = rng();
          this.pastryColors.push(new THREE.Color().setHSL(0.055 + warm * 0.03, 0.6 + warm * 0.12, 0.33 + rng() * 0.1));
          x += 0.165 + rng() * 0.025;
        }
      }
      // a wooden tray lip per level
      b.box(mats.walnut, (x0 + x1) / 2, ly, (z0 + z1) / 2, x1 - x0, 0.022, z1 - z0, 0, 0x3d2c21);
    }
    // a cake on a brass stand at the west end
    const cakeX = x0 + 0.24;
    b.cylinder(mats.brass, cakeX, y + 0.04, z0 + 0.2, 0.13, 0.13, 0.018, 18, 0xb08d4e);
    b.cylinder(mats.brass, cakeX, y + 0.09, z0 + 0.2, 0.018, 0.026, 0.08, 10, 0xb08d4e);
    b.cylinder(mats.paper, cakeX, y + 0.17, z0 + 0.2, 0.15, 0.15, 0.1, 22, 0xf6ecd9);
    b.cylinder(mats.fixturePaint, cakeX, y + 0.225, z0 + 0.2, 0.14, 0.13, 0.012, 22, 0xc0603c);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      b.cylinder(mats.fixturePaint, cakeX + Math.cos(a) * 0.1, y + 0.235, z0 + 0.2 + Math.sin(a) * 0.1, 0.012, 0.012, 0.018, 8, 0x8f2f2a);
    }
    // little tongs + paper stack
    b.box(mats.stainless, (x0 + x1) / 2, y + 0.02, z0 + 0.06, 0.2, 0.015, 0.04, 0, 0xd8dad8);
    b.box(mats.paper, x1 - 0.28, y + 0.03, z0 + 0.14, 0.2, 0.04, 0.14, 0.08, 0xf4efe4);
    b.build(group, 'pastry-tray');
  }

  buildCounterBreads(group: THREE.Group, mats: Materials, x: number, z: number, w: number, y: number) {
    const b = new Batcher();
    b.box(mats.oak, x + w / 2, y, z, w, 0.04, 0.5, 0, 0xf3e4cc);
    const rng = this.rng;
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Matrix4();
      const sc = 0.9 + rng() * 0.4;
      m.compose(
        new THREE.Vector3(x + 0.15 + i * (w / 6), y + 0.08, z + (rng() - 0.5) * 0.16),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rng() * Math.PI, 0)),
        new THREE.Vector3(0.24 * sc, 0.14 * sc, 0.16 * sc),
      );
      this.loaves.push(m);
      this.colors.push(new THREE.Color().setHSL(0.06 + rng() * 0.02, 0.56, 0.28 + rng() * 0.09));
    }
    b.build(group, 'counter-bread-tray');
  }

  finalize(group: THREE.Group, mats: Materials) {
    const loafGeo = new THREE.SphereGeometry(0.5, 18, 12);
    loafGeo.scale(1, 0.62, 0.82);
    // flatten the base and raise a rustic split along the top
    const lp = loafGeo.attributes.position;
    for (let i = 0; i < lp.count; i++) {
      const lx = lp.getX(i);
      const ly = lp.getY(i);
      const lz = lp.getZ(i);
      if (ly < -0.18) lp.setY(i, -0.18 + (ly + 0.18) * 0.25);
      if (ly > 0) {
        const split = Math.exp(-(lz * lz) / 0.055) * 0.1;
        lp.setY(i, ly + split * (0.72 + 0.28 * Math.cos(lx * 2.6)));
      }
    }
    loafGeo.computeVertexNormals();
    const baguetteGeo = new THREE.CapsuleGeometry(0.5, 1.2, 4, 8);
    baguetteGeo.rotateZ(Math.PI / 2);
    const pastryGeo = new THREE.TorusGeometry(0.36, 0.16, 6, 14, Math.PI * 1.45);
    pastryGeo.rotateX(Math.PI / 2);
    const loafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.66, metalness: 0, envMapIntensity: 0.2 });
    const pastryMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.52, metalness: 0, envMapIntensity: 0.25 });
    if (this.loaves.length) {
      const mesh = new THREE.InstancedMesh(loafGeo, loafMat, this.loaves.length);
      this.loaves.forEach((m, i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, this.colors[i]); });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.name = 'bakery-loaves';
      this.loaves.length = 0;
      group.add(mesh);
    }
    if (this.baguettes.length) {
      const mesh = new THREE.InstancedMesh(baguetteGeo, loafMat, this.baguettes.length);
      this.baguettes.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.name = 'bakery-baguettes';
      this.baguettes.length = 0;
      group.add(mesh);
    }
    if (this.pastries.length) {
      const mesh = new THREE.InstancedMesh(pastryGeo, pastryMat, this.pastries.length);
      this.pastries.forEach((m, i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, this.pastryColors[i]); });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.name = 'bakery-pastries';
      this.pastries.length = 0;
      group.add(mesh);
    }
  }
}

// ---------------------------------------------------------------------------
// Café
// ---------------------------------------------------------------------------

function buildCafe(group: THREE.Group, mats: Materials) {
  const b = new Batcher();
  const detail = new Batcher();
  const signs = new Batcher();
  const glow = new Batcher();

  for (const t of CAFE_TABLES) {
    // round oak top on a cast pedestal
    b.cylinder(mats.oak, t.x, 0.74, t.z, 0.42, 0.42, 0.045, 26, 0xd2b48c);
    b.cylinder(mats.darkMetal, t.x, 0.38, t.z, 0.048, 0.06, 0.72, 12, 0x262825);
    b.cylinder(mats.darkMetal, t.x, 0.03, t.z, 0.26, 0.3, 0.04, 18, 0x1f211e);
    // three chairs, pulled in
    for (const a of [0.55, 2.5, 4.15]) {
      const cx = t.x + Math.cos(a) * 0.72;
      const cz = t.z + Math.sin(a) * 0.72;
      addCafeChair(b, mats, cx, cz, a - Math.PI / 2);
    }
    // cup and a small plate
    detail.cylinder(mats.paper, t.x + 0.1, 0.79, t.z + 0.06, 0.038, 0.034, 0.075, 12, 0xf6f1e5);
    detail.cylinder(mats.paper, t.x + 0.1, 0.806, t.z + 0.06, 0.028, 0.028, 0.004, 12, 0x4a3428);
    if (t.x < 16) detail.box(mats.oak, t.x - 0.12, 0.77, t.z - 0.04, 0.26, 0.015, 0.18, 0.35, 0xe8d6bd);
  }

  // banquette along the south glass: upholstered in forest wool
  b.box(mats.fixturePaint, 16.3, 0.42, 13.5, 6.6, 0.62, 0.62, 0, COLORS.forest);
  b.box(mats.linen, 16.3, 0.76, 13.45, 6.5, 0.16, 0.6, 0, 0xcfc0a6);
  b.box(mats.linen, 16.3, 1.12, 13.72, 6.5, 0.62, 0.14, 0, 0xbfae94);
  for (let x = 13.4; x < 19.5; x += 0.92) {
    b.box(mats.walnut, x, 0.42, 13.86, 0.05, 0.78, 0.05, 0, 0x4a3428);
    b.box(mats.linen, x + 0.44, 0.86, 13.42, 0.9, 0.08, 0.52, 0, 0xc8b89e);
  }
  // low table in front of the banquette
  detail.box(mats.oak, 16.3, 0.42, 12.45, 3.0, 0.06, 0.55, 0, 0xe8d6bd);
  detail.box(mats.darkMetal, 16.3, 0.2, 12.45, 2.7, 0.38, 0.06, 0, 0x262825);

  // planters
  for (const [x, z, r] of [[13.15, 8.35, 0.34], [19.1, 13.25, 0.36], [19.1, 8.2, 0.3]] as const) {
    b.cylinder(mats.ochrePaint, x, 0.26, z, r, r * 0.82, 0.52, 16, 0xc0603c);
    b.cylinder(mats.walnut, x, 0.53, z, r * 0.94, r * 0.94, 0.025, 16, 0x3d2c21);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.35;
      const rr = r * 0.55 * (0.4 + (i % 3) * 0.28);
      const h = 0.4 + (i % 4) * 0.22;
      b.box(mats.fixturePaint, x + Math.cos(a) * rr, 0.72 + h * 0.4, z + Math.sin(a) * rr, 0.08, h, 0.015, a, i % 3 === 0 ? 0x3f6b35 : 0x547a3f);
    }
  }

  // service bar, espresso machine, pastry dome
  addCounter(b, mats, { x0: 17.8, x1: 19.7, z0: 7.9, z1: 8.7, h: 0.94, body: COLORS.forest, top: 'quartz' });
  b.box(mats.stainless, 18.7, 1.08, 8.3, 0.8, 0.3, 0.45, 0, 0xd2d4d2);
  b.box(mats.darkMetal, 18.7, 1.26, 8.3, 0.65, 0.06, 0.32, 0, 0x262825);
  b.box(mats.brass, 18.95, 1.32, 8.15, 0.05, 0.16, 0.05, 0, 0xb08d4e);
  // two stools
  for (const z of [7.6, 8.9]) {
    b.cylinder(mats.walnut, 17.45, 0.66, z, 0.18, 0.18, 0.06, 14, 0x4a3428);
    b.cylinder(mats.darkMetal, 17.45, 0.32, z, 0.03, 0.05, 0.62, 8, 0x262825);
    b.cylinder(mats.darkMetal, 17.45, 0.02, z, 0.17, 0.2, 0.03, 14, 0x1f211e);
  }

  // pendant lamps over the tables, hung from the timber cloud
  for (const t of CAFE_TABLES) {
    const topY = 3.02;
    const y = 2.16;
    glow.cylinder(mats.caseGlow, t.x, y - 0.02, t.z, 0.12, 0.055, 0.14, 14, 0xffe2b0);
    b.cylinder(mats.fixturePaint, t.x, y + 0.09, t.z, 0.055, 0.19, 0.17, 16, COLORS.forest);
    b.cylinder(mats.brass, t.x, (y + 0.26 + topY) / 2, t.z, 0.008, 0.008, topY - (y + 0.26), 6, 0xb08d4e);
    b.cylinder(mats.brass, t.x, topY - 0.02, t.z, 0.035, 0.035, 0.03, 10, 0xb08d4e);
  }

  // menu boards on the east wall
  addSign(signs, mats, 18.2, 2.5, 8.03, 2.2, 0.62, 0, {
    title: 'Café Meridian', kicker: 'Single origin · Oat · Almond', bg: '#11231b', fg: '#f3eee3', accent: '#c0603c', aspect: 3.5,
  });

  // retail coffee shelf beside the bar
  b.box(mats.walnut, 19.55, 1.1, 7.2, 0.34, 2.2, 0.9, 0, 0x4a3428);
  for (let sy = 0; sy < 4; sy++) {
    b.box(mats.oak, 19.45, 0.55 + sy * 0.42, 7.2, 0.28, 0.035, 0.86, 0, 0xe8d6bd);
    for (let i = 0; i < 5; i++) {
      detail.cylinder(mats.casePrint, 19.43, 0.62 + sy * 0.42, 6.85 + i * 0.17, 0.045, 0.045, 0.13, 8, i % 2 ? 0x6b4a35 : 0x8a6a4b);
    }
  }

  b.build(group, 'cafe');
  detail.build(group, 'cafe-detail');
  glow.build(group, 'cafe-glow');
  signs.build(group, 'cafe-signs');
}

function addCafeChair(b: Batcher, mats: Materials, x: number, z: number, rot: number) {
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const at = (lx: number, lz: number, y: number) => ({
    x: x + lx * cos - lz * sin,
    y,
    z: z + lx * sin + lz * cos,
  });
  // seat and rails
  const s = at(0, 0, 0.45);
  b.box(mats.oak, s.x, s.y, s.z, 0.44, 0.04, 0.44, rot, 0xc9a878);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p = at(sx * 0.18, sz * 0.18, 0.23);
      b.box(mats.darkMetal, p.x, p.y, p.z, 0.028, 0.46, 0.028, rot, 0x26282a);
    }
  }
  for (const sz of [-1, 1]) {
    const p = at(0, sz * 0.18, 0.1);
    b.box(mats.darkMetal, p.x, p.y, p.z, 0.38, 0.022, 0.022, rot, 0x26282a);
  }
  // hoop back: two posts and a curved rail
  for (const sx of [-1, 1]) {
    const p = at(sx * 0.18, -0.2, 0.66);
    b.box(mats.walnut, p.x, p.y, p.z, 0.038, 0.44, 0.032, rot, 0x6a4a33);
  }
  const top = at(0, -0.2, 0.88);
  b.box(mats.walnut, top.x, top.y, top.z, 0.4, 0.06, 0.035, rot, 0x6a4a33);
  const mid = at(0, -0.2, 0.7);
  b.box(mats.walnut, mid.x, mid.y, mid.z, 0.34, 0.05, 0.028, rot, 0x6a4a33);
  for (let k = -2; k <= 2; k++) {
    const p = at(k * 0.07, -0.2, 0.78);
    b.box(mats.oak, p.x, p.y, p.z, 0.022, 0.2, 0.02, rot, 0xb98f63);
  }
}


function addCart(b: Batcher, mats: Materials, x: number, z: number, rot: number, tint: number) {
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const at = (lx: number, lz: number, y: number) => ({
    x: x + lx * cos - lz * sin,
    y,
    z: z + lx * sin + lz * cos,
  });
  // basket: corner posts, horizontal rails and dense wire infill
  const bw = 0.56;
  const bl = 0.78;
  const y0 = 0.48;
  const y1 = 0.98;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p = at(sx * bw / 2, sz * bl / 2, (y0 + y1) / 2);
      b.box(mats.stainless, p.x, p.y, p.z, 0.025, y1 - y0, 0.025, rot, tint);
    }
  }
  for (const y of [y0, y0 + 0.17, y0 + 0.34, y1]) {
    for (const sz of [-1, 1]) {
      const p = at(0, sz * bl / 2, y);
      b.box(mats.stainless, p.x, p.y, p.z, bw, 0.016, 0.016, rot, tint);
    }
    for (const sx of [-1, 1]) {
      const p = at(sx * bw / 2, 0, y);
      b.box(mats.stainless, p.x, p.y, p.z, 0.016, 0.016, bl, rot, tint);
    }
  }
  // wire infill on all four walls
  for (let i = 0; i < 12; i++) {
    const lz = -bl / 2 + (i + 0.5) * (bl / 12);
    for (const sx of [-1, 1]) {
      const p = at(sx * bw / 2, lz, (y0 + y1) / 2);
      b.box(mats.stainless, p.x, p.y, p.z, 0.009, y1 - y0, 0.009, rot, tint);
    }
  }
  for (let i = 0; i < 8; i++) {
    const lx = -bw / 2 + (i + 0.5) * (bw / 8);
    for (const sz of [-1, 1]) {
      const p = at(lx, sz * bl / 2, (y0 + y1) / 2);
      b.box(mats.stainless, p.x, p.y, p.z, 0.009, y1 - y0, 0.009, rot, tint);
    }
  }
  // lower wire rack on four legs
  for (const sz of [-1, 1]) {
    const p = at(0, sz * (bl / 2 - 0.06), 0.22);
    b.box(mats.stainless, p.x, p.y, p.z, bw * 0.86, 0.016, 0.016, rot, tint);
  }
  for (const sx of [-1, 1]) {
    const p = at(sx * (bw / 2 - 0.06), 0, 0.22);
    b.box(mats.stainless, p.x, p.y, p.z, 0.016, 0.016, bl * 0.84, rot, tint);
  }
  for (let i = 0; i < 5; i++) {
    const p = at(0, -bl / 2 + 0.12 + i * ((bl - 0.24) / 4), 0.22);
    b.box(mats.stainless, p.x, p.y, p.z, bw * 0.86, 0.012, 0.012, rot, tint);
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p = at(sx * (bw / 2 - 0.05), sz * (bl / 2 - 0.05), 0.35);
      b.box(mats.stainless, p.x, p.y, p.z, 0.018, 0.26, 0.018, rot, tint);
      // caster fork
      const f = at(sx * (bw / 2 - 0.05), sz * (bl / 2 - 0.06), 0.175);
      b.box(mats.stainless, f.x, f.y, f.z, 0.018, 0.09, 0.018, rot, tint);
    }
  }
  // handle with a dark grip
  const h = at(0, bl / 2 + 0.06, 1.04);
  b.box(mats.stainless, h.x, h.y, h.z, bw + 0.06, 0.03, 0.03, rot, 0xc6c9c7);
  const grip = at(0, bl / 2 + 0.06, 1.06);
  b.box(mats.rubber, grip.x, grip.y, grip.z, bw + 0.02, 0.026, 0.026, rot, 0x2b2d2a);
  for (const sx of [-1, 1]) {
    const p = at(sx * bw / 2, bl / 2 + 0.06, 1.0);
    b.box(mats.stainless, p.x, p.y, p.z, 0.02, 0.1, 0.02, rot, 0xc6c9c7);
  }
  // child seat panel in terracotta
  const seat = at(0, -bl / 2 + 0.14, 0.86);
  b.box(mats.fixturePaint, seat.x, seat.y, seat.z, bw * 0.72, 0.2, 0.03, rot, COLORS.terracotta);
  const seatBack = at(0, -bl / 2 + 0.05, 0.94);
  b.box(mats.fixturePaint, seatBack.x, seatBack.y, seatBack.z, bw * 0.72, 0.05, 0.02, rot, COLORS.terracotta);
  // casters
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p = at(sx * (bw / 2 - 0.04), sz * (bl / 2 - 0.06), 0.07);
      b.box(mats.rubber, p.x, p.y, p.z, 0.07, 0.13, 0.07, rot, 0x181918);
    }
  }
}

// ---------------------------------------------------------------------------
// Checkout hall
// ---------------------------------------------------------------------------

function buildCheckout(group: THREE.Group, mats: Materials) {
  const b = new Batcher();
  const screens = new Batcher();
  const rng = mulberry32(1234);
  const rng2 = mulberry32(7712);

  const laneColors = [COLORS.forest, COLORS.terracotta, COLORS.forest, COLORS.forest, COLORS.terracotta, COLORS.forest];
  CHECKOUT.lanes.forEach((x, i) => {
    const z0 = CHECKOUT.beltZ0;
    const z1 = CHECKOUT.z1 - 0.1;
    const body = laneColors[i % laneColors.length];
    // light counter body with a forest kick and oak cap
    b.box(mats.rubber, x, 0.05, (z0 + z1) / 2, 0.9, 0.1, z1 - z0, 0, 0x1b1d1a);
    b.box(mats.fixturePaint, x, 0.45, (z0 + z1) / 2 - 0.15, 0.84, 0.64, 1.5, 0, 0xf1ece2);
    b.box(mats.fixturePaint, x, 0.2, z0 - 0.02, 0.84, 0.4, 0.04, 0, body);
    b.box(mats.oak, x, 0.79, (z0 + z1) / 2 - 0.15, 0.9, 0.035, 1.56, 0, 0xe8d6bd);
    // belt well
    b.box(mats.darkMetal, x, 0.78, z0 + 0.75, 0.8, 0.04, 1.4, 0, 0x383b37);
    b.box(mats.rubber, x, 0.805, z0 + 0.78, 0.74, 0.02, 1.32, 0, 0x232621);
    for (let z = z0 + 0.14; z < z0 + 1.42; z += 0.11) {
      b.box(mats.darkMetal, x, 0.817, z, 0.72, 0.006, 0.03, 0, 0x454842);
    }
    // bagging end
    b.box(mats.fixturePaint, x, 0.6, z1 - 0.45, 0.86, 0.9, 0.74, 0, 0xf1ece2);
    b.box(mats.oak, x, 1.06, z1 - 0.45, 0.9, 0.04, 0.8, 0, 0xe8d6bd);
    // routed joinery on the customer-facing panel
    b.box(mats.oak, x, 0.96, z1 - 0.078, 0.82, 0.022, 0.012, 0, 0xd9c7a4);
    b.box(mats.oak, x, 0.26, z1 - 0.078, 0.82, 0.022, 0.012, 0, 0xd9c7a4);
    for (const sx of [-1, 1]) {
      b.box(mats.oak, x + sx * 0.31, 0.61, z1 - 0.078, 0.022, 0.72, 0.012, 0, 0xd9c7a4);
    }
    b.box(mats.brass, x, 0.45, z1 - 0.082, 0.16, 0.016, 0.008, 0, 0xb08d4e);
    // a paper bag standing on the packing shelf
    b.box(mats.paper, x + 0.16, 1.2, z1 - 0.42, 0.22, 0.28, 0.15, 0.06, 0xe9e0cc);
    b.box(mats.paper, x + 0.16, 1.33, z1 - 0.42, 0.24, 0.02, 0.16, 0.06, 0xd9cdb5);
    for (const sx of [-1, 1]) {
      b.box(mats.paper, x + 0.16 + sx * 0.07, 1.38, z1 - 0.42, 0.018, 0.16, 0.012, 0.06, 0xcdbfa5);
    }
    // metal bag stand
    b.box(mats.darkMetal, x - 0.16, 1.08, z1 - 0.44, 0.02, 0.44, 0.02, 0, 0x353834);
    b.box(mats.darkMetal, x - 0.16, 1.31, z1 - 0.44, 0.24, 0.02, 0.02, 0, 0x353834);
    // register pole + screen
    b.box(mats.darkMetal, x + 0.42, 1.05, z0 + 0.28, 0.08, 0.5, 0.08, 0, 0x252723);
    b.box(mats.darkMetal, x + 0.42, 1.32, z0 + 0.18, 0.28, 0.22, 0.06, 0.2, 0x252723);
    screens.add(monitorGeo(x + 0.42, 1.32, z0 + 0.155, 0.24, 0.16, 0.2), mats.screen, new THREE.Matrix4());
    // card reader
    b.box(mats.darkMetal, x + 0.3, 1.12, z1 - 0.42, 0.12, 0.2, 0.1, 0.2, 0x262825);
    b.box(mats.caseGlow, x + 0.3, 1.19, z1 - 0.46, 0.055, 0.035, 0.012, 0.2, 0x8fe0b4);
    // receipt printer, a fresh curl of paper, and a keyboard
    b.box(mats.darkMetal, x + 0.16, 0.865, z0 + 0.42, 0.17, 0.11, 0.16, -0.06, 0x252723);
    b.box(mats.paper, x + 0.17, 0.93, z0 + 0.42, 0.09, 0.035, 0.08, -0.06, 0xf6f1e5);
    b.box(mats.paper, x + 0.2, 0.96, z0 + 0.39, 0.07, 0.001, 0.07, 0.3, 0xfbf8ef);
    b.box(mats.darkMetal, x + 0.06, 0.826, z0 + 0.72, 0.24, 0.022, 0.1, 0.08, 0x2c2e2a);
    for (let kr = 0; kr < 3; kr++) {
      for (let kc = 0; kc < 6; kc++) {
        b.box(mats.paper, x + 0.06 + (kc - 2.5) * 0.034, 0.84, z0 + 0.69 + (kr - 1) * 0.026, 0.024, 0.006, 0.018, 0.08, 0xd8d5c9);
      }
    }
    // scan glass set into the belt
    b.box(mats.darkMetal, x, 0.818, z0 + 1.38, 0.2, 0.012, 0.16, 0, 0x1f211e);
    b.add(new THREE.PlaneGeometry(0.14, 0.1), new THREE.MeshBasicMaterial({ color: 0x9ad6b3, transparent: true, opacity: 0.35 }), (() => {
      const mm2 = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
      mm2.setPosition(x, 0.825, z0 + 1.38);
      return mm2;
    })());
    // lane dividers resting on the belt
    for (const dz of [0.22, 0.86]) {
      b.box(mats.stainless, x, 0.85, z0 + dz, 0.74, 0.055, 0.035, 0, 0xc5c8c7);
    }
    // cash drawer line on the counter face
    b.box(mats.darkMetal, x, 0.55, z0 - 0.035, 0.5, 0.16, 0.012, 0, 0x3a3d37);
    b.box(mats.brass, x, 0.63, z0 - 0.045, 0.08, 0.02, 0.01, 0, 0xb08d4e);
    // customer-facing display on the bagging end
    b.box(mats.darkMetal, x - 0.2, 1.02, z1 - 0.52, 0.06, 0.16, 0.06, 0, 0x262825);
    const disp = new THREE.Matrix4().makeRotationX(0.34).multiply(new THREE.Matrix4().makeRotationY(Math.PI));
    disp.setPosition(x - 0.2, 1.14, z1 - 0.545);
    b.add(new THREE.PlaneGeometry(0.26, 0.16), customerScreenMaterial(i), disp);
    // lane lamp
    b.cylinder(mats.stainless, x + 0.4, 1.85, z0 + 0.15, 0.018, 0.018, 1.1, 6, 0xc5c8c7);
    b.box(mats.fixturePaint, x + 0.4, 2.42, z0 + 0.15, 0.1, 0.1, 0.1, 0.78, i === 2 ? COLORS.terracotta : 0x2f9a5a);
    b.box(mats.darkMetal, x + 0.4, 2.5, z0 + 0.15, 0.02, 0.06, 0.02, 0, 0x2a2c28);
    // lane number blade, backlit with a big numeral
    b.box(mats.walnut, x - 0.02, 2.22, z0 + 0.02, 0.64, 0.52, 0.055, 0, 0x3d2c21);
    const bladeMat = laneBladeMaterial(i + 1);
    const blade = new THREE.Matrix4();
    blade.setPosition(x - 0.02, 2.22, z0 + 0.052);
    b.add(new THREE.PlaneGeometry(0.56, 0.44), bladeMat, blade);
    b.box(mats.stainless, x - 0.28, 2.64, z0 + 0.02, 0.012, 0.38, 0.012, 0, 0xb9bcba);
    b.box(mats.stainless, x + 0.26, 2.64, z0 + 0.02, 0.012, 0.38, 0.012, 0, 0xb9bcba);
    // impulse merchandiser: a tall oak treat rack that reads from the queue
    {
      const rx = x - 0.52;
      const rz = z1 + 0.12;
      b.box(mats.rubber, rx, 0.04, rz, 0.48, 0.08, 0.44, 0, 0x1b1d1a);
      b.box(mats.fixturePaint, rx, 0.3, rz - 0.02, 0.44, 0.48, 0.38, 0, 0xf1ece2);
      b.box(mats.oak, rx, 0.55, rz - 0.01, 0.48, 0.035, 0.42, 0, 0xe8d6bd);
      b.box(mats.walnut, rx, 0.94, rz - 0.17, 0.44, 0.8, 0.03, 0, 0x3d2c21);
      const wraps = [0xd2633d, 0xe3ad3c, 0x6f9648, 0xb83b2e, 0xf1e6c8, 0x7a4a2e];
      for (let sh = 0; sh < 3; sh++) {
        const sy = 0.62 + sh * 0.22;
        b.box(mats.oak, rx, sy, rz - 0.02, 0.42, 0.02, 0.32, 0, 0xd9c7a4);
        b.box(mats.paper, rx, sy - 0.011, rz + 0.135, 0.4, 0.017, 0.008, 0, 0xf4efe4);
        for (let row = 0; row < 2; row++) {
          for (let k = 0; k < 4; k++) {
            const c = wraps[(sh * 7 + row * 3 + k) % wraps.length];
            const bx = rx - 0.15 + k * 0.1;
            const bz = rz + 0.05 - row * 0.1;
            const lean = (rng2() - 0.5) * 0.12;
            if ((sh + k) % 3 === 0) {
              // bagged sweets, a little fatter and shorter
              b.box(mats.fixturePaint, bx, sy + 0.068, bz, 0.078, 0.095, 0.032, lean, c);
              b.box(mats.paper, bx, sy + 0.123, bz, 0.06, 0.018, 0.02, lean, 0xf6f1e5);
            } else {
              // wrapped bar, upright, front facing the queue
              b.box(mats.fixturePaint, bx, sy + 0.077, bz, 0.078, 0.14, 0.03, lean, c);
              b.box(mats.paper, bx, sy + 0.08, bz + 0.017, 0.05, 0.08, 0.004, lean, 0xf3eee3);
            }
          }
        }
      }
      // side cheeks and cap
      for (const sx of [-1, 1]) {
        b.box(mats.oak, rx + sx * 0.22, 0.94, rz - 0.03, 0.02, 0.8, 0.36, 0, 0xd9c7a4);
      }
      b.box(mats.walnut, rx, 1.33, rz - 0.02, 0.48, 0.04, 0.4, 0, 0x3d2c21);
      b.box(mats.fixturePaint, rx, 1.22, rz - 0.14, 0.44, 0.22, 0.03, 0, COLORS.forest);
      addSign(b, mats, rx, 1.22, rz - 0.122, 0.42, 0.17, 0, {
        title: 'Treats', kicker: 'Meridian', bg: '#10382c', fg: '#f3eee3', accent: '#d9a441', aspect: 2.6,
      });
      b.box(mats.brass, rx, 1.11, rz - 0.12, 0.42, 0.01, 0.012, 0, 0xb08d4e);
    }
    // a few goods riding the belt, one lane left clear
    if (i !== 4) {
      const beltItems = 2 + (i % 3);
      const prints = [mats.casePrint, mats.casePrintB, mats.casePrintC];
      for (let k = 0; k < beltItems; k++) {
        const ix = x + (k % 2 === 0 ? -0.17 : 0.17);
        const iz = z0 + 0.38 + k * 0.34;
        const bw = 0.2 + (k % 3) * 0.05;
        const pm = prints[(k + i) % prints.length];
        b.box(pm, ix, 0.9 + (k % 2) * 0.06, iz, bw, 0.19 + (k % 2) * 0.09, 0.15, (k % 4) * 0.18, k === 0 ? 0xf1e3c8 : 0xffffff);
      }
    }
  });

  // self-checkouts
  CHECKOUT.selfX.forEach((x, i) => {
    const z = 5.75;
    b.box(mats.rubber, x, 0.04, z, 0.8, 0.08, 0.86, 0, 0x1b1d1a);
    b.box(mats.rubber, x, 0.05, z + 0.06, 0.7, 0.1, 0.62, 0, 0x1b1d1a);
    b.box(mats.fixturePaint, x, 0.45, z + 0.06, 0.74, 0.82, 0.66, 0, 0xf1ece2);
    b.box(mats.fixturePaint, x, 0.16, z + 0.06, 0.78, 0.16, 0.7, 0, COLORS.forest);
    b.box(mats.fixturePaint, x, 0.78, z - 0.16, 0.78, 0.1, 0.36, 0, 0xf1ece2);
    b.box(mats.stainless, x, 0.86, z - 0.16, 0.7, 0.02, 0.3, 0, 0xd4d6d4);
    b.box(mats.darkMetal, x, 0.87, z - 0.16, 0.34, 0.02, 0.3, 0, 0x262825);
    // screen head
    b.box(mats.darkMetal, x, 1.0, z - 0.4, 0.08, 0.5, 0.08, 0, 0x252723);
    b.box(mats.darkMetal, x, 1.28, z - 0.46, 0.4, 0.3, 0.05, 0.28, 0x252723);
    screens.add(monitorGeo(x, 1.28, z - 0.49, 0.34, 0.24, 0.28), mats.screen, new THREE.Matrix4());
    // bag shelf with a bag
    b.box(mats.fixturePaint, x + 0.28, 0.6, z + 0.48, 0.62, 1.2, 0.05, 0, 0xe8e2d4);
    b.box(mats.fixturePaint, x + 0.28, 0.03, z + 0.48, 0.64, 0.06, 0.06, 0, COLORS.forest);
    b.box(mats.oak, x + 0.28, 0.92, z + 0.38, 0.66, 0.04, 0.3, 0, 0xe8d6bd);
    b.box(mats.paper, x + 0.28, 1.04, z + 0.38, 0.2, 0.22, 0.13, 0.1, 0xe9e0cc);
    // compact backlit blade instead of a monolith
    b.box(mats.fixturePaint, x, 2.12, z + 0.04, 0.72, 0.28, 0.05, 0, COLORS.forest);
    const scMat = selfCheckoutMaterial();
    const sc = new THREE.Matrix4();
    sc.setPosition(x, 2.12, z + 0.07);
    b.add(new THREE.PlaneGeometry(0.66, 0.24), scMat, sc);
    b.box(mats.stainless, x - 0.2, 2.4, z + 0.04, 0.012, 0.28, 0.012, 0, 0xb9bcba);
    b.box(mats.stainless, x + 0.2, 2.4, z + 0.04, 0.012, 0.28, 0.012, 0, 0xb9bcba);
  });
  // bag stands
  for (const x of CHECKOUT.selfX) {
    b.cylinder(mats.darkMetal, x + 0.7, 0.45, 5.75, 0.025, 0.025, 0.9, 6, 0x262825);
    b.cylinder(mats.darkMetal, x + 0.7, 0.9, 5.75, 0.2, 0.2, 0.02, 12, 0x262825);
  }

  // customer service desk
  addCounter(b, mats, { x0: 13.9, x1: 17.3, z0: 5.3, z1: 6.3, h: 1.02, body: COLORS.forest, top: 'oak' });
  b.box(mats.walnut, 15.6, 1.45, 6.35, 1.8, 0.9, 0.08, 0, 0x4a3428);
  addSign(b, mats, 15.6, 1.52, 6.4, 1.7, 0.62, 0, {
    title: 'Customer Service', kicker: 'Returns · Lotteries · Parcels', bg: '#4a3428', fg: '#f3eee3', accent: '#d9a441', aspect: 2.6,
  });
  b.box(mats.screen, 15.6, 1.16, 5.5, 0.34, 0.22, 0.03, 0, 0x11221c);
  // post box / parcel locker behind
  b.box(mats.fixturePaint, 18.2, 1.1, 5.9, 1.2, 2.2, 0.55, 0, 0x16332a);

  b.build(group, 'checkout');
  screens.build(group, 'checkout-screens');

  // queue line at the front: floor decals
  const decals = new Batcher();
  for (let i = 0; i < 6; i++) {
    for (let k = 0; k < 4; k++) {
      const x = CHECKOUT.lanes[i] + (k % 2 === 0 ? -0.55 : 0.55);
      const z = 7.6 + Math.floor(k / 2) * 0.5;
      decals.plane(mats.ochrePaint, x, 0.012, z, 0.14, 0.14, -Math.PI / 2, 0, 0, 0xd9a441);
    }
  }
  decals.build(group, 'queue-decals');
}

function monitorGeo(x: number, y: number, z: number, w: number, h: number, ry: number) {
  const g = new THREE.PlaneGeometry(w, h);
  const m = new THREE.Matrix4().makeRotationY(ry);
  m.setPosition(x, y, z);
  g.applyMatrix4(m);
  return g;
}

// ---------------------------------------------------------------------------
// Entrance
// ---------------------------------------------------------------------------

function buildEntrance(group: THREE.Group, mats: Materials) {
  const b = new Batcher();
  const rng = mulberry32(9090);

  // cart corral, west of the doors: four nested trolleys
  b.box(mats.stainless, -5.2, 0.42, 12.2, 2.3, 0.04, 1.0, 0, 0xc7cac9);
  for (const sx of [-6.25, -4.15]) {
    b.box(mats.stainless, sx, 0.42, 12.2, 0.035, 0.84, 0.035, 0, 0xb9bcbb);
    b.box(mats.stainless, sx, 0.42, 11.7, 0.035, 0.84, 0.035, 0, 0xb9bcbb);
    b.box(mats.stainless, sx, 0.42, 12.7, 0.035, 0.84, 0.035, 0, 0xb9bcbb);
  }
  for (let i = 0; i < 4; i++) {
    addCart(b, mats, -6.1 + i * 0.34, 12.2, Math.PI / 2 + 0.02, 0x9fa4a1);
  }

  // basket stack east of the doors
  for (let i = 0; i < 9; i++) {
    b.box(mats.fixturePaint, 4.6, 0.1 + i * 0.075, 12.1, 0.52, 0.11, 0.38, 0.02, COLORS.terracotta);
  }
  b.box(mats.darkMetal, 4.6, 0.62, 12.1, 0.045, 0.9, 0.045, 0, 0x2b2d2a);
  b.box(mats.darkMetal, 4.6, 1.02, 12.1, 0.045, 0.045, 0.62, 0, 0x2b2d2a);

  // market table: the hero display just inside the doors
  {
    const x = 5.0;
    const z = 9.4;
    b.box(mats.rubber, x, 0.04, z, 2.5, 0.08, 1.16, 0, 0x1c1e1a);
    b.box(mats.fixturePaint, x, 0.3, z, 2.52, 0.52, 1.18, 0, COLORS.forest);
    b.box(mats.oak, x, 0.58, z, 2.6, 0.06, 1.26, 0, 0xffffff);
    for (let i = 0; i < 12; i++) {
      const px = x - 1.2 + i * 0.22;
      b.box(mats.oak, px, 0.3, z + 0.6, 0.14, 0.44, 0.025, 0, 0xd8c0a0);
    }
    // two tilted crates of citrus and apples
    for (const [dx, color] of [[-0.62, 0xd98a2b], [0.05, 0xc43a2c], [0.68, 0xd9b23a]] as const) {
      const cx = x + dx;
      b.box(mats.oak, cx, 0.66, z, 0.6, 0.12, 1.0, 0, 0xd8c0a0);
      for (let i = 0; i < 34; i++) {
        const ox = (rng() - 0.5) * 0.46;
        const oz = (rng() - 0.5) * 0.86;
        const s = 0.075 + rng() * 0.02;
        b.box(mats.metalPaint, cx + ox, 0.72 + rng() * 0.08, z + oz, s, s, s, rng() * 0.8, color);
      }
    }
    // chalk card
    b.box(mats.darkMetal, x, 0.86, z + 0.63, 0.64, 0.02, 0.24, 0.12, 0x262825);
    b.box(mats.chalk, x, 0.88, z + 0.63, 0.58, 0.008, 0.2, 0.12, 0x141c17);
  }

  // a trolley left in the aisle, deep in the store
  addCart(b, mats, 0.85, -1.4, 0.5, 0x9aa09c);
  // two trolleys parked just inside the doors, west of the entrance run
  addCart(b, mats, -3.10, 11.05, 1.5, 0xd2d5d2);

  // A-frame chalkboard: today at the market
  {
    const tex = canvasTextureFromSize(640, 880, (ctx, w, h) => {
      ctx.fillStyle = '#1f2c25';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(243,238,227,0.55)';
      ctx.lineWidth = 4;
      ctx.strokeRect(22, 22, w - 44, h - 44);
      ctx.fillStyle = '#f3eee3';
      ctx.textAlign = 'center';
      ctx.font = 'italic 500 78px Georgia, serif';
      ctx.fillText('Today', w / 2, 150);
      ctx.font = '500 62px Georgia, serif';
      ctx.fillText('at the Market', w / 2, 232);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(w / 2 - 80, 272, 160, 5);
      ctx.fillStyle = 'rgba(243,238,227,0.9)';
      ctx.font = '500 38px Helvetica, Arial, sans-serif';
      ctx.fillText('SOURDOUGH  ·  from 7 am', w / 2, 372);
      ctx.fillText('TASTINGS  ·  4 – 7 pm', w / 2, 436);
      ctx.fillText('FRESH PASTA  ·  all day', w / 2, 500);
      ctx.fillStyle = '#d9a441';
      ctx.font = 'italic 500 40px Georgia, serif';
      ctx.fillText('locally grown, daily', w / 2, 610);
      ctx.fillStyle = 'rgba(243,238,227,0.45)';
      ctx.font = '500 26px Helvetica, Arial, sans-serif';
      ctx.fillText('M E R I D I A N   M A R K E T', w / 2, 760);
    });
    const face = new THREE.MeshStandardMaterial({
      map: tex, roughness: 0.9, metalness: 0,
      emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.05,
    });
    const base = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.16, 0.24, 0));
    base.setPosition(-1.35, 0.55, 10.55);
    b.add(new THREE.PlaneGeometry(0.66, 0.9), face, base);
    // two walnut legs and a foot board, so the frame meets the floor
    for (const sx of [-1, 1]) {
      b.box(mats.walnut, -1.35 + Math.cos(0.24) * sx * 0.36, 0.49, 10.47 - Math.sin(0.24) * sx * 0.36,
        0.035, 0.98, 0.045, 0.24, 0x3d2c21);
    }
    const post = new THREE.Matrix4().makeRotationY(0.24);
    post.setPosition(-1.35, 0.035, 10.44);
    b.add(new THREE.BoxGeometry(0.8, 0.07, 0.52), mats.walnut, post, 0x3d2c21);
  }

  // welcome mat
  b.box(mats.rubber, 0, 0.012, 12.7, 3.4, 0.024, 1.0, 0, 0x232421);
  b.build(group, 'entrance-fittings');

  // "Thank you" window decal
  const signs = new Batcher();
  addSign(signs, mats, 9.0, 2.4, 13.88, 4.0, 0.5, Math.PI, {
    title: 'See you soon', kicker: 'Meridian Market · Est. 2016', bg: '#0e2b21', fg: '#f3eee3', accent: '#d9a441', aspect: 7,
  });
  signs.build(group, 'window-decal');
}
