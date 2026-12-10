import * as THREE from 'three';
import {
  TextureLibrary,
  canvasTexture,
  makeAcousticFallback,
  makeCardboardFallback,
  makeMetalRoughness,
  makeTerrazzoFallback,
  makeWoodFallback,
  normalMapFromHeight,
} from './textures';
import { asset } from '../utils/base';

/**
 * Material library. Colour variants of painted surfaces are handled with
 * vertex colours, which keeps thousands of small parts in a handful of draws.
 */
export class Materials {
  floor!: THREE.MeshStandardMaterial;
  wall!: THREE.MeshStandardMaterial;
  ceilingTile!: THREE.MeshStandardMaterial;
  ceilingDeck!: THREE.MeshStandardMaterial;
  metalPaint!: THREE.MeshStandardMaterial;
  darkMetal!: THREE.MeshStandardMaterial;
  stainless!: THREE.MeshStandardMaterial;
  oak!: THREE.MeshStandardMaterial;
  walnut!: THREE.MeshStandardMaterial;
  cardboard!: THREE.MeshStandardMaterial;
  quartz!: THREE.MeshStandardMaterial;
  glass!: THREE.MeshPhysicalMaterial;
  frost!: THREE.MeshPhysicalMaterial;
  rubber!: THREE.MeshStandardMaterial;
  slatwall!: THREE.MeshStandardMaterial;
  lightPanel!: THREE.MeshBasicMaterial;
  lightFrame!: THREE.MeshStandardMaterial;
  screen!: THREE.MeshBasicMaterial;
  paper!: THREE.MeshStandardMaterial;
  caseInterior!: THREE.MeshStandardMaterial;
  caseGlow!: THREE.MeshBasicMaterial;
  brass!: THREE.MeshStandardMaterial;
  linen!: THREE.MeshStandardMaterial;
  ochrePaint!: THREE.MeshStandardMaterial;
  chalk!: THREE.MeshStandardMaterial;
  fixturePaint!: THREE.MeshStandardMaterial;
  casePrint!: THREE.MeshStandardMaterial;
  casePrintB!: THREE.MeshStandardMaterial;
  casePrintC!: THREE.MeshStandardMaterial;
  floorBake: THREE.Texture | null = null;
  bakeUniform: { value: number } | null = null;
  private tex: TextureLibrary;

  constructor(renderer: THREE.WebGLRenderer, tex: TextureLibrary) {
    this.tex = tex;
    this.build(renderer);
  }

  private build(renderer: THREE.WebGLRenderer) {
    const tex = this.tex;
    const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // ---- Floor -------------------------------------------------------------
    const terr = makeTerrazzoFallback(7);
    const floorAlbedo = tex.get('terrazzo', 'albedo', 1) ?? terr.albedo;
    const floorNormal = tex.get('terrazzo', 'normal', 1) ?? terr.normal;
    const floorRough = tex.get('terrazzo', 'roughness', 1) ?? terr.roughness;
    for (const t of [floorAlbedo, floorNormal, floorRough]) t.anisotropy = aniso;
    this.floor = new THREE.MeshStandardMaterial({
      map: floorAlbedo,
      normalMap: floorNormal,
      roughnessMap: floorRough,
      normalScale: new THREE.Vector2(0.55, 0.55),
      color: 0xffffff,
      metalness: 0.04,
      roughness: 0.74,
      envMapIntensity: 0.55,
    });
    // Floor bake: a world-space irradiance/shadow map. Patched in so it
    // multiplies diffuse light rather than albedo only.
    this.floor.onBeforeCompile = (shader: any) => {
      shader.uniforms.uBakeMap = { value: this.floorBake };
      shader.uniforms.uBakeStrength = { value: 1.0 };
      this.bakeUniform = shader.uniforms.uBakeStrength;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 uv1;\nvarying vec2 vBakeUv;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvBakeUv = uv1;');
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform sampler2D uBakeMap;\nuniform float uBakeStrength;\nvarying vec2 vBakeUv;',
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          #ifdef USE_BAKE
            vec3 baked = texture2D(uBakeMap, vBakeUv).rgb;
            diffuseColor.rgb *= mix(vec3(1.0), baked * 1.22, uBakeStrength);
          #endif`,
        );
      // defines added after first compile via needsUpdate
      if (this.floorBake) shader.defines = { ...(shader.defines ?? {}), USE_BAKE: '' };
    };

