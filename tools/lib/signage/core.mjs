// Meridian Market — signage rendering core.
// Everything is drawn in "design units" on a canvas that is scaled 2x.
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '../../..');
export const SIGNS_DIR = path.join(ROOT, 'public/signs');
export const BRAND_DIR = path.join(ROOT, 'public/brand');
export const FONT_DIR = path.join(__dirname, 'fonts');
export const SCALE = 2;

export const P = {
  forest: '#10382C',
  cream: '#F3EEE3',
  chalk: '#FBFAF6',
  terracotta: '#C0603C',
  ochre: '#D9A441',
  oak: '#A9784C',
  walnut: '#4A3428',
  ink: '#151515',
  steel: '#B8BCC0',
  // tonal support
  forestDeep: '#0A2A21',
  forestSoft: '#1B4A3C',
  creamDeep: '#E7DFCF',
  terracottaDeep: '#9E4A2D',
  ochrePale: '#EAC98E',
};

export const F = {
  display300: 'Fraunces 300',
  display400: 'Fraunces 400',
  display500: 'Fraunces 500',
  display600: 'Fraunces 600',
  text400: 'Fraunces Text 400',
  text500: 'Fraunces Text 500',
  sans400: 'Inter 400',
  sans500: 'Inter 500',
  sans600: 'Inter 600',
  sans700: 'Inter 700',
  sansDisplay500: 'Inter Display 500',
};

let fontsReady = false;
export function registerFonts() {
  if (fontsReady) return;
  const files = [
    ['fraunces-display-300.ttf', F.display300],
    ['fraunces-display-400.ttf', F.display400],
    ['fraunces-display-500.ttf', F.display500],
    ['fraunces-display-600.ttf', F.display600],
    ['fraunces-text-400.ttf', F.text400],
    ['fraunces-text-500.ttf', F.text500],
    ['inter-text-400.ttf', F.sans400],
    ['inter-text-500.ttf', F.sans500],
    ['inter-text-600.ttf', F.sans600],
    ['inter-text-700.ttf', F.sans700],
    ['inter-display-500.ttf', F.sansDisplay500],
  ];
  for (const [file, alias] of files) {
    const ok = GlobalFonts.registerFromPath(path.join(FONT_DIR, file), alias);
    if (!ok) throw new Error(`Could not register font ${file}`);
  }
  fontsReady = true;
}

export function makeCanvas(w, h, scale = SCALE, bg = null) {
  const canvas = createCanvas(Math.round(w * scale), Math.round(h * scale));
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
  }
  return { canvas, ctx, w, h, scale };
}

export function rgba(hex, a = 1) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${a})`;
}

export function mix(hexA, hexB, t) {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  const to = (v) => Math.round(v).toString(16).padStart(2, '0');
  return `#${to(ar + (br - ar) * t)}${to(ag + (bg - ag) * t)}${to(ab + (bb - ab) * t)}`;
}

export function fontString(size, family) {
  return `${size}px "${family}"`;
}

export function setType(ctx, { size, family = F.sans400, tracking = 0, color = P.forest }) {
  ctx.font = fontString(size, family);
  ctx.letterSpacing = `${tracking * size}px`;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  return ctx;
}

export function measureText(ctx, text, { size, family = F.sans400, tracking = 0 }) {
  setType(ctx, { size, family, tracking });
  const m = ctx.measureText(text);
  // Canvas adds the trailing tracking; remove it for true optical width.
  return Math.max(0, m.width - tracking * size);
}

export function fitSize(ctx, text, {
  size, family = F.sans400, tracking = 0, maxWidth, minSize = 6,
}) {
  let s = size;
  let width = measureText(ctx, text, { size: s, family, tracking });
  if (!maxWidth || width <= maxWidth) return { size: s, width };
  // proportional first, then a short linear walk for accuracy
  s = Math.max(minSize, Math.floor(s * (maxWidth / width)));
  width = measureText(ctx, text, { size: s, family, tracking });
  while (width > maxWidth && s > minSize) {
    s -= 1;
    width = measureText(ctx, text, { size: s, family, tracking });
  }
  return { size: s, width };
}

export function drawText(ctx, text, x, y, {
  size = 24,
  family = F.sans400,
  tracking = 0,
  color = P.forest,
  align = 'left',
  maxWidth = null,
  minSize = 6,
  alpha = 1,
  baseline = 'alphabetic',
} = {}) {
  let s = size;
  let width = measureText(ctx, text, { size: s, family, tracking });
  if (maxWidth && width > maxWidth) {
    const fitted = fitSize(ctx, text, { size: s, family, tracking, maxWidth, minSize });
    s = fitted.size;
    width = fitted.width;
  }
  setType(ctx, { size: s, family, tracking, color: alpha === 1 ? color : rgba(color, alpha) });
  ctx.textBaseline = baseline;
  let drawX = x;
  if (align === 'center') drawX = x - width / 2;
  else if (align === 'right') drawX = x - width;
  ctx.fillText(text, drawX, y);
  return { width, size: s, x: drawX };
}

export function drawTextTop(ctx, text, x, top, opts = {}) {
  setType(ctx, {
    size: opts.size ?? 24,
    family: opts.family ?? F.sans400,
    tracking: opts.tracking ?? 0,
    color: opts.color ?? P.forest,
  });
  // fit if needed before measuring ascent
  if (opts.maxWidth) {
    const fitted = fitSize(ctx, text, {
      size: opts.size, family: opts.family, tracking: opts.tracking, maxWidth: opts.maxWidth, minSize: opts.minSize ?? 6,
    });
    opts = { ...opts, size: fitted.size };
    setType(ctx, {
      size: opts.size, family: opts.family, tracking: opts.tracking, color: opts.color,
    });
  }
  const m = ctx.measureText(text);
  const ascent = m.actualBoundingBoxAscent || opts.size * 0.72;
  return drawText(ctx, text, x, top + ascent, opts);
}

