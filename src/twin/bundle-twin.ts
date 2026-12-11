/**
 * A bundle-driven, photo-real 3D preview for stores authored in Studio.
 *
 * Unlike the first cut, this reuses the same material, product, signage and
 * post-processing systems as the Meridian twin: real terrazzo and acoustic
 * ceilings, stocked shelving with catalogue products, department graphics,
 * lit refrigerated cases, produce, bakery and deli counters, and a dusk-lit
 * storefront. Geometry still comes only from the bundle, so what you walk is
 * exactly the floor the solver routed.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { GradePass } from '../post/GradePass';
import { TextureLibrary } from '../world/textures';
import { Materials } from '../world/materials';
import { Batcher } from '../world/batch';
import { ProductSystem, type CatalogProduct } from '../world/products';
import { SignLibrary } from '../world/signage';
import { COLORS, addFlutedWall, canvasTextureFromSize, signTexture } from '../world/fixtures';
import { Overlay, type QualityId } from '../ui/Overlay';
import { CollisionWorld, WalkController } from '../player/WalkController';
import { Ambience } from '../audio/Ambience';
import { mulberry32, type RNG } from '../utils/seed';
import { asset } from '../utils/base';
import type { BundleFixture, BundlePortal, BundleStop, BundleZone, StoreBundle } from '../engine/store-bundle';
import { mountTwinRoute } from './route';

type BootOptions = {
  params: URLSearchParams;
  shot: boolean;
  embed: boolean;
};

type Quality = { cap: number; scale: number; adaptive: boolean; gtao: boolean; bloom: boolean; smaa: boolean };

const QUALITY: Record<QualityId, Quality> = {
  auto: { cap: 1.25, scale: 1.0, adaptive: true, gtao: true, bloom: true, smaa: true },
  high: { cap: 1.5, scale: 1.0, adaptive: false, gtao: true, bloom: true, smaa: true },
  balanced: { cap: 1.1, scale: 0.92, adaptive: false, gtao: true, bloom: true, smaa: true },
  performance: { cap: 1.0, scale: 0.8, adaptive: false, gtao: false, bloom: true, smaa: true },
};

/** Packaged catalogue categories that read as each department. */
const TONE_CATEGORIES: Record<string, string[]> = {
  leaf: ['international', 'snacks', 'baking'],
  wheat: ['baking', 'cereal', 'candy'],
  frost: ['frozen'],
  milk: ['dairy'],
  meat: ['frozen', 'dairy'],
  deli: ['dairy', 'sauces-oils', 'condiments'],
  aisle: ['cereal', 'pasta-rice', 'canned', 'condiments', 'sauces-oils', 'coffee-tea', 'baking', 'international', 'snacks', 'beverages'],
  checkout: ['candy', 'snacks'],
  wine: ['beverages'],
  beauty: ['personal-care', 'baby'],
  home: ['household', 'paper-goods', 'pet'],
};

const DEPT_SIGN: Record<string, string> = {
  leaf: 'dept-produce',
  wheat: 'dept-bakery',
  frost: 'dept-frozen',
  milk: 'dept-dairy',
  meat: 'dept-meat-seafood',
  deli: 'dept-deli',
  wine: 'dept-beer-wine',
  beauty: 'dept-health-beauty',
  checkout: 'dept-checkout',
  home: 'dept-home-pet',
  aisle: 'dept-pantry',
};

const ZONE_SIGN_BY_LABEL: Array<[RegExp, string]> = [
  [/produce|fruit|veg/i, 'dept-produce'],
  [/bakery|bread/i, 'dept-bakery'],
  [/frozen/i, 'dept-frozen'],
  [/dairy|egg/i, 'dept-dairy'],
  [/meat|seafood|fish/i, 'dept-meat-seafood'],
  [/deli|prepared|cheese/i, 'dept-deli'],
  [/wine|beer|spirits/i, 'dept-beer-wine'],
  [/beauty|health|care/i, 'dept-health-beauty'],
  [/pharmacy/i, 'dept-pharmacy'],
  [/paper|pet|home/i, 'dept-home-pet'],
  [/checkout|till/i, 'dept-checkout'],
  [/floral|flower/i, 'dept-floral'],
];

const PRODUCE_KINDS = [
  { colors: ['#b03028', '#c04338', '#a62b24', '#c95a44'], size: 0.078, squash: 0.96 },
  { colors: ['#7f9b45', '#8fa94f', '#6f8b3c'], size: 0.075, squash: 0.96 },
  { colors: ['#dd8428', '#e69132', '#cf7722'], size: 0.082, squash: 0.95 },
  { colors: ['#e2c342', '#e8cf54', '#d7b838'], size: 0.062, squash: 0.86 },
  { colors: ['#ab8350', '#b99058', '#9c7444'], size: 0.086, squash: 0.78 },
  { colors: ['#8e4a63', '#9d5770', '#7e4057'], size: 0.078, squash: 0.9 },
  { colors: ['#7c9b5a', '#89a664', '#6d8b4d'], size: 0.12, squash: 0.78 },
  { colors: ['#759739', '#86a343', '#68882f'], size: 0.055, squash: 0.92 },
];

