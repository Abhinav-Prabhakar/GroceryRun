// Shared painting primitives for the MERIDIAN MARKET product system.
// Everything is deterministic: all randomness is seeded, all fonts are local.
import { createCanvas } from '@napi-rs/canvas';

/* ------------------------------------------------------------------ */
/* seeded randomness                                                   */
/* ------------------------------------------------------------------ */

export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngFor(seed) {
  return mulberry32(typeof seed === 'string' ? hashString(seed) : seed >>> 0);
}

export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];
export const between = (rng, a, b) => a + rng() * (b - a);

/* ------------------------------------------------------------------ */
/* colour                                                              */
/* ------------------------------------------------------------------ */

export function rgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h,
    16,
  );
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgba(hex, alpha) {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function toHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function mix(a, b, t) {
  const A = rgb(a);
  const B = rgb(b);
  return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}

export function tint(hex, t) {
  return mix(hex, '#ffffff', t);
}

export function shade(hex, t) {
  return mix(hex, '#000000', t);
}

export function luminance(hex) {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const isDark = (hex) => luminance(hex) < 0.42;

export function inkOn(bg, dark = '#20231f', light = '#f6f0e3') {
  return isDark(bg) ? light : dark;
}

export function pdfSafe(hex) {
  return hex;
}

/* ------------------------------------------------------------------ */
/* type                                                               */
/* ------------------------------------------------------------------ */

export const SERIF = 'Fraunces';
export const SANS = 'Inter';

export function setType(ctx, size, family = SANS, weight = 500, style = '', tracking = 0) {
  ctx.font = `${style ? style + ' ' : ''}${weight} ${size}px ${family}`;
  ctx.letterSpacing = `${tracking}px`;
  return ctx;
}

export function measure(ctx, text) {
  return ctx.measureText(text).width;
}

/** Draw a single line. x is the anchor according to align, y is the baseline. */
export function drawText(
  ctx,
  text,
  x,
  y,
  {
    size = 12,
    family = SANS,
    weight = 500,
    style = '',
    tracking = 0,
    color = '#151515',
    align = 'left',
    alpha = 1,
    squeeze = 1,
    lineWidth = 0,
    stroke = null,
  } = {},
) {
  setType(ctx, size, family, weight, style, tracking);
  const w = measure(ctx, text) * squeeze;
  let dx = 0;
  if (align === 'center') dx = -w / 2;
  else if (align === 'right') dx = -w;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x + dx, y);
  if (squeeze !== 1) ctx.scale(squeeze, 1);
  const px = 0;
  if (stroke) {
    ctx.lineWidth = lineWidth || Math.max(0.4, size * 0.03);
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.strokeText(text, px, 0);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, px, 0);
  ctx.restore();
  return w;
}

/** Returns a font size at which text fits maxWidth. */
export function fitSize(
  ctx,
  text,
  { maxWidth, maxSize, minSize = 5, family = SANS, weight = 500, style = '', tracking = 0 },
) {
  for (let s = maxSize; s >= minSize; s -= 0.5) {
    setType(ctx, s, family, weight, style, tracking);
    if (measure(ctx, text) <= maxWidth) return s;
  }
  return minSize;
}

/** Wrap with the current font already set. Respects explicit newlines. */
export function wrapText(ctx, text, maxWidth) {
  const out = [];
  for (const para of String(text).split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) {
      out.push('');
      continue;
    }
    let line = words[0];
    for (let i = 1; i < words.length; i++) {
      const next = `${line} ${words[i]}`;
      if (measure(ctx, next) <= maxWidth) line = next;
      else {
        out.push(line);
        line = words[i];
      }
    }
    out.push(line);
  }
  return out;
}

/**
 * Find the largest size that wraps into <= maxLines and fits maxWidth.
 * Returns { size, lines, lineHeight, height }.
 */
