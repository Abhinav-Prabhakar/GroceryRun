import * as THREE from 'three';
import { STORE, FRONT } from './layout';
import { Materials } from './materials';
import { Batcher } from './batch';
import { canvasTexture } from './textures';

export type ShellResult = {
  group: THREE.Group;
  floor: THREE.Mesh;
  innerDoors: THREE.Group[];
  outerDoors: THREE.Group[];
  updateDoors(openAmount: number): void;
};

const CREAM = 0xe9e2d4;
const WARM_WHITE = 0xf3eee3;
const BASE = 0x2c2c29;

export function buildShell(mats: Materials, scene: THREE.Scene): ShellResult {
  const group = new THREE.Group();
  group.name = 'shell';

  // ------------------------------------------------------------------ floor
  const floorGeo = new THREE.PlaneGeometry(STORE.xMax - STORE.xMin, STORE.zMax - STORE.zMin, 1, 1);
  floorGeo.rotateX(-Math.PI / 2);
  // UV0: 1.2 m terrazzo tiles; UV1: lightmap 0..1
  const pos = floorGeo.attributes.position;
  const uv = floorGeo.attributes.uv;
  const uv1 = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    uv.setXY(i, (x - STORE.xMin) / 1.2, (z - STORE.zMin) / 1.2);
    uv1[i * 2] = (x - STORE.xMin) / (STORE.xMax - STORE.xMin);
    uv1[i * 2 + 1] = (z - STORE.zMin) / (STORE.zMax - STORE.zMin);
  }
  floorGeo.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2));
  floorGeo.computeVertexNormals();
  const floor = new THREE.Mesh(floorGeo, mats.floor);
  floor.position.y = 0;
  floor.name = 'floor';
  floor.receiveShadow = false;
  group.add(floor);

  // ------------------------------------------------------------ wall builder
  const wallBatch = new Batcher();
  const trimBatch = new Batcher();

  const wall = (
    x0: number, x1: number, z: number, h: number = STORE.wallHeight,
    y0 = 0, color = CREAM, thickness = 0.18, facing: 1 | -1 = -1,
  ) => {
    // plane walls + a return so edges have thickness
    const w = x1 - x0;
    wallBatch.box(mats.wall, (x0 + x1) / 2, y0 + h / 2, z - facing * thickness / 2, w, h, thickness, 0, color);
    trimBatch.box(mats.wall, (x0 + x1) / 2, y0 + h - 0.06, z - facing * 0.01, w, 0.12, 0.02, 0, 0xd8d0c1);
  };
  const sideWall = (
    x: number, z0: number, z1: number, h: number = STORE.wallHeight,
    color = CREAM, facing: 1 | -1 = 1,
  ) => {
    wallBatch.box(mats.wall, x + facing * 0.09, h / 2, (z0 + z1) / 2, 0.18, h, z1 - z0, 0, color);
    trimBatch.box(mats.wall, x + facing * 0.005, h - 0.06, (z0 + z1) / 2, 0.02, 0.12, z1 - z0, 0, 0xd8d0c1);
  };

  // perimeter walls (north wall is split for the stock corridor)
  wall(STORE.xMin, STORE.xMax, STORE.zMin, STORE.wallHeight, 0, 0xe6dfd2, 0.2, 1);
  sideWall(STORE.xMin, STORE.zMin, STORE.zMax, STORE.wallHeight, 0xe9e2d4, 1);
  sideWall(STORE.xMax, STORE.zMin, STORE.zMax, STORE.wallHeight, 0xe9e2d4, -1);

  // stock corridor opening in the north wall
  wall(STORE.xMin, -0.95, STORE.zMin, STORE.wallHeight, 0, 0xe6dfd2, 0.2, 1);
  wall(0.95, STORE.xMax, STORE.zMin, STORE.wallHeight, 0, 0xe6dfd2, 0.2, 1);
  wall(-0.95, 0.95, STORE.zMin, STORE.wallHeight - 2.25, 2.25, 0xe6dfd2, 0.22, 1);

  // south wall: continuous storefront glass with solid piers at either end
  wall(STORE.xMin, -19.8, STORE.zMax, 3.4, 0, 0xefe9dc, 0.2, -1);
  wall(19.8, STORE.xMax, STORE.zMax, 3.4, 0, 0xefe9dc, 0.2, -1);
  // header bands above the glazing
  wall(STORE.xMin, -3.2, STORE.zMax, 1.0, 3.4, 0xf0ebe0, 0.2, -1);
  wall(-3.2, 3.2, STORE.zMax, 1.1, 3.3, 0xf0ebe0, 0.2, -1);
  wall(3.2, STORE.xMax, STORE.zMax, 1.0, 3.4, 0xf0ebe0, 0.2, -1);

  // baseboards around the solid walls
  const baseboard = (x0: number, x1: number, z: number) => {
    trimBatch.box(mats.rubber, (x0 + x1) / 2, 0.055, z, x1 - x0, 0.11, 0.035, 0, 0x242522);
  };
  baseboard(STORE.xMin, -19.8, STORE.zMax - 0.025);
  baseboard(19.8, STORE.xMax, STORE.zMax - 0.025);
  baseboard(STORE.xMin, STORE.xMax, STORE.zMin + 0.025);
  trimBatch.box(mats.rubber, STORE.xMin + 0.19, 0.055, 0, 0.035, 0.11, 28, 0, 0x242522);
  trimBatch.box(mats.rubber, STORE.xMax - 0.19, 0.055, 0, 0.035, 0.11, 28, 0, 0x242522);

  // corner trim
  wallBatch.box(mats.wall, STORE.xMin + 0.1, STORE.wallHeight / 2, STORE.zMin + 0.1, 0.2, STORE.wallHeight, 0.2, 0, 0xe2dacb);
  wallBatch.box(mats.wall, STORE.xMax - 0.1, STORE.wallHeight / 2, STORE.zMin + 0.1, 0.2, STORE.wallHeight, 0.2, 0, 0xe2dacb);

  // high bulkhead trim along the sales floor walls
  trimBatch.box(mats.wall, 0, 3.62, STORE.zMin + 0.25, 39.5, 0.35, 0.14, 0, 0xf1ebdf);
  trimBatch.box(mats.wall, STORE.xMin + 0.25, 3.62, 0, 0.14, 0.35, 27.5, 0, 0xf1ebdf);
  trimBatch.box(mats.wall, STORE.xMax - 0.25, 3.62, 0, 0.14, 0.35, 27.5, 0, 0xf1ebdf);

  // ---------------------------------------------------------------- windows
  const frameBatch = new Batcher();
  const glassBatch = new Batcher();
  const storefrontZ = STORE.zMax;
  const glassH = 3.35;
  const glassY = 0.2 + glassH / 2;

  // storefront glazing either side of the entrance doors
  buildGlazing(frameBatch, glassBatch, mats, -19.75, -3.3, storefrontZ, glassY, glassH);
  buildGlazing(frameBatch, glassBatch, mats, 3.3, 19.75, storefrontZ, glassY, glassH);

  // vestibule side glazing at x = +/-3.2
  glassBatch.plane(mats.glass, -3.2, 1.72, 13.2, 1.55, 3.0, 0, Math.PI / 2, 0);
  glassBatch.plane(mats.glass, 3.2, 1.72, 13.2, 1.55, 3.0, 0, Math.PI / 2, 0);
  frameBatch.box(mats.darkMetal, -3.2, 1.7, 14.0, 0.1, 3.4, 0.12, 0, 0x1c1e1d);
  frameBatch.box(mats.darkMetal, 3.2, 1.7, 14.0, 0.1, 3.4, 0.12, 0, 0x1c1e1d);
  frameBatch.box(mats.darkMetal, -3.2, 3.3, 13.2, 0.1, 0.12, 1.6, 0, 0x1c1e1d);
  frameBatch.box(mats.darkMetal, 3.2, 3.3, 13.2, 0.1, 0.12, 1.6, 0, 0x1c1e1d);

  // entrance header + side returns
  wallBatch.box(mats.wall, 0, 4.03, STORE.zMax - 0.1, 6.6, 0.55, 0.25, 0, 0xf0ebe0);
  frameBatch.box(mats.darkMetal, 0, 3.32, STORE.zMax - 0.02, 6.5, 0.1, 0.14, 0, 0x191b1a);

  // vestibule canopy & ceiling
  frameBatch.box(mats.wall, 0, 3.22, 13.2, 6.4, 0.14, 1.7, 0, 0xf0ebe0);
  wallBatch.box(mats.wall, 0, 3.6, 13.1, 6.0, 0.6, 1.65, 0, 0xf3eee3);

  wallBatch.build(group, 'walls');
  trimBatch.build(group, 'wall-trim');

  // dark entry mat
  const matTex = canvasTexture(512, (ctx, size) => {
    ctx.fillStyle = '#2b2c29';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, y, size, 2);
    }
    ctx.strokeStyle = 'rgba(210,200,180,0.20)';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, size - 16, size - 16);
  });
  matTex.wrapS = matTex.wrapT = THREE.ClampToEdgeWrapping;
  const matGeo = new THREE.PlaneGeometry(5.6, 2.1);
  matGeo.rotateX(-Math.PI / 2);
  const entryMat = new THREE.Mesh(matGeo, new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.95, metalness: 0 }));
  entryMat.position.set(0, 0.012, 13.15);
  group.add(entryMat);

  // ------------------------------------------------------------ doors
  const innerDoors = makeSlidingDoor(mats, 0, 0, 1.55, glassH, 12.4);
  const outerDoors = makeSlidingDoor(mats, 0, 0, 1.55, glassH, 14.0);
  group.add(innerDoors[0], innerDoors[1], outerDoors[0], outerDoors[1]);

  frameBatch.build(group, 'window-frames');
  glassBatch.build(group, 'window-glass');

  // ------------------------------------------------------------ ceiling deck
  // dark backing above the acoustic grid, visible through tile gaps
  const deck = new THREE.Mesh(
    new THREE.PlaneGeometry(40.6, 28.6).rotateX(Math.PI / 2),
    mats.ceilingDeck,
  );
  deck.position.y = 4.16;
  group.add(deck);

  // oak feature clouds over produce/bakery/cafe live in ceiling.ts

  // ------------------------------------------------------------ exterior
  buildExterior(group, mats);

  scene.add(group);

  const updateDoors = (open: number) => {
    const slide = open * 1.35;
    innerDoors[0].position.x = -0.775 - slide;
    innerDoors[1].position.x = 0.775 + slide;
    outerDoors[0].position.x = -0.775 - slide;
    outerDoors[1].position.x = 0.775 + slide;
  };

  return { group, floor, innerDoors, outerDoors, updateDoors };
}

