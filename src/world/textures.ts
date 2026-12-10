import * as THREE from 'three';
import { mulberry32 } from '../utils/seed';
import { asset } from '../utils/base';

/**
 * Texture library. Prefers the hand-prepared CC0 texture set in
 * /textures/manifest.json, and falls back to generated canvas textures so the
 * scene always builds (useful during art direction / offline).
 */

export type TextureEntry = {
  id: string;
  name?: string;
  files?: Record<string, string>;
  albedo?: string;
  normal?: string;
  roughness?: string;
  metalness?: string;
  tileMeters?: number;
  source?: string;
  license?: string;
};

type Manifest = { materials: TextureEntry[] };

export class TextureLibrary {
  ready = false;
  manifest: Manifest = { materials: [] };
  private loader = new THREE.TextureLoader();
  private cache = new Map<string, THREE.Texture>();
  maxAnisotropy = 4;

  constructor(private renderer?: THREE.WebGLRenderer) {
    if (renderer) this.maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }

  async load(): Promise<void> {
    try {
      const res = await fetch(asset('textures/manifest.json'), { cache: 'no-cache' });
      if (res.ok) {
        const json = (await res.json()) as Manifest | TextureEntry[];
        this.manifest = Array.isArray(json) ? { materials: json } : json;
      }
    } catch {
      // offline / pre-texture build: fallbacks below
    }
    this.ready = true;
  }

  hasTextures() {
    return this.manifest.materials.length > 0;
  }

  private find(id: string): TextureEntry | undefined {
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
    const key = norm(id);
    return this.manifest.materials.find((m) => norm(m.id) === key) ??
      this.manifest.materials.find((m) => norm(m.id).includes(key) || key.includes(norm(m.id)));
  }

  /** Load an albedo/roughness/normal map from the manifest, or return undefined. */
  get(
    id: string,
    kind: 'albedo' | 'normal' | 'roughness' | 'metalness' = 'albedo',
    repeat = 1,
    colorSpace: 'srgb' | 'linear' = kind === 'albedo' ? 'srgb' : 'linear',
  ): THREE.Texture | undefined {
    const entry = this.find(id);
    if (!entry) return undefined;
    const files = entry.files ?? entry;
    const path = (files as Record<string, string | undefined>)[kind];
    if (!path) return undefined;
    const url = path.startsWith('/') ? asset(path) : asset(`textures/${path}`);
    const cacheKey = `${url}@${repeat}`;
    let tex = this.cache.get(cacheKey);
    if (!tex) {
      tex = this.loader.load(url);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat, repeat);
      tex.colorSpace = colorSpace === 'srgb' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      tex.anisotropy = this.maxAnisotropy;
      this.cache.set(cacheKey, tex);
    }
    return tex;
  }

  /** Convenience: a loaded map by explicit URL. */
  urlTexture(url: string, colorSpace: 'srgb' | 'linear', repeat = 1): THREE.Texture {
    const key = `${url}@${repeat}@${colorSpace}`;
    let tex = this.cache.get(key);
    if (!tex) {
      tex = this.loader.load(url);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat, repeat);
      tex.colorSpace = colorSpace === 'srgb' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      tex.anisotropy = this.maxAnisotropy;
      this.cache.set(key, tex);
    }
    return tex;
  }

  get tileMeters() {
    return (id: string) => this.find(id)?.tileMeters ?? 1;
  }
}

// ---------------------------------------------------------------------------
// Canvas texture helpers
// ---------------------------------------------------------------------------

export function canvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  options: { srgb?: boolean; repeat?: number; aniso?: number } = {},
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(options.repeat ?? 1, options.repeat ?? 1);
  tex.colorSpace = options.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = options.aniso ?? 4;
  tex.needsUpdate = true;
  return tex;
}

