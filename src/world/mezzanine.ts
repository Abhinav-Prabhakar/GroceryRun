import * as THREE from 'three';
import { MEZZANINE, MEZZ_SHELVES, VERTICAL } from './layout';
import { Materials } from './materials';
import { Batcher } from './batch';
import { mulberry32 } from '../utils/seed';

export type MezzanineResult = {
  group: THREE.Group;
  update(time: number): void;
};

const DECK_TOP = MEZZANINE.deckY;
const DECK_THICK = 0.24;
const CEIL_Y = MEZZANINE.ceilingY;

type Rect = { x0: number; x1: number; z0: number; z1: number };

function signMaterial(title: string, sub: string): THREE.MeshStandardMaterial {
  // The hanging plates are roughly 4:1, so draw the type on a wide canvas.
  // A square texture squashes the lettering when it is mapped onto the plate.
  const w = 1024;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#10382c';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(217,164,65,.9)';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3eee3';
  ctx.font = '500 84px Fraunces, Georgia, serif';
  ctx.fillText(title, w / 2, h / 2 + 6);
  ctx.fillStyle = 'rgba(243,238,227,.62)';
  ctx.font = '600 27px Helvetica, Arial, sans-serif';
  if ('letterSpacing' in ctx) (ctx as any).letterSpacing = '6px';
  ctx.fillText(sub, w / 2, h / 2 + 58);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.78,
    metalness: 0,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.08,
  });
}