export async function bootBundleTwin(bundle: StoreBundle, opts: BootOptions) {
  const { params, shot, embed } = opts;
  patchCopy(bundle);
  installStyles();

  const ambience = new Ambience();
  let audioOn = true;
  const overlay = new Overlay({
    onEnter: () => {
      controller.setEnabled(true);
      controller.requestLock();
      if (audioOn) void ambience.start();
      pill?.classList.remove('is-hidden');
      overlay.toast(`${bundle.name} — walk the aisle that was drawn.`, 3600);
    },
    onQuality: (q) => applyQuality(q),
    onResume: () => {
      controller.setEnabled(true);
      controller.requestLock();
      if (audioOn) void ambience.start();
    },
    onPhoto: () => togglePhoto(),
    onSensitivity: (v) => controller.setSensitivity(v),
    onAudio: (on) => {
      audioOn = on;
      ambience.setEnabled(on);
      if (on) void ambience.start();
    },
  });
  overlay.setLoading(0.05, 'Reading the floor plan');

  // ---------------------------------------------------------------- renderer
  const app = document.getElementById('app')!;
  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    stencil: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = false;
  renderer.info.autoReset = false;
  renderer.setClearColor(0x101615, 1);
  app.appendChild(renderer.domElement);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x17251f, 48, 118);

  const camera = new THREE.PerspectiveCamera(66, 1, 0.05, 160);
  camera.rotation.order = 'YXZ';

  // ---------------------------------------------------------------- load assets
  const tex = new TextureLibrary(renderer);
  const signs = new SignLibrary();
  const products = new ProductSystem(renderer);
  const fonts = (document as any).fonts?.ready ?? Promise.resolve();

  overlay.setLoading(0.1, 'Unlocking the doors');
  await Promise.all([tex.load(), signs.load(), products.load(), fonts]);
  const mats = new Materials(renderer, tex);

  const sky = await new Promise<THREE.Texture | null>((resolve) => {
    new THREE.TextureLoader().load(
      asset('outdoor/dusk_city.jpg'),
      (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        texture.colorSpace = THREE.SRGBColorSpace;
        resolve(texture);
      },
      undefined,
      () => resolve(null),
    );
  });
  if (sky) {
    scene.background = sky;
    scene.backgroundIntensity = 0.85;
  } else {
    scene.background = new THREE.Color(0x1b2a2a);
  }

  // ---------------------------------------------------------------- lights
  const hemi = new THREE.HemisphereLight(0xfff4e2, 0x4b473d, 0.58);
  scene.add(hemi);
  const ambient = new THREE.AmbientLight(0xdae4ec, 0.15);
  scene.add(ambient);
  const key = new THREE.DirectionalLight(0xffedd2, 0.52);
  key.position.set(6, 12, 16);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xc2d6e8, 0.22);
  fill.position.set(-10, 9, -14);
  scene.add(fill);

  const warm = (x: number, y: number, z: number, intensity: number, distance: number, color = 0xffd8a4) => {
    const light = new THREE.PointLight(color, intensity, distance, 2);
    light.position.set(x, y, z);
    scene.add(light);
    return light;
  };

  // ---------------------------------------------------------------- dimensions
  const levelRows = [...bundle.levels].sort((a, b) => a.id - b.id);
  const ground = levelRows[0];
  const upper = levelRows.find((row) => row.elevation > 0.5);
  const bounds = boundsOf(bundle);
  const entrance = bundle.stops.find((stop) => stop.kind === 'entrance') ?? bundle.stops[0];
  const width = bounds.x1 - bounds.x0;
  const depth = bounds.z1 - bounds.z0;
  // A mezzanine sits inside a double-height sales hall: the roof closes the
  // whole footprint, the open hall wraps the deck, and the bays tucked under
  // the deck get their own lower soffit.
  const topCeiling = upper ? upper.elevation + 2.86 : 3.78;
  const groundCeiling = topCeiling;
  const wallTop = groundCeiling;
  const storeCentre = {
    x: (bounds.x0 + bounds.x1) / 2,
    z: (bounds.z0 + bounds.z1) / 2,
  };

  // Extend the mezzanine's deck and roof into the walls it butts against, so
  // the upper floor reads as built-in joinery rather than a floating tray.
  const upperShell = (() => {
    if (!upper) return null;
    const rect = { ...upper.outline };
    const walls = ground.walls;
    const east = walls.find((w) => w.x1 - w.x0 < w.z1 - w.z0 && w.z1 > rect.z0 + 0.5 && w.z0 < rect.z1 - 0.5 && w.x0 - rect.x1 > -0.1 && w.x0 - rect.x1 < 1.4);
    const west = walls.find((w) => w.x1 - w.x0 < w.z1 - w.z0 && w.z1 > rect.z0 + 0.5 && w.z0 < rect.z1 - 0.5 && rect.x0 - w.x1 > -0.1 && rect.x0 - w.x1 < 1.4);
    const rear = walls.find((w) => w.z1 - w.z0 < w.x1 - w.x0 && w.x1 > rect.x0 + 0.5 && w.x0 < rect.x1 - 0.5 && rect.z0 - w.z1 > -0.1 && rect.z0 - w.z1 < 1.4);
    const front = walls.find((w) => w.z1 - w.z0 < w.x1 - w.x0 && w.x1 > rect.x0 + 0.5 && w.x0 < rect.x1 - 0.5 && w.z0 - rect.z1 > -0.1 && w.z0 - rect.z1 < 1.4);
    return {
      x0: west ? west.x1 : rect.x0,
      x1: east ? east.x0 : rect.x1,
      z0: rear ? rear.z1 : rect.z0,
      z1: front ? front.z0 : rect.z1,
    };
  })();

  // ---------------------------------------------------------------- batchers
  const opaque = new Batcher();
  const glow = new Batcher();
  const glass = new Batcher();
  const signBatch = new Batcher();
  const rng = mulberry32(31415);

  // ---------------------------------------------------------------- materials
  const floorMat = mats.floor;
  floorMat.map && (floorMat.map = floorMat.map.clone(), floorMat.map.repeat.set(1 / 2.8, 1 / 2.8));
  floorMat.normalMap && (floorMat.normalMap = floorMat.normalMap.clone(), floorMat.normalMap.repeat.set(1 / 2.8, 1 / 2.8));
  floorMat.roughnessMap && (floorMat.roughnessMap = floorMat.roughnessMap.clone(), floorMat.roughnessMap.repeat.set(1 / 2.8, 1 / 2.8));
  floorMat.needsUpdate = true;

  // The floor bake is authored for Meridian's plan, so an authored store gets
  // the terrazzo without the baked lighting and a slightly warmer base tone.
  floorMat.onBeforeCompile = () => {};
  floorMat.color = new THREE.Color(0xd8d0c1);
  floorMat.needsUpdate = true;

  const ceilingMat = mats.ceilingTile.clone();
  ceilingMat.map = mats.ceilingTile.map?.clone() ?? null;
  ceilingMat.normalMap = mats.ceilingTile.normalMap?.clone() ?? null;
  if (ceilingMat.map) ceilingMat.map.repeat.set(1 / 4.8, 1 / 4.8);
  if (ceilingMat.normalMap) ceilingMat.normalMap.repeat.set(1 / 4.8, 1 / 4.8);
  ceilingMat.color = new THREE.Color(0xece4d5);
  // ShapeGeometry faces up; from the shop floor the ceiling must be visible.
  ceilingMat.side = THREE.DoubleSide;
  ceilingMat.needsUpdate = true;

  const creamPaint = mats.fixturePaint;
  const wallPaint = mats.wall;
  const plainPaint = new THREE.MeshStandardMaterial({ color: 0xe7dfd0, roughness: 0.88, metalness: 0 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x4c6d3a, roughness: 0.9 });
  const trayMat = new THREE.MeshStandardMaterial({ color: 0xe9e5db, roughness: 0.42, metalness: 0.2 });
  const contentMats = [0xc0603c, 0xd98d72, 0xb4653f, 0xe7c6b9, 0xd9a441].map(
    (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.52 }),
  );

  // Instanced produce and bread are declared before the fixtures that stock
  // them; they are flushed to the scene once every department is built.
  const fruit = new InstanceBuilder(
    new THREE.SphereGeometry(0.5, 12, 9),
    new THREE.MeshStandardMaterial({ roughness: 0.48, metalness: 0.02 }),
  );
  const bread = new InstanceBuilder(
    (() => {
      const geo = new THREE.CapsuleGeometry(0.055, 0.12, 4, 8);
      geo.rotateZ(Math.PI / 2);
      geo.translate(0, 0.058, 0);
      return geo;
    })(),
    new THREE.MeshStandardMaterial({ roughness: 0.52, metalness: 0 }),
  );

  // ---------------------------------------------------------------- ground + shell
  overlay.setLoading(0.2, 'Pouring the terrazzo');
  buildOutside();
  buildFloors();
  buildWalls();
  buildCeilingGrid();

  // ---------------------------------------------------------------- storefront + entrance
  overlay.setLoading(0.3, 'Hanging the shopfront');
  buildStorefront();
  buildEntrance();

  // ---------------------------------------------------------------- fixtures
  overlay.setLoading(0.38, 'Laying out the departments');
  for (const level of levelRows) {
    for (const fixture of level.fixtures) {
      if (fixture.kind === 'portal') continue;
      buildFixture(fixture, level.id, level.elevation);
    }
  }
  fruit.build(scene);
  bread.build(scene);

  // ---------------------------------------------------------------- portals + mezzanine
  overlay.setLoading(0.58, 'Setting the stairs and lift');
  for (const portal of bundle.portals) buildPortal(portal);
  if (upper) {
    buildMezzanine(upper);
    buildRails(upper);
  }

  // ---------------------------------------------------------------- signage
  overlay.setLoading(0.7, 'Hanging the department signs');
  buildSignage();

  // ---------------------------------------------------------------- products
  overlay.setLoading(0.8, 'Filling the shelves');
  products.finalize(scene);

  // ---------------------------------------------------------------- static batches
  const opaqueGroup = new THREE.Group();
  opaqueGroup.name = 'store-shell';
  scene.add(opaqueGroup);
  opaque.build(opaqueGroup, 'shell');

  const glowGroup = new THREE.Group();
  glowGroup.name = 'store-lights';
  scene.add(glowGroup);
  glow.build(glowGroup, 'lights');

  const glassGroup = new THREE.Group();
  glassGroup.name = 'store-glass';
  scene.add(glassGroup);
  glass.build(glassGroup, 'glass').forEach((mesh) => {
    mesh.renderOrder = 3;
  });

  const signGroup = new THREE.Group();
  signGroup.name = 'store-signage';
  scene.add(signGroup);
  signBatch.build(signGroup, 'signs').forEach((mesh) => {
    mesh.renderOrder = 1;
  });

  // ---------------------------------------------------------------- route + pips
  const routeGroup = new THREE.Group();
  routeGroup.name = 'groceryrun-route';
  scene.add(routeGroup);
  const clearRoute = () => disposeGroup(routeGroup);

  const setRoute = (path: { x: number; z: number; level: number }[]) => {
    clearRoute();
    if (!path.length) return;
    const segments: Seg[] = [];
    const arrows: Seg[] = [];
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const b = path[i];
      if (a.level !== b.level) continue;
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      if (len < 0.02) continue;
      const y = elevation(a.level) + 0.045;
      segments.push({ ax: a.x, az: a.z, bx: b.x, bz: b.z, y });
      if (len > 0.9) {
        const mx = (a.x + b.x) / 2;
        const mz = (a.z + b.z) / 2;
        const dx = (b.x - a.x) / len;
        const dz = (b.z - a.z) / len;
        arrows.push({ ax: mx - dx * 0.17, az: mz - dz * 0.17, bx: mx + dx * 0.17, bz: mz + dz * 0.17, y: y + 0.006 });
      }
    }
    const soft = ribbon(segments, 0.32, '#c0603c', 0.1);
    const glowLine = ribbon(segments, 0.2, '#d9a441', 0.18);
    const line = ribbon(segments, 0.11, '#d9a441', 0.9);
    if (soft) routeGroup.add(soft);
    if (glowLine) routeGroup.add(glowLine);
    if (line) routeGroup.add(line);
    const arrowMesh = arrowheads(arrows);
    if (arrowMesh) routeGroup.add(arrowMesh);
  };

  const pipKey = new Set<string>();
  for (const stop of [...bundle.stops, ...bundle.checkouts]) {
    const level = stop.level ?? 0;
    const key = `${level}:${stop.x.toFixed(2)}:${stop.z.toFixed(2)}`;
    if (pipKey.has(key)) continue;
    pipKey.add(key);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.1, 0.17, 26),
      new THREE.MeshBasicMaterial({
        color: stop.kind === 'checkout' ? '#10382c' : '#c0603c',
        transparent: true,
        opacity: 0.34,
        toneMapped: false,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(stop.x, elevation(level) + 0.018, stop.z);
    scene.add(ring);
    const dot = new THREE.Mesh(
      new THREE.CircleGeometry(0.045, 16),
      new THREE.MeshBasicMaterial({ color: '#fff6e4', transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false }),
    );
    dot.rotation.x = -Math.PI / 2;
    dot.position.set(stop.x, elevation(level) + 0.019, stop.z);
    scene.add(dot);
  }

  // ---------------------------------------------------------------- collision
  const collisions = new Map<number, CollisionWorld>();
  for (const level of levelRows) {
    const world = new CollisionWorld();
    for (const wall of level.walls) world.addRect(wall.x0, wall.x1, wall.z0, wall.z1, 'wall');
    for (const fixture of level.fixtures) {
      world.addRect(fixture.x0, fixture.x1, fixture.z0, fixture.z1, fixture.kind);
      if (fixture.kind !== 'gondola') continue;
      // The promo bay projects past the gondola end, so block that pocket too.
      const gw = fixture.x1 - fixture.x0;
      const gd = fixture.z1 - fixture.z0;
      const forward = gd >= gw
        ? (entrance && entrance.z < (fixture.z0 + fixture.z1) / 2 ? -1 : 1)
        : (entrance && entrance.x < (fixture.x0 + fixture.x1) / 2 ? -1 : 1);
      if (gd >= gw) {
        if (forward > 0) world.addRect(fixture.x0, fixture.x1, fixture.z1, fixture.z1 + 0.4, 'endcap');
        else world.addRect(fixture.x0, fixture.x1, fixture.z0 - 0.4, fixture.z0, 'endcap');
      } else if (forward > 0) {
        world.addRect(fixture.x1, fixture.x1 + 0.4, fixture.z0, fixture.z1, 'endcap');
      } else {
        world.addRect(fixture.x0 - 0.4, fixture.x0, fixture.z0, fixture.z1, 'endcap');
      }
    }
    const o = level.outline;
    const pad = 0.12;
    world.addRect(o.x0 - 2, o.x0 - pad, o.z0 - 2, o.z1 + 2, 'edge');
    world.addRect(o.x1 + pad, o.x1 + 2, o.z0 - 2, o.z1 + 2, 'edge');
    world.addRect(o.x0 - 2, o.x1 + 2, o.z0 - 2, o.z0 - pad, 'edge');
    world.addRect(o.x0 - 2, o.x1 + 2, o.z1 + pad, o.z1 + 2, 'edge');
    if (level.elevation > 0) {
      world.addRect(o.x0 - 2, o.x1 + 2, o.z0 - 0.2, o.z0 + 0.1, 'rail');
      world.addRect(o.x0 - 2, o.x1 + 2, o.z1 - 0.1, o.z1 + 0.2, 'rail');
      world.addRect(o.x0 - 0.2, o.x0 + 0.1, o.z0 - 2, o.z1 + 2, 'rail');
      world.addRect(o.x1 - 0.1, o.x1 + 0.2, o.z0 - 2, o.z1 + 2, 'rail');
    }
    collisions.set(level.id, world);
  }

  const startLevel = levelRows[0]?.id ?? 0;
  const inwardX = storeCentre.x - (entrance?.x ?? storeCentre.x);
  const inwardZ = storeCentre.z - (entrance?.z ?? bounds.z1);
  const inwardLen = Math.hypot(inwardX, inwardZ) || 1;
  const start = {
    x: (entrance?.x ?? storeCentre.x) + (inwardX / inwardLen) * 1.55,
    z: (entrance?.z ?? bounds.z1) + (inwardZ / inwardLen) * 1.55,
    yaw: Math.atan2(-inwardX / inwardLen, -inwardZ / inwardLen),
    level: startLevel,
  };

  // A screenshot starts just inside the doors, angled across the produce
  // tables so the shop floor and the checkouts both read in one frame.
  if (shot && entrance) {
    start.x = entrance.x - 3.1;
    start.z = entrance.z - 0.45;
    start.yaw = 0.64;
  }

  const controller = new WalkController(
    {
      collision: collisions.get(startLevel)!,
      camera,
      dom: renderer.domElement,
      zoneAt,
      onFootstep: () => ambience.footstep('tile'),
      onLockChange: (locked) => {
        if (locked) {
          hadLock = true;
          overlay.hidePause();
          controller.setEnabled(true);
        } else if (hadLock && !shot && !photoMode) {
          controller.setEnabled(false);
          overlay.showPause();
        }
      },
    },
    { x: start.x, z: start.z, yaw: start.yaw },
  );
  controller.attach(scene);
  controller.setEnabled(false);
  let hadLock = false;
  let photoMode = false;
  let currentLevel = startLevel;

  function elevationOf(level: number) {
    return levelRows.find((row) => row.id === level)?.elevation ?? 0;
  }

  function setLevel(level: number) {
    currentLevel = level;
    controller.setBaseY(elevationOf(level));
    controller.setCollision(collisions.get(level) ?? collisions.get(startLevel)!);
    updateLevelPill();
  }

  function teleport(x: number, z: number, yaw = 0, pitch = 0, level = 0) {
    setLevel(level);
    controller.setPose(x, z, yaw, pitch);
  }

  // ---------------------------------------------------------------- level pill
  const pill = document.createElement('div');
  pill.className = 'bt-levels is-hidden';
  if (levelRows.length > 1 && !embed) {
    pill.innerHTML = levelRows.map((row) =>
      `<button type="button" data-level="${row.id}">${escapeHtml(row.short)}${row.id > 0 ? ' <span>↑</span>' : ''}</button>`,
    ).join('');
    document.body.appendChild(pill);
    pill.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLElement>('[data-level]');
      if (!button) return;
      const level = Number(button.dataset.level);
      const portal = bundle.portals.find((row) => row.fromLevel === level || row.toLevel === level);
      if (portal) {
        const at = portal.toLevel === level ? portal.upper : portal.lower;
        teleport(at.x, at.z, level > 0 ? Math.PI : 0, 0.01, level);
      } else {
        setLevel(level);
      }
    });
  }
  function updateLevelPill() {
    pill.querySelectorAll<HTMLElement>('[data-level]').forEach((button) => {
      button.classList.toggle('is-active', Number(button.dataset.level) === currentLevel);
    });
  }
  updateLevelPill();

  // ---------------------------------------------------------------- composer
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const gtao = new GTAOPass(scene, camera, 1, 1);
  gtao.output = GTAOPass.OUTPUT.Default;
  gtao.blendIntensity = 0.78;
  composer.addPass(gtao);

  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.24, 0.55, 1.08);
  composer.addPass(bloom);

  const smaa = new SMAAPass();
  composer.addPass(smaa);

  composer.addPass(new OutputPass());

  const grade = new GradePass();
  composer.addPass(grade);

  let qualityId: QualityId = (params.get('quality') as QualityId) || 'auto';
  if (!['auto', 'high', 'balanced', 'performance'].includes(qualityId)) qualityId = 'auto';
  let settings = QUALITY[qualityId];
  let pixelCap = settings.cap;
  let renderScale = Number(params.get('scale') ?? 1);
  let gtaoEnabled = settings.gtao;
  let adaptive = settings.adaptive && !shot;

  const applySize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, pixelCap) * renderScale;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    grade.resolution = new THREE.Vector2(w * dpr, h * dpr);
    gtao.enabled = gtaoEnabled;
    const gs = 0.55;
    gtao.setSize(Math.max(2, Math.round(w * dpr * gs)), Math.max(2, Math.round(h * dpr * gs)));
  };
  applySize();
  window.addEventListener('resize', applySize);

  const applyQuality = (q: QualityId) => {
    qualityId = q;
    settings = QUALITY[q];
    pixelCap = settings.cap;
    renderScale = settings.scale;
    gtaoEnabled = settings.gtao;
    adaptive = settings.adaptive && !shot;
    bloom.enabled = settings.bloom;
    smaa.enabled = settings.smaa;
    applySize();
    overlay.toast(`Render quality — ${q}`, 1600);
  };
  applyQuality(qualityId);

  // ---------------------------------------------------------------- environment probe
  const captureEnv = () => {
    const cubeTarget = new THREE.WebGLCubeRenderTarget(256, {
      type: THREE.HalfFloatType,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
    });
    const cubeCam = new THREE.CubeCamera(0.1, 90, cubeTarget);
    cubeCam.position.set(entrance?.x ?? 0, 1.8, (entrance?.z ?? bounds.z1) - 3.2);
    cubeCam.update(renderer, scene);
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileCubemapShader();
    const env = pmrem.fromCubemap(cubeTarget.texture);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.68;
    pmrem.dispose();
    cubeTarget.dispose();
  };
  await new Promise((resolve) => setTimeout(resolve, 140));
  captureEnv();

  // ---------------------------------------------------------------- load state
  overlay.setLoading(0.94, 'Polishing the last metre of floor');
  await new Promise((resolve) => setTimeout(resolve, 90));
  overlay.setLoading(1, 'Ready');

  if (shot) {
    document.body.classList.add('shot');
  } else if (embed) {
    mountTwinRoute();
    window.parent.postMessage({ type: 'groceryrun:twin-ready' }, '*');
  } else {
    overlay.showStart();
  }

  const togglePhoto = () => {
    photoMode = !photoMode;
    document.body.classList.toggle('shot', photoMode);
    overlay.setPhotoMode(photoMode);
    if (photoMode) document.exitPointerLock?.();
    else if (hadLock) controller.requestLock();
  };

  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyP' && overlay.isStarted) togglePhoto();
    if (event.code === 'KeyI' && overlay.isStarted) overlay.setStatsVisible(!overlay.statsVisible());
  });

  // ---------------------------------------------------------------- API
  (window as any).__MM = {
    THREE,
    scene,
    renderer,
    camera,
    controller,
    bundle,
    teleport,
    walkPose: (x: number, z: number, yaw: number, pitch: number, baseY: number) => {
      controller.setGuided(true);
      controller.setBaseY(baseY);
      controller.setGuidedPose(x, z, yaw, pitch);
    },
    walkSpeed: (speed: number) => {
      controller.guidedSpeed = Math.max(0, speed);
    },
    endWalk: (level = 0) => {
      controller.setGuided(false);
      setLevel(level);
    },
    setRoute,
    clearRoute,
    setLevel,
    pose: (name: string) => {
      const target = name === 'entrance' ? entrance : bundle.checkouts[0] ?? entrance;
      if (!target) return;
      teleport(target.x, target.z, name === 'entrance' ? 0 : Math.PI, 0.01, target.level ?? startLevel);
    },
    stats: () => ({
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      scale: renderScale,
      quality: qualityId,
    }),
    setQuality: (q: QualityId) => {
      overlay.setQuality(q);
      applyQuality(q);
    },
    ready: true,
  };

  // ---------------------------------------------------------------- loop
  let last = performance.now();
  let statTimer = 0;
  let badWindows = 0;
  const frameIntervals: number[] = [];
  const clock = new THREE.Clock();

  const animate = () => {
    renderer.info.reset();
    const now = performance.now();
    const dtRaw = (now - last) / 1000;
    last = now;
    const dt = Math.min(dtRaw, 0.08);

    const state = controller.update(dt);
    if (overlay.isStarted) overlay.updateDept(zoneLabel(state.zone));
    ambience.update(dt, state);
    grade.uniforms.uTime.value += dt;
    composer.render(dt);

    if (params.get('ray') === '1' && !document.body.dataset.ray) {
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(0, 0), camera);
      const hits = ray.intersectObjects(scene.children, true).slice(0, 5);
      document.body.dataset.ray = JSON.stringify(hits.map((hit) => ({
        d: Number(hit.distance.toFixed(2)),
        p: [hit.point.x, hit.point.y, hit.point.z].map((n) => Number(n.toFixed(2))),
        geo: (hit.object as THREE.Mesh).geometry?.type,
        colour: (hit.object as THREE.Mesh).material instanceof THREE.MeshStandardMaterial
          ? `#${((hit.object as THREE.Mesh).material as THREE.MeshStandardMaterial).color.getHexString()}`
          : null,
      })));
    }

    frameIntervals.push(dtRaw * 1000);
    if (frameIntervals.length > 90) frameIntervals.shift();
    statTimer += dt;
    if (statTimer > 0.5) {
      const recent = frameIntervals.slice(-40);
      const avg = recent.reduce((a, b) => a + b, 0) / Math.max(1, recent.length);
      overlay.updateStats(1000 / avg, avg, renderer.info.render.calls, renderer.info.render.triangles, renderScale, qualityId);
      statTimer = 0;

      if (adaptive && avg > 18.5) {
        badWindows++;
        if (badWindows >= 5 && gtaoEnabled) {
          gtaoEnabled = false;
          applySize();
          overlay.toast('Render quality — adaptive', 1600);
        } else if (badWindows >= 8 && renderScale > 0.7) {
          renderScale = Math.max(0.7, renderScale - 0.08);
          applySize();
        }
      } else {
        badWindows = Math.max(0, badWindows - 1);
      }
    }
    clock.getDelta();
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);

  renderer.render(scene, camera);
  composer.render();

  // ---------------------------------------------------------------- builders
  function elevation(level: number) {
    return elevationOf(level);
  }

  function boundsOf(store: StoreBundle) {
    const levels = store.levels;
    return {
      x0: Math.min(...levels.map((row) => row.outline.x0)),
      x1: Math.max(...levels.map((row) => row.outline.x1)),
      z0: Math.min(...levels.map((row) => row.outline.z0)),
      z1: Math.max(...levels.map((row) => row.outline.z1)),
    };
  }

  function zoneAt(x: number, z: number): string {
    const level = upper && controller.baseY > upper.elevation / 2 ? upper.id : ground.id;
    const hit = bundle.zones.find((zone) => zone.level === level && x >= zone.x0 && x <= zone.x1 && z >= zone.z0 && z <= zone.z1);
    if (hit) return hit.label;
    return levelRows.find((row) => row.id === level)?.label ?? 'Aisles';
  }

  function zoneLabel(zone: string): string {
    return zone;
  }

  function zoneFor(x: number, z: number, level: number): BundleZone | null {
    const zones = bundle.zones.filter((zone) => zone.level === level);
    const hit = zones.find((zone) => x >= zone.x0 && x <= zone.x1 && z >= zone.z0 && z <= zone.z1);
    if (hit) return hit;
    let best: BundleZone | null = null;
    let bestDistance = Infinity;
    for (const zone of zones) {
      const dx = x - (zone.x0 + zone.x1) / 2;
      const dz = z - (zone.z0 + zone.z1) / 2;
      const d = dx * dx + dz * dz;
      if (d < bestDistance) {
        bestDistance = d;
        best = zone;
      }
    }
    return best;
  }

  function categoriesFor(fixture: BundleFixture, level: number): string[] {
    const zone = zoneFor((fixture.x0 + fixture.x1) / 2, (fixture.z0 + fixture.z1) / 2, level);
    const cats = new Set<string>();
    if (zone) {
      for (const category of TONE_CATEGORIES[zone.tone ?? 'aisle'] ?? TONE_CATEGORIES.aisle) cats.add(category);
      const label = `${zone.label} ${(zone.departments ?? []).join(' ')}`.toLowerCase();
      if (/paper|pet/.test(label)) {
        cats.clear();
        ['paper-goods', 'pet', 'household'].forEach((c) => cats.add(c));
      }
      if (/health|beauty|care|pharmacy/.test(label)) {
        cats.clear();
        ['personal-care', 'baby'].forEach((c) => cats.add(c));
      }
      if (/wine|beer|spirit/.test(label)) {
        cats.clear();
        ['beverages'].forEach((c) => cats.add(c));
      }
    }
    if (/frozen/i.test(fixture.label ?? '')) {
      cats.clear();
      cats.add('frozen');
    }
    if (!cats.size) TONE_CATEGORIES.aisle.forEach((c) => cats.add(c));
    return [...cats];
  }

  // ---------------------------------------------------------------- outside
  function buildOutside() {
    const concrete = tex.get('concrete_honed', 'albedo', 7);
    const concreteMat = new THREE.MeshStandardMaterial({
      map: concrete ?? undefined,
      color: concrete ? 0xbcb6a8 : 0x6c6e69,
      roughness: 0.95,
      metalness: 0,
    });
    const sidewalk = new THREE.Mesh(new THREE.PlaneGeometry(74, 42), concreteMat);
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.set(storeCentre.x, -0.035, bounds.z1 + 21);
    scene.add(sidewalk);

    // Honed concrete slabs: expansion joints read as scale from the doors.
    const jointMat = new THREE.MeshStandardMaterial({ color: 0x6b675e, roughness: 1 });
    for (let x = -36; x <= 36; x += 6) {
      const joint = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 42), jointMat);
      joint.rotation.x = -Math.PI / 2;
      joint.position.set(storeCentre.x + x, -0.031, bounds.z1 + 21);
      scene.add(joint);
    }
    for (let z = 4; z <= 40; z += 5.2) {
      const joint = new THREE.Mesh(new THREE.PlaneGeometry(74, 0.035), jointMat);
      joint.rotation.x = -Math.PI / 2;
      joint.position.set(storeCentre.x, -0.031, bounds.z1 + z);
      scene.add(joint);
    }

    const curb = new THREE.Mesh(new THREE.BoxGeometry(74, 0.16, 0.36), new THREE.MeshStandardMaterial({ color: 0xa9a496, roughness: 0.9 }));
    curb.position.set(storeCentre.x, -0.02, bounds.z1 + 0.3);
    scene.add(curb);

    // Planters and bollards outside the glazing.
    const planterMat = new THREE.MeshStandardMaterial({ color: 0x3d4a3a, roughness: 0.88 });
    const shrubMat = new THREE.MeshStandardMaterial({ color: 0x3d6335, roughness: 0.92 });
    for (const x of [storeCentre.x - 6.6, storeCentre.x + 6.6]) {
      const planter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.62, 0.9), planterMat);
      planter.position.set(x, 0.29, bounds.z1 + 2.2);
      scene.add(planter);
      for (let i = 0; i < 8; i++) {
        const shrub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24 + rng() * 0.1, 1), shrubMat);
        shrub.position.set(x - 0.5 + rng() * 1.0, 0.72 + rng() * 0.16, bounds.z1 + 2.05 + rng() * 0.4);
        scene.add(shrub);
      }
    }
    const bollardMat = new THREE.MeshStandardMaterial({ color: 0x2a2e2b, roughness: 0.5, metalness: 0.4 });
    for (let i = -3; i <= 3; i++) {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.86, 12), bollardMat);
      bollard.position.set(storeCentre.x + i * 1.7, 0.43, bounds.z1 + 1.25);
      scene.add(bollard);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 12), new THREE.MeshBasicMaterial({ color: 0xd9a441, toneMapped: false }));
      cap.position.set(bollard.position.x, 0.87, bollard.position.z);
      scene.add(cap);
    }
  }

  // ---------------------------------------------------------------- floors
  function buildFloors() {
    for (const level of levelRows) {
      // The upper deck is built by buildMezzanine, with real stair and lift
      // voids. A second slab here would seal those openings.
      if (level.elevation > 0.5) continue;
      const o = level.outline;
      const w = o.x1 - o.x0;
      const d = o.z1 - o.z0;
      const cx = (o.x0 + o.x1) / 2;
      const cz = (o.z0 + o.z1) / 2;
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(w, level.elevation > 0 ? 0.22 : 0.3, d),
        new THREE.MeshStandardMaterial({ color: 0x2a2b28, roughness: 0.95 }),
      );
      slab.position.set(cx, level.elevation - (level.elevation > 0 ? 0.11 : 0.15), cz);
      scene.add(slab);

      const top = worldUvPlane(w, d, floorMat, cx, level.elevation + (level.elevation > 0 ? 0.004 : 0.003), cz);
      scene.add(top);
    }

    // Polished brass threshold at the doors.
    if (entrance) {
      opaque.box(mats.brass, entrance.x, ground.elevation + 0.014, ground.outline.z1 - 0.3, 4.35, 0.012, 0.045, 0, 0xb08d4e);
    }
  }

  // ---------------------------------------------------------------- walls
  function buildWalls() {
    for (const level of levelRows) {
      const base = level.elevation;
      const height = level.id === ground.id ? wallTop : topCeiling - base;
      for (const wall of level.walls) {
        const w = Math.max(0.08, wall.x1 - wall.x0);
        const d = Math.max(0.08, wall.z1 - wall.z0);
        const cx = (wall.x0 + wall.x1) / 2;
        const cz = (wall.z0 + wall.z1) / 2;
        opaque.box(wallPaint, cx, base + height / 2, cz, w, height, d, 0, 0xf0e8d8);
        opaque.box(creamPaint, cx, base + 0.07, cz, w + 0.025, 0.14, d + 0.025, 0, COLORS.forestDeep);
        if (height > 2.4) {
          opaque.box(mats.oak, cx, base + height - 0.055, cz, w + 0.02, 0.06, d + 0.02, 0, 0x9c7248);
        }
      }
    }

    // Carry the façade over the recessed entrance once the store has a
    // double-height shell, so the mezzanine is not open to the street.
    if (entrance && wallTop > 4) {
      const headerBottom = 3.48;
      opaque.box(
        wallPaint,
        entrance.x,
        (headerBottom + wallTop) / 2,
        ground.outline.z1 + 0.19,
        4.5,
        wallTop - headerBottom,
        0.62,
        0,
        0xf0e8d8,
      );
      opaque.box(mats.oak, entrance.x, headerBottom + 0.02, ground.outline.z1 + 0.51, 4.5, 0.05, 0.02, 0, 0x9c7248);
    }

    // The mezzanine butts into the east and rear walls; trim the open roof
    // edges so the upper volume reads as one built volume.
    if (upper && upperShell) {
      const u = upperShell;
      const o = upper.outline;
      const fascia = 0.34;
      if (u.x0 >= o.x0 - 0.01) {
        opaque.box(mats.walnut, u.x0 + 0.03, topCeiling - fascia / 2 - 0.01, (u.z0 + u.z1) / 2, 0.06, fascia, u.z1 - u.z0, 0, 0x4a3428);
      }
      if (u.z1 <= o.z1 + 0.01) {
        opaque.box(mats.walnut, (u.x0 + u.x1) / 2, topCeiling - fascia / 2 - 0.01, u.z1 - 0.03, u.x1 - u.x0, fascia, 0.06, 0, 0x4a3428);
      }
    }

    // Fluted oak behind the produce run and along the front wall beside it, so
    // the fresh departments read as joinery rather than blank plaster.
    const produceZone = bundle.zones.find((zone) => zone.tone === 'leaf');
    const o = ground.outline;
    if (produceZone) {
      // Perimeter walls are modelled with thickness, so sit the joinery on the
      // inner face rather than at the outline line.
      const innerX0 = ground.walls.find((wall) => wall.x0 <= o.x0 && wall.x1 > o.x0 && wall.z1 - wall.z0 > 2)?.x1 ?? o.x0 + 0.12;
      const innerX1 = ground.walls.find((wall) => wall.x0 < o.x1 && wall.x1 >= o.x1 && wall.z1 - wall.z0 > 2)?.x0 ?? o.x1 - 0.12;
      const innerZ1 = ground.walls.find((wall) => wall.z0 < o.z1 && wall.z1 >= o.z1 && wall.x1 - wall.x0 > 2)?.z0 ?? o.z1 - 0.12;
      const left = Math.abs(produceZone.x0 - o.x0) <= Math.abs(o.x1 - produceZone.x1);
      const x = left ? innerX0 + 0.015 : innerX1 - 0.015;
      const len = Math.max(2.2, Math.min(6.2, produceZone.z1 - produceZone.z0 - 0.8));
      addFlutedWall(
        opaque,
        mats,
        x,
        (produceZone.z0 + produceZone.z1) / 2,
        len,
        2.45,
        left ? Math.PI / 2 : -Math.PI / 2,
        0xd8c0a0,
        COLORS.forestDeep,
      );
      if (produceZone.z1 > o.z1 - 1.2) {
        const frontLen = Math.max(2.4, Math.min(5.4, produceZone.x1 - produceZone.x0 - 1.2));
        addFlutedWall(
          opaque,
          mats,
          (produceZone.x0 + produceZone.x1) / 2,
          innerZ1 - 0.015,
          frontLen,
          2.35,
          Math.PI,
          0xd8c0a0,
          COLORS.forestDeep,
        );
      }
    }
  }

  // ---------------------------------------------------------------- ceiling
  function buildCeilingGrid() {
    const shape = new THREE.Shape();
    const o = ground.outline;
    shape.moveTo(o.x0, -o.z0);
    shape.lineTo(o.x1, -o.z0);
    shape.lineTo(o.x1, -o.z1);
    shape.lineTo(o.x0, -o.z1);
    shape.closePath();
    if (upper) {
      const h = upper.outline;
      const hole = new THREE.Path();
      hole.moveTo(h.x0, -h.z0);
      hole.lineTo(h.x0, -h.z1);
      hole.lineTo(h.x1, -h.z1);
      hole.lineTo(h.x1, -h.z0);
      hole.closePath();
      shape.holes.push(hole);
    }
    const ceiling = new THREE.Mesh(new THREE.ShapeGeometry(shape), ceilingMat);
    ceiling.rotation.x = -Math.PI / 2;
    ceiling.position.y = groundCeiling;
    scene.add(ceiling);

    if (upper) {
      const shell = upperShell ?? upper.outline;
      const top = new THREE.Mesh(new THREE.ShapeGeometry(rectShape(shell)), ceilingMat);
      top.rotation.x = -Math.PI / 2;
      top.position.y = topCeiling;
      scene.add(top);
    }

    // T-bar grid and light troffers.
    const inUpper = (x: number, z: number) => upper
      ? x > upper.outline.x0 - 0.2 && x < upper.outline.x1 + 0.2 && z > upper.outline.z0 - 0.2 && z < upper.outline.z1 + 0.2
      : false;

    // Continuous T-bar runners, split around the mezzanine opening.
    const gy = groundCeiling - 0.034;
    const inset = 0.08;
    const uo = upper?.outline;
    for (let z = o.z0 + 1.2; z < o.z1 - 0.2; z += 1.2) {
      const clipped = upper && z > uo!.z0 && z < uo!.z1;
      if (!clipped) {
        opaque.box(mats.lightFrame, storeCentre.x, gy, z, width - inset * 2, 0.022, 0.035, 0, 0xe7e4dc);
      } else {
        const leftW = uo!.x0 - (o.x0 + inset);
        const rightW = o.x1 - inset - uo!.x1;
        if (leftW > 0.3) opaque.box(mats.lightFrame, (o.x0 + inset + uo!.x0) / 2, gy, z, leftW, 0.022, 0.035, 0, 0xe7e4dc);
        if (rightW > 0.3) opaque.box(mats.lightFrame, (uo!.x1 + o.x1 - inset) / 2, gy, z, rightW, 0.022, 0.035, 0, 0xe7e4dc);
      }
    }
    for (let x = o.x0 + 1.2; x < o.x1 - 0.2; x += 1.2) {
      const clipped = upper && x > uo!.x0 && x < uo!.x1;
      if (!clipped) {
        opaque.box(mats.lightFrame, x, gy, storeCentre.z, 0.035, 0.022, depth - inset * 2, 0, 0xe7e4dc);
      } else {
        const frontD = uo!.z0 - (o.z0 + inset);
        const rearD = o.z1 - inset - uo!.z1;
        if (frontD > 0.3) opaque.box(mats.lightFrame, x, gy, (o.z0 + inset + uo!.z0) / 2, 0.035, 0.022, frontD, 0, 0xe7e4dc);
        if (rearD > 0.3) opaque.box(mats.lightFrame, x, gy, (uo!.z1 + o.z1 - inset) / 2, 0.035, 0.022, rearD, 0, 0xe7e4dc);
      }
    }
    if (upper) {
      const u = upper.outline;
      for (let z = u.z0 + 1.2; z < u.z1 - 0.2; z += 1.2) {
        opaque.box(mats.lightFrame, (u.x0 + u.x1) / 2, topCeiling - 0.034, z, u.x1 - u.x0 - 0.16, 0.022, 0.035, 0, 0xe7e4dc);
      }
      for (let x = u.x0 + 1.2; x < u.x1 - 0.2; x += 1.2) {
        opaque.box(mats.lightFrame, x, topCeiling - 0.034, (u.z0 + u.z1) / 2, 0.035, 0.022, u.z1 - u.z0 - 0.16, 0, 0xe7e4dc);
      }
    }

    let lightIndex = 0;
    for (let x = o.x0 + 1.8; x < o.x1 - 1.2; x += 3.6) {
      for (let z = o.z0 + 1.8; z < o.z1 - 1.2; z += 3.6) {
        if (inUpper(x, z)) continue;
        const long = lightIndex % 2 === 0;
        const w = long ? 1.44 : 0.26;
        const d = long ? 0.26 : 1.44;
        opaque.box(mats.lightFrame, x, groundCeiling - 0.05, z, w + 0.06, 0.04, d + 0.06, 0, 0xe9e7df);
        glow.plane(mats.lightPanel, x, groundCeiling - 0.074, z, w, d, -Math.PI / 2, 0, 0, 0xffffff, true);
        lightIndex++;
      }
    }
    // Two broad warm pools read better than one point light per troffer, and
    // keep the forward renderer's light loop short enough for 60 fps.
    warm(o.x0 + 5.6, groundCeiling - 0.95, (o.z0 + o.z1) / 2, 5.4, 11.5);
    warm(o.x1 - 5.6, groundCeiling - 0.95, (o.z0 + o.z1) / 2, 5.4, 11.5);

    // A short run of troffers keeps the mezzanine from going dark.
    if (upper) {
      const u = upper.outline;
      for (let x = u.x0 + 1.6; x < u.x1 - 1; x += 2.8) {
        for (const z of [u.z0 + 1.5, u.z1 - 1.5]) {
          opaque.box(mats.lightFrame, x, topCeiling - 0.05, z, 1.12, 0.04, 0.3, 0, 0xe9e7df);
          glow.plane(mats.lightPanel, x, topCeiling - 0.074, z, 1.08, 0.26, -Math.PI / 2, 0, 0, 0xffffff, true);
        }
      }
      warm((u.x0 + u.x1) / 2, topCeiling - 0.7, (u.z0 + u.z1) / 2, 3.2, 7.5, 0xffe2ba);
    }

    // Two slim sprinkler lines keep the ceiling from reading as a blank grid.
    for (const z of [storeCentre.z - 3.6, storeCentre.z + 3.6]) {
      opaque.box(mats.darkMetal, storeCentre.x, groundCeiling - 0.07, z, width - 1.8, 0.03, 0.03, 0, 0x74483a);
    }
  }

  // ---------------------------------------------------------------- storefront
  function buildStorefront() {
    const o = ground.outline;
    const gap = 2.2;
    const glassZ = o.z1 - 0.02;
    const doorX = entrance?.x ?? 0;

    // Frame the opening: header, jambs, sliding doors.
    opaque.box(mats.fixturePaint, storeCentre.x, groundCeiling - 0.35, glassZ + 0.1, gap * 2 + 0.3, 0.7, 0.55, 0, COLORS.forest);
    opaque.box(mats.fixturePaint, -gap - 0.08, 1.75, glassZ + 0.08, 0.16, 3.5, 0.5, 0, COLORS.forestDeep);
    opaque.box(mats.fixturePaint, gap + 0.08, 1.75, glassZ + 0.08, 0.16, 3.5, 0.5, 0, COLORS.forestDeep);

    for (let i = 0; i < 3; i++) {
      const w = (gap * 2) / 3;
      glass.plane(mats.glass, -gap + w * (i + 0.5), 1.62, glassZ, w - 0.05, 3.08, 0, 0, 0);
    }
    for (let i = 0; i <= 3; i++) {
      opaque.box(mats.darkMetal, -gap + (i * gap * 2) / 3, 1.62, glassZ, 0.045, 3.14, 0.06, 0, 0x252a25);
    }
    opaque.box(mats.darkMetal, storeCentre.x, 3.18, glassZ, gap * 2, 0.05, 0.06, 0, 0x252a25);
    opaque.box(mats.brass, storeCentre.x, 0.028, glassZ + 0.02, gap * 2, 0.025, 0.12, 0, 0xb08d4e);

    // Automatic sliding door leaves, parked slightly apart.
    for (const side of [-1, 1]) {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 2.36), mats.glass);
      panel.position.set(doorX + side * 0.54, 1.22, glassZ - 0.11);
      panel.renderOrder = 4;
      scene.add(panel);
      opaque.box(mats.darkMetal, doorX + side * 1.06, 1.22, glassZ - 0.11, 0.04, 2.42, 0.05, 0, 0x252a25);
      opaque.box(mats.darkMetal, doorX + side * 0.02, 1.22, glassZ - 0.11, 0.04, 2.42, 0.05, 0, 0x252a25);
    }
    glow.box(mats.caseGlow, doorX, 2.46, glassZ - 0.12, 2.2, 0.018, 0.02, 0, 0xffffff);

    // Interior wordmark and the exterior fascia.
    const mark = wordmark(bundle.name);
    const markMat = new THREE.MeshBasicMaterial({ map: mark, transparent: true, toneMapped: false });
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 0.64), markMat);
    inside.position.set(storeCentre.x, 3.42, glassZ - 0.1);
    inside.rotation.y = Math.PI;
    scene.add(inside);
    const outside = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 0.64), markMat);
    outside.position.set(storeCentre.x, 3.42, o.z1 + 0.34);
    scene.add(outside);

    // Window decal and hours panel.
    const decal = signs.material('window-glass-decal');
    if (decal) signBatch.plane(decal, storeCentre.x - 3.4, 1.72, glassZ - 0.02, 2.6, 1.3, 0, Math.PI, 0);
    const hours = signs.material('window-open-hours');
    if (hours) signBatch.plane(hours, storeCentre.x + 3.6, 1.68, glassZ - 0.02, 0.58, 0.82, 0, Math.PI, 0);

    // Canopy downlights outside.
    for (const x of [-4.8, -2.4, 2.4, 4.8]) {
      glow.box(mats.caseGlow, storeCentre.x + x, 3.06, o.z1 + 0.24, 0.32, 0.02, 0.02, 0, 0xffffff);
      if (Math.abs(x) === 2.4) warm(storeCentre.x + x, 3.0, o.z1 + 0.7, 3.2, 5, 0xffd9a8);
    }

    // A low entrance canopy keeps the vestibule intimate beneath the tall hall.
    // It sits above the interior wordmark, which reads on the wall beneath it.
    opaque.box(creamPaint, storeCentre.x, 3.98, o.z1 - 0.675, 7.4, 0.16, 1.35, 0, 0xefe6d4);
    opaque.box(mats.oak, storeCentre.x, 3.89, o.z1 - 1.35, 7.4, 0.05, 0.05, 0, 0x9c7248);
    for (const x of [-2.3, 0, 2.3]) {
      glow.plane(mats.lightPanel, storeCentre.x + x, 3.895, o.z1 - 0.65, 0.12, 0.9, -Math.PI / 2, 0, 0, 0xffffff, true);
    }
  }

  function buildEntrance() {
    if (!entrance) return;
    const mat = new THREE.Mesh(
      new THREE.PlaneGeometry(2.9, 1.5),
      new THREE.MeshStandardMaterial({
        map: entranceMatTexture(bundle.name),
        roughness: 0.94,
        metalness: 0,
      }),
    );
    mat.rotation.x = -Math.PI / 2;
    mat.position.set(entrance.x, ground.elevation + 0.014, entrance.z - 0.45);
    scene.add(mat);

    // Floor arrows into produce and toward the tills.
    for (const [id, x, z, yaw] of [
      ['floor-arrow-produce-forest', entrance.x - 1.7, entrance.z - 2.1, 0.4],
      ['floor-arrow-checkout-forest', entrance.x + 1.7, entrance.z - 2.4, -0.5],
    ] as const) {
      const material = signs.material(id);
      if (material) signBatch.plane(material, x, ground.elevation + 0.016, z, 1.35, 0.58, -Math.PI / 2, yaw, 0);
    }

    // Trolley bay beside the doors.
    buildTrolleys(entrance.x - 3.6, entrance.z - 0.6, 0);
  }

  // ---------------------------------------------------------------- fixtures
  function buildFixture(fixture: BundleFixture, levelId: number, baseY: number) {
    switch (fixture.kind) {
      case 'gondola':
        buildGondola(fixture, levelId, baseY);
        break;
      case 'wall-case':
        buildCase(fixture, levelId, baseY);
        break;
      case 'table':
        buildTable(fixture, levelId, baseY);
        break;
      case 'counter':
        buildCounter(fixture, levelId, baseY);
        break;
      case 'checkout':
        buildCheckout(fixture, levelId, baseY);
        break;
      case 'block':
        buildBlock(fixture, levelId, baseY);
        break;
      default:
        buildBlock(fixture, levelId, baseY);
    }
  }

  // ---------------------------------------------------------------- gondola
  function buildGondola(fixture: BundleFixture, levelId: number, baseY: number) {
    const x0 = fixture.x0;
    const x1 = fixture.x1;
    const z0 = fixture.z0;
    const z1 = fixture.z1;
    const w = Math.max(0.3, x1 - x0);
    const d = Math.max(0.3, z1 - z0);
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const h = fixture.height ?? 1.62;
    const longZ = d >= w;
    const run0 = longZ ? z0 : x0;
    const run1 = longZ ? z1 : x1;
    const half = (longZ ? w : d) / 2;
    const shelves = h > 1.5 ? [0.3, 0.66, 1.02, 1.38] : [0.28, 0.66, 1.04];
    const top = h;

    // Plinth, back spine, end panels and canopy.
    opaque.box(mats.rubber, cx, baseY + 0.045, cz, w - 0.04, 0.09, d - 0.04, 0, 0x1c1e1b);
    opaque.box(creamPaint, cx, baseY + 0.15, cz, w, 0.3, d, 0, COLORS.forest);
    opaque.box(creamPaint, cx, baseY + h / 2 + 0.04, cz, longZ ? 0.075 : w, h, longZ ? d : 0.075, 0, 0xf3eee3);
    opaque.box(mats.walnut, cx, baseY + h + 0.03, cz, w + 0.04, 0.06, d + 0.04, 0, 0x4a3428);

    for (const side of [-1, 1]) {
      const outer = half * side;
      const shelfDepth = half - 0.05;
      for (const y of shelves) {
        // shelf deck
        if (longZ) {
          opaque.box(mats.oak, cx + side * (0.04 + shelfDepth / 2), baseY + y, cz, shelfDepth, 0.035, d - 0.06, 0, 0xe3cba8);
          opaque.box(mats.darkMetal, cx + side * (half - 0.012), baseY + y - 0.01, cz, 0.026, 0.07, d - 0.05, 0, 0x30332e);
        } else {
          opaque.box(mats.oak, cx, baseY + y, cz + side * (0.04 + shelfDepth / 2), w - 0.06, 0.035, shelfDepth, 0, 0xe3cba8);
          opaque.box(mats.darkMetal, cx, baseY + y - 0.01, cz + side * (half - 0.012), w - 0.05, 0.07, 0.026, 0, 0x30332e);
        }
      }
    }

    // End panels in oak, with a small plinth shadow line.
    for (const end of [run0, run1]) {
      if (longZ) {
        opaque.box(mats.walnut, cx, baseY + h / 2 + 0.05, end + (end === run0 ? 0.03 : -0.03), w + 0.03, h + 0.08, 0.045, 0, 0x4a3428);
      } else {
        opaque.box(mats.walnut, end + (end === run0 ? 0.03 : -0.03), baseY + h / 2 + 0.05, cz, 0.045, h + 0.08, d + 0.03, 0, 0x4a3428);
      }
    }

    // Stock both long faces, leaving the endcap bay clear.
    const cats = categoriesFor(fixture, levelId);
    for (const side of [-1, 1]) {
      for (let s = 0; s < shelves.length; s++) {
        const y = shelves[s];
        const clearance = (s < shelves.length - 1 ? shelves[s + 1] : top) - y - 0.06;
        const front = longZ ? cx + side * (half - 0.015) : cz + side * (half - 0.015);
        stockRun({
          axis: longZ ? 'z' : 'x',
          front,
          start: run0 + 0.08,
          end: run1 - (side > 0 ? 0.56 : 0.08),
          y: baseY + y + 0.02,
          facing: side as 1 | -1,
          categories: cats,
          clearance: Math.max(0.12, clearance),
          rows: 2,
          seed: Math.floor(cx * 13 + cz * 7 + s * 53 + side * 5),
          scale: 1,
        });
      }
    }

    // Top stock: cartons and a folded blanket of colour.
    const cartonMat = [mats.casePrint, mats.casePrintB, mats.casePrintC][Math.floor(rng() * 3)];
    const topY = baseY + top + 0.065;
    if (longZ) {
      for (let z = z0 + 0.35; z < z1 - 0.3; z += 0.52) {
        opaque.box(cartonMat, cx + (rng() - 0.5) * w * 0.35, topY + 0.12, z, 0.34, 0.24, 0.4, (rng() - 0.5) * 0.1, 0xffffff);
      }
    } else {
      for (let x = x0 + 0.35; x < x1 - 0.3; x += 0.52) {
        opaque.box(cartonMat, x, topY + 0.12, cz + (rng() - 0.5) * d * 0.35, 0.4, 0.24, 0.34, (rng() - 0.5) * 0.1, 0xffffff);
      }
    }

    // Open promo bay on the entrance-facing end: four stocked shelves under a
    // departmental header, projecting just far enough to read from the aisle.
    const promo = cats[0] ?? 'snacks';
    const zone = zoneFor(cx, cz, levelId);
    const bayDepth = 0.34;
    const endForward = longZ
      ? (entrance && entrance.z < cz ? -1 : 1)
      : (entrance && entrance.x < cx ? -1 : 1);
    const endCoord = longZ ? (endForward > 0 ? z1 : z0) : (endForward > 0 ? x1 : x0);
    const bayMid = endCoord + endForward * (bayDepth / 2);
    const bayFront = endCoord + endForward * (bayDepth + 0.015);
    const bayY = [0.24, 0.6, 0.96, 1.32];
    const runStart = (longZ ? x0 : z0) + 0.12;
    const runEnd = (longZ ? x1 : z1) - 0.12;
    for (const y of bayY) {
      if (longZ) {
        opaque.box(mats.oak, cx, baseY + y, bayMid, w - 0.14, 0.035, bayDepth, 0, 0xe3cba8);
      } else {
        opaque.box(mats.oak, bayMid, baseY + y, cz, bayDepth, 0.035, d - 0.14, 0, 0xe3cba8);
      }
      stockRun({
        axis: longZ ? 'x' : 'z',
        front: bayFront,
        start: runStart,
        end: runEnd,
        y: baseY + y + 0.02,
        facing: endForward,
        categories: [promo],
        clearance: 0.3,
        rows: 1,
        seed: Math.floor(cx * 11 + cz * 7 + y * 97),
        scale: 0.92,
      });
    }
    // Bay cheeks, canopy and header band.
    if (longZ) {
      for (const side of [-1, 1]) {
        opaque.box(mats.walnut, cx + side * (w / 2 - 0.03), baseY + 0.72, bayMid, 0.05, 1.42, bayDepth, 0, 0x4a3428);
      }
      opaque.box(mats.walnut, cx, baseY + 1.46, bayMid, w, 0.05, bayDepth + 0.02, 0, 0x4a3428);
    } else {
      for (const side of [-1, 1]) {
        opaque.box(mats.walnut, bayMid, baseY + 0.72, cz + side * (d / 2 - 0.03), bayDepth, 1.42, 0.05, 0, 0x4a3428);
      }
      opaque.box(mats.walnut, bayMid, baseY + 1.46, cz, bayDepth + 0.02, 0.05, d, 0, 0x4a3428);
    }
    const header = signTexture({
      title: 'PICKS',
      kicker: zone && !/aisle/i.test(zone.label) ? zone.label.toUpperCase() : 'GROCERYRUN',
      aspect: 3.6,
      bg: '#10382c',
      fg: '#f3eee3',
      accent: '#d9a441',
    });
    const headerMat = new THREE.MeshStandardMaterial({ map: header, roughness: 0.82, emissive: 0xffffff, emissiveMap: header, emissiveIntensity: 0.08 });
    if (longZ) {
      signBatch.plane(headerMat, cx, baseY + 1.58, bayFront + endForward * 0.005, Math.min(w - 0.16, 1.0), 0.24, 0, endForward > 0 ? 0 : Math.PI, 0);
    } else {
      signBatch.plane(headerMat, bayFront + endForward * 0.005, baseY + 1.58, cz, Math.min(d - 0.16, 1.0), 0.24, 0, endForward > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
    }

    // Aisle marker gets added in buildSignage() where the numbering is global.
  }

  // ---------------------------------------------------------------- refrigerated case
  function buildCase(fixture: BundleFixture, levelId: number, baseY: number) {
    const x0 = fixture.x0;
    const x1 = fixture.x1;
    const z0 = fixture.z0;
    const z1 = fixture.z1;
    const w = x1 - x0;
    const d = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const longX = w >= d;
    const h = fixture.height ?? 2.28;
    const run = longX ? w : d;
    const depth = longX ? d : w;
    const zone = zoneFor(cx, cz, levelId);
    const stop = nearestStop(cx, cz, levelId);
    const anchorX = stop ? stop.x : (zone ? (zone.x0 + zone.x1) / 2 : storeCentre.x);
    const anchorZ = stop ? stop.z : (zone ? (zone.z0 + zone.z1) / 2 : storeCentre.z);
    const facingAxis = longX ? Math.sign(anchorZ - cz) || 1 : Math.sign(anchorX - cx) || 1;
    const front = longX
      ? (facingAxis > 0 ? z1 : z0)
      : (facingAxis > 0 ? x1 : x0);
    const back = longX
      ? (facingAxis > 0 ? z0 : z1)
      : (facingAxis > 0 ? x0 : x1);
    const run0 = longX ? x0 : z0;
    const run1 = longX ? x1 : z1;
    const midNormal = (front + back) / 2;
    const categories = categoriesFor(fixture, levelId);
    const tone = zone?.tone ?? 'aisle';
    const isBakery = tone === 'wheat' || /bakery|bread/i.test(fixture.label ?? '');
    const isProduce = tone === 'leaf' || /produce|fruit|veg/i.test(fixture.label ?? '');
    const shelfYs = h > 2.1 ? [0.36, 0.76, 1.16, 1.56, 1.9] : [0.32, 0.76, 1.2];

    // Carcass.
    opaque.box(mats.rubber, longX ? cx : midNormal, baseY + 0.065, longX ? midNormal : cz, longX ? w : depth, 0.13, longX ? depth : d, 0, 0x191b19);
    for (const y of [0.12, h - 0.04]) {
      opaque.box(creamPaint, longX ? cx : midNormal, baseY + y, longX ? midNormal : cz, longX ? w : depth, 0.08, longX ? depth : d, 0, COLORS.forest);
    }
    // end panels
    if (longX) {
      for (const x of [x0 + 0.02, x1 - 0.02]) {
        opaque.box(creamPaint, x, baseY + h / 2, midNormal, 0.04, h, depth, 0, COLORS.forest);
      }
    } else {
      for (const z of [z0 + 0.02, z1 - 0.02]) {
        opaque.box(creamPaint, midNormal, baseY + h / 2, z, depth, h, 0.04, 0, COLORS.forest);
      }
    }
    // back panel + liner
    if (longX) {
      opaque.box(creamPaint, cx, baseY + h / 2, back + (facingAxis > 0 ? 0.02 : -0.02), w, h, 0.04, 0, COLORS.forest);
      opaque.box(mats.caseInterior, cx, baseY + h / 2 - 0.05, back + facingAxis * 0.07, w - 0.1, h - 0.4, 0.05, 0, 0xf3efe3);
    } else {
      opaque.box(creamPaint, back + (facingAxis > 0 ? 0.02 : -0.02), baseY + h / 2, cz, 0.04, h, d, 0, COLORS.forest);
      opaque.box(mats.caseInterior, back + facingAxis * 0.07, baseY + h / 2 - 0.05, cz, 0.05, h - 0.4, d - 0.1, 0, 0xf3efe3);
    }

    // Shelves + LED lines.
    for (const y of shelfYs) {
      if (longX) {
        opaque.box(mats.stainless, cx, baseY + y, midNormal + facingAxis * 0.04, w - 0.14, 0.016, depth - 0.2, 0, 0xd8dad9);
        glow.box(mats.caseGlow, cx, baseY + y - 0.012, front - facingAxis * 0.08, w - 0.16, 0.012, 0.015, 0, 0xfff6e6);
      } else {
        opaque.box(mats.stainless, midNormal + facingAxis * 0.04, baseY + y, cz, depth - 0.2, 0.016, d - 0.14, 0, 0xd8dad9);
        glow.box(mats.caseGlow, front - facingAxis * 0.08, baseY + y - 0.012, cz, 0.015, 0.012, d - 0.16, 0, 0xfff6e6);
      }
    }
    // interior side walls
    if (longX) {
      for (const x of [x0 + 0.08, x1 - 0.08]) {
        opaque.box(mats.caseInterior, x, baseY + h / 2 - 0.05, midNormal, 0.03, h - 0.4, depth - 0.1, 0, 0xf3efe3);
      }
    } else {
      for (const z of [z0 + 0.08, z1 - 0.08]) {
        opaque.box(mats.caseInterior, midNormal, baseY + h / 2 - 0.05, z, depth - 0.1, h - 0.4, 0.03, 0, 0xf3efe3);
      }
    }

    // Glass doors with frames.
    const doors = Math.max(2, Math.round(run / 1.15));
    for (let i = 0; i < doors; i++) {
      const t = run0 + ((i + 0.5) / doors) * (run1 - run0);
      const pw = (run - 0.1) / doors;
      if (longX) {
        glass.plane(mats.glass, t, baseY + h / 2, front, pw - 0.05, h - 0.14, 0, 0, 0);
        opaque.box(mats.darkMetal, t, baseY + h / 2, front + facingAxis * 0.005, 0.028, h - 0.06, 0.035, 0, 0x22251f);
      } else {
        glass.plane(mats.glass, front, baseY + h / 2, t, pw - 0.05, h - 0.14, 0, Math.PI / 2, 0);
        opaque.box(mats.darkMetal, front + facingAxis * 0.005, baseY + h / 2, t, 0.035, h - 0.06, 0.028, 0, 0x22251f);
      }
      if (longX) {
        opaque.box(mats.darkMetal, t - pw / 2 + 0.02, baseY + h / 2, front, 0.03, h - 0.06, 0.035, 0, 0x22251f);
        opaque.box(mats.darkMetal, t + pw / 2 - 0.02, baseY + h / 2, front, 0.03, h - 0.06, 0.035, 0, 0x22251f);
      } else {
        opaque.box(mats.darkMetal, front, baseY + h / 2, t - pw / 2 + 0.02, 0.035, h - 0.06, 0.03, 0, 0x22251f);
        opaque.box(mats.darkMetal, front, baseY + h / 2, t + pw / 2 - 0.02, 0.035, h - 0.06, 0.03, 0, 0x22251f);
      }
    }
    // Fascia band and real department art.
    opaque.box(creamPaint, longX ? cx : front + facingAxis * 0.12, baseY + h - 0.12, longX ? front + facingAxis * 0.12 : cz, longX ? w : 0.06, 0.42, longX ? 0.06 : d, 0, 0x1b4939);
    if (longX) {
      opaque.box(mats.oak, cx, baseY + h - 0.335, front + facingAxis * 0.135, w, 0.025, 0.012, 0, 0xc9a06c);
    } else {
      opaque.box(mats.oak, front + facingAxis * 0.135, baseY + h - 0.335, cz, 0.012, 0.025, d, 0, 0xc9a06c);
    }
    const signId = signForZone(zone) ?? 'dept-pantry';
    mountSign(signId, Math.min(run - 0.3, 3.2), Math.min(run - 0.3, 3.2) * (1200 / 3200), longX ? cx : front + facingAxis * 0.16, baseY + h - 0.12, longX ? front + facingAxis * 0.16 : cz, longX ? (facingAxis > 0 ? 0 : Math.PI) : (facingAxis > 0 ? Math.PI / 2 : -Math.PI / 2));

    // Stock the shelves.
    if (isBakery) {
      for (let s = 1; s < shelfYs.length; s++) {
        const y = baseY + shelfYs[s] + 0.02;
        stockBread({
          axis: longX ? 'x' : 'z',
          front: front - facingAxis * 0.02,
          start: run0 + 0.1,
          end: run1 - 0.1,
          y,
          facing: facingAxis as 1 | -1,
          seed: 600 + s * 41,
          rows: 2,
        });
      }
    } else if (isProduce) {
      for (let s = 0; s < shelfYs.length; s++) {
        const y = baseY + shelfYs[s] + 0.02;
        stockProduce({
          axis: longX ? 'x' : 'z',
          front: front - facingAxis * 0.12,
          start: run0 + 0.14,
          end: run1 - 0.14,
          y,
          facing: facingAxis as 1 | -1,
          seed: 700 + s * 37,
          baskets: true,
        });
      }
    } else {
      for (let s = 0; s < shelfYs.length; s++) {
        const y = baseY + shelfYs[s] + 0.02;
        const clearance = (s < shelfYs.length - 1 ? shelfYs[s + 1] : h - 0.4) - shelfYs[s] - 0.05;
        stockRun({
          axis: longX ? 'x' : 'z',
          front: front - facingAxis * 0.02,
          start: run0 + 0.1,
          end: run1 - 0.1,
          y,
          facing: facingAxis as 1 | -1,
          categories,
          clearance: Math.max(0.14, clearance),
          rows: 2,
          seed: 300 + s * 61 + Math.floor(cx * 5 + cz * 3),
          scale: 1,
        });
      }
    }

    // Refrigeration badge.
    const badge = signTexture({ title: tone === 'frost' ? 'FROZEN' : 'CHILLED', kicker: 'MERIDIAN', aspect: 3.2, bg: '#f3eee3', fg: '#10382c', accent: '#c0603c' });
    const badgeMat = new THREE.MeshStandardMaterial({ map: badge, roughness: 0.8 });
    if (longX) signBatch.plane(badgeMat, cx + run * 0.32, baseY + 0.3, front + facingAxis * 0.02, 0.38, 0.12, 0, facingAxis > 0 ? 0 : Math.PI, 0);
    else signBatch.plane(badgeMat, front + facingAxis * 0.02, baseY + 0.3, cz + run * 0.32, 0.38, 0.12, 0, facingAxis > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
  }

  // ---------------------------------------------------------------- produce / floral tables
  function buildTable(fixture: BundleFixture, levelId: number, baseY: number) {
    const x0 = fixture.x0;
    const x1 = fixture.x1;
    const z0 = fixture.z0;
    const z1 = fixture.z1;
    const w = x1 - x0;
    const d = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const label = (fixture.label ?? '').toLowerCase();
    const floral = /floral|flower/i.test(label);

    // Warm oak produce table with a fluted skirt and three stepped decks.
    opaque.box(mats.rubber, cx, baseY + 0.035, cz, w - 0.12, 0.07, d - 0.12, 0, 0x1b1d1a);
    opaque.box(creamPaint, cx, baseY + 0.29, cz, w, 0.46, d, 0, COLORS.forest);
    opaque.box(mats.walnut, cx, baseY + 0.055, cz, w + 0.02, 0.05, d + 0.02, 0, 0x3d2c21);
    opaque.box(mats.oak, cx, baseY + 0.53, cz, w + 0.1, 0.055, d + 0.1, 0, 0xffffff);
    for (let i = 0; i < Math.floor(w / 0.16); i++) {
      opaque.box(mats.oak, x0 + 0.08 + i * 0.16, baseY + 0.3, z1 - 0.01, 0.085, 0.4, 0.018, 0, 0xd8c0a0);
    }
    opaque.box(creamPaint, cx, baseY + 0.565, cz, w, 0.04, d, 0, COLORS.forestDeep);

    const stepW = w / 3;
    const decks = [
      { x: cx - stepW, y: 0.615 },
      { x: cx, y: 0.695 },
      { x: cx + stepW, y: 0.615 },
    ];
    for (const deck of decks) {
      opaque.box(mats.oak, deck.x, baseY + deck.y, cz, stepW - 0.05, 0.045, d - 0.16, 0, 0xffffff);
    }


    if (floral) {
      buildFlowers(cx, cz, w, d, baseY);
      return;
    }

    const kinds = PRODUCE_KINDS;
    const rows = Math.max(2, Math.round((d - 0.3) / 0.4));
    for (let deckIndex = 0; deckIndex < decks.length; deckIndex++) {
      const deck = decks[deckIndex];
      for (let row = 0; row < rows; row++) {
        const z = cz - (d - 0.36) / 2 + (row + 0.5) * ((d - 0.36) / rows);
        const kindIndex = (deckIndex * 2 + row + Math.floor(rng() * 3)) % kinds.length;
        addProduceCrate(deck.x, baseY + deck.y + 0.02, z, 0, 0.62, 0.34, kinds[kindIndex], rng);
      }
    }

    // A chalk price card on the end of each deck.
    for (const deck of decks) {
      const tex = signTexture({
        title: floral ? 'BLOOMS' : ['HONEY', 'NAVEL', 'GREENS'][decks.indexOf(deck) % 3],
        kicker: floral ? 'BUNCHED DAILY' : '$3.99 / lb',
        aspect: 2.2,
        bg: '#f3eee3',
        fg: '#10382c',
        accent: '#c0603c',
        serif: true,
      });
      const card = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.86 });
      signBatch.plane(card, deck.x, baseY + deck.y + 0.19, z0 + 0.24, 0.34, 0.155, 0.22, 0, 0);
    }
  }

  function buildFlowers(cx: number, cz: number, w: number, d: number, baseY: number) {
    const buckets = Math.max(3, Math.floor(w / 0.5));
    const colors = ['#d98d72', '#e3c557', '#c78fa1', '#f3eee3', '#c0603c'];
    for (let i = 0; i < buckets; i++) {
      const x = cx - w / 2 + (i + 0.5) * (w / buckets);
      const z = cz + (i % 2 === 0 ? -d * 0.12 : d * 0.12);
      opaque.cylinder(mats.stainless, x, baseY + 0.82, z, 0.17, 0.14, 0.34, 12, 0xc5c8c7);
      opaque.cylinder(mats.rubber, x, baseY + 0.78, z, 0.16, 0.15, 0.3, 12, 0x2a2b28);
      for (let s = 0; s < 12; s++) {
        const yaw = rng() * Math.PI * 2;
        const lean = 0.06 + rng() * 0.1;
        const px = x + Math.cos(yaw) * lean;
        const pz = z + Math.sin(yaw) * lean;
        opaque.cylinder(stemMat, px, baseY + 0.98 + rng() * 0.18, pz, 0.006, 0.006, 0.34, 5, 0x4c6d3a);
        fruit.add(px + (rng() - 0.5) * 0.05, baseY + 1.22 + rng() * 0.14, pz + (rng() - 0.5) * 0.05, 0.07, 0.055, 0.07, rng() * Math.PI, colors[(i + s) % colors.length]);
      }
      // wrapped paper cone
      opaque.cylinder(mats.paper, x, baseY + 0.66, z, 0.2, 0.14, 0.18, 12, 0xf2ede1);
    }
  }

  // ---------------------------------------------------------------- service counters
  function buildCounter(fixture: BundleFixture, levelId: number, baseY: number) {
    const x0 = fixture.x0;
    const x1 = fixture.x1;
    const z0 = fixture.z0;
    const z1 = fixture.z1;
    const w = x1 - x0;
    const d = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const label = fixture.label ?? '';
    const h = fixture.height ?? 0.94;
    const zone = zoneFor(cx, cz, levelId);
    const tone = zone?.tone ?? 'aisle';
    const isBakery = /bakery/i.test(label);
    const isDeli = /deli|cheese/i.test(label);
    const isMeat = /meat|fish/i.test(label);
    const isService = /service|pharmacy|desk/i.test(label) || /service|pharmacy/i.test(fixture.id);

    // Counter body, quartz top, oak reveal.
    opaque.box(mats.rubber, cx, baseY + 0.05, cz, w - 0.08, 0.1, d - 0.08, 0, 0x1d201d);
    opaque.box(creamPaint, cx, baseY + 0.05 + (h - 0.15) / 2, cz, w, h - 0.15, d, 0, COLORS.forest);
    opaque.box(mats.quartz, cx, baseY + h - 0.025, cz, w + 0.04, 0.05, d + 0.04, 0, 0xf1ede6);
    opaque.box(mats.darkMetal, cx, baseY + h - 0.055, cz, w + 0.005, 0.012, d + 0.005, 0, 0x6b6a63);
    opaque.box(mats.oak, cx, baseY + h - 0.1, cz, w + 0.01, 0.04, d + 0.01, 0, 0xc9a06c);

    if (isBakery) {
      buildDisplayCase(cx, cz, w - 0.2, d - 0.16, baseY + h, 'bread');
      mountWallSign('menu-bread', Math.min(2.6, w * 0.42), Math.min(2.6, w * 0.42) * (2000 / 3200), cx, baseY + 2.45, z1 + 0.01, 0);
    } else if (isDeli || isMeat) {
      buildDisplayCase(cx, cz, w - 0.2, d - 0.16, baseY + h, 'deli');
      mountWallSign(isMeat ? 'menu-meat' : 'menu-deli', Math.min(2.4, w * 0.4), Math.min(2.4, w * 0.4) * (2000 / 3200), cx, baseY + 2.45, z0 - 0.01, Math.PI);
    } else if (isService) {
      // Pharmacy / service desk: monitor, receipt printer, leaflet stand.
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.22), new THREE.MeshBasicMaterial({ color: 0xdfe9e4, toneMapped: false }));
      screen.position.set(cx - 0.2, baseY + h + 0.2, cz);
      screen.rotation.x = -0.18;
      scene.add(screen);
      opaque.box(mats.darkMetal, cx - 0.2, baseY + h + 0.1, cz - 0.02, 0.36, 0.22, 0.05, 0, 0x22251f);
      opaque.box(mats.darkMetal, cx + 0.28, baseY + h + 0.07, cz + 0.06, 0.26, 0.14, 0.2, 0, 0x2c2f2a);
      const labelMat = signTexture({ title: 'CUSTOMER SERVICE', kicker: 'GROCERYRUN', aspect: 3.4, bg: '#10382c', fg: '#f3eee3', accent: '#d9a441' });
      signBatch.plane(new THREE.MeshStandardMaterial({ map: labelMat, roughness: 0.8 }), cx, baseY + h + 0.55, cz - d / 2 + 0.02, Math.min(1.8, w * 0.7), 0.24, 0, Math.PI, 0);
    }

    // A small department card on the counter face.
    const dept = isBakery ? 'dept-bakery' : isDeli ? 'dept-deli' : isMeat ? 'dept-meat-seafood' : isService ? 'dept-pharmacy' : null;
    if (dept) mountSign(dept, Math.min(w - 0.3, 1.6), Math.min(w - 0.3, 1.6) * (1200 / 3200), cx, baseY + 0.62, z1 + 0.012, 0);
  }

  function buildDisplayCase(cx: number, cz: number, w: number, d: number, y: number, fill: 'bread' | 'deli') {
    // Glass pastry / deli case sitting on the counter.
    const baseH = 0.08;
    const h = 0.64;
    opaque.box(mats.stainless, cx, y + baseH / 2, cz, w, baseH, d, 0, 0xc9cdcd);
    opaque.box(mats.darkMetal, cx, y + baseH + 0.008, cz, w, 0.016, d, 0, 0x2b2e28);
    glass.plane(mats.glass, cx, y + baseH + h / 2, cz + d / 2, w, h, 0, 0, 0);
    glass.plane(mats.glass, cx, y + baseH + h / 2, cz - d / 2, w, h, 0, Math.PI, 0);
    glass.plane(mats.glass, cx - w / 2, y + baseH + h / 2, cz, d, h, 0, -Math.PI / 2, 0);
    glass.plane(mats.glass, cx + w / 2, y + baseH + h / 2, cz, d, h, 0, Math.PI / 2, 0);
    glass.plane(mats.glass, cx, y + baseH + h, cz, w, d, -Math.PI / 2, 0, 0);
    for (const yy of [y + baseH + 0.24, y + baseH + 0.44]) {
      opaque.box(mats.stainless, cx, yy, cz, w - 0.06, 0.012, d - 0.06, 0, 0xd8dad9);
    }
    for (const side of [-1, 1]) {
      opaque.box(mats.brass, cx, y + baseH + h, cz + side * (d / 2), w + 0.02, 0.018, 0.018, 0, 0xb08d4e);
    }

    if (fill === 'bread') {
      for (const yy of [y + baseH + 0.03, y + baseH + 0.26, y + baseH + 0.46]) {
        stockBread({
          axis: 'x',
          front: cz + d / 2 - 0.1,
          start: cx - w / 2 + 0.12,
          end: cx + w / 2 - 0.12,
          y: yy,
          facing: 1,
          seed: Math.floor(yy * 1000),
          rows: 1,
          scale: 0.9,
        });
      }
    } else {
      const trays = Math.max(3, Math.floor(w / 0.58));
      for (let i = 0; i < trays; i++) {
        const x = cx - w / 2 + (i + 0.5) * (w / trays);
        for (const [yy, row] of [[y + baseH + 0.03, 0], [y + baseH + 0.26, 1]] as const) {
          opaque.box(trayMat, x, yy + 0.015, cz + (row ? -0.05 : 0.08), w / trays - 0.08, 0.03, d - 0.2, 0, 0xe9e5db);
          opaque.box(contentMats[(i + row) % contentMats.length], x, yy + 0.075, cz + (row ? -0.05 : 0.08), w / trays - 0.14, 0.09, d - 0.28, 0, 0xffffff);
        }
      }
    }
  }

  // ---------------------------------------------------------------- checkout
  function buildCheckout(fixture: BundleFixture, levelId: number, baseY: number) {
    const x0 = fixture.x0;
    const x1 = fixture.x1;
    const z0 = fixture.z0;
    const z1 = fixture.z1;
    const w = x1 - x0;
    const d = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const self = /^self/.test(fixture.id) || /self/i.test(fixture.label ?? '');
    const lane = laneLabel(fixture);

    // Cream cabinet with a forest kick, oak cap and a quartz till deck. The
    // customer side faces +z (the exit), the belt runs toward the aisle.
    opaque.box(mats.rubber, cx, baseY + 0.045, cz, w - 0.05, 0.09, d - 0.05, 0, 0x1b1d1a);
    opaque.box(creamPaint, cx, baseY + 0.48, cz, w - 0.05, 0.86, d - 0.02, 0, 0xf1ece2);
    opaque.box(creamPaint, cx, baseY + 0.14, z1 + 0.005, w - 0.06, 0.18, 0.022, 0, COLORS.forest);
    opaque.box(mats.oak, cx, baseY + 0.9, z1 + 0.008, w - 0.04, 0.024, 0.012, 0, 0xe8d6bd);
    opaque.box(mats.stainless, cx, baseY + 0.925, cz - d * 0.16, w + 0.02, 0.04, d * 0.62, 0, 0xc9cdcd);
    opaque.box(mats.quartz, cx, baseY + 0.928, cz + d * 0.3, w + 0.03, 0.045, d * 0.4, 0, 0xf1ede6);
    opaque.box(mats.oak, cx, baseY + 0.9, cz + d * 0.3, w + 0.02, 0.02, d * 0.38, 0, 0xc9a06c);

    // Routed joinery and a brass ticket on the customer face.
    for (const y of [baseY + 0.56, baseY + 0.74]) {
      opaque.box(mats.oak, cx, y, z1 - 0.005, w - 0.2, 0.018, 0.009, 0, 0xd9c7a4);
    }
    for (const side of [-1, 1]) {
      opaque.box(mats.oak, cx + side * (w / 2 - 0.11), baseY + 0.65, z1 - 0.005, 0.018, 0.14, 0.009, 0, 0xd9c7a4);
    }
    opaque.box(mats.brass, cx, baseY + 0.08, z1 + 0.001, 0.22, 0.04, 0.012, 0, 0xb08d4e);

    // Conveyor well with slats, rails and rollers.
    const beltW = w * 0.52;
    const beltD = d * 0.66;
    const beltZ = cz - d * 0.14;
    opaque.box(mats.darkMetal, cx, baseY + 0.955, beltZ, beltW, 0.05, beltD, 0, 0x33362f);
    opaque.box(mats.rubber, cx, baseY + 0.982, beltZ, beltW - 0.07, 0.018, beltD - 0.06, 0, 0x232621);
    for (let i = 0; i < 11; i++) {
      opaque.box(mats.darkMetal, cx, baseY + 0.993, beltZ - beltD / 2 + 0.06 + (i * (beltD - 0.12)) / 10, beltW - 0.1, 0.006, 0.03, 0, 0x454842);
    }
    for (const side of [-1, 1]) {
      opaque.box(mats.stainless, cx + (side * beltW) / 2, baseY + 1.0, beltZ, 0.03, 0.05, beltD + 0.02, 0, 0xc9cdcd);
      for (let i = 0; i < 4; i++) {
        opaque.cylinder(mats.stainless, cx + (side * beltW) / 2, baseY + 0.98, beltZ - beltD / 2 + (i + 0.5) * (beltD / 4), 0.017, 0.017, 0.03, 8, 0xc9cdcd, 0, false);
      }
    }

    // Scanner bed, register screen, keyboard and receipt printer.
    const scanX = cx + w * 0.02;
    opaque.box(mats.darkMetal, scanX, baseY + 0.995, beltZ + beltD / 2 - 0.12, 0.3, 0.05, 0.28, 0, 0x1c201c);
    glow.box(mats.caseGlow, scanX, baseY + 1.025, beltZ + beltD / 2 - 0.14, 0.18, 0.005, 0.006, 0, 0xff4a3a);
    const monitorX = cx + w * 0.3;
    opaque.cylinder(mats.darkMetal, monitorX, baseY + 1.12, cz - d * 0.28, 0.02, 0.02, 0.36, 8, 0x2a2d28);
    opaque.box(mats.darkMetal, monitorX, baseY + 1.26, cz - d * 0.28, 0.34, 0.24, 0.05, 0, 0x252723);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.18), new THREE.MeshBasicMaterial({ color: 0xcfe3d8, toneMapped: false }));
    screen.position.set(monitorX, baseY + 1.26, cz - d * 0.28 - 0.026);
    screen.rotation.y = Math.PI;
    scene.add(screen);
    opaque.box(mats.darkMetal, monitorX - 0.2, baseY + 0.98, beltZ - 0.02, 0.24, 0.02, 0.12, 0, 0x2c2e2a);
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 5; col++) {
        opaque.box(mats.paper, monitorX - 0.29 + col * 0.034, baseY + 0.993 + row * 0.024, beltZ - 0.06, 0.024, 0.006, 0.018, 0, 0xd8d5c9);
      }
    }

    // Customer-facing card reader on the packing end.
    const readerX = cx + w * 0.32;
    opaque.box(mats.darkMetal, readerX, baseY + 1.04, cz + d * 0.3, 0.1, 0.16, 0.08, 0, 0x22251f);
    const readerScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.05), new THREE.MeshBasicMaterial({ color: 0x9fd8c0, toneMapped: false }));
    readerScreen.position.set(readerX, baseY + 1.08, cz + d * 0.3 + 0.041);
    scene.add(readerScreen);

    // Paper bags and a bag stand on the packing shelf.
    for (let i = 0; i < 3; i++) {
      opaque.box(mats.paper, cx + (i - 1) * 0.17, baseY + 1.06, cz + d * 0.32, 0.16, 0.22, 0.1, 0.04, 0xe3d3b4);
      opaque.box(mats.paper, cx + (i - 1) * 0.17, baseY + 1.17, cz + d * 0.32, 0.16, 0.022, 0.105, 0.04, 0xcbb894);
    }
    opaque.box(mats.darkMetal, cx - 0.28, baseY + 1.1, cz + d * 0.28, 0.02, 0.42, 0.02, 0, 0x353834);
    opaque.box(mats.darkMetal, cx - 0.28, baseY + 1.32, cz + d * 0.28, 0.22, 0.02, 0.02, 0, 0x353834);

    // Lane number blade on a pole.
    const poleX = cx - w * 0.36;
    opaque.cylinder(mats.darkMetal, poleX, baseY + 1.2, cz - d * 0.2, 0.022, 0.022, 2.4, 8, 0x2a2d28);
    const laneNumber = lane.match(/\d+/)?.[0] ?? lane;
    const laneTex = laneBladeTexture(laneNumber, self);
    const laneMat = new THREE.MeshStandardMaterial({ map: laneTex, roughness: 0.8, emissive: 0xffffff, emissiveMap: laneTex, emissiveIntensity: 0.08 });
    signBatch.plane(laneMat, poleX, baseY + 2.22, cz - d * 0.2, 0.62, 0.31, 0, 0, 0, 0xffffff, true);
    glow.box(mats.caseGlow, poleX, baseY + 2.4, cz - d * 0.2, 0.2, 0.02, 0.03, 0, 0xffffff);

    // Impulse rack at the exit end, stocked with small confectionery.
    const rackX = self ? cx - w * 0.42 : cx - w * 0.4;
    for (const side of [-1, 1]) {
      opaque.box(mats.darkMetal, rackX + side * 0.13, baseY + 0.45, cz + d * 0.3, 0.02, 0.7, 0.18, 0, 0x2a2d28);
    }
    for (const y of [0.22, 0.44, 0.66]) {
      opaque.box(mats.darkMetal, rackX, baseY + y, cz + d * 0.3, 0.24, 0.018, 0.18, 0, 0x2a2d28);
      stockRun({
        axis: 'x',
        front: cz + d * 0.39,
        start: rackX - 0.11,
        end: rackX + 0.11,
        y: baseY + y + 0.012,
        facing: 1,
        categories: ['candy', 'snacks'],
        clearance: 0.17,
        rows: 0,
        seed: Math.floor(rackX * 100 + y * 1000),
        scale: 0.85,
      });
    }
  }

  // ---------------------------------------------------------------- blocks
  function buildBlock(fixture: BundleFixture, levelId: number, baseY: number) {
    const x0 = fixture.x0;
    const x1 = fixture.x1;
    const z0 = fixture.z0;
    const z1 = fixture.z1;
    const w = x1 - x0;
    const d = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    const label = `${fixture.id} ${fixture.label ?? ''}`.toLowerCase();

    if (/cart|trolley/.test(label)) {
      buildTrolleys(cx, cz, baseY, Math.max(2, Math.floor(w / 0.32)));
      return;
    }
    if (/basket/.test(label)) {
      for (let i = 0; i < 3; i++) {
        for (let stack = 0; stack < 5; stack++) {
          opaque.box(mats.fixturePaint, cx - w * 0.28 + i * w * 0.28, baseY + 0.16 + stack * 0.07, cz, w * 0.24, 0.055, d * 0.7, 0, COLORS.forest);
        }
      }
      return;
    }

    // Generic block: low plinth with a top.
    opaque.box(creamPaint, cx, baseY + 0.45, cz, w, 0.9, d, 0, COLORS.forest);
    opaque.box(mats.oak, cx, baseY + 0.92, cz, w + 0.04, 0.05, d + 0.04, 0, 0xc9a06c);
  }

  function buildTrolleys(cx: number, cz: number, baseY: number, count = 6) {
    const cartMat = new THREE.MeshStandardMaterial({ color: 0x8a908c, roughness: 0.36, metalness: 0.72 });
    const basketMat = new THREE.MeshStandardMaterial({ color: 0x2f463c, roughness: 0.62, metalness: 0.1 });
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * 0.24;
      const x = cx + offset;
      // basket
      opaque.box(basketMat, x, baseY + 0.72, cz, 0.46, 0.24, 0.32, 0, 0x2f463c);
      opaque.box(cartMat, x, baseY + 0.58, cz, 0.5, 0.03, 0.36, 0, 0x8a908c);
      //
      // frame and wheels
      opaque.box(cartMat, x, baseY + 0.38, cz, 0.42, 0.03, 0.3, 0, 0x8a908c);
      opaque.box(cartMat, x, baseY + 0.52, cz - 0.16, 0.46, 0.3, 0.018, 0, 0x8a908c);
      opaque.cylinder(cartMat, x - 0.18, baseY + 0.43, cz - 0.12, 0.012, 0.012, 0.34, 6, 0x8a908c);
      opaque.cylinder(cartMat, x + 0.18, baseY + 0.43, cz - 0.12, 0.012, 0.012, 0.34, 6, 0x8a908c);
      for (const wx of [-1, 1]) {
        for (const wz of [-1, 1]) {
          opaque.cylinder(mats.rubber, x + wx * 0.17, baseY + 0.07, cz + wz * 0.12, 0.035, 0.035, 0.035, 8, 0x232423, 0, false);
        }
      }
      // handle
      opaque.cylinder(cartMat, x, baseY + 0.98, cz - 0.18, 0.018, 0.018, 0.4, 6, 0x8a908c);
      opaque.cylinder(cartMat, x, baseY + 0.98, cz + 0.18, 0.018, 0.018, 0.4, 6, 0x8a908c);
      opaque.box(mats.rubber, x, baseY + 1.16, cz, 0.46, 0.035, 0.04, 0, 0x232423);
    }
  }

  // ---------------------------------------------------------------- portals
  function buildPortal(portal: BundlePortal) {
    const fromY = elevation(portal.fromLevel);
    const toY = elevation(portal.toLevel);
    if (portal.kind === 'lift') buildLift(portal, fromY, toY);
    else buildStairs(portal, fromY, toY);
  }

  function buildLift(portal: BundlePortal, fromY: number, toY: number) {
    const hole = upper?.fixtures.find((fixture) => fixture.kind === 'portal' && fixture.id.replace(/^m-/, '') === portal.id.replace(/-core$/, ''));
    const rect = hole ?? (ground.fixtures.find((fixture) => fixture.kind === 'portal' && fixture.label?.toLowerCase().includes('lift')) as BundleFixture | undefined);
    if (!rect) return;
    const w = rect.x1 - rect.x0;
    const d = rect.z1 - rect.z0;
    const cx = (rect.x0 + rect.x1) / 2;
    const cz = (rect.z0 + rect.z1) / 2;
    const height = topCeiling - 0.2;

    opaque.box(creamPaint, cx, height / 2, cz, w + 0.14, height, d + 0.14, 0, 0xe8e0d2);
    // brushed door leaves on both served floors
    for (const levelY of [fromY, toY]) {
      if (levelY > fromY || levelY === fromY) {
        opaque.box(mats.stainless, cx, levelY + 1.14, rect.z1 + 0.075, w - 0.28, 2.28, 0.05, 0, 0xcfd2d3);
        opaque.box(mats.darkMetal, cx, levelY + 1.14, rect.z1 + 0.102, 0.014, 2.28, 0.012, 0, 0x30332e);
        glow.box(mats.caseGlow, cx, levelY + 2.42, rect.z1 + 0.105, 0.22, 0.035, 0.018, 0, 0xffffff);
        // call panel
        opaque.box(mats.darkMetal, cx + w / 2 + 0.08, levelY + 1.15, rect.z1 + 0.07, 0.1, 0.22, 0.03, 0, 0x2a2d28);
        glow.box(mats.caseGlow, cx + w / 2 + 0.08, levelY + 1.21, rect.z1 + 0.087, 0.04, 0.04, 0.004, 0, 0xffd9a0);
      }
    }
    // floor indicator
    const indicator = signTexture({ title: 'LIFT', kicker: 'LEVELS', aspect: 3, bg: '#f3eee3', fg: '#10382c', accent: '#d9a441' });
    mountSignTexture(indicator, 0.7, 0.23, cx, fromY + 2.64, rect.z1 + 0.11, 0);
    opaque.box(mats.brass, cx, fromY + 2.5, rect.z1 + 0.1, w - 0.2, 0.02, 0.02, 0, 0xb08d4e);
  }

  function buildStairs(portal: BundlePortal, fromY: number, toY: number) {
    const core = (upper?.fixtures.find((fixture) => fixture.kind === 'portal' && /stair/i.test(fixture.id))
      ?? ground.fixtures.find((fixture) => fixture.kind === 'portal' && /stair/i.test(fixture.id))) as BundleFixture | undefined;
    if (!core) return;
    const x0 = core.x0;
    const x1 = core.x1;
    const z0 = core.z0;
    const z1 = core.z1;
    const w = x1 - x0;
    const d = z1 - z0;
    const half = (toY - fromY) / 2;
    const flightWidth = Math.min(0.95, w / 2 - 0.18);
    const steps = 11;
    const treadMat = mats.oak;
    const riserMat = mats.fixturePaint;

    // soft stairwell light
    warm((x0 + x1) / 2, fromY + 2.4, (z0 + z1) / 2, 2.2, 5.5, 0xffe2bd);

    // west flight up, half landing, east flight up.
    for (let i = 0; i < steps; i++) {
      const riser = ((i + 1) / steps) * half;
      const z = z1 - ((i + 0.5) / steps) * d;
      opaque.box(riserMat, x0 + 0.08 + flightWidth / 2, fromY + riser / 2, z, flightWidth, riser, d / steps + 0.03, 0, COLORS.cream);
      opaque.box(treadMat, x0 + 0.08 + flightWidth / 2, fromY + riser + 0.012, z, flightWidth + 0.03, 0.04, d / steps + 0.05, 0, 0xc9a06c);
    }
    opaque.box(riserMat, (x0 + x1) / 2, fromY + half - 0.12, z0 + 0.36, w - 0.14, 0.24, 0.64, 0, COLORS.cream);
    opaque.box(treadMat, (x0 + x1) / 2, fromY + half + 0.012, z0 + 0.36, w - 0.12, 0.04, 0.66, 0, 0xc9a06c);

    for (let i = 0; i < steps; i++) {
      const riser = ((i + 1) / steps) * half;
      const z = z0 + ((i + 0.5) / steps) * d;
      opaque.box(riserMat, x1 - 0.08 - flightWidth / 2, fromY + half + riser / 2, z, flightWidth, riser, d / steps + 0.03, 0, COLORS.cream);
      opaque.box(treadMat, x1 - 0.08 - flightWidth / 2, fromY + half + riser + 0.012, z, flightWidth + 0.03, 0.04, d / steps + 0.05, 0, 0xc9a06c);
    }

    // glass balustrade with oak cap following each flight
    for (const [x, z, y, dir] of [
      [x0 + 0.05, z1 - d / 2, fromY + half / 2 + 0.55, 1],
      [x1 - 0.05, z0 + d / 2, fromY + half + half / 2 + 0.55, -1],
    ] as const) {
      const len = Math.hypot(d, half);
      const slope = Math.atan2(half, d) * dir;
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.78), mats.glass);
      pane.position.set(x, y, z);
      pane.rotation.y = Math.PI / 2;
      pane.rotation.x = slope;
      pane.renderOrder = 4;
      scene.add(pane);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, len), mats.oak);
      cap.position.set(x, y + 0.42, z);
      cap.rotation.x = slope;
      scene.add(cap);
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.16, len), mats.oak);
      stringer.position.set(x, y - 0.48, z);
      stringer.rotation.x = slope;
      scene.add(stringer);
    }

    // Stair signage.
    mountSignTexture(signTexture({ title: 'STAIRS', kicker: 'LEVEL 1', aspect: 3, bg: '#10382c', fg: '#f3eee3', accent: '#d9a441' }), 0.9, 0.3, (x0 + x1) / 2, fromY + 2.34, z1 + 0.08, 0);
  }

  // ---------------------------------------------------------------- mezzanine
  function buildMezzanine(level: StoreBundle['levels'][number]) {
    const o = level.outline;
    const shell = upperShell ?? o;
    const shape = rectShape(shell);
    for (const fixture of level.fixtures) {
      if (fixture.kind !== 'portal') continue;
      shape.holes.push(rectPath(fixture));
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: false });
    const deck = new THREE.Mesh(geo, [ceilingMat, plainPaint]);
    deck.rotation.x = -Math.PI / 2;
    deck.position.y = level.elevation - 0.2;
    scene.add(deck);

    const top = new THREE.Mesh(new THREE.ShapeGeometry(shape), floorMat);
    top.rotation.x = -Math.PI / 2;
    top.position.y = level.elevation + 0.004;
    scene.add(top);

    // A lit plaster soffit under the deck, with recessed downlights.
    const soffit = new THREE.Mesh(new THREE.ShapeGeometry(shape), plainPaint);
    soffit.rotation.x = Math.PI / 2;
    soffit.position.y = level.elevation - 0.205;
    scene.add(soffit);
    for (let x = o.x0 + 1.7; x < o.x1 - 0.4; x += 2.2) {
      for (const z of [o.z0 + 1.35, o.z1 - 1.25]) {
        glow.plane(mats.lightPanel, x, level.elevation - 0.212, z, 0.16, 0.16, Math.PI / 2, 0, 0, 0xffffff, true);
      }
    }
    warm((o.x0 + o.x1) / 2, level.elevation - 0.7, (o.z0 + o.z1) / 2, 3.4, 8, 0xffdfb6);

    // walnut fascia and a brass reveal
    opaque.box(mats.walnut, (o.x0 + o.x1) / 2, level.elevation - 0.1, o.z1 - 0.03, o.x1 - o.x0, 0.2, 0.06, 0, 0x4a3428);
    opaque.box(mats.walnut, o.x0 + 0.03, level.elevation - 0.1, (o.z0 + o.z1) / 2, 0.06, 0.2, o.z1 - o.z0, 0, 0x4a3428);
    opaque.box(mats.brass, (o.x0 + o.x1) / 2, level.elevation - 0.01, o.z1 - 0.02, o.x1 - o.x0, 0.018, 0.018, 0, 0xb08d4e);
  }

  function buildRails(level: StoreBundle['levels'][number]) {
    const o = level.outline;
    const shell = upperShell ?? o;
    const y = level.elevation;
    const rail = (x0: number, z0: number, x1: number, z1: number) => {
      const dx = x1 - x0;
      const dz = z1 - z0;
      const len = Math.hypot(dx, dz);
      if (len < 0.1) return;
      const posts = Math.max(1, Math.round(len / 1.3));
      for (let i = 0; i <= posts; i++) {
        const t = i / posts;
        opaque.box(mats.darkMetal, x0 + dx * t, y + 0.52, z0 + dz * t, 0.045, 1.04, 0.045, 0, 0x2a2d28);
      }
      opaque.box(mats.oak, (x0 + x1) / 2, y + 1.045, (z0 + z1) / 2, Math.max(0.05, Math.abs(dx)) + 0.04, 0.045, Math.max(0.05, Math.abs(dz)) + 0.04, 0, 0xc9a06c);
      glass.plane(mats.glass, (x0 + x1) / 2, y + 0.54, (z0 + z1) / 2, len, 0.86, 0, Math.abs(dx) > Math.abs(dz) ? 0 : Math.PI / 2, 0);
    };
    // Only guard the edges that open onto the sales floor; the sides that meet
    // an exterior wall are closed by the wall itself.
    if (shell.z0 >= o.z0 - 0.01) rail(o.x0, o.z0, o.x1, o.z0);
    if (shell.z1 <= o.z1 + 0.01) rail(o.x0, o.z1, o.x1, o.z1);
    if (shell.x0 >= o.x0 - 0.01) rail(o.x0, o.z0, o.x0, o.z1);
    if (shell.x1 <= o.x1 + 0.01) rail(o.x1, o.z0, o.x1, o.z1);
    for (const fixture of level.fixtures) {
      if (fixture.kind !== 'portal') continue;
      if (/lift/i.test(fixture.id)) {
        rail(fixture.x0, fixture.z1, fixture.x1, fixture.z1);
      } else {
        rail(fixture.x0, fixture.z0, fixture.x0, fixture.z1);
        rail(fixture.x1, fixture.z0, fixture.x1, fixture.z1);
        rail(fixture.x0, fixture.z1, fixture.x1, fixture.z1);
      }
    }
  }

  // ---------------------------------------------------------------- signage
  function buildSignage() {
    // Aisle markers at the ends of each gondola run.
    let aisle = 1;
    for (const level of levelRows) {
      for (const fixture of level.fixtures) {
        if (fixture.kind !== 'gondola') continue;
        const w = fixture.x1 - fixture.x0;
        const d = fixture.z1 - fixture.z0;
        const cx = (fixture.x0 + fixture.x1) / 2;
        const cz = (fixture.z0 + fixture.z1) / 2;
        const longZ = d >= w;
        const id = `aisle-${String(((aisle - 1) % 9) + 1).padStart(2, '0')}`;
        const ceiling = level.elevation > 0 ? topCeiling : groundCeiling;
        const y = level.elevation + 2.72;
        if (longZ) {
          hangSign(id, 1.18, 0.325, cx, y, fixture.z0 + 0.18, Math.PI, ceiling);
          hangSign(id, 1.18, 0.325, cx, y, fixture.z1 - 0.18, 0, ceiling);
        } else {
          hangSign(id, 1.18, 0.325, fixture.x0 + 0.18, y, cz, Math.PI / 2, ceiling);
          hangSign(id, 1.18, 0.325, fixture.x1 - 0.18, y, cz, -Math.PI / 2, ceiling);
        }
        aisle++;
      }
    }

    // Department graphics: wall-mounted where the zone touches a perimeter,
    // hanging over the aisle otherwise.
    for (const zone of bundle.zones) {
      const level = levelRows.find((row) => row.id === zone.level) ?? ground;
      const zoneText = `${zone.label} ${(zone.departments ?? []).join(' ')}`.toLowerCase();
      if (zone.tone === 'checkout') {
        // The checkout head sign names the department, not another aisle number.
        const ceiling = level.elevation > 0 ? topCeiling : groundCeiling;
        const tex = signTexture({
          title: 'CHECKOUTS',
          aspect: 3.1,
          bg: '#f3eee3',
          fg: '#10382c',
          accent: '#c0603c',
          serif: true,
        });
        hangSignTexture(tex, 2.05, 0.66, Math.max(zone.x0 + 1.1, (zone.x0 + zone.x1) / 2 - 1.2), level.elevation + 3.0, (zone.z0 + zone.z1) / 2, 0, ceiling);
        continue;
      }
      const id = signForZone(zone);
      if (!id) continue;
      if (zone.tone === 'aisle' && !/paper|pet|home/.test(zoneText)) {
        // Pantry signage above the middle of the run, plus enormous aisle numbers.
        const cx = (zone.x0 + zone.x1) / 2;
        const cz = (zone.z0 + zone.z1) / 2;
        const ceiling = level.elevation > 0 ? topCeiling : groundCeiling;
        hangSign(id, 2.4, 0.9, cx, level.elevation + 2.82, cz, 0, ceiling);
        continue;
      }
      const anchor = wallAnchor(zone);
      if (anchor) {
        const panelW = Math.min(3.2, Math.max(1.6, (anchor.horizontal ? zone.x1 - zone.x0 : zone.z1 - zone.z0) * 0.44));
        const panelH = panelW * (1200 / 3200);
        mountWallSign(id, panelW, panelH, anchor.x, level.elevation + (level.id === 0 ? 2.86 : 2.55), anchor.z, anchor.yaw);
      } else {
        const ceiling = level.elevation > 0 ? topCeiling : groundCeiling;
        hangSign(id, 2.6, 0.975, (zone.x0 + zone.x1) / 2, level.elevation + 2.88, (zone.z0 + zone.z1) / 2, zone.z1 > storeCentre.z ? Math.PI : 0, ceiling);
      }
    }

    // Produce holds a plain perimeter run: give it a proper department header
    // and a framed poster on the fluted joinery below.
    const leaf = bundle.zones.find((zone) => zone.tone === 'leaf');
    if (leaf) {
      const o = ground.outline;
      const left = Math.abs(leaf.x0 - o.x0) <= Math.abs(o.x1 - leaf.x1);
      const wall = ground.walls.find((w) =>
        left
          ? w.x0 <= o.x0 && w.x1 > o.x0 && w.z1 - w.z0 > 2
          : w.x0 < o.x1 && w.x1 >= o.x1 && w.z1 - w.z0 > 2,
      );
      const x = (left ? wall?.x1 ?? o.x0 : wall?.x0 ?? o.x1) + (left ? 0.07 : -0.07);
      const yaw = left ? Math.PI / 2 : -Math.PI / 2;
      const cz = (leaf.z0 + leaf.z1) / 2;
      mountSign('dept-produce', 2.3, 0.86, x, 2.86, cz, yaw);
      if (signs.get('poster-produce')) {
        mountSign('poster-produce', 0.95, 1.42, x + (left ? 0.04 : -0.04), 1.62, cz - 0.95, yaw);
      }
    }

    // Posters and window displays.
    const posterSpecs: Array<[string, number, number, number, number]> = [
      ['poster-bakery', 11.78, 1.86, 7.1, -Math.PI / 2],
      ['poster-coffee', -11.78, 1.86, 2.2, Math.PI / 2],
    ];
    for (const [id, x, y, z, yaw] of posterSpecs) {
      if (!signs.get(id)) continue;
      mountSign(id, 0.95, 1.42, x, y, z, yaw);
    }
    // A larger produce poster on the fluted front wall.
    const leafZone = bundle.zones.find((zone) => zone.tone === 'leaf');
    if (leafZone && leafZone.z1 > ground.outline.z1 - 1.2 && signs.get('poster-produce')) {
      const innerZ1 = ground.walls.find((wall) => wall.z0 < ground.outline.z1 && wall.z1 >= ground.outline.z1 && wall.x1 - wall.x0 > 2)?.z0 ?? ground.outline.z1 - 0.12;
      mountSign('poster-produce', 1.02, 1.54, (leafZone.x0 + leafZone.x1) / 2, 1.58, innerZ1 - 0.12, Math.PI);
    }

    // Upper gallery: big framed prints stop the double-height walls reading as
    // blank plaster, and give the mezzanine something to look at.
    if (upper) {
      const gallery: Array<[string, number, number, number]> = [
        ['poster-produce', -11.78, 4.2, Math.PI / 2],
        ['poster-wine', -11.78, 0.4, Math.PI / 2],
        ['poster-coffee', -11.78, -3.4, Math.PI / 2],
        ['poster-bakery', 11.78, 5.2, -Math.PI / 2],
        ['poster-wine', 11.78, 1.4, -Math.PI / 2],
        ['poster-produce', 11.78, -2.8, -Math.PI / 2],
        ['poster-coffee', 11.78, -6.8, -Math.PI / 2],
      ];
      for (const [id, x, z, yaw] of gallery) {
        if (!signs.get(id)) continue;
        mountSign(id, 1.65, 2.48, x, upper.elevation + 1.35, z, yaw);
      }
    }

    // Wayfinding by the stair/lift core and the doors.
    mountSign('wayfinding-customer-service', 0.55, 0.55, 6.55, 2.35, -6.55, Math.PI / 2);
    mountSign('wayfinding-exit', 0.55, 0.55, -2.5, 2.4, 8.72, Math.PI);
  }

  function signForZone(zone: BundleZone | null): string | null {
    if (!zone) return null;
    const label = `${zone.label} ${(zone.departments ?? []).join(' ')}`;
    for (const [pattern, id] of ZONE_SIGN_BY_LABEL) {
      if (pattern.test(label)) return id;
    }
    return DEPT_SIGN[zone.tone ?? ''] ?? null;
  }

  function wallAnchor(zone: BundleZone): { x: number; z: number; yaw: number; horizontal: boolean } | null {
    const o = ground.outline;
    const candidates: Array<{ dist: number; x: number; z: number; yaw: number; horizontal: boolean }> = [];
    const eps = 0.9;
    if (zone.z0 <= o.z0 + eps) {
      candidates.push({ dist: o.z0 + eps - zone.z0, x: (zone.x0 + zone.x1) / 2, z: o.z0 + 0.06, yaw: 0, horizontal: true });
    }
    if (zone.z1 >= o.z1 - eps && !/produce|bakery|checkout|entrance/i.test(zone.label)) {
      candidates.push({ dist: zone.z1 - (o.z1 - eps), x: (zone.x0 + zone.x1) / 2, z: o.z1 - 0.06, yaw: Math.PI, horizontal: true });
    }
    if (zone.x0 <= o.x0 + eps) {
      candidates.push({ dist: o.x0 + eps - zone.x0, x: o.x0 + 0.06, z: (zone.z0 + zone.z1) / 2, yaw: Math.PI / 2, horizontal: false });
    }
    if (zone.x1 >= o.x1 - eps) {
      candidates.push({ dist: zone.x1 - (o.x1 - eps), x: o.x1 - 0.06, z: (zone.z0 + zone.z1) / 2, yaw: -Math.PI / 2, horizontal: false });
    }
    if (!candidates.length) return null;
    candidates.sort((a, b) => a.dist - b.dist);
    return candidates[0];
  }

  function mountSign(id: string, w: number, h: number, x: number, y: number, z: number, yaw: number) {
    const material = signs.material(id);
    if (!material) return;
    signBatch.plane(material, x, y, z, w, h, 0, yaw, 0);
    signFrame(x, y, z, w, h, yaw);
  }

  function mountWallSign(id: string, w: number, h: number, x: number, y: number, z: number, yaw: number) {
    const material = signs.material(id);
    if (!material) return;
    const normal = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    signBatch.plane(material, x + normal.x * 0.012, y, z + normal.z * 0.012, w, h, 0, yaw, 0);
    signFrame(x + normal.x * 0.02, y, z + normal.z * 0.02, w, h, yaw, 0.055);
    // a shallow shadow box behind the graphic
    opaque.box(mats.darkMetal, x - normal.x * 0.02, y, z - normal.z * 0.02, w + 0.08, h + 0.08, 0.05, yaw, 0x1f2420);
  }

  function mountSignTexture(texture: THREE.Texture, w: number, h: number, x: number, y: number, z: number, yaw: number) {
    const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.8, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 0.06 });
    signBatch.plane(material, x, y, z, w, h, 0, yaw, 0);
    signFrame(x, y, z, w, h, yaw);
  }

  function hangSign(id: string, w: number, h: number, x: number, y: number, z: number, yaw: number, ceiling: number) {
    const material = signs.material(id);
    if (!material) return;
    const normal = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    signBatch.plane(material, x + normal.x * 0.012, y, z + normal.z * 0.012, w, h, 0, yaw, 0);
    signBatch.plane(material, x - normal.x * 0.012, y, z - normal.z * 0.012, w, h, 0, yaw + Math.PI, 0);
    signFrame(x, y, z, w, h, yaw, 0.045);
    // suspension rods
    for (const dx of [-w * 0.33, w * 0.33]) {
      const px = x + right.x * dx;
      const pz = z + right.z * dx;
      const top = y + h / 2 + 0.02;
      opaque.box(mats.stainless, px, (top + ceiling) / 2, pz, 0.012, Math.max(0.1, ceiling - top), 0.012, 0, 0xb9bcba);
    }
  }

  function hangSignTexture(texture: THREE.Texture, w: number, h: number, x: number, y: number, z: number, yaw: number, ceiling: number) {
    const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.8, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 0.06 });
    const normal = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    signBatch.plane(material, x + normal.x * 0.012, y, z + normal.z * 0.012, w, h, 0, yaw, 0);
    signBatch.plane(material, x - normal.x * 0.012, y, z - normal.z * 0.012, w, h, 0, yaw + Math.PI, 0);
    signFrame(x, y, z, w, h, yaw, 0.045);
    for (const dx of [-w * 0.33, w * 0.33]) {
      const px = x + right.x * dx;
      const pz = z + right.z * dx;
      const top = y + h / 2 + 0.02;
      opaque.box(mats.stainless, px, (top + ceiling) / 2, pz, 0.012, Math.max(0.1, ceiling - top), 0.012, 0, 0xb9bcba);
    }
  }

  function signFrame(x: number, y: number, z: number, w: number, h: number, yaw: number, depth = 0.04) {
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    // top and bottom
    opaque.box(mats.walnut, x, y + h / 2 + 0.012, z, w + 0.05, 0.024, depth, yaw, 0x4a3428);
    opaque.box(mats.walnut, x, y - h / 2 - 0.012, z, w + 0.05, 0.024, depth, yaw, 0x4a3428);
    // sides
    for (const side of [-1, 1]) {
      opaque.box(mats.walnut, x + right.x * side * (w / 2 + 0.012), y, z + right.z * side * (w / 2 + 0.012), 0.024, h + 0.048, depth, yaw, 0x4a3428);
    }
  }

  // ---------------------------------------------------------------- stocking
  type StockOpts = {
    axis: 'x' | 'z';
    front: number;
    start: number;
    end: number;
    y: number;
    facing: 1 | -1;
    categories: string[];
    clearance: number;
    rows?: number;
    seed: number;
    scale?: number;
  };

  function stockRun(o: StockOpts) {
    const length = o.end - o.start;
    if (length < 0.05) return;
    const bayLen = 1.08;
    const bays = Math.max(1, Math.round(length / bayLen));
    const actual = length / bays;
    const r = mulberry32(o.seed * 977 + 13);
    for (let bay = 0; bay < bays; bay++) {
      const start = o.start + bay * actual + 0.025;
      const end = o.start + (bay + 1) * actual - 0.025;
      const category = o.categories[(bay + Math.floor(r() * 2)) % o.categories.length];
      const pool = products.productsFor(category);
      if (!pool.length) continue;
      const poolByBrand = new Map<string, typeof pool>();
      for (const p of pool) {
        if (p.dims[1] > o.clearance) continue;
        if (!poolByBrand.has(p.brand)) poolByBrand.set(p.brand, []);
        poolByBrand.get(p.brand)!.push(p);
      }
      const brands = [...poolByBrand.values()].filter((list) => list.length);
      if (!brands.length) continue;
      const choices = brands.slice(0, 3 + Math.floor(r() * 2));
      let cursor = start;
      let guard = 0;
      while (cursor < end - 0.03 && guard++ < 50) {
        const brandPool = choices[Math.floor(r() * choices.length)];
        const product = brandPool[Math.floor(r() * brandPool.length)];
        const [pw] = product.dims;
        if (pw > end - cursor) {
          const small = pool.find((p) => p.dims[0] <= end - cursor && p.dims[1] <= o.clearance);
          if (!small) break;
          place(small, cursor + (end - cursor) / 2);
          break;
        }
        place(product, cursor + pw / 2);
        cursor += pw + 0.012 + r() * 0.014;
      }
    }

    function place(product: CatalogProduct, along: number) {
      const normal = o.front - o.facing * (product.dims[2] / 2 + 0.022);
      const pos = o.axis === 'x' ? { x: along, z: normal } : { x: normal, z: along };
      const yaw = o.axis === 'x' ? (o.facing > 0 ? 0 : Math.PI) : (o.facing > 0 ? Math.PI / 2 : -Math.PI / 2);
      products.addProductAt(product, pos.x, o.y + 0.002, pos.z, yaw, o.scale ?? 1);
      if (r() < 0.42) {
        const edge = o.front + o.facing * 0.008;
        const tagPos = o.axis === 'x' ? { x: along, z: edge } : { x: edge, z: along };
        products.addTag(tagPos.x, o.y - 0.055, tagPos.z, yaw);
      }
      if ((o.rows ?? 1) > 1 && r() < 0.55) {
        const depth = product.dims[2] * (o.scale ?? 1);
        const backNormal = o.front - o.facing * (depth + depth / 2 + 0.045);
        const bp = o.axis === 'x' ? { x: along, z: backNormal } : { x: backNormal, z: along };
        products.addProductAt(product, bp.x, o.y + 0.002, bp.z, yaw, o.scale ?? 1);
      }
    }
  }

  type ProduceOpts = {
    axis: 'x' | 'z';
    front: number;
    start: number;
    end: number;
    y: number;
    facing: 1 | -1;
    seed: number;
    baskets?: boolean;
  };

  function stockProduce(o: ProduceOpts) {
    const length = o.end - o.start;
    if (length < 0.1) return;
    const r = mulberry32(o.seed * 313 + 7);
    const step = 0.42;
    const slots = Math.max(1, Math.floor(length / step));
    for (let i = 0; i < slots; i++) {
      const along = o.start + (i + 0.5) * (length / slots);
      const kind = PRODUCE_KINDS[(i + Math.floor(r() * 4)) % PRODUCE_KINDS.length];
      const normal = o.front;
      const pos = o.axis === 'x' ? { x: along, z: normal } : { x: normal, z: along };
      if (o.baskets) {
        // shallow wood basket
        const w = o.axis === 'x' ? 0.36 : 0.28;
        const d = o.axis === 'x' ? 0.28 : 0.36;
        opaque.box(mats.oak, pos.x, o.y + 0.05, pos.z, w, 0.12, d, 0, 0xc9a06c);
        opaque.box(mats.walnut, pos.x, o.y + 0.11, pos.z, w - 0.03, 0.018, d - 0.03, 0, 0x4a3428);
      }
      fillFruit(pos.x, o.y + 0.12, pos.z, 0.32, 0.22, kind, r);
    }
  }

  type BreadOpts = {
    axis: 'x' | 'z';
    front: number;
    start: number;
    end: number;
    y: number;
    facing: 1 | -1;
    seed: number;
    rows?: number;
    scale?: number;
  };

  function stockBread(o: BreadOpts) {
    const length = o.end - o.start;
    if (length < 0.1) return;
    const r = mulberry32(o.seed * 191 + 3);
    const step = 0.2;
    const slots = Math.max(1, Math.floor(length / step));
    for (let i = 0; i < slots; i++) {
      const along = o.start + (i + 0.5) * (length / slots);
      const normal = o.front - o.facing * 0.03;
      const y = o.y + (r() < 0.3 ? 0.025 : 0);
      const pos = o.axis === 'x' ? { x: along, z: normal } : { x: normal, z: along };
      const yaw = (o.axis === 'x' ? (o.facing > 0 ? 0 : Math.PI) : (o.facing > 0 ? Math.PI / 2 : -Math.PI / 2)) + (r() - 0.5) * 0.32;
      bread.add(pos.x, y, pos.z, 0.85 + r() * 0.5, 0.75 + r() * 0.35, 0.85 + r() * 0.3, yaw, r() < 0.12 ? '#7a4a2c' : '#c98a4b');
      if ((o.rows ?? 1) > 1 && r() < 0.5) {
        bread.add(pos.x + o.facing * (o.axis === 'x' ? 0 : 0.18), y, pos.z + o.facing * (o.axis === 'x' ? 0.18 : 0), 0.8 + r() * 0.4, 0.7, 0.8, yaw, '#b4653f');
      }
    }
  }

  function fillFruit(x: number, y: number, z: number, w: number, d: number, kind: typeof PRODUCE_KINDS[number], r: RNG) {
    const spacing = Math.max(0.048, kind.size * 1.02);
    const cols = Math.max(2, Math.floor(w / spacing));
    const rows = Math.max(2, Math.floor(d / spacing));
    const layers = 2;
    for (let layer = 0; layer < layers; layer++) {
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const px = x - w / 2 + (col + 0.5) * (w / cols) + (r() - 0.5) * 0.018;
          const pz = z - d / 2 + (row + 0.5) * (d / rows) + (r() - 0.5) * 0.018;
          const py = y + kind.size * (0.5 + layer * 0.7) + r() * 0.01;
          const color = kind.colors[Math.floor(r() * kind.colors.length)];
          fruit.add(px, py, pz, kind.size * (0.86 + r() * 0.24), kind.size * kind.squash * (0.9 + r() * 0.16), kind.size * (0.86 + r() * 0.24), r() * Math.PI, color);
        }
      }
    }
  }

  function addProduceCrate(x: number, y: number, z: number, ry: number, w: number, d: number, kind: typeof PRODUCE_KINDS[number], r: RNG) {
    // pale pine slat crate, open topped
    const h = 0.14;
    opaque.box(mats.oak, x, y + 0.018, z, w, 0.035, d, ry, 0xd8c0a0);
    for (const side of [-1, 1]) {
      for (let slat = 0; slat < 3; slat++) {
        const sy = y + 0.035 + slat * 0.036;
        opaque.box(mats.oak, x, sy, z + side * d / 2, w, 0.028, 0.018, ry, 0xd8c0a0);
        opaque.box(mats.oak, x + side * w / 2, sy, z, 0.018, 0.028, d, ry, 0xd8c0a0);
      }
    }
    // fill the crate in local space, then rotate the positions into the room
    const cos = Math.cos(ry);
    const sin = Math.sin(ry);
    const spacing = Math.max(0.055, kind.size * 1.05);
    const cols = Math.max(2, Math.floor((w - 0.08) / spacing));
    const rows = Math.max(2, Math.floor((d - 0.08) / spacing));
    for (let layer = 0; layer < 2; layer++) {
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const lx = -(w - 0.1) / 2 + (col + 0.5) * ((w - 0.1) / cols) + (r() - 0.5) * 0.012;
          const lz = -(d - 0.1) / 2 + (row + 0.5) * ((d - 0.1) / rows) + (r() - 0.5) * 0.012;
          const px = x + lx * cos + lz * sin;
          const pz = z - lx * sin + lz * cos;
          const py = y + kind.size * (0.55 + layer * 0.7);
          const color = kind.colors[Math.floor(r() * kind.colors.length)];
          fruit.add(px, py, pz, kind.size * (0.86 + r() * 0.24), kind.size * kind.squash * (0.9 + r() * 0.16), kind.size * (0.86 + r() * 0.24), r() * Math.PI, color);
        }
      }
    }
  }

  // warm practicals after the plan is known
  const produceZone = bundle.zones.find((zone) => zone.tone === 'leaf');
  if (produceZone) {
    warm((produceZone.x0 + produceZone.x1) / 2, 2.7, (produceZone.z0 + produceZone.z1) / 2, 9, 12, 0xffd9ae);
  }
  const bakeryZone = bundle.zones.find((zone) => zone.tone === 'wheat');
  if (bakeryZone) {
    warm((bakeryZone.x0 + bakeryZone.x1) / 2, 2.75, (bakeryZone.z0 + bakeryZone.z1) / 2, 8, 10, 0xffd2a4);
  }
  const checkoutZone = bundle.zones.find((zone) => zone.tone === 'checkout');
  if (checkoutZone) {
    warm((checkoutZone.x0 + checkoutZone.x1) / 2, 2.9, (checkoutZone.z0 + checkoutZone.z1) / 2, 7, 11, 0xfff0d6);
  }
  let coolLights = 0;
  for (const level of levelRows) {
    for (const fixture of level.fixtures) {
      if (fixture.kind !== 'wall-case' || coolLights >= 1) continue;
      warm((fixture.x0 + fixture.x1) / 2, level.elevation + 2.25, (fixture.z0 + fixture.z1) / 2, 3.4, 6.5, 0xdcefff);
      coolLights++;
    }
  }

  // ---------------------------------------------------------------- helpers
  function nearestStop(x: number, z: number, level: number): BundleStop | null {
    let best: BundleStop | null = null;
    let bestDistance = Infinity;
    for (const stop of bundle.stops) {
      if ((stop.level ?? 0) !== level) continue;
      const distance = (stop.x - x) ** 2 + (stop.z - z) ** 2;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = stop;
      }
    }
    return best;
  }

  function laneLabel(fixture: BundleFixture): string {
    const match = bundle.checkouts.find((row) => row.id === fixture.id);
    if (match) return match.short.toUpperCase();
    const number = fixture.id.match(/(\d+)$/)?.[1];
    if (/^self/.test(fixture.id)) return number ? `SELF ${number}` : 'SELF';
    return number ? `LANE ${number}` : 'TILL';
  }

  function laneBladeTexture(number: string, self: boolean): THREE.Texture {
    return canvasTextureFromSize(640, 320, (ctx, w, h) => {
      ctx.fillStyle = '#10382c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(243,238,227,0.24)';
      ctx.lineWidth = 3;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f3eee3';
      ctx.font = '500 164px Fraunces, Georgia, serif';
      ctx.fillText(number, w / 2, h * 0.42);
      ctx.fillStyle = '#d9a441';
      ctx.font = '600 31px Inter, sans-serif';
      ctx.letterSpacing = '4px';
      ctx.fillText(self ? 'SELF CHECKOUT' : 'LANE', w / 2, h * 0.79);
      ctx.letterSpacing = '0px';
    });
  }

  function worldUvPlane(w: number, d: number, material: THREE.Material, x: number, y: number, z: number) {
    const geo = new THREE.PlaneGeometry(w, d);
    geo.rotateX(-Math.PI / 2);
    const position = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < position.count; i++) {
      uv.setXY(i, position.getX(i) + w / 2, position.getZ(i) + d / 2);
    }
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    return mesh;
  }
}