export function fitBlock(
  ctx,
  text,
  {
    maxWidth,
    maxLines = 2,
    maxSize = 46,
    minSize = 12,
    family = SERIF,
    weight = 700,
    style = '',
    tracking = 0,
    lineFactor = 1.0,
  },
) {
  for (let s = maxSize; s >= minSize; s -= 0.5) {
    setType(ctx, s, family, weight, style, tracking);
    const lines = wrapText(ctx, text, maxWidth);
    if (lines.length <= maxLines && lines.every((l) => measure(ctx, l) <= maxWidth + 0.5)) {
      return { size: s, lines, lineHeight: s * lineFactor, height: lines.length * s * lineFactor };
    }
  }
  setType(ctx, minSize, family, weight, style, tracking);
  const lines = wrapText(ctx, text, maxWidth).slice(0, maxLines);
  return { size: minSize, lines, lineHeight: minSize * lineFactor, height: lines.length * minSize * lineFactor };
}

/** Draw a fitted text block from a top coordinate. */
export function drawBlock(
  ctx,
  block,
  x,
  top,
  { color = '#151515', align = 'left', family = SERIF, weight = 700, style = '', tracking = 0, alpha = 1, squeeze = 1 } = {},
) {
  let y = top + block.size * 0.78;
  for (const line of block.lines) {
    drawText(ctx, line, x, y, {
      size: block.size,
      family,
      weight,
      style,
      tracking,
      color,
      align,
      alpha,
      squeeze,
    });
    y += block.lineHeight;
  }
  return block.height;
}

/** Text set on a circular arc. Letters are rotated individually. */
export function arcText(ctx, text, cx, cy, radius, midAngle, opts = {}) {
  const {
    size = 5,
    family = SANS,
    weight = 700,
    tracking = 0.5,
    color = '#151515',
    flip = false,
    alpha = 1,
  } = opts;
  setType(ctx, size, family, weight, '', tracking);
  const chars = [...text];
  const widths = chars.map((c) => measure(ctx, c));
  const total = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
  let angle = midAngle - total / radius / 2;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < chars.length; i++) {
    const w = widths[i];
    const a = angle + w / radius / 2;
    const x = cx + Math.cos(a) * radius;
    const y = cy + Math.sin(a) * radius;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a + (flip ? -Math.PI / 2 : Math.PI / 2));
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
    angle += (w + tracking) / radius;
  }
  ctx.restore();
  return total;
}

/* ------------------------------------------------------------------ */
/* shapes                                                              */
/* ------------------------------------------------------------------ */

export function rr(ctx, x, y, w, h, r = 0) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function fillRR(ctx, x, y, w, h, r, fill) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function strokeRR(ctx, x, y, w, h, r, stroke, lw = 1) {
  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.stroke();
}

export function line(ctx, x1, y1, x2, y2, color, lw = 1, cap = 'round', dash = null) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = cap;
  if (dash) ctx.setLineDash(dash);
  ctx.stroke();
  ctx.restore();
}

export function path(ctx, pts, close = true) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
}

export function fillPath(ctx, pts, fill) {
  path(ctx, pts);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function star(ctx, cx, cy, r, points = 5, inner = 0.42, fill = null, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = rot + (i * Math.PI) / points;
    const rad = i % 2 === 0 ? r : r * inner;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function diamond(ctx, cx, cy, r, fill, rot = Math.PI / 4) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();
}

export function clipPath(ctx, build, draw) {
  ctx.save();
  ctx.beginPath();
  build(ctx);
  ctx.clip();
  draw(ctx);
  ctx.restore();
}

export function shadowed(ctx, { color = 'rgba(0,0,0,0.22)', blur = 8, x = 0, y = 4 }, draw) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = x;
  ctx.shadowOffsetY = y;
  draw(ctx);
  ctx.restore();
}

export function gradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([t, c]) => g.addColorStop(t, c));
  return g;
}

export function radial(ctx, x0, y0, r0, x1, y1, r1, stops) {
  const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  stops.forEach(([t, c]) => g.addColorStop(t, c));
  return g;
}

/* ------------------------------------------------------------------ */
/* printing texture                                                    */
/* ------------------------------------------------------------------ */

