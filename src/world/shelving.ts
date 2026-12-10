import * as THREE from 'three';
import { GONDOLA, GONDOLA_FACE_CATEGORIES, GONDOLA_XS } from './layout';
import { Materials } from './materials';
import { Batcher } from './batch';
import { ProductSystem } from './products';
import { mulberry32 } from '../utils/seed';


let endcapHeader: THREE.MeshStandardMaterial | null = null;
function endcapHeaderMaterial(): THREE.MeshStandardMaterial {
  if (endcapHeader) return endcapHeader;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 176;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#10382c';
  ctx.fillRect(0, 0, 1024, 176);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(0, 0, 1024, 10);
  ctx.fillStyle = '#f3eee3';
  ctx.textAlign = 'center';
  ctx.font = '600 34px Georgia, serif';
  ctx.fillText('M E R I D I A N   P I C K S', 512, 78);
  ctx.fillStyle = 'rgba(243,238,227,0.72)';
  ctx.font = '500 24px Helvetica, Arial, sans-serif';
  ctx.fillText('NEW SEASON · SMALL BATCH', 512, 126);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  endcapHeader = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.8,
    metalness: 0,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.06,
  });
  return endcapHeader;
}

export type EndcapPanel = {
  x: number;
  z: number;
  rotY: number;
  width: number;
  height: number;
  tag: string;
};

export type ShelvingResult = {
  group: THREE.Group;
  endcapPanels: EndcapPanel[];
};

/**
 * Central double-sided gondolas: a dark plinth, white steel shelves, a
 * slatwall spine, top stock, and a promo endcap at the south end.
 */