export function normalMapFromHeight(height: HTMLCanvasElement, strength = 2.0): THREE.CanvasTexture {
  const w = height.width;
  const h = height.height;
  const src = height.getContext('2d')!.getImageData(0, 0, w, h).data;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const at = (x: number, y: number) => src[((y + h) % h * w + (x + w) % w) * 4] / 255;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * w + x) * 4;
      img.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
      img.data[i + 2] = (1 / len) * 0.5 * 255 + 127;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(out);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

export function makeTerrazzoFallback(seed = 4): {
  albedo: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
} {
  const size = 1024;
  const rng = mulberry32(seed);
  const height = document.createElement('canvas');
  height.width = height.height = size;
  const hctx = height.getContext('2d')!;
  hctx.fillStyle = '#bdbdbd';
  hctx.fillRect(0, 0, size, size);

  const albedo = document.createElement('canvas');
  albedo.width = albedo.height = size;
  const ctx = albedo.getContext('2d')!;
  ctx.fillStyle = '#d9d4c9';
  ctx.fillRect(0, 0, size, size);

  // fine aggregate
  for (let i = 0; i < 9000; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.5 + rng() * 1.8;
    const tones = ['#f2efe8', '#c9c4b8', '#8e8b84', '#e5d6c4', '#a9a49a', '#6e6c68'];
    ctx.fillStyle = tones[Math.floor(rng() * tones.length)];
    ctx.beginPath();
    ctx.ellipse(x, y, r * (0.7 + rng() * 1.8), r * 0.6, rng() * 3.14, 0, Math.PI * 2);
    ctx.fill();
  }
  // larger chips
  for (let i = 0; i < 320; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 3 + rng() * 9;
    const pts = 4 + Math.floor(rng() * 4);
    const tone = rng() < 0.58 ? '#e9e4d8' : rng() < 0.6 ? '#a7a299' : '#6f6d67';
    ctx.fillStyle = tone;
    ctx.beginPath();
    for (let p = 0; p < pts; p++) {
      const a = (p / pts) * Math.PI * 2;
      const rr = r * (0.5 + rng() * 0.7);
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr * 0.8;
      if (p === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  // grout grid: 1.2 m tiles at 1.2 m texture scale → one tile per texture
  ctx.strokeStyle = 'rgba(95,92,86,0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(3, 3, size - 6, size - 6);

  // subtle polish clouds
  for (let i = 0; i < 30; i++) {
    const g = ctx.createRadialGradient(rng() * size, rng() * size, 0, rng() * size, rng() * size, 40 + rng() * 220);
    g.addColorStop(0, 'rgba(255,255,255,0.035)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // roughness: polished stones, rougher grout
  const rough = document.createElement('canvas');
  rough.width = rough.height = size;
  const rctx = rough.getContext('2d')!;
  rctx.fillStyle = '#6f6f6f';
  rctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 6000; i++) {
    rctx.fillStyle = rng() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
    rctx.beginPath();
    rctx.arc(rng() * size, rng() * size, rng() * 7, 0, Math.PI * 2);
    rctx.fill();
  }
  rctx.strokeStyle = 'rgba(255,255,255,0.65)';
  rctx.lineWidth = 5;
  rctx.strokeRect(0, 0, size, size);

  const albedoTex = new THREE.CanvasTexture(albedo);
  albedoTex.wrapS = albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  const roughTex = new THREE.CanvasTexture(rough);
  roughTex.wrapS = roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.colorSpace = THREE.NoColorSpace;

  return { albedo: albedoTex, roughness: roughTex, normal: normalMapFromHeight(height, 0.9) };
}

export function makeWoodFallback(seed = 12, dark = false): THREE.Texture {
  const size = 512;
  const rng = mulberry32(seed);
  return canvasTexture(
    size,
    (ctx) => {
      const base = dark ? '#4a3428' : '#a9784c';
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 48; i++) {
        const y = (i / 48) * size + rng() * 8;
        ctx.strokeStyle = `rgba(${dark ? '25,15,10' : '92,58,32'},${0.08 + rng() * 0.18})`;
        ctx.lineWidth = 0.6 + rng() * 2.2;
        ctx.beginPath();
        for (let x = 0; x <= size; x += 8) {
          const yy = y + Math.sin(x * 0.03 + i * 1.7) * (2 + rng() * 3) + Math.sin(x * 0.009 + i) * 6;
          if (x === 0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        // knots
        const x = rng() * size;
        const y = rng() * size;
        ctx.strokeStyle = `rgba(40,24,14,0.15)`;
        for (let k = 0; k < 5; k++) {
          ctx.beginPath();
          ctx.ellipse(x, y, 5 + k * 6, 3 + k * 3, rng(), 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      for (let i = 0; i < 900; i++) ctx.fillRect(rng() * size, rng() * size, 1, 1);
    },
    { srgb: true },
  );
}

export function makeAcousticFallback(): { albedo: THREE.Texture; normal: THREE.Texture } {
  const size = 512;
  const height = document.createElement('canvas');
  height.width = height.height = size;
  const hctx = height.getContext('2d')!;
  hctx.fillStyle = '#bfbfbf';
  hctx.fillRect(0, 0, size, size);
  const albedo = document.createElement('canvas');
  albedo.width = albedo.height = size;
  const ctx = albedo.getContext('2d')!;
  ctx.fillStyle = '#efeee9';
  ctx.fillRect(0, 0, size, size);
  // fissured mineral tile
  for (let i = 0; i < 700; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = Math.random() < 0.5 ? 'rgba(180,176,166,0.20)' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 1.6, 0, Math.PI * 2);
    ctx.fill();
    hctx.fillStyle = Math.random() < 0.5 ? '#a8a8a8' : '#d0d0d0';
    hctx.beginPath();
    hctx.arc(x, y, Math.random() * 2.2, 0, Math.PI * 2);
    hctx.fill();
  }
  // micro perforation grid
  for (let y = 8; y < size; y += 16) {
    for (let x = 8; x < size; x += 16) {
      ctx.fillStyle = 'rgba(140,137,129,0.20)';
      ctx.beginPath();
      ctx.arc(x + (y % 32 === 0 ? 4 : 0), y, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(albedo);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return { albedo: tex, normal: normalMapFromHeight(height, 0.7) };
}

export function makeMetalRoughness(): THREE.Texture {
  return canvasTexture(
    512,
    (ctx, size) => {
      ctx.fillStyle = '#5a5a5a';
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 3500; i++) {
        const y = Math.random() * size;
        ctx.strokeStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + Math.random() * 0.09})`;
        ctx.lineWidth = 0.4 + Math.random();
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(size, y + Math.sin(y) * 2);
        ctx.stroke();
      }
    },
    { srgb: false },
  );
}

export function makeCardboardFallback(): THREE.Texture {
  return canvasTexture(
    512,
    (ctx, size) => {
      ctx.fillStyle = '#b78e5e';
      ctx.fillRect(0, 0, size, size);
      const img = ctx.getImageData(0, 0, size, size);
      for (let i = 0; i < img.data.length; i += 4) {
        const n = (Math.random() - 0.5) * 22;
        img.data[i] += n;
        img.data[i + 1] += n;
        img.data[i + 2] += n * 0.8;
      }
      ctx.putImageData(img, 0, 0);
      for (let i = 0; i < 1200; i++) {
        ctx.fillStyle = `rgba(80,55,32,${Math.random() * 0.08})`;
        ctx.fillRect(Math.random() * size, Math.random() * size, 2 + Math.random() * 4, 1);
      }
      ctx.strokeStyle = 'rgba(70,45,25,0.28)';
      ctx.lineWidth = 2;
      for (let y = 24; y < size; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x < size; x += 8) ctx.lineTo(x, y + Math.sin(x * 0.1) * 1.5);
        ctx.stroke();
      }
    },
    { srgb: true },
  );
}