function buildGlazing(
  frame: Batcher,
  glass: Batcher,
  mats: Materials,
  x0: number,
  x1: number,
  z: number,
  cy: number,
  h: number,
) {
  const span = x1 - x0;
  const panes = Math.max(1, Math.round(span / 2.35));
  const pw = span / panes;
  for (let i = 0; i < panes; i++) {
    const x = x0 + pw * (i + 0.5);
    frame.box(mats.darkMetal, x0 + i * pw, cy, z - 0.03, 0.07, h + 0.16, 0.1, 0, 0x1c1e1d);
    glass.plane(mats.glass, x, cy, z - 0.02, pw - 0.08, h, 0, 0, 0);
  }
  frame.box(mats.darkMetal, x1, cy, z - 0.03, 0.07, h + 0.16, 0.1, 0, 0x1c1e1d);
  frame.box(mats.darkMetal, (x0 + x1) / 2, 0.18, z - 0.03, span, 0.12, 0.1, 0, 0x1c1e1d);
  frame.box(mats.darkMetal, (x0 + x1) / 2, 0.2 + h + 0.04, z - 0.03, span, 0.14, 0.1, 0, 0x1c1e1d);
  // transom line
  frame.box(mats.darkMetal, (x0 + x1) / 2, 2.72, z - 0.03, span, 0.055, 0.06, 0, 0x262827);
}

