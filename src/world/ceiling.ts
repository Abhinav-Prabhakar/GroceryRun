import * as THREE from 'three';
import { AISLE_CENTRES, STORE, VERTICAL } from './layout';
import { Materials } from './materials';
import { Batcher } from './batch';
import { canvasTexture } from './textures';
import { mulberry32 } from '../utils/seed';

export type CeilingResult = {
  group: THREE.Group;
  update(time: number): void;
};

export function buildCeiling(mats: Materials): CeilingResult {
  const group = new THREE.Group();
  group.name = 'ceiling';
  const rng = mulberry32(77);

  const tileW = 40 / 33;
  const tileD = 28 / 23;

  const shafts = [VERTICAL.stairs, VERTICAL.lift];
  const inShaft = (x: number, z: number) =>
    shafts.some((s) => x > s.x0 - 0.08 && x < s.x1 + 0.08 && z > s.z0 - 0.08 && z < s.z1 + 0.08);
  const shaftAtX = (x: number) =>
    shafts.find((s) => x > s.x0 - 0.04 && x < s.x1 + 0.04);
  const inShaftZ = (z: number) =>
    shafts.filter((s) => z > s.z0 - 0.04 && z < s.z1 + 0.04);
  const freeX = (z: number): [number, number][] => {
    const gaps = inShaftZ(z).map((s) => [s.x0, s.x1] as [number, number]).sort((a, b) => a[0] - b[0]);
    let spans: [number, number][] = [[-20, 20]];
    for (const gap of gaps) {
      const next: [number, number][] = [];
      for (const span of spans) {
        if (gap[1] <= span[0] || gap[0] >= span[1]) next.push(span);
        else {
          if (gap[0] > span[0]) next.push([span[0], gap[0]]);
          if (gap[1] < span[1]) next.push([gap[1], span[1]]);
        }
      }
      spans = next;
    }
    return spans;
  };

  const woodProduce = { x0: -19.6, x1: -5.0, z0: 6.7, z1: 13.75 };
  const woodBakeryCafe = { x0: 5.0, x1: 19.7, z0: 7.7, z1: 13.85 };
  const inWood = (x: number, z: number) =>
    (x > woodProduce.x0 && x < woodProduce.x1 && z > woodProduce.z0 && z < woodProduce.z1) ||
    (x > woodBakeryCafe.x0 && x < woodBakeryCafe.x1 && z > woodBakeryCafe.z0 && z < woodBakeryCafe.z1);

  // ---------------------------------------------------------------- tiles
  const tileGeo = new THREE.BoxGeometry(tileW - 0.035, 0.022, tileD - 0.035);
  const tileMat = mats.ceilingTile.clone();
  tileMat.vertexColors = false;
  const positions: THREE.Vector3[] = [];
  for (let j = 0; j < 23; j++) {
    for (let i = 0; i < 33; i++) {
      const x = -20 + tileW * (i + 0.5);
      const z = -14 + tileD * (j + 0.5);
      if (inWood(x, z) || inShaft(x, z)) continue;
      positions.push(new THREE.Vector3(x, 3.8, z));
    }
  }
  const tiles = new THREE.InstancedMesh(tileGeo, tileMat, positions.length);
  tiles.name = 'acoustic-tiles';
  const m = new THREE.Matrix4();
  const white = new THREE.Color();
  for (let i = 0; i < positions.length; i++) {
    m.makeTranslation(positions[i].x, positions[i].y, positions[i].z);
    tiles.setMatrixAt(i, m);
    const v = 0.93 + rng() * 0.07;
    white.setRGB(v, v * 0.995, v * 0.975);
    tiles.setColorAt(i, white);
  }
  tiles.instanceMatrix.needsUpdate = true;
  if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
  tiles.frustumCulled = false;
  group.add(tiles);

  // T-bar grid
  const grid = new Batcher();
  const barMat = mats.lightFrame;
  for (let i = 0; i <= 33; i++) {
    const x = -20 + i * tileW;
    const shaft = shaftAtX(x);
    if (!shaft) {
      grid.box(barMat, x, 3.785, 0, 0.032, 0.045, 28, 0, 0xd9d5cc);
    } else {
      const south = shaft.z1 + 0.06;
      const north = shaft.z0 - 0.06;
      grid.box(barMat, x, 3.785, (south + 14) / 2, 0.032, 0.045, 14 - south, 0, 0xd9d5cc);
      grid.box(barMat, x, 3.785, (-14 + north) / 2, 0.032, 0.045, north + 14, 0, 0xd9d5cc);
    }
  }
  for (let j = 0; j <= 23; j++) {
    const z = -14 + j * tileD;
    for (const [x0, x1] of freeX(z)) {
      grid.box(barMat, (x0 + x1) / 2, 3.79, z, x1 - x0, 0.04, 0.032, 0, 0xd9d5cc);
    }
  }
  grid.build(group, 'ceiling-grid');

  // ---------------------------------------------------------------- light fixtures
  const lightBatch = new Batcher();
  const frameMat = mats.lightFrame;
  const fixtureZ = [-10.6, -8.8, -7.0, -5.2, -3.4, -1.6, 0.2, 2.0, 3.8, 6.6, 8.4, 10.2, 12.0];
  for (const x of AISLE_CENTRES) {
    for (const z of fixtureZ) {
      if (inShaft(x, z)) continue;
      lightBatch.box(frameMat, x, 3.787, z, 0.4, 0.035, 1.34, 0, 0xe8e5de);
      lightBatch.plane(mats.lightPanel, x, 3.767, z, 0.31, 1.22, Math.PI / 2, 0, 0);
      // tiny end caps
      lightBatch.box(frameMat, x, 3.785, z - 0.68, 0.42, 0.045, 0.045, 0, 0xe8e5de);
      lightBatch.box(frameMat, x, 3.785, z + 0.68, 0.42, 0.045, 0.045, 0, 0xe8e5de);
    }
  }

  // Track fixtures under the produce cloud
  const trackMat = new THREE.MeshStandardMaterial({ color: 0x171817, roughness: 0.45, metalness: 0.6 });
  for (const z of [7.6, 10.2, 12.8]) {
    lightBatch.box(trackMat, -12.2, 3.27, z, 13.6, 0.05, 0.07, 0, 0x171817);
    for (let x = -18.2; x <= -6.2; x += 1.6) {
      lightBatch.cylinder(trackMat, x, 3.16, z, 0.055, 0.07, 0.17, 8, 0x1a1b1a);
      lightBatch.cylinder(mats.lightPanel as unknown as THREE.Material, x, 3.07, z, 0.075, 0.075, 0.02, 10, undefined);
    }
  }
  // Warm pendants over bakery counter / cafe
  const shadeMat = new THREE.MeshStandardMaterial({ color: 0x1f2a24, roughness: 0.5, metalness: 0.4 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 2.7, 1.5), toneMapped: false });
  for (let i = 0; i < 5; i++) {
    const x = 6.0 + i * 1.35;
    lightBatch.cylinder(shadeMat, x, 2.98, 10.05, 0.02, 0.24, 0.28, 16, 0x22251f);
    lightBatch.cylinder(bulbMat, x, 2.86, 10.05, 0.085, 0.085, 0.06, 12);
  }
  // Cafe pendants over tables
  for (const tx of [14.6, 17.6, 18.2]) {
    lightBatch.cylinder(shadeMat, tx, 2.85, 11.1, 0.02, 0.19, 0.25, 12, 0x242822);
    lightBatch.cylinder(bulbMat, tx, 2.73, 11.1, 0.07, 0.07, 0.05, 10);
  }
  lightBatch.build(group, 'light-fixtures');

  // ---------------------------------------------------------------- wood slat clouds
  const slatBatch = new Batcher();
  const s = woodProduce;
  for (let z = s.z0 + 0.2; z < s.z1; z += 0.17) {
    slatBatch.box(mats.oak, (s.x0 + s.x1) / 2, 3.31, z, s.x1 - s.x0, 0.16, 0.062, 0, 0xffffff);
  }
  // dark backing immediately above the slats
  slatBatch.box(
    new THREE.MeshStandardMaterial({ color: 0x161a16, roughness: 0.9 }),
    (s.x0 + s.x1) / 2, 3.46, (s.z0 + s.z1) / 2,
    s.x1 - s.x0, 0.04, s.z1 - s.z0, 0, 0x161a16,
  );

  const b = woodBakeryCafe;
  for (let x = b.x0 + 0.15; x < b.x1; x += 0.17) {
    slatBatch.box(mats.oak, x, 3.31, (b.z0 + b.z1) / 2, 0.062, 0.16, b.z1 - b.z0, 0, 0xffffff);
  }
  slatBatch.box(
    new THREE.MeshStandardMaterial({ color: 0x161a16, roughness: 0.9 }),
    (b.x0 + b.x1) / 2, 3.46, (b.z0 + b.z1) / 2,
    b.x1 - b.x0, 0.04, b.z1 - b.z0, 0, 0x161a16,
  );

  // vertical support rods for the clouds (thin black cables)
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6, metalness: 0.5 });
  for (const x of [-17, -12, -7, 7, 12, 17]) {
    const z0 = x < 0 ? 7.4 : 8.2;
    slatBatch.box(cableMat, x, 3.75, z0, 0.018, 0.82, 0.018, 0, 0x222222);
  }
  slatBatch.build(group, 'wood-clouds');

  // ---------------------------------------------------------------- HVAC, sprinklers, small stuff
  const utility = new Batcher();
  const grille = makeGrilleTexture();
  const grilleMat = new THREE.MeshStandardMaterial({
    map: grille,
    roughness: 0.62,
    metalness: 0.25,
    color: 0xdad7cf,
  });
  const ventPositions = [
    [-16, 4], [-8, 4], [0, 4], [8, 4], [16, 4],
    [-12, -5], [-4, -5], [4, -5], [12, -5],
    [-16, 10], [16, 10],
  ];
  for (const [x, z] of ventPositions) {
    const inWoodZone = (x < -5 && z > 6.6) || (x > 5 && z > 7.6);
    if (inWoodZone) continue;
    utility.box(mats.lightFrame, x, 3.782, z, 0.72, 0.035, 0.72, 0, 0xdedbd4);
    utility.plane(grilleMat, x, 3.758, z, 0.62, 0.62, Math.PI / 2, 0, 0);
  }

  // sprinkler pipe runs and heads
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x7d2f28, roughness: 0.55, metalness: 0.1 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xb9b6ac, roughness: 0.85, metalness: 0.1 });
  // pipes run north-south above each aisle; explicit rotated cylinders
  const pipeGeo = new THREE.CylinderGeometry(0.028, 0.028, 27.4, 8);
  pipeGeo.rotateX(Math.PI / 2);
  for (const x of [-16, -11, -6, -1, 4, 9, 14]) {
    const mesh = new THREE.Mesh(pipeGeo, pipeMat);
    mesh.position.set(x, 3.68, 0);
    group.add(mesh);
  }
  for (const x of [-16, -11, -6, -1, 4, 9, 14]) {
    for (let z = -12; z <= 12; z += 3) {
      utility.cylinder(headMat, x, 3.64, z, 0.018, 0.022, 0.12, 6, 0xb9b6ac);
      utility.cylinder(headMat, x, 3.58, z, 0.035, 0.02, 0.02, 6, 0xb9b6ac);
    }
  }

  // speakers
  const speakerMat = new THREE.MeshStandardMaterial({ color: 0xdfdcd5, roughness: 0.7 });
  for (const [x, z] of [[-10, 8.6], [0, 9.8], [10, 8.6], [-14, -4], [14, -4]]) {
    utility.box(speakerMat, x, 3.72, z, 0.32, 0.14, 0.22, 0, 0xdfdcd5);
    utility.box(mats.lightFrame, x, 3.72, z + 0.112, 0.25, 0.1, 0.012, 0, 0x4a4a45);
  }

  // smoke detectors and motion sensors
  for (const [x, z] of [[-6, 2], [6, -2], [-14, -6], [14, 6]]) {
    utility.cylinder(new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.6 }), x, 3.79, z, 0.07, 0.07, 0.03, 12);
  }

  utility.build(group, 'ceiling-utility');

  // ---------------------------------------------------------------- security cameras
  const camGroup = new THREE.Group();
  const camBody = new THREE.MeshStandardMaterial({ color: 0xe9e6df, roughness: 0.5 });
  const camLens = new THREE.MeshStandardMaterial({ color: 0x0b0d0c, roughness: 0.12, metalness: 0.3 });
  for (const [x, z, ry] of [
    [2.9, 12.5, -0.7], [-2.9, 12.5, 0.7], [16, 6, -0.5], [-16, 6, 0.5],
  ]) {
    const cam = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.12, 12), camBody);
    body.position.y = -0.08;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12), camLens);
    lens.position.y = -0.15;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 6), camBody);
    stem.position.y = 0.02;
    cam.add(body, lens, stem);
    cam.position.set(x, 3.66, z);
    cam.rotation.y = ry;
    camGroup.add(cam);
  }
  group.add(camGroup);

  // ---------------------------------------------------------------- exit signs
  const exitTex = canvasTexture(512, (ctx, size) => {
    ctx.fillStyle = '#0a1a10';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#2ad06e';
    ctx.fillRect(16, 16, size - 32, size - 32);
    ctx.fillStyle = '#07140c';
    ctx.font = 'bold 210px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('EXIT', size / 2, size / 2 + 10);
  }, { srgb: true });
  const exitMat = new THREE.MeshBasicMaterial({ map: exitTex, color: new THREE.Color(2.2, 2.2, 2.2), toneMapped: false });
  for (const [x, z, ry] of [
    [0, 12.55, 0], [0, 13.96, Math.PI],
    [0, -13.92, 0], [18.6, 6.9, -Math.PI / 2],
  ]) {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.24), exitMat);
    sign.position.set(x, 2.95, z);
    sign.rotation.y = ry;
    group.add(sign);
  }

  // one tired fluorescent tube with a subtle flicker
  const flickerMat = mats.lightPanel.clone();
  const flickerTex = mats.lightPanel.map;
  const flickMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 1.2), flickerMat);
  flickMesh.position.set(-16.1, 3.765, -8.8);
  flickMesh.rotation.x = Math.PI / 2;
  flickMesh.rotation.z = Math.PI / 2;
  group.add(flickMesh);
  const flickerBase = flickerMat.color.clone();

  return {
    group,
    update(time: number) {
      const n = Math.sin(time * 0.7) + Math.sin(time * 13.7) * 0.3 + Math.sin(time * 31.1) * 0.15;
      const f = n > 0.55 ? 1 : 0.58 + Math.sin(time * 9) * 0.08;
      flickerMat.color.copy(flickerBase).multiplyScalar(f);
    },
  };
}

function makeGrilleTexture(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d8d5cd';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#8c8981';
  for (let y = 12; y < 244; y += 14) {
    ctx.fillRect(18, y, 220, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(18, y + 4, 220, 1);
    ctx.fillStyle = '#8c8981';
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
