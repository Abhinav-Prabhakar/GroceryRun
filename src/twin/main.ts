import '../styles.css';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { TextureLibrary } from '../world/textures';
import { Materials } from '../world/materials';
import { buildShell } from '../world/shell';
import { buildCeiling } from '../world/ceiling';
import { buildShelving } from '../world/shelving';
import { ProductSystem } from '../world/products';
import { buildProduce } from '../world/produce';
import { buildCases } from '../world/cases';
import { buildFront } from '../world/front';
import { SignLibrary, buildSignage } from '../world/signage';
import { buildMezzanine } from '../world/mezzanine';
import { buildMezzObstacles, buildObstacles, MEZZANINE, POSES, STORE, zoneAt } from '../world/layout';
import { CollisionWorld, WalkController } from '../player/WalkController';
import { Overlay, type QualityId } from '../ui/Overlay';
import { GradePass } from '../post/GradePass';
import { Ambience } from '../audio/Ambience';
import { clamp, smoothstep } from '../utils/seed';
import { mountTwinRoute } from './route';
import { useStore } from '../engine/store-bundle';
import { findStore, publishedStoreId } from '../app/store-library';

type QualitySettings = {
  cap: number;
  scale: number;
  adaptive: boolean;
  gtao: boolean;
  bloom: boolean;
  smaa: boolean;
};

const QUALITY: Record<QualityId, QualitySettings> = {
  auto: { cap: 1.25, scale: 1.0, adaptive: true, gtao: true, bloom: true, smaa: true },
  high: { cap: 1.5, scale: 1.0, adaptive: false, gtao: true, bloom: true, smaa: true },
  balanced: { cap: 1.1, scale: 0.92, adaptive: false, gtao: true, bloom: true, smaa: true },
  performance: { cap: 1.0, scale: 0.8, adaptive: false, gtao: false, bloom: true, smaa: true },
};