function makeSlidingDoor(mats: Materials, x: number, _y: number, w: number, h: number, z: number): [THREE.Group, THREE.Group] {
  const makeLeaf = (side: -1 | 1): THREE.Group => {
    const g = new THREE.Group();
    const b = new Batcher();
    b.plane(mats.glass, 0, h / 2 + 0.15, 0, w, h, 0, 0, 0);
    // frame
    b.box(mats.darkMetal, side * w / 2, h / 2 + 0.15, 0, 0.045, h + 0.05, 0.04, 0, 0x181a19);
    b.box(mats.darkMetal, 0, 0.17, 0, w, 0.08, 0.04, 0, 0x181a19);
    b.box(mats.darkMetal, 0, h + 0.16, 0, w, 0.08, 0.04, 0, 0x181a19);
    b.build(g, 'door-leaf');
    // subtle handle
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.7, 0.035), mats.stainless);
    handle.position.set(side * (w / 2 - 0.12), 1.25, 0.05);
    g.add(handle);
    g.position.set(x + side * (w / 2 + 0.02), 0, z);
    g.userData.baseX = g.position.x;
    g.name = 'sliding-door-leaf';
    return g;
  };
  return [makeLeaf(-1), makeLeaf(1)];
}

function buildExterior(parent: THREE.Group, mats: Materials) {
  // dusk backdrop; if the photographed skyline exists it is used, otherwise a
  // painted gradient with building silhouettes keeps the view believable.
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, '#182236');
  sky.addColorStop(0.45, '#3d4258');
  sky.addColorStop(0.66, '#8c7266');
  sky.addColorStop(1, '#241f1e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // building silhouettes
  let x = 0;
  let rng = 1234;
  const rand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return rng / 4294967296;
  };
  while (x < canvas.width) {
    const w = 40 + rand() * 140;
    const h = 100 + rand() * 260;
    ctx.fillStyle = `rgba(${12 + rand() * 10},${14 + rand() * 10},${22 + rand() * 12},0.92)`;
    ctx.fillRect(x, canvas.height - 160 - h, w, h + 160);
    // incidental lit windows
    for (let wy = canvas.height - 150 - h; wy < canvas.height - 170; wy += 18) {
      for (let wx = x + 8; wx < x + w - 8; wx += 14) {
        if (rand() < 0.22) {
          ctx.fillStyle = `rgba(255,${180 + rand() * 50},${110 + rand() * 40},${0.25 + rand() * 0.45})`;
          ctx.fillRect(wx, wy, 5, 7);
        }
      }
    }
    x += w + 4 + rand() * 16;
  }
  ctx.fillStyle = 'rgba(12,12,12,0.55)';
  ctx.fillRect(0, canvas.height - 175, canvas.width, 175);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 26),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: new THREE.Color(0.9, 0.92, 1.0) }),
  );
  backdrop.position.set(0, 8, 31);
  parent.add(backdrop);

  // walkway ground
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x333431, roughness: 0.92, metalness: 0.02 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 18).rotateX(-Math.PI / 2), groundMat);
  ground.position.set(0, -0.045, 22.5);
  parent.add(ground);
  // concrete pavement band with joints and a curb
  {
    const walkMat = new THREE.MeshStandardMaterial({ color: 0x40413d, roughness: 0.88, metalness: 0.02 });
    const walk = new THREE.Mesh(new THREE.PlaneGeometry(46, 4.4).rotateX(-Math.PI / 2), walkMat);
    walk.position.set(0, -0.028, 15.85);
    parent.add(walk);
    const joints = new Batcher();
    for (let x = -22; x <= 22; x += 1.9) {
      joints.box(mats.darkMetal, x, -0.026, 15.85, 0.018, 0.006, 4.4, 0, 0x343531);
    }
    joints.box(mats.darkMetal, 0, -0.02, 18.02, 46, 0.05, 0.1, 0, 0x2c2d29);
    joints.build(parent, 'exterior-pavement');
  }
  // warm spill from the shop windows, laid onto the pavement

  // canopy + columns
  const frame = new Batcher();
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x252725, roughness: 0.7, metalness: 0.2 });
  frame.box(canopyMat, 0, 4.65, 16.8, 45, 0.28, 6.2, 0, 0x252725);
  for (const cx of [-17, -8.5, 8.5, 17]) {
    frame.cylinder(mats.stainless, cx, 2.25, 18.1, 0.11, 0.13, 4.5, 10, 0xb9bec1);
  }
  // bollards
  for (const bx of [-5.6, -4.4, 4.4, 5.6]) {
    frame.cylinder(mats.darkMetal, bx, 0.48, 15.9, 0.09, 0.1, 0.96, 12, 0x2a2c2b);
    frame.cylinder(mats.stainless, bx, 0.985, 15.9, 0.1, 0.1, 0.05, 12, 0xcfd3d2);
  }
  frame.build(parent, 'exterior-canopy');

  // façade sign: the brand reads from the car park and the street
  {
    const fc = document.createElement('canvas');
    fc.width = 1536;
    fc.height = 192;
    const fx = fc.getContext('2d')!;
    fx.fillStyle = '#10382c';
    fx.fillRect(0, 0, fc.width, fc.height);
    fx.fillStyle = '#d9a441';
    fx.fillRect(0, 0, fc.width, 8);
    fx.fillRect(0, fc.height - 7, fc.width, 7);
    fx.fillStyle = '#f3eee3';
    fx.textAlign = 'center';
    fx.font = '600 96px Georgia, "Times New Roman", serif';
    fx.fillText('M E R I D I A N', fc.width / 2, 104);
    fx.font = '500 30px Helvetica, Arial, sans-serif';
    fx.fillStyle = '#d9a441';
    fx.fillText('M A R K E T', fc.width / 2, 156);
    const ftex = new THREE.CanvasTexture(fc);
    ftex.colorSpace = THREE.SRGBColorSpace;
    ftex.anisotropy = 8;
    const fmat = new THREE.MeshStandardMaterial({
      map: ftex,
      roughness: 0.6,
      metalness: 0.05,
      emissive: 0xffffff,
      emissiveMap: ftex,
      emissiveIntensity: 0.55,
      envMapIntensity: 0.2,
    });
    const signW = 9.6;
    const signH = signW * (192 / 1536);
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), fmat);
    sm.position.set(0, 3.94, 14.215);
    parent.add(sm);
  }

  // canopy soffit lights and their pools on the walkway
  {
    const poolCanvas = document.createElement('canvas');
    poolCanvas.width = poolCanvas.height = 256;
    const pc = poolCanvas.getContext('2d')!;
    const grad = pc.createRadialGradient(128, 128, 4, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255, 214, 158, 0.9)');
    grad.addColorStop(0.35, 'rgba(255, 193, 126, 0.42)');
    grad.addColorStop(1, 'rgba(255, 180, 110, 0)');
    pc.fillStyle = grad;
    pc.fillRect(0, 0, 256, 256);
    const poolTex = new THREE.CanvasTexture(poolCanvas);
    poolTex.colorSpace = THREE.SRGBColorSpace;
    const poolMat = new THREE.MeshBasicMaterial({
      map: poolTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    // a wide, soft wash of shop light across the walkway
    {
      const washCanvas = document.createElement('canvas');
      washCanvas.width = 512;
      washCanvas.height = 128;
      const wc = washCanvas.getContext('2d')!;
      const lg = wc.createLinearGradient(0, 0, 0, 128);
      lg.addColorStop(0, 'rgba(255, 206, 154, 0.34)');
      lg.addColorStop(0.55, 'rgba(255, 194, 140, 0.12)');
      lg.addColorStop(1, 'rgba(255, 190, 130, 0)');
      wc.fillStyle = lg;
      wc.fillRect(0, 0, 512, 128);
      // soften the ends
      const fade = wc.createLinearGradient(0, 0, 512, 0);
      fade.addColorStop(0, 'rgba(0,0,0,0)');
      fade.addColorStop(0.08, 'rgba(0,0,0,1)');
      fade.addColorStop(0.92, 'rgba(0,0,0,1)');
      fade.addColorStop(1, 'rgba(0,0,0,0)');
      wc.globalCompositeOperation = 'destination-in';
      wc.fillStyle = fade;
      wc.fillRect(0, 0, 512, 128);
      wc.globalCompositeOperation = 'source-over';
      const washTex = new THREE.CanvasTexture(washCanvas);
      washTex.colorSpace = THREE.SRGBColorSpace;
      const wash = new THREE.Mesh(
        new THREE.PlaneGeometry(44, 5.4),
        new THREE.MeshBasicMaterial({
          map: washTex, transparent: true, blending: THREE.AdditiveBlending,
          depthWrite: false, toneMapped: false, opacity: 0.6,
        }),
      );
      wash.rotation.x = -Math.PI / 2;
      wash.position.set(0, 0.004, 16.6);
      parent.add(wash);
    }

    for (let i = 0; i < 6; i++) {
      const lx = -16.5 + i * 6.6;
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.6), poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(lx, 0.006, 17.55);
      parent.add(pool);
      const lamp = new THREE.Mesh(
        new THREE.CircleGeometry(0.16, 12),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.05, 1.3), toneMapped: false }),
      );
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(lx, 4.49, 17.4);
      parent.add(lamp);
    }
  }

  // faint streetlight glows
  for (const lx of [-14, 14]) {
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.4, 1.4), toneMapped: false }),
    );
    glow.position.set(lx, 4.1, 19.5);
    parent.add(glow);
  }
}