export function buildMezzanine(mats: Materials): MezzanineResult {
  const group = new THREE.Group();
  group.name = 'mezzanine';
  const rng = mulberry32(4242);

  const m = MEZZANINE;
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0xe9dcc2,
    roughness: 0.84,
    metalness: 0.02,
    envMapIntensity: 0.35,
  });
  const deckEdge = new THREE.MeshStandardMaterial({ color: 0xcbb996, roughness: 0.9 });
  const railGlass = mats.glass;
  const posts = mats.darkMetal;
  const walls = mats.wall;
  const steel = mats.stainless;
  const oak = mats.oak;
  const tread = mats.walnut;
  const productMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.72,
    metalness: 0.02,
  });

  // ---------------------------------------------------------------- deck slabs
  const stair = VERTICAL.stairs;
  const lift = VERTICAL.lift;
  const deckRects: Rect[] = [
    { x0: m.x0, x1: stair.x0, z0: m.z0, z1: m.z1 },
    { x0: stair.x0, x1: stair.x1, z0: m.z0, z1: stair.z0 },
    { x0: stair.x0, x1: stair.x1, z0: stair.z1, z1: m.z1 },
    { x0: stair.x1, x1: lift.x0, z0: m.z0, z1: m.z1 },
    { x0: lift.x0, x1: lift.x1, z0: m.z0, z1: lift.z0 },
    { x0: lift.x0, x1: lift.x1, z0: lift.z1, z1: m.z1 },
    { x0: lift.x1, x1: m.x1, z0: m.z0, z1: m.z1 },
  ];
  const deck = new Batcher();
  for (const r of deckRects) {
    deck.box(deckMat, (r.x0 + r.x1) / 2, DECK_TOP - DECK_THICK / 2, (r.z0 + r.z1) / 2,
      r.x1 - r.x0, DECK_THICK, r.z1 - r.z0);
    deck.box(deckEdge, (r.x0 + r.x1) / 2, DECK_TOP - DECK_THICK - 0.05, (r.z0 + r.z1) / 2,
      r.x1 - r.x0, 0.1, r.z1 - r.z0);
  }
  // plank seams on the deck
  for (let z = m.z0 + 0.6; z < m.z1 - 0.1; z += 0.6) {
    for (const r of deckRects) {
      if (z <= r.z0 + 0.1 || z >= r.z1 - 0.1) continue;
      deck.box(deckEdge, (r.x0 + r.x1) / 2, DECK_TOP + 0.002, z, r.x1 - r.x0, 0.006, 0.012);
    }
  }
  deck.build(group, 'mezz-deck');

  // ---------------------------------------------------------------- railings
  const rail = new Batcher();
  const railPanel = (x: number, z: number, w: number, d: number) => {
    rail.box(railGlass, x, DECK_TOP + 0.56, z, w, 0.92, d, 0, 0xdbe8e4);
  };
  const post = (x: number, z: number) => {
    rail.box(posts, x, DECK_TOP + 0.55, z, 0.055, 1.1, 0.055, 0, 0x1c1e1d);
    rail.box(oak, x, DECK_TOP + 1.08, z, 0.075, 0.06, 0.075, 0, 0x8b6b43);
  };
  // guard the stair void; the deck perimeter is a solid upper wall
  const voidRail = (x0: number, x1: number, z0: number, z1: number, opening?: { x0: number; x1: number }) => {
    const xm = (x0 + x1) / 2;
    const zm = (z0 + z1) / 2;
    for (let x = x0; x <= x1; x += 0.62) post(x, z0);
    railPanel(xm, z0, x1 - x0, 0.035);
    for (let x = x0; x <= x1; x += 0.62) post(x, z1);
    if (opening) {
      railPanel((x0 + opening.x0) / 2, z1, opening.x0 - x0, 0.035);
      railPanel((opening.x1 + x1) / 2, z1, x1 - opening.x1, 0.035);
    } else {
      railPanel(xm, z1, x1 - x0, 0.035);
    }
    for (let z = z0; z <= z1; z += 0.65) post(x0, z);
    railPanel(x0, zm, 0.035, z1 - z0);
    for (let z = z0; z <= z1; z += 0.65) post(x1, z);
    railPanel(x1, zm, 0.035, z1 - z0);
  };
  voidRail(stair.x0 + 0.08, stair.x1 - 0.08, stair.z0 + 0.06, stair.z1 - 0.04, { x0: 3.95, x1: 5.0 });
  rail.build(group, 'mezz-rails');

  // ---------------------------------------------------------------- stair
  const buildStair = () => {
    const stairBatch = new Batcher();
    const rise = DECK_TOP / 18;
    const run = 2.62 / 9;
    const flightW = 1.0;
    const westX = (stair.x0 + stair.x1) / 2 - 0.63;
    const eastX = (stair.x0 + stair.x1) / 2 + 0.63;
    const lowerZ = stair.z1 - 0.18;
    const upperZ = stair.z0 + 0.16;

    // west flight: up toward the north
    for (let i = 0; i < 9; i++) {
      const z = lowerZ - (i + 0.5) * run;
      const top = (i + 1) * rise;
      stairBatch.box(tread, westX, top - rise / 2, z, flightW, rise, run + 0.01, 0, 0x9a7a54);
      stairBatch.box(mats.rubber, westX, top + 0.006, z + run * 0.34, flightW - 0.06, 0.015, 0.05, 0, 0x2a2b28);
    }
    // mid landing at the north end
    stairBatch.box(oak, westX + 0.63, 9 * rise - 0.05, upperZ + 0.52,
      flightW * 2 + 0.26, 0.1, 0.95, 0, 0x8b6b43);
    // east flight: up toward the south
    for (let i = 0; i < 9; i++) {
      const z = upperZ + 0.4 + (i + 0.5) * run;
      const top = (10 + i) * rise;
      stairBatch.box(tread, eastX, top - rise / 2, z, flightW, rise, run + 0.01, 0, 0x9a7a54);
      stairBatch.box(mats.rubber, eastX, top + 0.006, z - run * 0.34, flightW - 0.06, 0.015, 0.05, 0, 0x2a2b28);
    }
    // upper landing lip
    stairBatch.box(oak, eastX, DECK_TOP - 0.04, stair.z1 - 0.22, flightW + 0.16, 0.08, 0.46, 0, 0x8b6b43);

    // stringers and handrails
    const railPost = (x: number, z: number, y: number) =>
      stairBatch.box(posts, x, y + 0.48, z, 0.035, 0.96, 0.035, 0, 0x1c1e1d);
    const handrail = (x: number, zStart: number, zEnd: number, yStart: number, yEnd: number) => {
      const len = Math.hypot(zEnd - zStart, yEnd - yStart);
      const geo = new THREE.BoxGeometry(0.055, 0.055, len);
      const mat = new THREE.Matrix4().makeRotationX(-Math.atan2(yEnd - yStart, zEnd - zStart));
      mat.setPosition(x, (yStart + yEnd) / 2, (zStart + zEnd) / 2);
      stairBatch.add(geo, posts, mat, 0x1c1e1d);
    };
    for (let i = 0; i <= 8; i += 2) {
      const z = lowerZ - i * run;
      railPost(westX - flightW / 2 + 0.03, z, i * rise);
    }
    for (let i = 0; i <= 8; i += 2) {
      const z = upperZ + 0.4 + i * run;
      railPost(eastX + flightW / 2 - 0.03, z, (10 + i) * rise);
    }
    railPost(westX + 0.62, upperZ + 0.95, 9 * rise + 0.05);
    handrail(westX - flightW / 2 + 0.03, lowerZ, lowerZ - 8 * run, 0.9, 0.9 + 8 * rise);
    handrail(eastX + flightW / 2 - 0.03, upperZ + 0.4, upperZ + 0.4 + 8 * run, 10 * rise + 0.9, 18 * rise + 0.9);

    // core walls, glass front and door frame
    stairBatch.box(walls, stair.x0 + 0.05, DECK_TOP / 2, (stair.z0 + stair.z1) / 2,
      0.12, DECK_TOP, stair.z1 - stair.z0, 0, 0xe7dfd0);
    stairBatch.box(walls, stair.x1 - 0.05, DECK_TOP / 2, (stair.z0 + stair.z1) / 2,
      0.12, DECK_TOP, stair.z1 - stair.z0, 0, 0xe7dfd0);
    stairBatch.box(walls, (stair.x0 + stair.x1) / 2, DECK_TOP / 2, stair.z0 + 0.06,
      stair.x1 - stair.x0, DECK_TOP, 0.12, 0, 0xe2dacb);
    // south glazing with a real doorway in the middle, warm and open
    const doorX = (stair.x0 + stair.x1) / 2;
    const glassW = stair.x1 - stair.x0 - 0.2;
    const sideW = (glassW - 1.2) / 2;
    stairBatch.box(railGlass, doorX - 0.6 - sideW / 2, 1.18, stair.z1 + 0.02,
      sideW, 2.36, 0.035, 0, 0xdbe8e4);
    stairBatch.box(railGlass, doorX + 0.6 + sideW / 2, 1.18, stair.z1 + 0.02,
      sideW, 2.36, 0.035, 0, 0xdbe8e4);
    stairBatch.box(railGlass, doorX, 2.255, stair.z1 + 0.02,
      1.2, 0.21, 0.035, 0, 0xdbe8e4);
    stairBatch.box(posts, doorX - 0.6, 1.18, stair.z1 + 0.01, 0.045, 2.36, 0.09, 0, 0x1c1e1d);
    stairBatch.box(posts, doorX + 0.6, 1.18, stair.z1 + 0.01, 0.045, 2.36, 0.09, 0, 0x1c1e1d);
    stairBatch.box(posts, stair.x0 + 0.08, 1.2, stair.z1 + 0.01, 0.07, 2.4, 0.09, 0, 0x1c1e1d);
    stairBatch.box(posts, stair.x1 - 0.08, 1.2, stair.z1 + 0.01, 0.07, 2.4, 0.09, 0, 0x1c1e1d);
    stairBatch.box(posts, doorX, 2.4, stair.z1 + 0.01,
      stair.x1 - stair.x0, 0.09, 0.09, 0, 0x1c1e1d);
    // a small "stairs" plate on the frame
    const plate = signMaterial('STAIRS', 'MEZZANINE · LEVEL 1');
    stairBatch.plane(plate, (stair.x0 + stair.x1) / 2, 2.72, stair.z1 + 0.06, 1.45, 0.52, 0, 0);
    stairBatch.build(group, 'mezz-stair');
  };
  buildStair();

  // ---------------------------------------------------------------- lift
  const buildLift = () => {
    const shaft = new Batcher();
    const cx = (lift.x0 + lift.x1) / 2;
    const cz = (lift.z0 + lift.z1) / 2;
    const hx = lift.x1 - lift.x0;
    const hz = lift.z1 - lift.z0;
    // shaft walls up past the deck
    shaft.box(walls, lift.x0 + 0.07, CEIL_Y / 2, cz, 0.14, CEIL_Y, hz, 0, 0xe7dfd0);
    shaft.box(walls, lift.x1 - 0.07, CEIL_Y / 2, cz, 0.14, CEIL_Y, hz, 0, 0xe7dfd0);
    shaft.box(walls, cx, CEIL_Y / 2, lift.z0 + 0.07, hx, CEIL_Y, 0.14, 0, 0xe2dacb);
    shaft.box(deckEdge, cx, CEIL_Y + 0.08, cz, hx + 0.16, 0.16, hz + 0.16, 0, 0xcbb996);

    const doors = (y: number) => {
      shaft.box(steel, cx - hx * 0.23, y + 1.1, lift.z1 + 0.015, hx * 0.42, 2.2, 0.035, 0, 0xbfc3c3);
      shaft.box(steel, cx + hx * 0.23, y + 1.1, lift.z1 + 0.015, hx * 0.42, 2.2, 0.035, 0, 0xbfc3c3);
      shaft.box(posts, cx, y + 1.1, lift.z1 + 0.05, 0.025, 2.2, 0.06, 0, 0x1c1e1d);
      shaft.box(posts, cx - hx * 0.46, y + 1.12, lift.z1 + 0.04, 0.08, 2.34, 0.1, 0, 0x1c1e1d);
      shaft.box(posts, cx + hx * 0.46, y + 1.12, lift.z1 + 0.04, 0.08, 2.34, 0.1, 0, 0x1c1e1d);
      shaft.box(posts, cx, y + 2.3, lift.z1 + 0.04, hx * 0.98, 0.09, 0.1, 0, 0x1c1e1d);
      // call plate + level indicator
      shaft.box(posts, cx + hx * 0.53, y + 1.18, lift.z1 + 0.05, 0.12, 0.3, 0.035, 0, 0x1c1e1d);
      shaft.box(mats.lightPanel, cx + hx * 0.53, y + 1.23, lift.z1 + 0.07, 0.05, 0.04, 0.01, 0);
      shaft.box(mats.lightPanel, cx, y + 2.52, lift.z1 + 0.06, 0.5, 0.2, 0.02, 0);
    };
    doors(0);
    doors(DECK_TOP);
    shaft.build(group, 'mezz-lift');
  };
  buildLift();

  // ---------------------------------------------------------------- upper shelving
  const shelfBatch = new Batcher();
  const productColours = [0xc0603c, 0xd9a441, 0x6f8b3c, 0x7f96a0, 0xb6a98e, 0x7a4a57, 0x10382c, 0xe3d3b3];
  const shelfUnit = (rect: Rect, height: number, doubleSided: boolean) => {
    const cx = (rect.x0 + rect.x1) / 2;
    const cz = (rect.z0 + rect.z1) / 2;
    const w = rect.x1 - rect.x0;
    const d = rect.z1 - rect.z0;
    shelfBatch.box(mats.rubber, cx, DECK_TOP + 0.08, cz, w, 0.16, d, 0, 0x242522);
    shelfBatch.box(mats.wall, cx, DECK_TOP + height - 0.05, cz, w, 0.1, d, 0, 0xe8e0d1);
    const spineZ = doubleSided ? cz : rect.z1 - 0.06;
    shelfBatch.box(mats.slatwall, cx, DECK_TOP + height / 2, spineZ, w, height, 0.08, 0, 0xa98d63);
    const levels = [0.35, 0.72, 1.08, 1.44];
    const faces = doubleSided ? [1, -1] : [1];
    for (const level of levels) {
      if (level > height - 0.2) continue;
      const y = DECK_TOP + level;
      for (const face of faces) {
        const faceZ = spineZ + face * (d / 2 - 0.03);
        shelfBatch.box(mats.lightFrame, cx, y, faceZ, w - 0.08, 0.035, d / 2 - 0.03, 0, 0xe7e2d8);
        // uprights at each end
        shelfBatch.box(mats.lightFrame, rect.x0 + 0.06, DECK_TOP + height / 2, faceZ, 0.045, height, 0.045, 0, 0xd9d5cc);
        shelfBatch.box(mats.lightFrame, rect.x1 - 0.06, DECK_TOP + height / 2, faceZ, 0.045, height, 0.045, 0, 0xd9d5cc);
        // simple product blocks, packed in rows
        const rows = Math.max(3, Math.round(w / 0.34));
        for (let i = 0; i < rows; i++) {
          if (rng() < 0.16) continue;
          const px = rect.x0 + 0.2 + (i / rows) * (w - 0.4);
          const bw = 0.12 + rng() * 0.16;
          const bh = 0.09 + rng() * 0.13;
          const colour = productColours[Math.floor(rng() * productColours.length)];
          shelfBatch.box(productMat, px, y + bh / 2 + 0.02, faceZ + face * 0.11, bw, bh, 0.18, 0, colour);
        }
      }
    }
    // shelf-edge category strips
    shelfBatch.box(mats.ochrePaint, cx, DECK_TOP + 0.34, rect.z1 - 0.02, w - 0.1, 0.06, 0.02, 0, 0xd9a441);
  };

  for (const shelf of MEZZ_SHELVES) {
    const doubleSided = shelf.id !== 'mezz-north';
    shelfUnit({ x0: shelf.x0, x1: shelf.x1, z0: shelf.z0, z1: shelf.z1 }, shelf.h, doubleSided);
  }
  shelfBatch.build(group, 'mezz-shelving');

  // ---------------------------------------------------------------- signage
  const sign = signMaterial('HOME & CLEANING', 'MEZZANINE · NORTH RUN');
  const signPaper = signMaterial('PAPER & BULK', 'MEZZANINE · MIDDLE ISLAND');
  const signPet = signMaterial('PET & GARDEN', 'MEZZANINE · EAST ISLAND');
  const signage = new Batcher();
  const hanging = (mat: THREE.Material, x: number, z: number, w: number) => {
    signage.plane(mat, x, CEIL_Y - 0.62, z, w, 0.62, 0, 0);
    signage.plane(mat, x, CEIL_Y - 0.62, z - 0.01, w, 0.62, 0, Math.PI);
    signage.box(posts, x - w / 2 + 0.1, CEIL_Y - 0.3, z, 0.02, 0.62, 0.02, 0, 0x1c1e1d);
    signage.box(posts, x + w / 2 - 0.1, CEIL_Y - 0.3, z, 0.02, 0.62, 0.02, 0, 0x1c1e1d);
  };
  hanging(sign, 7.55, -11.4, 3.0);
  hanging(signPaper, 11.75, -11.4, 2.7);
  hanging(signPet, 15.85, -11.4, 2.7);
  // level directory at the stair exit
  signage.plane(sign, 3.2, DECK_TOP + 1.7, m.z1 - 0.2, 1.4, 0.55, 0, 0);
  signage.build(group, 'mezz-signage');

  // ---------------------------------------------------------------- upper shell
  const upper = new Batcher();
  // east and north walls rise past the ground-floor ceiling
  upper.box(walls, m.x1 + 0.09, (CEIL_Y + 4.3) / 2, (m.z0 + m.z1) / 2,
    0.18, CEIL_Y - 4.3, m.z1 - m.z0, 0, 0xe9e2d4);
  upper.box(walls, (m.x0 + m.x1) / 2, (CEIL_Y + 4.3) / 2, m.z0 - 0.09,
    m.x1 - m.x0, CEIL_Y - 4.3, 0.18, 0, 0xe6dfd2);
  // west and south walls close the upper volume; the store roof is behind them
  upper.box(walls, m.x0 + 0.09, (CEIL_Y + DECK_TOP) / 2, (m.z0 + m.z1) / 2,
    0.18, CEIL_Y - DECK_TOP, m.z1 - m.z0, 0, 0xe9e2d4);
  upper.box(walls, (m.x0 + m.x1) / 2, (CEIL_Y + DECK_TOP) / 2, m.z1 - 0.09,
    m.x1 - m.x0, CEIL_Y - DECK_TOP, 0.18, 0, 0xe9e2d4);
  // an oak dado and a run of framed department prints keep the long wall alive
  upper.box(oak, (m.x0 + m.x1) / 2, DECK_TOP + 1.02, m.z1 - 0.2,
    m.x1 - m.x0 - 0.7, 0.05, 0.03, 0, 0x8b6b43);
  for (const [px, tone] of [
    [6.7, 0xd9a441], [9.5, 0xc0603c], [12.6, 0x10382c], [15.7, 0xd9a441],
  ] as const) {
    upper.box(posts, px, DECK_TOP + 1.7, m.z1 - 0.2, 1.0, 1.26, 0.035, 0, 0x1c1e1d);
    upper.box(walls, px, DECK_TOP + 1.7, m.z1 - 0.228, 0.9, 1.16, 0.03, 0, 0xf3eee3);
    upper.box(walls, px, DECK_TOP + 1.7, m.z1 - 0.247, 0.74, 0.9, 0.02, 0, tone);
  }
  // columns at the open corners
  upper.box(posts, m.x0 + 0.22, (CEIL_Y + DECK_TOP) / 2, m.z1 - 0.22, 0.16, CEIL_Y - DECK_TOP, 0.16, 0, 0x1c1e1d);
  upper.box(posts, m.x1 - 0.22, (CEIL_Y + DECK_TOP) / 2, m.z1 - 0.22, 0.16, CEIL_Y - DECK_TOP, 0.16, 0, 0x1c1e1d);

  // acoustic ceiling tiles + grid
  const tileW = 1.02;
  const tileD = 0.98;
  for (let z = m.z0 + 0.45; z < m.z1 - 0.1; z += tileD) {
    for (let x = m.x0 + 0.5; x < m.x1 - 0.1; x += tileW) {
      upper.box(mats.ceilingTile, x, CEIL_Y - 0.03, z, tileW - 0.035, 0.03, tileD - 0.035, 0, 0xf0ebe0);
    }
  }
  for (let x = m.x0; x <= m.x1; x += tileW) {
    upper.box(mats.lightFrame, x, CEIL_Y - 0.045, (m.z0 + m.z1) / 2, 0.032, 0.045, m.z1 - m.z0, 0, 0xd9d5cc);
  }
  for (let z = m.z0; z <= m.z1; z += tileD) {
    upper.box(mats.lightFrame, (m.x0 + m.x1) / 2, CEIL_Y - 0.045, z, m.x1 - m.x0, 0.045, 0.032, 0, 0xd9d5cc);
  }
  // finished fascia where the soffit meets the open edge
  upper.box(deckEdge, (m.x0 + m.x1) / 2, CEIL_Y - 0.08, m.z1 - 0.04, m.x1 - m.x0, 0.16, 0.1, 0, 0xcbb996);
  // light panels
  for (const x of [4.9, 8.2, 11.5, 14.8, 17.0]) {
    for (const z of [-9.2, -11.2, -13.0]) {
      upper.box(mats.lightFrame, x, CEIL_Y - 0.06, z, 0.5, 0.035, 1.3, 0, 0xe8e5de);
      upper.plane(mats.lightPanel, x, CEIL_Y - 0.08, z, 0.4, 1.16, Math.PI / 2, 0);
    }
  }
  upper.build(group, 'mezz-shell');

  // warm practical light so the upper floor is not a cave
  const lightA = new THREE.PointLight(0xffd9ae, 2.4, 9, 2);
  lightA.position.set(7.6, CEIL_Y - 1.0, -10.8);
  group.add(lightA);
  const lightB = new THREE.PointLight(0xffe2bd, 2.0, 9, 2);
  lightB.position.set(14.4, CEIL_Y - 1.0, -11.3);
  group.add(lightB);

  return {
    group,
    update(_time: number) {
      // reserved for a future lift door animation
    },
  };
}