async function boot() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot') === '1';
  const poseName = params.get('pose') ?? (shot ? 'entrance' : 'entrance');
  const pose = POSES[poseName] ?? POSES.entrance;
  const debug = params.get('debug') === '1' || shot;
  const embed = params.get('embed') === '1';
  if (shot) document.body.classList.add('shot');
  if (embed) document.body.classList.add('embed');

  // An authored or captured store gets a bundle-driven preview. Meridian keeps
  // the photo-real twin.
  const requestedStore = params.get('store') ?? publishedStoreId();
  const bundle = findStore(requestedStore) ?? findStore('meridian-market')!;
  if (bundle.id !== 'meridian-market') {
    useStore(bundle);
    document.title = `${bundle.name} — 3D preview — GroceryRun`;
    const { bootBundleTwin } = await import('./bundle-twin');
    await bootBundleTwin(bundle, { params, shot, embed });
    return;
  }

  const ambience = new Ambience();
  const overlay = new Overlay({
    onEnter: () => {
      controller.setEnabled(true);
      controller.requestLock();
      void ambience.start();
      overlay.toast('Walk toward the light. The bread is on your right.', 3800);
    },
    onQuality: (q) => applyQuality(q),
    onResume: () => {
      controller.setEnabled(true);
      controller.requestLock();
      void ambience.start();
    },
    onPhoto: () => togglePhoto(),
    onSensitivity: (v) => controller.setSensitivity(v),
    onAudio: (on) => {
      audioOn = on;
      ambience.setEnabled(on);
      if (on) void ambience.start();
    },
  });

  overlay.setLoading(0.04, 'Unlocking the doors');

  // ------------------------------------------------------------------ renderer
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
  // dusk sky dome: only visible through the glazing and outside the store
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 1024;
  skyCanvas.height = 512;
  {
    const c = skyCanvas.getContext('2d')!;
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#131a2c');
    g.addColorStop(0.4, '#333c55');
    g.addColorStop(0.58, '#7d6a66');
    g.addColorStop(0.7, '#c08a63');
    g.addColorStop(0.78, '#6a5044');
    g.addColorStop(1, '#171718');
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    // a low scatter of clouds catching the last light
    for (let i = 0; i < 60; i++) {
      const y = 150 + Math.random() * 170;
      const x = Math.random() * 1024;
      const w = 40 + Math.random() * 150;
      c.fillStyle = `rgba(255,190,150,${0.02 + Math.random() * 0.05})`;
      c.beginPath();
      c.ellipse(x, y, w, 6 + Math.random() * 8, 0, 0, Math.PI * 2);
      c.fill();
    }
  }
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  skyTex.mapping = THREE.EquirectangularReflectionMapping;
  scene.background = skyTex;
  const camera = new THREE.PerspectiveCamera(68, 1, 0.055, 90);
  camera.rotation.order = 'YXZ';

  let qualityId: QualityId = (params.get('quality') as QualityId) || 'auto';
  if (!(qualityId in QUALITY)) qualityId = 'auto';
  const quality = QUALITY[qualityId];
  let renderScale = Number(params.get('scale') ?? quality.scale);
  let currentCap = quality.cap;
  let gtaoEnabled = quality.gtao;
  let adaptive = quality.adaptive && !shot;

  // ------------------------------------------------------------------ lights
  const hemi = new THREE.HemisphereLight(0xfff4e2, 0x584e42, 0.62);
  scene.add(hemi);
  const ambient = new THREE.AmbientLight(0xdae4ec, 0.16);
  scene.add(ambient);
  // low dusk light through the south glazing
  const key = new THREE.DirectionalLight(0xffedd2, 0.55);
  key.position.set(5, 10, 12);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xc2d6e8, 0.24);
  fill.position.set(-8, 8, -12);
  scene.add(fill);

  const warm = (x: number, y: number, z: number, intensity: number, distance: number, color = 0xffd8a4) => {
    const l = new THREE.PointLight(color, intensity, distance, 2);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  };
  warm(-12.0, 3.0, 10.4, 12, 13, 0xffe2be); // produce glow
  warm(9.2, 2.55, 10.75, 10, 10, 0xffd9ac);  // bakery counter
  warm(15.0, 2.9, 12.0, 12, 10, 0xffd2a4);  // cafe
  warm(17.0, 2.5, 12.9, 6, 6, 0xffd9b0);    // cafe banquette
  warm(15.0, 2.7, -7.4, 8, 9, 0xffd7ae);    // deli counter
  warm(-5.8, 3.1, 5.6, 8, 11, 0xfff0d6);    // checkout
  warm(0.0, 3.35, 12.7, 3.4, 7.5, 0xffd2a0); // entrance
  warm(-18.4, 2.9, -0.6, 7, 8, 0xffd9ac);   // beer & wine wall

  // ------------------------------------------------------------------ assets
  const texlib = new TextureLibrary(renderer);
  overlay.setLoading(0.1, 'Reading the material ledger');
  await texlib.load();
  const mats = new Materials(renderer, texlib);
  const signs = new SignLibrary();
  await signs.load();
  overlay.setLoading(0.2, 'Laying 1,100 m² of terrazzo');

  // ------------------------------------------------------------------ world
  const shell = buildShell(mats, scene);
  overlay.setLoading(0.3, 'Hanging the acoustic ceiling');
  const ceiling = buildCeiling(mats);
  scene.add(ceiling.group);

  const bakeFound = await mats.loadFloorBake();
  if (bakeFound) overlay.setLoading(0.4, 'Opening the skylights');

  const products = new ProductSystem(renderer);
  overlay.setLoading(0.44, 'Unpacking 18 pallets of groceries');
  await products.load();

  // ------------------------------------------------------------------ collision
  const collision = new CollisionWorld();
  for (const ob of buildObstacles()) collision.addRect(ob.x0, ob.x1, ob.z0, ob.z1, ob.tag);

  const mezzCollision = new CollisionWorld();
  for (const ob of buildMezzObstacles()) mezzCollision.addRect(ob.x0, ob.x1, ob.z0, ob.z1, ob.tag);
  // deck edge balustrade: stay on the mezzanine
  mezzCollision.addRect(MEZZANINE.x0 - 0.2, MEZZANINE.x1 + 0.2, MEZZANINE.z1 - 0.16, MEZZANINE.z1 + 0.2, 'mezz-south-rail');
  mezzCollision.addRect(MEZZANINE.x0 - 0.2, MEZZANINE.x0 + 0.16, MEZZANINE.z0 - 0.2, MEZZANINE.z1 + 0.2, 'mezz-west-rail');
  // lift and stair shafts read as closed on the upper floor
  mezzCollision.addRect(5.47, 7.33, -12.26, -10.2, 'mezz-lift');
  mezzCollision.addRect(2.54, 5.2, -12.26, -8.5, 'mezz-stair');

  overlay.setLoading(0.58, 'Loading the shelves');
  const shelving = buildShelving(mats, products, collision);
  scene.add(shelving.group);

  overlay.setLoading(0.64, 'Stacking the produce');
  const produce = buildProduce(mats);
  scene.add(produce.group);

  overlay.setLoading(0.7, 'Chilling the back wall');
  const cases = buildCases(mats, products);
  scene.add(cases.group);
  // building shell bounds
  collision.addRect(-21, -19.82, -15, 15, 'west-wall');
  collision.addRect(19.82, 21, -15, 15, 'east-wall');
  collision.addRect(-21, 21, -14.2, -13.8, 'north-wall');
  collision.addRect(-21, 21, 13.8, 14.4, 'south-wall');
  // stock corridor: let the player look in but not through
  collision.addRect(-1.0, 1.0, -13.95, -13.6, 'stock-door');
  // vestibule side walls beyond the doors
  collision.addRect(-3.5, -3.1, 12.3, 14.2, 'vestibule-west');
  collision.addRect(3.1, 3.5, 12.3, 14.2, 'vestibule-east');

  const controller = new WalkController(
    {
      collision,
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
    pose,
  );
  controller.attach(scene);
  controller.setEnabled(false);
  let hadLock = false;

  overlay.setLoading(0.72, 'Opening the bakery');
  const front = buildFront(mats);
  scene.add(front.group);

  overlay.setLoading(0.74, 'Lifting the mezzanine into place');
  const mezzanine = buildMezzanine(mats);
  scene.add(mezzanine.group);

  overlay.setLoading(0.76, 'Hanging the aisle markers');
  const signage = buildSignage(signs, mats);
  scene.add(signage);

  overlay.setLoading(0.8, 'Facing every label forward');
  const built = products.finalize(scene);
  console.info(`[meridian] ${built.products} products in ${built.meshes} meshes, ${built.tags} shelf tags, ${produce.count} produce, cases=${cases.products}, fallback=${products.usedFallback}`);

  // ------------------------------------------------------------------ composer
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const gtao = new GTAOPass(scene, camera, 1, 1);
  gtao.output = GTAOPass.OUTPUT.Default;
  gtao.blendIntensity = 0.78;
  composer.addPass(gtao);

  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.26, 0.55, 1.05);
  composer.addPass(bloom);

  const smaa = new SMAAPass();
  composer.addPass(smaa);

  const output = new OutputPass();
  composer.addPass(output);

  const grade = new GradePass();
  composer.addPass(grade);

  const applySize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, currentCap) * renderScale;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    grade.resolution = new THREE.Vector2(w * dpr, h * dpr);
    gtao.enabled = gtaoEnabled;
    // Ambient occlusion runs at a fraction of the frame resolution: the AO
    // signal is low frequency, and the composite upsamples it for free.
    const gs = 0.55;
    gtao.setSize(Math.max(2, Math.round(w * dpr * gs)), Math.max(2, Math.round(h * dpr * gs)));
  };
  applySize();
  window.addEventListener('resize', applySize);

  // ------------------------------------------------------------------ environment probe
  const captureEnv = () => {
    const cubeTarget = new THREE.WebGLCubeRenderTarget(256, {
      type: THREE.HalfFloatType,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
    });
    const cubeCam = new THREE.CubeCamera(0.1, 70, cubeTarget);
    cubeCam.position.set(0, 1.8, 1.0);
    cubeCam.update(renderer, scene);
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileCubemapShader();
    const env = pmrem.fromCubemap(cubeTarget.texture);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.62;
    pmrem.dispose();
    cubeTarget.dispose();
  };

  // give async textures a beat to arrive, then build the reflection probe
  await new Promise((r) => setTimeout(r, 180));
  captureEnv();

  const applyQuality = (q: QualityId) => {
    qualityId = q;
    const s = QUALITY[q];
    currentCap = s.cap;
    renderScale = s.scale;
    gtaoEnabled = s.gtao;
    adaptive = s.adaptive && !shot;
    bloom.enabled = s.bloom;
    smaa.enabled = s.smaa;
    applySize();
    overlay.toast(`Render quality — ${q}`, 1600);
  };
  applyQuality(qualityId);

  // ------------------------------------------------------------------ load state
  overlay.setLoading(0.82, 'Polishing the last metre of floor');
  await new Promise((r) => setTimeout(r, 120));
  overlay.setLoading(1, 'Ready');

  if (shot) {
    document.body.classList.add('shot');
  } else if (embed) {
    // The planner embeds this scene as a route preview: no start screen, no
    // pointer lock, no ambience. The route rail takes over the bottom edge.
    mountTwinRoute();
    window.parent.postMessage({ type: 'groceryrun:twin-ready' }, '*');
  } else {
    overlay.showStart();
  }

  // ------------------------------------------------------------------ interactions
  let photoMode = false;
  let audioOn = true;
  const togglePhoto = () => {
    photoMode = !photoMode;
    document.body.classList.toggle('shot', photoMode);
    overlay.setPhotoMode(photoMode);
    if (photoMode) {
      document.exitPointerLock?.();
    } else if (hadLock) {
      controller.requestLock();
    }
  };
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyP' && !overlay.isStarted) return;
    if (e.code === 'KeyP') togglePhoto();
    if (e.code === 'KeyI') overlay.setStatsVisible(!overlay.statsVisible());
  });

  // ------------------------------------------------------------------ loop
  let last = performance.now();
  let time = 0;
  let frames = 0;
  let statTimer = 0;
  let lastAdjust = 0;
  let badWindows = 0;
  let lastDoorOpen = 0;
  const frameDurations: number[] = [];
  const frameIntervals: number[] = [];
  const clock = new THREE.Clock();

  const animate = () => {
    renderer.info.reset();
    const now = performance.now();
    const dtRaw = (now - last) / 1000;
    last = now;
    const dt = Math.min(dtRaw, 0.08);
    time += dt;

    const state = controller.update(dt);
    const zoneId = controller.baseY > 1 ? 'mezzanine' : state.zone;
    if (overlay.isStarted) overlay.updateDept(prettyZone(zoneId));

    const doorOpen = smoothstep(10.4, 11.8, state.z) * smoothstep(4.1, 3.2, Math.abs(state.x));
    shell.updateDoors(doorOpen);
    if (doorOpen > 0.5 && lastDoorOpen <= 0.5) ambience.door();
    lastDoorOpen = doorOpen;
    ambience.update(dt, state);
    ceiling.update(time);
    mezzanine.update(time);

    grade.time = time;
    composer.render(dt);

    const ms = performance.now() - now;
    frameDurations.push(ms);
    if (frameDurations.length > 120) frameDurations.shift();
    // The GPU finishes long after composer.render() returns, so the wall-clock
    // interval between frames is the only honest signal for adaptive quality.
    frameIntervals.push(dtRaw * 1000);
    if (frameIntervals.length > 120) frameIntervals.shift();
    frames++;
    statTimer += dt;

    // adaptive resolution
    if (adaptive && time - lastAdjust > 1.8 && frameIntervals.length > 80) {
      const sorted = [...frameIntervals].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      if (median > 17.4 && renderScale > 0.58) {
        renderScale = Math.max(0.58, renderScale - Math.max(0.03, renderScale * 0.05));
        applySize();
        lastAdjust = time;
        badWindows++;
        if (badWindows >= 5 && gtaoEnabled) {
          gtaoEnabled = false;
          applySize();
          badWindows = 0;
          overlay.toast('Ambient occlusion eased for a smoother frame', 2100);
        }
      } else if (median < 15.9 && renderScale < 1.0) {
        renderScale = Math.min(1.0, renderScale + 0.02);
        applySize();
        lastAdjust = time;
        badWindows = Math.max(0, badWindows - 1);
      }
    }

    if (statTimer > 0.45) {
      const recent = frameIntervals.slice(-45);
      const avg = recent.reduce((a, b) => a + b, 0) / Math.max(1, recent.length);
      overlay.updateStats(
        1000 / avg,
        avg,
        renderer.info.render.calls,
        renderer.info.render.triangles,
        renderScale,
        qualityId,
      );
      statTimer = 0;
    }

    requestAnimationFrame(animate);
  };

  requestAnimationFrame(animate);

  // re-capture the probe once lazy textures have settled
  setTimeout(() => captureEnv(), 1800);

  const pretty = (z: string) => {
    const map: Record<string, string> = {
      entrance: 'Entrance', produce: 'Produce', bakery: 'Bakery', cafe: 'Café',
      checkout: 'Checkout', aisles: 'Aisles', frozen: 'Frozen', dairy: 'Dairy',
      meat: 'Meat & Seafood', deli: 'Deli', wine: 'Beer & Wine', beauty: 'Health & Beauty',
      pharmacy: 'Pharmacy', back: 'Back of House', mezzanine: 'Mezzanine',
    };
    return map[z] ?? z;
  };
  const prettyZone = (z: string) => pretty(z);

  // ------------------------------------------------------------------ route ribbon
  const routeGroup = new THREE.Group();
  routeGroup.name = 'groceryrun-route';
  scene.add(routeGroup);

  const clearRoute = () => {
    for (const child of [...routeGroup.children]) {
      routeGroup.remove(child);
      const mesh = child as THREE.Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material;
      if (Array.isArray(material)) material.forEach((row) => row.dispose());
      else material?.dispose();
    }
  };

  const ribbon = (segments: { ax: number; az: number; bx: number; bz: number; y: number }[], width: number, colour: string, opacity: number) => {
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
    geometry.computeVertexNormals();
    const material = new THREE.MeshBasicMaterial({
      color: colour,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.renderOrder = 4;
    return mesh;
  };

  const setRoute = (path: { x: number; z: number; level: number }[]) => {
    clearRoute();
    if (!path.length) return;
    const segments: { ax: number; az: number; bx: number; bz: number; y: number }[] = [];
    const arrows: { ax: number; az: number; bx: number; bz: number; y: number }[] = [];
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1];
      const b = path[i];
      if (a.level !== b.level) continue;
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      if (len < 0.02) continue;
      const y = (a.level > 0 ? MEZZANINE.deckY : 0) + 0.045;
      segments.push({ ax: a.x, az: a.z, bx: b.x, bz: b.z, y });
      if (len > 0.9) {
        const mx = (a.x + b.x) / 2;
        const mz = (a.z + b.z) / 2;
        const dx = (b.x - a.x) / len;
        const dz = (b.z - a.z) / len;
        arrows.push({ ax: mx - dx * 0.17, az: mz - dz * 0.17, bx: mx + dx * 0.17, bz: mz + dz * 0.17, y: y + 0.006 });
      }
    }
    const glow = ribbon(segments, 0.3, '#d9a441', 0.16);
    const line = ribbon(segments, 0.13, '#d9a441', 0.84);
    if (glow) routeGroup.add(glow);
    if (line) routeGroup.add(line);

    const positions: number[] = [];
    const indices: number[] = [];
    for (const seg of arrows) {
      const dx = seg.bx - seg.ax;
      const dz = seg.bz - seg.az;
      const len = Math.hypot(dx, dz);
      if (len < 0.01) continue;
      const nx = (-dz / len) * 0.15;
      const nz = (dx / len) * 0.15;
      const i = positions.length / 3;
      positions.push(
        seg.bx + dx * 0.5, seg.y, seg.bz + dz * 0.5,
        seg.ax + nx, seg.y, seg.az + nz,
        seg.ax - nx, seg.y, seg.az - nz,
      );
      indices.push(i, i + 1, i + 2);
    }
    if (positions.length) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setIndex(indices);
      const material = new THREE.MeshBasicMaterial({
        color: '#fff8ec',
        transparent: true,
        opacity: 0.82,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.renderOrder = 5;
      routeGroup.add(mesh);
    }
  };

  // screenshot / automation hook
  const setLevel = (level: number) => {
    const upper = level > 0;
    controller.setBaseY(upper ? MEZZANINE.deckY : 0);
    controller.setCollision(upper ? mezzCollision : collision);
  };
  setLevel(0);
  (window as any).__MM = {
    THREE,
    scene,
    mats,
    renderer,
    camera,
    controller,
    composer,
    audio: ambience,
    teleport: (x: number, z: number, yaw = 0, pitch = 0, level = 0) => {
      setLevel(level);
      controller.setPose(x, z, yaw, pitch);
    },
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
    pose: (name: string) => {
      const p = POSES[name];
      if (p) {
        setLevel(p.level ?? 0);
        controller.setPose(p.x, p.z, p.yaw, p.pitch ?? 0);
      }
    },
    stats: () => ({
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      scale: renderScale,
      quality: qualityId,
      gtao: gtaoEnabled,
      textures: renderer.info.memory.textures,
      geometries: renderer.info.memory.geometries,
    }),
    setQuality: (q: QualityId) => {
      overlay.setQuality(q);
      applyQuality(q);
    },
    ready: true,
  };

  // debug: pre-compute one frame so screenshots don't catch a blank canvas
  renderer.render(scene, camera);
}

boot().catch((err) => {
  console.error(err);
  const loading = document.getElementById('loading');
  if (loading) {
    const label = document.getElementById('load-label');
    if (label) label.textContent = `The store failed to open — ${(err as Error)?.message ?? err}`;
  }
});