// ---------------------------------------------------------------- helpers

class InstanceBuilder {
  private items: Array<{ matrix: THREE.Matrix4; color: THREE.Color }> = [];

  constructor(private geometry: THREE.BufferGeometry, private material: THREE.Material) {}

  add(x: number, y: number, z: number, sx: number, sy: number, sz: number, ry: number, color: THREE.Color | string) {
    const matrix = new THREE.Matrix4();
    matrix.compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry),
      new THREE.Vector3(sx, sy, sz),
    );
    this.items.push({ matrix, color: new THREE.Color(color) });
  }

  build(parent: THREE.Object3D) {
    if (!this.items.length) return;
    const mesh = new THREE.InstancedMesh(this.geometry, this.material, this.items.length);
    mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    this.items.forEach((item, i) => {
      mesh.setMatrixAt(i, item.matrix);
      mesh.setColorAt(i, item.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    parent.add(mesh);
  }
}

type Seg = { ax: number; az: number; bx: number; bz: number; y: number };

function rectShape(rect: { x0: number; x1: number; z0: number; z1: number }) {
  const shape = new THREE.Shape();
  shape.moveTo(rect.x0, -rect.z0);
  shape.lineTo(rect.x1, -rect.z0);
  shape.lineTo(rect.x1, -rect.z1);
  shape.lineTo(rect.x0, -rect.z1);
  shape.closePath();
  return shape;
}

function rectPath(rect: { x0: number; x1: number; z0: number; z1: number }) {
  const path = new THREE.Path();
  path.moveTo(rect.x0, -rect.z0);
  path.lineTo(rect.x0, -rect.z1);
  path.lineTo(rect.x1, -rect.z1);
  path.lineTo(rect.x1, -rect.z0);
  path.closePath();
  return path;
}

function disposeGroup(group: THREE.Group) {
  for (const child of [...group.children]) {
    group.remove(child);
    const mesh = child as THREE.Mesh;
    mesh.geometry?.dispose();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach((row) => row.dispose());
    else material?.dispose();
  }
}

function ribbon(segments: Seg[], width: number, colour: string, opacity: number): THREE.Mesh | null {
  const positions: number[] = [];
  const indices: number[] = [];
  for (const seg of segments) {
    const dx = seg.bx - seg.ax;
    const dz = seg.bz - seg.az;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) continue;
    const nx = (-dz / len) * width;
    const nz = (dx / len) * width;
    const i = positions.length / 3;
    positions.push(
      seg.ax + nx, seg.y, seg.az + nz,
      seg.ax - nx, seg.y, seg.az - nz,
      seg.bx + nx, seg.y, seg.bz + nz,
      seg.bx - nx, seg.y, seg.bz - nz,
    );
    indices.push(i, i + 2, i + 1, i + 1, i + 2, i + 3);
  }
  if (!positions.length) return null;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  const material = new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 4;
  return mesh;
}

function arrowheads(segments: Seg[]): THREE.Mesh | null {
  const positions: number[] = [];
  const indices: number[] = [];
  for (const seg of segments) {
    const dx = seg.bx - seg.ax;
    const dz = seg.bz - seg.az;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) continue;
    const ux = dx / len;
    const uz = dz / len;
    const nx = -uz * 0.13;
    const nz = ux * 0.13;
    const mx = (seg.ax + seg.bx) / 2;
    const mz = (seg.az + seg.bz) / 2;
    const i = positions.length / 3;
    positions.push(
      mx + ux * 0.3, seg.y, mz + uz * 0.3,
      mx - ux * 0.16 + nx, seg.y, mz - uz * 0.16 + nz,
      mx - ux * 0.16 - nx, seg.y, mz - uz * 0.16 - nz,
    );
    indices.push(i, i + 1, i + 2);
  }
  if (!positions.length) return null;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  const material = new THREE.MeshBasicMaterial({ color: '#fff8ec', transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 5;
  return mesh;
}

function wordmark(name: string): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 280;
  const c = canvas.getContext('2d')!;
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = '#f3eee3';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  let size = 132;
  const text = name.toUpperCase();
  c.font = `500 ${size}px Fraunces, Georgia, serif`;
  while (c.measureText(text).width > canvas.width - 100 && size > 54) {
    size -= 4;
    c.font = `500 ${size}px Fraunces, Georgia, serif`;
  }
  c.letterSpacing = '10px';
  c.fillText(text, canvas.width / 2, canvas.height / 2 - 10);
  c.letterSpacing = '14px';
  c.fillStyle = '#d9a441';
  c.font = '600 30px Inter, system-ui, sans-serif';
  c.fillText('GROCERYRUN  ·  DEMO STORE', canvas.width / 2, canvas.height / 2 + 74);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function entranceMatTexture(name: string): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#163d30';
  c.fillRect(0, 0, canvas.width, canvas.height);
  // ribbed mat texture
  for (let x = 0; x < canvas.width; x += 16) {
    c.fillStyle = 'rgba(7,26,20,.34)';
    c.fillRect(x, 0, 7, canvas.height);
  }
  const initial = name.trim().charAt(0).toUpperCase() || 'G';
  c.strokeStyle = 'rgba(217,164,65,.7)';
  c.lineWidth = 5;
  c.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);
  c.fillStyle = '#f3eee3';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '500 168px Fraunces, Georgia, serif';
  c.fillText(initial, canvas.width / 2, canvas.height / 2 - 40);
  c.font = '600 30px Inter, system-ui, sans-serif';
  c.letterSpacing = '10px';
  c.fillStyle = '#d9a441';
  c.fillText(name.toUpperCase(), canvas.width / 2, canvas.height / 2 + 108);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function patchCopy(bundle: StoreBundle) {
  const name = bundle.name;
  const initial = name.trim().charAt(0).toUpperCase() || 'G';
  document.querySelectorAll('.wordmark').forEach((el) => { el.textContent = name; });
  document.querySelectorAll('.hud-word').forEach((el) => { el.textContent = name; });
  document.querySelectorAll('.mark').forEach((el) => { el.textContent = initial; });
  document.querySelectorAll('.load-mark').forEach((el) => { el.textContent = initial; });
  const loadTitle = document.querySelector('.load-title');
  if (loadTitle) loadTitle.textContent = name;
  const title = document.querySelector('#start h1');
  if (title) title.innerHTML = 'The floor,<br/>as drawn.';
  const deck = document.querySelector('#start .deck');
  if (deck) {
    deck.textContent = `${name} was authored in Store Studio. This is the same walkable floor the solver routes — now built with the Meridian material, lighting and merchandising systems, and stocked from its own bundle.`;
  }
  const sideNotes = document.querySelectorAll('#start .side-note');
  if (sideNotes[0]) sideNotes[0].innerHTML = `<span class="side-label">The store</span>${bundle.size} · ${bundle.stops.length + bundle.checkouts.length} stops`;
  if (sideNotes[1]) sideNotes[1].innerHTML = `<span class="side-label">The view</span>Real terrazzo, acoustic ceilings, stocked shelves, department graphics and a dusk-lit shopfront.`;
  const credit = document.querySelector('#start .credit');
  if (credit) credit.textContent = `GROCERYRUN · ${name.toUpperCase()} · AUTHORED IN STORE STUDIO · DEMO DATA`;
  const fine = document.querySelector('#start .fine');
  if (fine) fine.textContent = 'Every fixture is where the bundle says it is — stocked, lit and walkable. No borrowed aisles.';
}

function installStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .bt-levels {
      position: fixed;
      left: 20px;
      bottom: 20px;
      z-index: 26;
      display: flex;
      gap: 3px;
      padding: 4px;
      border: 1px solid rgba(243, 238, 227, 0.18);
      border-radius: 999px;
      background: rgba(8, 30, 23, 0.72);
      backdrop-filter: blur(14px) saturate(1.1);
      -webkit-backdrop-filter: blur(14px) saturate(1.1);
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.3);
      font-family: Inter, system-ui, sans-serif;
    }
    .bt-levels button {
      padding: 7px 13px;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: rgba(243, 238, 227, 0.56);
      font: inherit;
      font-size: 9px;
      font-weight: 650;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
      transition: background .2s, color .2s;
    }
    .bt-levels button:hover { color: #f3eee3; }
    .bt-levels button.is-active { background: #d9a441; color: #10382c; }
    .bt-levels button span { font-size: 10px; }
    .bt-levels.is-hidden { opacity: 0; pointer-events: none; }
    body.embed .bt-levels { display: none; }
    body.shot .bt-levels { display: none; }
  `;
  document.head.appendChild(style);
}

function escapeHtml(value: string): string {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
