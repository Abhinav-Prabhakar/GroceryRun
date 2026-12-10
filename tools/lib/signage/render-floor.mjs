// Floor graphics, cart corral and the M wall pattern.
import {
  P, F, makeCanvas, paperField, drawText, drawRule, rgba, savePng, aspectLabel, mix, addGrain,
} from './core.mjs';
import { drawMonogram, drawPictogram } from './marks.mjs';

// --- direction arrows -------------------------------------------------------
const ARROWS = [
  { slug: 'produce', label: 'FRESH PRODUCE' },
  { slug: 'cafe', label: 'CAFÉ' },
  { slug: 'checkout', label: 'CHECKOUT' },
];

export function renderArrow(label, color, ink) {
  const W = 1200;
  const H = 520;
  const { canvas, ctx } = makeCanvas(W, H, 2);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 174);
  ctx.lineTo(848, 174);
  ctx.lineTo(848, 92);
  ctx.lineTo(1200, 260);
  ctx.lineTo(848, 428);
  ctx.lineTo(848, 346);
  ctx.lineTo(0, 346);
  ctx.closePath();
  ctx.fill();

  drawText(ctx, label, 76, 286, {
    size: 84, family: F.sans600, tracking: 0.06, color: ink, maxWidth: 700, minSize: 40,
  });
  drawText(ctx, 'MERIDIAN MARKET', 78, 310, {
    size: 9, family: F.sans600, tracking: 0.24, color: ink, alpha: 0.55,
  });
  return { canvas, W, H };
}

export async function renderAllArrows({ log = console.log } = {}) {
  const entries = [];
  for (const arrow of ARROWS) {
    for (const tone of ['cream', 'forest']) {
      const color = tone === 'cream' ? P.cream : P.forest;
      const ink = tone === 'cream' ? P.forest : P.cream;
      const { canvas, W, H } = renderArrow(arrow.label, color, ink);
      const rel = `floor/arrow-${arrow.slug}-${tone}.png`;
      const out = await savePng(canvas, rel);
      entries.push({
        id: `floor-arrow-${arrow.slug}-${tone}`,
        label: `ARROW · ${arrow.label} · ${tone.toUpperCase()}`,
        file: rel,
        width: out.width,
        height: out.height,
        transparent: true,
        intendedUse: `Floor direction arrow to ${arrow.label.toLowerCase()} — ${tone} on transparent. Use the cream version on dark flooring, forest on light.`,
        aspect: aspectLabel(W, H),
        category: 'floor',
        designWidth: W,
        designHeight: H,
        scale: 2,
        colors: [color, ink],
      });
      log(`  floor  ${rel}`);
    }
  }
  return entries;
}

// --- cart corral ------------------------------------------------------------
export async function renderCartCorral({ log = console.log } = {}) {
  const W = 1000;
  const H = 1300;
  const { canvas, ctx } = makeCanvas(W, H, 2, P.cream);
  paperField(ctx, W, H, P.cream, { grain: 0.05 });

  ctx.fillStyle = P.terracotta;
  ctx.fillRect(0, 0, 14, H);
  ctx.strokeStyle = rgba(P.forest, 0.14);
  ctx.lineWidth = 1;
  ctx.strokeRect(50, 50, W - 100, H - 100);

  drawMonogram(ctx, 84, 82, 30, P.forest, { meridian: true, alpha: 0.9, axisAlpha: 0.7 });
  drawText(ctx, 'MERIDIAN MARKET', 124, 104, {
    size: 8.6, family: F.sans600, tracking: 0.24, color: P.forest, alpha: 0.9,
  });
  drawText(ctx, 'CAR PARK', W - 84, 104, {
    size: 8.2, family: F.sans600, tracking: 0.2, color: P.terracotta, align: 'right',
  });

  drawText(ctx, 'CART', 80, 330, {
    size: 132, family: F.display400, tracking: 0.01, color: P.forest,
  });
  drawText(ctx, 'CORRAL', 80, 462, {
    size: 132, family: F.display400, tracking: 0.01, color: P.forest,
  });

  ctx.fillStyle = P.ochre;
  ctx.beginPath();
  ctx.arc(500, 742, 208, 0, Math.PI * 2);
  ctx.fill();
  drawPictogram(ctx, 'cart', 500, 736, 278, P.forest, P.terracotta);

  drawText(ctx, 'RETURN CARTS HERE', 80, 1012, {
    size: 22, family: F.sans600, tracking: 0.16, color: P.forest,
  });
  drawText(ctx, 'THANK YOU — IT KEEPS THE AISLES CLEAR.', 80, 1052, {
    size: 10.4, family: F.sans500, tracking: 0.16, color: P.forest, alpha: 0.6,
  });
  drawRule(ctx, 80, 1108, W - 80, 1108, { color: P.forest, width: 1, alpha: 0.18 });
  drawText(ctx, '48 MERIDIAN LANE · CAR PARK LEVEL 1', 80, 1152, {
    size: 8.2, family: F.sans500, tracking: 0.18, color: P.forest, alpha: 0.5,
  });

  const rel = 'floor/cart-corral.png';
  const out = await savePng(canvas, rel);
  log(`  floor  ${rel}`);
  return [{
    id: 'floor-cart-corral',
    label: 'CART CORRAL',
    file: rel,
    width: out.width,
    height: out.height,
    transparent: false,
    intendedUse: 'Cart-corral sign for the car park and trolley bay — cream field, ochre disc and forest cart pictogram.',
    aspect: aspectLabel(W, H),
    category: 'floor',
    designWidth: W,
    designHeight: H,
    scale: 2,
    colors: [P.cream, P.forest, P.ochre, P.terracotta],
  }];
}

// --- seamless M wall pattern ------------------------------------------------
export async function renderWallPattern({ log = console.log } = {}) {
  const S = 1024;
  const { canvas, ctx } = makeCanvas(S, S, 1, P.forest);
  // Solid field only: no diagonal wash, so the tile repeats seamlessly.
  const marks = mix(P.forest, P.cream, 0.18);
  addGrain(ctx, S, S, { alpha: 0.035 });
  const step = 256;
  const mark = 92;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const cx = step / 2 + col * step;
      const cy = step / 2 + row * step;
      drawMonogram(ctx, cx - mark / 2, cy - mark / 2, mark, marks, {
        meridian: true, alpha: 0.9, axisAlpha: 0.55,
      });
      // a barely-there ochre pin at the intersection
      ctx.fillStyle = rgba(P.ochre, 0.18);
      ctx.beginPath();
      ctx.arc(cx, cy, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const rel = 'floor/wall-pattern-m.png';
  const out = await savePng(canvas, rel);
  log(`  floor  ${rel}`);
  return [{
    id: 'wall-pattern-m',
    label: 'M WALL PATTERN',
    file: rel,
    width: out.width,
    height: out.height,
    transparent: false,
    intendedUse: 'Seamless 1024 wall pattern — tonal monogram grid, forest on forest. Tiles edge to edge for the café wall and back-of-house corridors.',
    aspect: '1:1',
    category: 'floor',
    designWidth: S,
    designHeight: S,
    scale: 1,
    seamless: true,
    colors: [P.forest, P.forestSoft, P.ochre],
  }];
}

export async function renderAllFloor({ log = console.log } = {}) {
  const arrows = await renderAllArrows({ log });
  const corral = await renderCartCorral({ log });
  const pattern = await renderWallPattern({ log });
  return [...arrows, ...corral, ...pattern];
}