let noiseCanvas = null;
let fiberCanvas = null;

function getNoise() {
  if (noiseCanvas) return noiseCanvas;
  const size = 256;
  const c = createCanvas(size, size);
  const x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const rng = mulberry32(0x51ed270b);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 128 + (rng() - 0.5) * 150;
    const a = 30 + rng() * 34;
    img.data[i] = n;
    img.data[i + 1] = n;
    img.data[i + 2] = n;
    img.data[i + 3] = a;
  }
  x.putImageData(img, 0, 0);
  noiseCanvas = c;
  return c;
}

function getFibers() {
  if (fiberCanvas) return fiberCanvas;
  const c = createCanvas(512, 512);
  const x = c.getContext('2d');
  x.clearRect(0, 0, 512, 512);
  const rng = mulberry32(0x7a11c0de);
  for (let i = 0; i < 520; i++) {
    const a = rng() * Math.PI * 2;
    const len = 3 + rng() * 17;
    const px = rng() * 512;
    const py = rng() * 512;
    x.strokeStyle = `rgba(255,255,255,${0.018 + rng() * 0.035})`;
    x.lineWidth = 0.4 + rng() * 0.7;
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(
      px + Math.cos(a) * len * 0.5,
      py + Math.sin(a) * len * 0.5,
      px + Math.cos(a) * len,
      py + Math.sin(a) * len,
    );
    x.stroke();
  }
  fiberCanvas = c;
  return c;
}

/** Fill a paper-coloured field and add very soft low-frequency mottling. */
export function paperBase(ctx, { base, rng, w = 512, h = 512, kraft = false }) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  const count = kraft ? 9 : 6;
  for (let i = 0; i < count; i++) {
    const x = between(rng, -20, w + 20);
    const y = between(rng, -20, h + 20);
    const r = between(rng, 70, 230);
    const light = rng() > 0.45;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const col = light ? tint(base, 0.16) : shade(base, 0.12);
    g.addColorStop(0, rgba(col, light ? 0.13 : 0.1));
    g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  if (kraft) {
    for (let i = 0; i < 42; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const len = between(rng, 2, 14);
      ctx.strokeStyle = rgba(shade(base, 0.35), 0.07 + rng() * 0.06);
      ctx.lineWidth = 0.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y + between(rng, -1.2, 1.2));
      ctx.stroke();
    }
  }
}

/** Full-cell print finish: fine grain, fibres, soft vignette, faint edge wear. */
export function finishPrint(ctx, { rng, w = ctx.canvas.width, h = ctx.canvas.height, dark = false, strength = 1 }) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  // fine press grain
  const noise = getNoise();
  const pat = ctx.createPattern(noise, 'repeat');
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = (dark ? 0.36 : 0.5) * strength;
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w, h);

  // long paper fibres
  ctx.globalCompositeOperation = 'soft-light';
  ctx.globalAlpha = (dark ? 0.5 : 0.75) * strength;
  const fib = getFibers();
  const fibPat = ctx.createPattern(fib, 'repeat');
  ctx.fillStyle = fibPat;
  ctx.fillRect(0, 0, w, h);

  // warm light falling from top-left
  ctx.globalCompositeOperation = 'soft-light';
  const sheen = ctx.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0, 'rgba(255,255,255,0.11)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0.015)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.07)');
  ctx.globalAlpha = strength;
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // vignette
  ctx.globalCompositeOperation = 'multiply';
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.2, w * 0.5, h * 0.5, w * 0.72);
  vig.addColorStop(0, 'rgba(255,255,255,0)');
  vig.addColorStop(0.62, 'rgba(255,255,255,0)');
  vig.addColorStop(1, dark ? 'rgba(34,26,18,0.34)' : 'rgba(37,30,20,0.19)');
  ctx.globalAlpha = strength;
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // tiny flecks of ink/starch
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 18; i++) {
    ctx.globalAlpha = (0.025 + rng() * 0.045) * strength;
    ctx.fillStyle = rng() > 0.4 ? '#241d14' : '#fffdf6';
    const s = between(rng, 0.4, 1.1) * (w / 512);
    ctx.fillRect(rng() * w, rng() * h, s, s);
  }
  ctx.restore();
}