export function buildShelving(
  mats: Materials,
  products: ProductSystem,
  collision: { addRect(x0: number, x1: number, z0: number, z1: number, tag?: string): void },
): ShelvingResult {
  const group = new THREE.Group();
  group.name = 'shelving';
  const endcapPanels: EndcapPanel[] = [];

  GONDOLA_XS.forEach((x, index) => {
    const zone = new THREE.Group();
    zone.name = `gondola-${index + 1}`;
    const b = new Batcher();
    const zc = (GONDOLA.z0 + GONDOLA.z1) / 2;
    const len = GONDOLA.z1 - GONDOLA.z0;
    const rng = mulberry32(400 + index * 19);

    // plinth
    b.box(mats.darkMetal, x, 0.08, zc, 1.18, 0.16, len, 0, 0x353834);
    b.box(mats.darkMetal, x, 0.17, zc, 1.2, 0.025, len, 0, 0x2b2d2a);

    for (const side of [-1, 1] as const) {
      const sx = x + side * 0.3;
      // base deck and the four upper shelves
      b.box(mats.metalPaint, sx, GONDOLA.shelfYs[0], zc, 0.5, 0.028, len, 0, 0xf4f2ea);
      // shelf front lip / price rail
      b.box(mats.metalPaint, x + side * 0.565, GONDOLA.shelfYs[0] - 0.035, zc, 0.018, 0.07, len, 0, 0xebe8df);
      for (let s = 1; s < GONDOLA.shelfYs.length; s++) {
        const y = GONDOLA.shelfYs[s];
        b.box(mats.metalPaint, sx, y, zc, 0.5, 0.026, len, 0, 0xf4f2ea);
        b.box(mats.metalPaint, x + side * 0.565, y - 0.032, zc, 0.018, 0.064, len, 0, 0xebe8df);
        // a shadow gap under each shelf reads as thickness
        b.box(mats.darkMetal, sx, y - 0.017, zc, 0.48, 0.004, len - 0.02, 0, 0x8f8d86);
      }

      // front uprights every 1.1 m
      for (let z = GONDOLA.z0 + 0.06; z <= GONDOLA.z1 - 0.02; z += 1.1) {
        b.box(mats.metalPaint, x + side * 0.573, 1.06, z, 0.038, 1.78, 0.045, 0, 0xe6e3da);
        b.box(mats.darkMetal, x + side * 0.573, 0.22, z, 0.042, 0.1, 0.05, 0, 0x3b3e3a);
      }

      // top rail
      b.box(mats.metalPaint, x + side * 0.575, 1.945, zc, 0.045, 0.045, len, 0, 0xdedbd2);
      b.box(mats.metalPaint, sx, 1.955, zc, 0.52, 0.022, len, 0, 0xeae7de);
    }

    // central slatwall spine
    b.box(mats.slatwall, x, 1.01, zc, 0.05, 1.74, len - 0.02, 0, 0xf7f5ee);

    // end panels
    for (const ez of [GONDOLA.z0 - 0.02, GONDOLA.z1 + 0.02]) {
      b.box(mats.metalPaint, x, 1.02, ez, 1.235, 1.9, 0.038, 0, 0xf1efe8);
      b.box(mats.darkMetal, x, 0.12, ez, 1.24, 0.24, 0.045, 0, 0x323530);
      b.box(mats.walnut, x, 1.99, ez, 1.24, 0.06, 0.05, 0, 0x4a3428);
    }

    // ---------------------------------------------------------- top stock
    const topRng = mulberry32(900 + index);
    for (let bay = 0; bay < 10; bay++) {
      if (topRng() < 0.35) continue;
      const z = GONDOLA.z0 + 0.55 + bay * 1.1 + (topRng() - 0.5) * 0.2;
      const count = 1 + Math.floor(topRng() * 2);
      let stackY = 1.985;
      for (let k = 0; k < count; k++) {
        const w = 0.38 + topRng() * 0.22;
        const h = 0.2 + Math.min(0.16, 2.5 - stackY);
        const d = 0.34 + topRng() * 0.16;
        const ox = (topRng() - 0.5) * 0.42;
        const cr = topRng();
        const print = cr < 0.42 ? mats.casePrint : cr < 0.74 ? mats.casePrintB : mats.casePrintC;
        b.box(print, x + ox, stackY + h / 2, z, w, h, d, (topRng() - 0.5) * 0.14, 0xffffff);
        stackY += h;
        if (stackY > 2.62) break;
      }
    }

    b.build(zone, 'gondola-structure');
    group.add(zone);

    // products on both faces
    const cats = GONDOLA_FACE_CATEGORIES[index] ?? { west: ['Cereal'], east: ['Snacks'] };
    products.placeGondolaFace({
      spineX: x,
      z0: GONDOLA.z0 + 0.06,
      z1: GONDOLA.z1 - 0.06,
      side: 'west',
      shelfYs: [...GONDOLA.shelfYs],
      depth: 0.5,
      heightLimit: 1.94,
      categories: cats.west,
      label: `aisle-${index}`,
    });
    products.placeGondolaFace({
      spineX: x,
      z0: GONDOLA.z0 + 0.06,
      z1: GONDOLA.z1 - 0.06,
      side: 'east',
      shelfYs: [...GONDOLA.shelfYs],
      depth: 0.5,
      heightLimit: 1.94,
      categories: cats.east,
      label: `aisle-${index + 1}`,
    });

    // ---------------------------------------------------------- promo endcap (south)
    const ec = new Batcher();
    const ez0 = GONDOLA.z1 + 0.04;
    const ez1 = ez0 + 0.4;
    const ecz = (ez0 + ez1) / 2;
    const promoCat = cats.east[0] ?? 'Snacks';
    const promoPool = products.productsFor(promoCat);
    const eRng = mulberry32(1600 + index);

    // structure
    ec.box(mats.walnut, x, 0.08, ecz, 1.16, 0.16, 0.46, 0, 0x4a3428);
    ec.box(mats.metalPaint, x, 0.9, ez0 + 0.02, 1.16, 1.6, 0.045, 0, 0x0f3328);
    ec.box(mats.metalPaint, x - 0.58, 0.48, ecz, 0.04, 0.96, 0.42, 0, 0xe9e5db);
    ec.box(mats.metalPaint, x + 0.58, 0.48, ecz, 0.04, 0.96, 0.42, 0, 0xe9e5db);
    const ecYs = [0.28, 0.76, 1.22];
    for (const y of ecYs) {
      ec.box(mats.metalPaint, x, y, ecz, 1.14, 0.03, 0.42, 0, 0xf4f2ea);
      ec.box(mats.metalPaint, x, y - 0.03, ez1 - 0.02, 1.14, 0.06, 0.018, 0, 0xd9a441);
    }
    // header
    ec.box(mats.metalPaint, x, 1.68, ecz, 1.2, 0.24, 0.44, 0, 0x10382c);

    // promo products facing south (+z): a dense, level shelf edge
    if (promoPool.length) {
      for (let s = 0; s < ecYs.length; s++) {
        const y = ecYs[s];
        let px = x - 0.54;
        let guard = 0;
        while (px < x + 0.52 && guard++ < 60) {
          const p = promoPool[Math.floor(eRng() * promoPool.length)];
          const room = x + 0.53 - px;
          if (room < 0.05) break;
          const scale = Math.min(room / p.dims[0], 0.34 / p.dims[1]);
          const w = p.dims[0] * scale;
          if (w < 0.035) break;
          products.addProductAt(
            p,
            px + w / 2,
            y + 0.003,
            ez1 - 0.025 - (p.dims[2] * scale) / 2,
            0,
            scale,
          );
          products.addTag(px + w / 2, y - 0.062, ez1 + 0.002, 0);
          px += w + 0.012;
        }
      }
    }
    // header wordmark
    const hdr = new THREE.Matrix4();
    hdr.setPosition(x, 1.68, ez1 + 0.021);
    ec.add(new THREE.PlaneGeometry(1.14, 0.19), endcapHeaderMaterial(), hdr);
    ec.build(zone, 'endcap');
    endcapPanels.push({ x, z: ez0, rotY: 0, width: 1.15, height: 0.25, tag: `endcap-${index}` });

    collision.addRect(x - 0.61, x + 0.61, ez0 - 0.02, ez1 + 0.02, `endcap-${index}`);
  });

  return { group, endcapPanels };
}
