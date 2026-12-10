// Wayfinding plaques — 900 x 900 design, 2x.
import {
  P, F, makeCanvas, paperField, drawText, drawRule, rgba, savePng, aspectLabel,
} from './core.mjs';
import { drawMonogram, drawPictogram } from './marks.mjs';
import { WAYFINDING } from './data.mjs';

const W = 900;
const H = 900;

function arrow(ctx, x, y, dir, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir === 'left' ? -1 : 1, 1);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(34, 0);
  ctx.moveTo(22, -8);
  ctx.lineTo(34, 0);
  ctx.lineTo(22, 8);
  ctx.stroke();
  ctx.restore();
}

export function renderWayfinding(sign, index) {
  const { canvas, ctx } = makeCanvas(W, H, 2, P.forest);
  paperField(ctx, W, H, P.forest, { grain: 0.052 });

  ctx.strokeStyle = rgba(P.cream, 0.2);
  ctx.lineWidth = 1;
  ctx.strokeRect(30, 30, W - 60, H - 60);

  // header
  drawMonogram(ctx, 54, 52, 34, P.cream, { meridian: true, alpha: 0.95, axisAlpha: 0.7 });
  drawText(ctx, 'MERIDIAN MARKET', 98, 76, {
    size: 9, family: F.sans600, tracking: 0.24, color: P.cream, alpha: 0.9,
  });
  drawText(ctx, `WAYFINDING ${String(index + 1).padStart(2, '0')}`, W - 54, 76, {
    size: 8.6, family: F.sans600, tracking: 0.2, color: P.ochre, align: 'right',
  });

  // cream disc + forest glyph
  ctx.fillStyle = P.cream;
  ctx.beginPath();
  ctx.arc(W / 2, 356, 226, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(P.ochre, 0.8);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(W / 2, 356, 239, 0, Math.PI * 2);
  ctx.stroke();
  drawPictogram(ctx, sign.icon, W / 2, 356, 250, P.forest, P.terracotta);

  // label
  drawText(ctx, sign.label, W / 2, 692, {
    size: 40, family: F.sans600, tracking: 0.1, color: P.cream,
    align: 'center', maxWidth: 760, minSize: 24,
  });
  drawText(ctx, sign.detail, W / 2, 731, {
    size: 9.6, family: F.sans500, tracking: 0.22, color: P.ochre,
    align: 'center', maxWidth: 740,
  });

  // footer
  drawRule(ctx, 54, 804, W - 54, 804, { color: P.cream, width: 1, alpha: 0.2 });
  drawText(ctx, 'LEVEL 1 · 48 MERIDIAN LANE', 54, 838, {
    size: 8, family: F.sans500, tracking: 0.18, color: P.cream, alpha: 0.46,
  });
  if (sign.direction) {
    arrow(ctx, W - 200, 834, sign.direction, rgba(P.ochre, 0.95));
    drawText(ctx, sign.footer, W - 54, 838, {
      size: 8, family: F.sans600, tracking: 0.18, color: P.cream, alpha: 0.62, align: 'right',
    });
  } else {
    drawText(ctx, sign.footer, W - 54, 838, {
      size: 8, family: F.sans600, tracking: 0.18, color: P.cream, alpha: 0.52, align: 'right',
    });
  }

  return canvas;
}

export async function renderAllWayfinding({ log = console.log } = {}) {
  const entries = [];
  for (let i = 0; i < WAYFINDING.length; i++) {
    const sign = WAYFINDING[i];
    const rel = `wayfinding/${sign.slug}.png`;
    const canvas = renderWayfinding(sign, i);
    const out = await savePng(canvas, rel);
    entries.push({
      id: `wayfinding-${sign.slug}`,
      label: sign.label,
      file: rel,
      width: out.width,
      height: out.height,
      transparent: false,
      intendedUse: `${sign.label} wayfinding plaque — ${sign.use}. Cream disc, forest pictogram, cream type on forest.`,
      aspect: aspectLabel(W, H),
      category: 'wayfinding',
      designWidth: W,
      designHeight: H,
      scale: 2,
      colors: [P.forest, P.cream, P.ochre],
    });
    log(`  wayfinding ${rel}`);
  }
  return entries;
}