/** Fine hairline grid / plate texture used by some brands. */
export function hatch(
  ctx,
  { x = 0, y = 0, w = 512, h = 512, angle = -0.6, gap = 4, color = 'rgba(0,0,0,0.08)', lw = 0.5 },
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(angle);
  const span = Math.max(w, h) * 1.5;
  for (let i = -span / 2; i <= span / 2; i += gap) {
    ctx.beginPath();
    ctx.moveTo(i, -span / 2);
    ctx.lineTo(i, span / 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  ctx.restore();
}

export function dots(ctx, { x = 0, y = 0, w = 512, h = 512, gap = 8, r = 0.6, color = 'rgba(0,0,0,0.12)' }) {
  ctx.save();
  ctx.fillStyle = color;
  for (let yy = y; yy < y + h; yy += gap) {
    for (let xx = x; xx < x + w; xx += gap) {
      ctx.beginPath();
      ctx.arc(xx, yy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* packaging parts                                                     */
/* ------------------------------------------------------------------ */

const BARCODE_DIGITS = (seed) => {
  const rng = rngFor(seed);
  let d = '0';
  for (let i = 0; i < 11; i++) d += Math.floor(rng() * 10);
  // UPC-A check digit
  let sum = 0;
  for (let i = 0; i < 11; i++) sum += Number(d[i]) * (i % 2 === 0 ? 3 : 1);
  d += String((10 - (sum % 10)) % 10);
  return d;
};

/** Fictional UPC-A. Draws light backing, bars and human-readable digits. */
export function drawBarcode(
  ctx,
  x,
  y,
  w,
  h,
  seed,
  { bg = '#fdfaf1', ink = '#171512', digits = true, border = false, alpha = 1 } = {},
) {
  const rng = rngFor(`${seed}:barcode`);
  const digitsStr = BARCODE_DIGITS(seed);
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (bg) {
    fillRR(ctx, x, y, w, h, Math.min(2.2, w * 0.02), bg);
  }
  if (border) {
    strokeRR(ctx, x, y, w, h, Math.min(2.2, w * 0.02), rgba(ink, 0.18), 0.5);
  }
  const padX = w * 0.075;
  const textH = digits ? Math.max(4.2, h * 0.17) : 0;
  const barTop = y + h * 0.12;
  const barH = h - h * 0.12 - (digits ? textH + h * 0.07 : h * 0.07);
  const usable = w - padX * 2;
  const bars = [];
  let units = 0;
  // guard
  bars.push({ u: 1, ink: true });
  units += 1;
  for (let i = 0; i < 26; i++) {
    const u = 0.7 + rng() * 2.25;
    bars.push({ u, ink: i % 2 === 0 });
    units += u;
  }
  bars.push({ u: 1, ink: true });
  units += 1;
  const scale = usable / units;
  let cx = x + padX;
  for (const b of bars) {
    if (b.ink) {
      ctx.fillStyle = ink;
      ctx.fillRect(cx, barTop, Math.max(0.6, b.u * scale * 0.82), barH);
    }
    cx += b.u * scale;
  }
  if (digits) {
    setType(ctx, textH * 0.95, SANS, 600, '', 0.35);
    ctx.fillStyle = ink;
    const groups = `${digitsStr[0]}  ${digitsStr.slice(1, 6)}  ${digitsStr.slice(6, 11)}  ${digitsStr[11]}`;
    const tw = measure(ctx, groups);
    ctx.fillText(groups, x + (w - tw) / 2, y + h - h * 0.075);
  }
  ctx.restore();
  return digitsStr;
}

/** Recycling mark: three broken sides of a triangle with arrowheads. */
export function drawRecycle(ctx, cx, cy, size, color = '#2a332b', lw = null) {
  const r = size / 2;
  const lwv = lw ?? Math.max(0.8, size * 0.11);
  const pts = [];
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
    pts.push([cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82]);
  }
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lwv;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % 3];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy);
    const ux = dx / l;
    const uy = dy / l;
    const start = [a[0] + ux * l * 0.14, a[1] + uy * l * 0.14];
    const end = [a[0] + ux * l * 0.72, a[1] + uy * l * 0.72];
    ctx.beginPath();
    ctx.moveTo(start[0], start[1]);
    ctx.lineTo(end[0], end[1]);
    ctx.stroke();
    const ah = lwv * 2.1;
    const px = -uy;
    const py = ux;
    ctx.beginPath();
    ctx.moveTo(end[0] + ux * ah, end[1] + uy * ah);
    ctx.lineTo(end[0] + px * ah * 0.9 - ux * ah * 0.2, end[1] + py * ah * 0.9 - uy * ah * 0.2);
    ctx.lineTo(end[0] - px * ah * 0.9 - ux * ah * 0.2, end[1] - py * ah * 0.9 - uy * ah * 0.2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawSeal(
  ctx,
  cx,
  cy,
  r,
  { fill, ring = '#20352b', ink = '#20352b', arc = 'SMALL BATCH', center = 'MFD', sub = 'EST. 1998', arc2 = '', font = SERIF } = {},
) {
  ctx.save();
  if (fill) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = ring;
  ctx.lineWidth = Math.max(0.55, r * 0.03);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = Math.max(0.35, r * 0.014);
  ctx.beginPath();
  ctx.arc(cx, cy, r - Math.max(2.2, r * 0.11), 0, Math.PI * 2);
  ctx.stroke();
  if (arc) {
    arcText(ctx, arc, cx, cy, r - r * 0.07, -Math.PI / 2, {
      size: Math.max(3.6, r * 0.13),
      family: SANS,
      weight: 700,
      tracking: Math.max(0.3, r * 0.012),
      color: ink,
    });
  }
  if (arc2) {
    arcText(ctx, arc2, cx, cy, r - r * 0.07, Math.PI / 2, {
      size: Math.max(3.4, r * 0.12),
      family: SANS,
      weight: 700,
      tracking: Math.max(0.2, r * 0.01),
      color: ink,
      flip: true,
    });
  }
  const centerSize = Math.max(5, r * (center.length > 5 ? 0.24 : 0.32));
  drawText(ctx, center, cx, cy + centerSize * 0.06, {
    size: centerSize,
    family: font,
    weight: 800,
    color: ink,
    align: 'center',
  });
  if (sub) {
    drawText(ctx, sub, cx, cy + centerSize * 0.7, {
      size: Math.max(3.2, r * 0.105),
      family: SANS,
      weight: 700,
      tracking: 0.35,
      color: ink,
      align: 'center',
    });
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* net weight + nutrition microcopy                                    */
/* ------------------------------------------------------------------ */

export function weightLines(weight) {
  const raw = String(weight).trim();
  let m = raw.match(/^([\d.]+)\s*bags\s*\/\s*([\d.]+)\s*oz$/i);
  if (m) {
    const g = Math.round(Number(m[2]) * 28.3495);
    return [`${m[1]} TEA BAGS`, `NET WT ${m[2]} OZ (${g} g)`];
  }
  m = raw.match(/^([\d.]+)\s*oz$/i);
  if (m) {
    const g = Math.round(Number(m[1]) * 28.3495);
    return ['NET WT', `${m[1]} OZ (${g} g)`];
  }
  m = raw.match(/^([\d.]+)\s*fl\s*oz$/i);
  if (m) {
    const l = (Number(m[1]) * 0.0295735).toFixed(2);
    return ['NET CONT', `${m[1]} FL OZ (${l} L)`];
  }
  m = raw.match(/^([\d.]+)\s*gal$/i);
  if (m) {
    const l = (Number(m[1]) * 3.78541).toFixed(2);
    return ['NET CONT', `${m[1]} GAL (${l} L)`];
  }
  m = raw.match(/^([\d.]+)\s*lb$/i);
  if (m) {
    const kg = (Number(m[1]) * 0.453592).toFixed(2);
    return ['NET WT', `${m[1]} LB (${kg} kg)`];
  }
  m = raw.match(/^([\d.]+)\s*rolls$/i);
  if (m) return [`${m[1]} ROLLS`, raw.toUpperCase()];
  m = raw.match(/^([\d.]+)\s*ct$/i);
  if (m) return [`${m[1]} CT`, 'COUNT'];
  if (/^[\d.]+\s*bars$/i.test(raw)) return [raw.toUpperCase(), 'SIX BARS'];
  return ['NET WT', raw.toUpperCase()];
}

const NUTRITION = {
  cereal: ['Per 3/4 cup (40 g)', [['Calories', '150'], ['Total Fat', '2.5 g'], ['Sodium', '95 mg'], ['Total Carb', '30 g'], ['Protein', '5 g']]],
  snacks: ['Per 1 oz (28 g)', [['Calories', '150'], ['Total Fat', '9 g'], ['Sodium', '140 mg'], ['Total Carb', '15 g'], ['Protein', '2 g']]],
  beverages: ['Per 12 fl oz', [['Calories', '90'], ['Total Fat', '0 g'], ['Sodium', '15 mg'], ['Total Carb', '23 g'], ['Protein', '0 g']]],
  canned: ['Per 1/2 cup (120 g)', [['Calories', '80'], ['Total Fat', '1 g'], ['Sodium', '320 mg'], ['Total Carb', '14 g'], ['Protein', '4 g']]],
  'pasta-rice': ['Per 2 oz dry (56 g)', [['Calories', '210'], ['Total Fat', '1 g'], ['Sodium', '0 mg'], ['Total Carb', '42 g'], ['Protein', '7 g']]],
  'sauces-oils': ['Per 1 tbsp (15 ml)', [['Calories', '120'], ['Total Fat', '14 g'], ['Sodium', '180 mg'], ['Total Carb', '2 g'], ['Protein', '0 g']]],
  baking: ['Per 1/4 cup (30 g)', [['Calories', '110'], ['Total Fat', '0.5 g'], ['Sodium', '0 mg'], ['Total Carb', '23 g'], ['Protein', '3 g']]],
  'coffee-tea': ['Per 8 fl oz brewed', [['Calories', '2'], ['Total Fat', '0 g'], ['Sodium', '0 mg'], ['Total Carb', '0 g'], ['Protein', '0 g']]],
  dairy: ['Per 1 cup (240 ml)', [['Calories', '150'], ['Total Fat', '8 g'], ['Sodium', '125 mg'], ['Total Carb', '12 g'], ['Protein', '8 g']]],
  frozen: ['Per 1 cup (220 g)', [['Calories', '280'], ['Total Fat', '12 g'], ['Sodium', '540 mg'], ['Total Carb', '32 g'], ['Protein', '11 g']]],
  household: ['Directions', [['Spray surface', ''], ['Wipe clean', ''], ['Rinse well', ''], ['Test first', '']]],
  'personal-care': ['Ingredients', [['Water', ''], ['Coco-glucoside', ''], ['Glycerin', ''], ['Oat extract', '']]],
  pet: ['Per cup (110 g)', [['Protein', '26% min'], ['Fat', '15% min'], ['Fiber', '4% max'], ['Moisture', '10% max'], ['Calories', '410']]],
  baby: ['Per 1/4 cup (15 g)', [['Calories', '60'], ['Total Fat', '1 g'], ['Sodium', '5 mg'], ['Total Carb', '11 g'], ['Protein', '2 g']]],
  international: ['Per 1/2 cup (120 ml)', [['Calories', '120'], ['Total Fat', '11 g'], ['Sodium', '35 mg'], ['Total Carb', '3 g'], ['Protein', '1 g']]],
  candy: ['Per 1/3 bar (30 g)', [['Calories', '170'], ['Total Fat', '12 g'], ['Sodium', '25 mg'], ['Total Carb', '15 g'], ['Protein', '2 g']]],
  condiments: ['Per 1 tbsp (17 g)', [['Calories', '35'], ['Total Fat', '0 g'], ['Sodium', '190 mg'], ['Total Carb', '8 g'], ['Protein', '0 g']]],
  'paper-goods': ['Specifications', [['2 ply', ''], ['120 sheets', ''], ['Recycled fibre', '']]],
};

export function panelSpec(category, rng) {
  const base = NUTRITION[category] || NUTRITION.cereal;
  const [serving, rows] = base;
  return { serving, rows };
}

/**
 * Tiny nutrition / directions panel. Returns total height used.
 * `ink` and `muted` must contrast with the surface.
 */
export function drawMicroPanel(
  ctx,
  x,
  y,
  w,
  {
    category = 'cereal',
    rng = rngFor('panel'),
    ink = '#2a2c27',
    accent = '#2a2c27',
    ingredients = '',
    title = null,
    maxIngredients = 2,
    compact = false,
  } = {},
) {
  const spec = panelSpec(category, rng);
  const titleText =
    title ||
    (category === 'pet'
      ? 'GUARANTEED ANALYSIS'
      : ['household', 'personal-care', 'paper-goods'].includes(category)
        ? spec.serving.toUpperCase()
        : 'NUTRITION FACTS');
  const titleSize = compact ? 4.9 : 5.3;
  const rowSize = compact ? 3.65 : 4.05;
  const lineGap = compact ? 5.3 : 5.85;
  let cy = y;
  setType(ctx, titleSize, SANS, 800, '', 0.25);
  ctx.fillStyle = ink;
  const titleW = measure(ctx, titleText);
  ctx.fillText(titleText, x, cy + titleSize * 0.8);
  cy += titleSize + 2.2;
  line(ctx, x, cy, x + w, cy, rgba(ink, 0.45), 0.55);
  cy += 2.4;
  if (!['household', 'personal-care', 'paper-goods', 'pet'].includes(category)) {
    drawText(ctx, spec.serving, x, cy + rowSize * 0.2, {
      size: rowSize * 0.93,
      family: SANS,
      weight: 500,
      color: rgba(ink, 0.75),
    });
    cy += lineGap * 0.95;
  }
  for (const [label, value] of spec.rows) {
    drawText(ctx, label, x, cy + rowSize * 0.8, {
      size: rowSize,
      family: SANS,
      weight: 600,
      color: ink,
    });
    if (value) {
      drawText(ctx, value, x + w, cy + rowSize * 0.8, {
        size: rowSize,
        family: SANS,
        weight: 600,
        color: ink,
        align: 'right',
      });
    }
    cy += lineGap;
  }
  if (ingredients) {
    cy += 1.2;
    line(ctx, x, cy, x + w, cy, rgba(ink, 0.35), 0.45);
    cy += 2.1;
    setType(ctx, rowSize * 0.88, SANS, 500, '', 0);
    const lines = wrapText(ctx, `Ingredients: ${ingredients}`, w).slice(0, maxIngredients);
    for (const l of lines) {
      ctx.fillStyle = rgba(ink, 0.8);
      ctx.fillText(l, x, cy + rowSize * 0.75);
      cy += lineGap * 0.84;
    }
  }
  return cy - y;
}

/** Small upright barcode label in the footer, with optional recycling. */
export function drawFooterBarcode(ctx, x, y, w, weight, seed, { ink = '#171512', bg = '#fbf7ea', recycle = true, recycleColor = null } = {}) {
  const h = 42;
  drawBarcode(ctx, x, y, w, h, seed, { bg, ink, digits: true });
  if (recycle) {
    drawRecycle(ctx, x + w - 4, y + h + 9, 8.5, recycleColor || ink, 0.95);
    drawText(ctx, 'PLEASE RECYCLE', x + w - 16, y + h + 10.5, {
      size: 3.6,
      family: SANS,
      weight: 700,
      tracking: 0.25,
      color: recycleColor || ink,
      align: 'right',
    });
  }
  return h;
}