    // ---- Painted surfaces -------------------------------------------------
    const micro = canvasTexture(256, (ctx, size) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, size, size);
      const img = ctx.getImageData(0, 0, size, size);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 128 + (Math.random() - 0.5) * 18;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    }, { srgb: false });
    const microNormal = normalMapFromHeight(micro.image as HTMLCanvasElement, 0.35);
    microNormal.repeat.set(5, 5);

    this.wall = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.86,
      metalness: 0,
      normalMap: microNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      envMapIntensity: 0.25,
    });
    this.ceilingDeck = new THREE.MeshStandardMaterial({ color: 0x2a2b2b, roughness: 0.95, metalness: 0.1 });
    this.metalPaint = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.34,
      metalness: 0.22,
      normalMap: microNormal,
      normalScale: new THREE.Vector2(0.12, 0.12),
      envMapIntensity: 0.5,
    });
    this.fixturePaint = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.62,
      metalness: 0.05,
      normalMap: microNormal,
      normalScale: new THREE.Vector2(0.08, 0.08),
      envMapIntensity: 0.28,
    });
    this.darkMetal = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.4,
      metalness: 0.55,
      normalMap: microNormal,
      normalScale: new THREE.Vector2(0.1, 0.1),
      envMapIntensity: 0.7,
    });
    this.lightFrame = new THREE.MeshStandardMaterial({ color: 0xe9e7e1, roughness: 0.5, metalness: 0.3 });

    // ---- Acoustic ceiling -------------------------------------------------
    const ac = makeAcousticFallback();
    const acAlbedo = tex.get('acoustic', 'albedo', 1) ?? ac.albedo;
    const acNormal = tex.get('acoustic', 'normal', 1) ?? ac.normal;
    acAlbedo.anisotropy = aniso;
    this.ceilingTile = new THREE.MeshStandardMaterial({
      map: acAlbedo,
      normalMap: acNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      color: 0xe4dfd4,
      roughness: 0.93,
      metalness: 0,
      envMapIntensity: 0.18,
    });

    // ---- Metals -----------------------------------------------------------
    const steelRough = tex.get('stainless', 'roughness', 1) ?? makeMetalRoughness();
    this.stainless = new THREE.MeshStandardMaterial({
      color: 0xcfd2d3,
      metalness: 0.92,
      roughness: 0.34,
      roughnessMap: steelRough,
      envMapIntensity: 1.0,
    });

    // ---- Woods ------------------------------------------------------------
    const oakMap = tex.get('oak', 'albedo', 2) ?? makeWoodFallback(9);
    const oakNormal = tex.get('oak', 'normal', 2) ?? undefined;
    oakMap.anisotropy = aniso;
    this.oak = new THREE.MeshStandardMaterial({
      map: oakMap,
      normalMap: oakNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      color: 0xffffff,
      roughness: 0.55,
      metalness: 0,
      envMapIntensity: 0.3,
    });
    const walMap = tex.get('walnut', 'albedo', 2) ?? makeWoodFallback(31, true);
    const walNormal = tex.get('walnut', 'normal', 2) ?? undefined;
    this.walnut = new THREE.MeshStandardMaterial({
      map: walMap,
      normalMap: walNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      color: 0xffffff,
      roughness: 0.52,
      metalness: 0,
      envMapIntensity: 0.35,
    });

    // ---- Cardboard / paper ------------------------------------------------
    const cardMap = tex.get('cardboard', 'albedo', 1) ?? makeCardboardFallback();
    this.cardboard = new THREE.MeshStandardMaterial({
      map: cardMap,
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0,
      side: THREE.DoubleSide,
    });
    this.paper = new THREE.MeshStandardMaterial({ color: 0xf2ede1, roughness: 0.82, metalness: 0 });

    // Printed outer cases for top stock. Three house-brand prints beat
    // anonymous kraft boxes on the shelf tops.
    const printCase = (
      label: string, sub: string, field: string, band: string, ink: string,
    ) => {
      const tex = canvasTexture(1024, (ctx, s) => {
        ctx.fillStyle = '#b78c5b';
        ctx.fillRect(0, 0, s, s);
        const img = ctx.getImageData(0, 0, s, s);
        for (let i = 0; i < img.data.length; i += 4) {
          const n = (Math.random() - 0.5) * 22;
          img.data[i] += n;
          img.data[i + 1] += n * 0.9;
          img.data[i + 2] += n * 0.7;
        }
        ctx.putImageData(img, 0, 0);
        // label field
        ctx.fillStyle = field;
        ctx.fillRect(s * 0.13, s * 0.3, s * 0.74, s * 0.42);
        ctx.fillStyle = band;
        ctx.fillRect(s * 0.13, s * 0.3, s * 0.74, s * 0.075);
        ctx.fillStyle = '#d9a441';
        ctx.fillRect(s * 0.13, s * 0.69, s * 0.74, s * 0.012);
        ctx.fillStyle = band;
        ctx.font = `600 ${Math.round(s * 0.045)}px Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillText('MERIDIAN MARKET', s / 2, s * 0.36);
        ctx.font = `700 ${Math.round(s * 0.082)}px Georgia, serif`;
        ctx.fillText(label, s / 2, s * 0.49);
        ctx.font = `500 ${Math.round(s * 0.036)}px Helvetica, Arial, sans-serif`;
        ctx.fillStyle = ink;
        ctx.fillText(sub, s / 2, s * 0.555);
        // barcode block
        ctx.fillStyle = '#f7f1e4';
        ctx.fillRect(s * 0.62, s * 0.59, s * 0.22, s * 0.09);
        ctx.fillStyle = '#1a1c19';
        for (let i = 0; i < 16; i++) {
          ctx.fillRect(s * 0.63 + i * 0.012 * s, s * 0.6, (i % 3 === 0 ? 3 : 1.5) / 1024 * s, s * 0.06);
        }
        // edge tape
        ctx.fillStyle = 'rgba(226,212,184,0.75)';
        ctx.fillRect(s * 0.47, 0, s * 0.055, s);
      });
      tex.anisotropy = aniso;
      return new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.9,
        metalness: 0,
        envMapIntensity: 0.15,
      });
    };
    this.casePrint = printCase('Harvest Oat', 'MAPLE & ALMOND  ·  6 × 375 g', '#f1e9d7', '#10382c', '#5d4a32');
    this.casePrintB = printCase('Sea Salt Crisps', 'KETTLE COOKED  ·  12 × 150 g', '#e4e7dd', '#274b3f', '#43503f');
    this.casePrintC = printCase('Tomato Passata', 'TUSCAN GROWN  ·  12 × 680 g', '#f6dfc9', '#7d3324', '#5c3a2b');

    // ---- Stone ------------------------------------------------------------
    const quartzMap = tex.get('quartz', 'albedo', 1);
    this.quartz = new THREE.MeshStandardMaterial({
      map: quartzMap ?? undefined,
      color: 0xf1ede6,
      roughness: 0.24,
      metalness: 0.02,
      envMapIntensity: 0.5,
    });

    // ---- Glass ------------------------------------------------------------
    this.glass = new THREE.MeshPhysicalMaterial({
      color: 0xdbe8e4,
      metalness: 0,
      roughness: 0.055,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: THREE.DoubleSide,
      envMapIntensity: 1.6,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    });
    this.frost = new THREE.MeshPhysicalMaterial({
      color: 0xe7efec,
      metalness: 0,
      roughness: 0.56,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
      envMapIntensity: 0.8,
    });

    // ---- Rubber / mats ----------------------------------------------------
    this.rubber = new THREE.MeshStandardMaterial({ color: 0x232423, roughness: 0.93, metalness: 0 });

    // ---- Slatwall / pegboard shelving back --------------------------------
    const slat = this.makeSlatwallTexture();
    this.slatwall = new THREE.MeshStandardMaterial({
      map: slat.color,
      normalMap: slat.normal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      color: 0xf3f1eb,
      roughness: 0.5,
      metalness: 0.12,
      envMapIntensity: 0.35,
    });

    // ---- Refrigeration case interiors ------------------------------------
    this.caseInterior = new THREE.MeshStandardMaterial({
      color: 0xf5f1e6,
      roughness: 0.82,
      metalness: 0,
      emissive: 0xffeccd,
      emissiveIntensity: 0.1,
      envMapIntensity: 0.2,
    });
    this.caseGlow = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.12, 1.05, 0.92),
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    this.brass = new THREE.MeshStandardMaterial({
      color: 0xb08d4e,
      roughness: 0.34,
      metalness: 0.88,
      envMapIntensity: 0.9,
    });
    this.chalk = new THREE.MeshStandardMaterial({ color: 0x141c17, roughness: 0.92, metalness: 0 });
    const linenMap = tex.get('linen', 'albedo', 1) ?? undefined;
    if (linenMap) {
      linenMap.repeat.set(3, 3);
      linenMap.anisotropy = aniso;
    }
    this.linen = new THREE.MeshStandardMaterial({
      map: linenMap ?? undefined,
      color: 0xd9c9b0,
      roughness: 0.94,
      metalness: 0,
    });
    this.ochrePaint = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.7, metalness: 0.02 });

    // ---- Emissive light panels -------------------------------------------
    const glow = canvasTexture(
      256,
      (ctx, size) => {
        const g = ctx.createLinearGradient(0, 0, 0, size);
        g.addColorStop(0, '#fff9ec');
        g.addColorStop(0.5, '#ffffff');
        g.addColorStop(1, '#fff6e4');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = 'rgba(0,0,0,0.02)';
        for (let i = 0; i < 20; i++) ctx.fillRect(Math.random() * size, 0, Math.random() * 2, size);
      },
      { srgb: true },
    );
    glow.wrapS = glow.wrapT = THREE.ClampToEdgeWrapping;
    this.lightPanel = new THREE.MeshBasicMaterial({
      map: glow,
      color: new THREE.Color(1.9, 1.82, 1.62),
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    this.screen = new THREE.MeshBasicMaterial({ color: 0x11221c, toneMapped: false });
  }

  private makeSlatwallTexture() {
    const size = 512;
    const height = document.createElement('canvas');
    height.width = height.height = size;
    const hctx = height.getContext('2d')!;
    hctx.fillStyle = '#b9b9b9';
    hctx.fillRect(0, 0, size, size);
    const color = document.createElement('canvas');
    color.width = color.height = size;
    const ctx = color.getContext('2d')!;
    ctx.fillStyle = '#f0eeea';
    ctx.fillRect(0, 0, size, size);

    // horizontal slatwall grooves, scaled so a 48 px band ~ 25 mm
    const band = 32;
    for (let y = 0; y < size; y += band) {
      ctx.fillStyle = 'rgba(90,88,82,0.85)';
      ctx.fillRect(0, y, size, 3);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fillRect(0, y + 3, size, 2);
      hctx.fillStyle = '#202020';
      hctx.fillRect(0, y, size, 5);
      hctx.fillStyle = '#e5e5e5';
      hctx.fillRect(0, y + 5, size, 2);
    }
    // pegboard dot field between grooves
    for (let y = band / 2; y < size; y += band) {
      for (let x = 8; x < size; x += 16) {
        ctx.fillStyle = 'rgba(90,88,82,0.28)';
        ctx.beginPath();
        ctx.arc(x, y, 1.35, 0, Math.PI * 2);
        ctx.fill();
        hctx.fillStyle = '#333';
        hctx.beginPath();
        hctx.arc(x, y, 1.8, 0, Math.PI * 2);
        hctx.fill();
      }
    }
    const colorTex = new THREE.CanvasTexture(color);
    colorTex.wrapS = colorTex.wrapT = THREE.RepeatWrapping;
    colorTex.colorSpace = THREE.SRGBColorSpace;
    const normal = normalMapFromHeight(height, 1.8);
    return { color: colorTex, normal };
  }

  async loadFloorBake(): Promise<boolean> {
    try {
      const res = await fetch(asset('bake/floor-light.webp'), { method: 'HEAD' });
      if (!res.ok) return false;
      const t = await new THREE.TextureLoader().loadAsync(asset('bake/floor-light.webp'));
      t.colorSpace = THREE.SRGBColorSpace;
      t.flipY = false;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      t.anisotropy = 4;
      this.floorBake = t;
      this.floor.needsUpdate = true;
      return true;
    } catch {
      return false;
    }
  }
}