export function wrapText(ctx, text, {
  size, family = F.sans400, tracking = 0, maxWidth,
}) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (measureText(ctx, test, { size, family, tracking }) <= maxWidth || !line) {
      line = test;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawParagraph(ctx, text, x, y, {
  size = 20, family = F.sans400, tracking = 0.01, maxWidth, lineHeight = 1.45, color = P.forest, align = 'left',
}) {
  const lines = wrapText(ctx, text, { size, family, tracking, maxWidth });
  lines.forEach((line, i) => {
    drawText(ctx, line, x, y + i * size * lineHeight, {
      size, family, tracking, color, align,
    });
  });
  return { lines, height: (lines.length - 1) * size * lineHeight };
}

export function drawRule(ctx, x1, y1, x2, y2, { color = P.forest, width = 1, alpha = 1 } = {}) {
  ctx.save();
  ctx.strokeStyle = alpha === 1 ? color : rgba(color, alpha);
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function drawTickRule(ctx, x1, x2, y, {
  color = P.forest, alpha = 0.35, width = 1, tick = 5,
} = {}) {
  drawRule(ctx, x1, y, x2, y, { color, width, alpha });
  drawRule(ctx, x1, y - tick, x1, y + tick, { color, width, alpha });
  drawRule(ctx, x2, y - tick, x2, y + tick, { color, width, alpha });
}

export function drawDottedLeader(ctx, x1, x2, y, {
  color = P.forest, alpha = 0.28, gap = 7, radius = 0.8,
} = {}) {
  ctx.save();
  ctx.fillStyle = rgba(color, alpha);
  for (let x = x1; x < x2; x += gap) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Subtle paper/ink grain. Deterministic.
let grainTile = null;
function getGrainTile() {
  if (grainTile) return grainTile;
  const c = createCanvas(256, 256);
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  let seed = 20160412;
  const rnd = () => {
    seed ^= seed << 13; seed >>>= 0;
    seed ^= seed >> 17;
    seed ^= seed << 5; seed >>>= 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (rnd() - 0.5) * 90;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = Math.floor(rnd() * 90);
  }
  g.putImageData(img, 0, 0);
  grainTile = c;
  return grainTile;
}

export function addGrain(ctx, w, h, { alpha = 0.06, mode = 'overlay' } = {}) {
  const tile = getGrainTile();
  const pattern = ctx.createPattern(tile, 'repeat');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = mode;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export function paperField(ctx, w, h, base, {
  grain = 0.055, light = null,
} = {}) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  // A whisper of uneven ink/paper tone.
  const g = ctx.createLinearGradient(0, 0, w, h);
  const toLight = base === P.forest || base === P.walnut || base === P.ink;
  g.addColorStop(0, toLight ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.10)');
  g.addColorStop(0.55, 'rgba(255,255,255,0)');
  g.addColorStop(1, toLight ? 'rgba(0,0,0,0.08)' : 'rgba(120,90,50,0.05)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  addGrain(ctx, w, h, { alpha: grain, mode: 'overlay' });
  if (light) {
    const rg = ctx.createRadialGradient(w * 0.18, h * 0.1, 0, w * 0.18, h * 0.1, Math.max(w, h) * 0.9);
    rg.addColorStop(0, rgba(light, 0.10));
    rg.addColorStop(1, rgba(light, 0));
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
  }
}

export async function saveWebp(canvas, relPath, { quality = 94 } = {}) {
  const out = path.join(SIGNS_DIR, relPath);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const buf = canvas.toBuffer('image/png');
  const meta = await sharp(buf)
    .webp({ quality, alphaQuality: 100, effort: 6, smartSubsample: false })
    .toFile(out);
  return { file: relPath, width: meta.width, height: meta.height, size: meta.size };
}

export async function savePng(canvas, relPath) {
  const out = path.join(SIGNS_DIR, relPath);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const buf = canvas.toBuffer('image/png');
  const meta = await sharp(buf)
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(out);
  return { file: relPath, width: meta.width, height: meta.height, size: meta.size };
}

export async function saveBrandPng(target, relPath, width = null) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  let img = sharp(target);
  if (width) img = img.resize({ width, withoutEnlargement: false });
  const meta = await img.png({ compressionLevel: 9 }).toFile(path.join(BRAND_DIR, relPath));
  return meta;
}

export async function svgToPng(svg, relPath, { width = null, height = null } = {}) {
  fs.mkdirSync(BRAND_DIR, { recursive: true });
  let img = sharp(Buffer.from(svg));
  if (width) img = img.resize({ width });
  if (height) img = img.resize({ height });
  const meta = await img.png({ compressionLevel: 9 }).toFile(path.join(BRAND_DIR, relPath));
  return meta;
}

export function gcd(a, b) {
  return b ? gcd(b, a % b) : a;
}

export function aspectLabel(w, h) {
  const g = gcd(Math.round(w), Math.round(h));
  return `${Math.round(w / g)}:${Math.round(h / g)}`;
}

export async function loadCanvasImage(source) {
  if (Buffer.isBuffer(source)) return loadImage(source);
  return loadImage(fs.readFileSync(source));
}
