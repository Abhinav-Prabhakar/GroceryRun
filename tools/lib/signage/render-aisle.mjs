// Hanging aisle signs — 1600 x 440 design, 2x.
import {
  P, F, makeCanvas, paperField, drawText, drawRule, rgba, saveWebp, aspectLabel,
} from './core.mjs';
import { drawMonogram } from './marks.mjs';
import { AISLES, STORE_INFO } from './data.mjs';

const W = 1600;
const H = 440;

export function renderAisleSign(aisle) {
  const { canvas, ctx } = makeCanvas(W, H, 2, P.forest);
  paperField(ctx, W, H, P.forest, { grain: 0.05 });

  // frame rules
  drawRule(ctx, 40, 40, W - 40, 40, { color: P.cream, width: 1, alpha: 0.22 });
  drawRule(ctx, 40, H - 40, W - 40, H - 40, { color: P.cream, width: 1, alpha: 0.22 });

  // header
  drawText(ctx, 'MERIDIAN MARKET', 56, 70, {
    size: 8.8, family: F.sans600, tracking: 0.26, color: P.cream, alpha: 0.9,
  });
  drawText(ctx, 'AISLE DIRECTORY', W - 56, 70, {
    size: 8.4, family: F.sans600, tracking: 0.24, color: P.ochre, alpha: 0.95, align: 'right',
  });

  // number block
  drawText(ctx, 'AISLE', 58, 142, {
    size: 11, family: F.sans600, tracking: 0.3, color: P.ochre,
  });
  drawText(ctx, String(aisle.num).padStart(2, '0'), 50, 336, {
    size: 186, family: F.display400, tracking: -0.005, color: P.cream,
  });
  drawRule(ctx, 300, 118, 300, 348, { color: P.cream, width: 1, alpha: 0.16 });

  // categories, two columns of three
  const cols = [346, 850];
  const rows = [164, 232, 300];
  for (let i = 0; i < 6; i++) {
    const col = Math.floor(i / 3);
    const row = i % 3;
    const x = cols[col];
    const y = rows[row];
    drawRule(ctx, x, y - 6, x + 12, y - 6, { color: P.ochre, width: 1.4, alpha: 0.85 });
    drawText(ctx, aisle.categories[i], x + 24, y, {
      size: 20.5, family: F.sans500, tracking: 0.045, color: P.cream, alpha: 0.94,
      maxWidth: 430,
    });
  }

  // seal
  drawRule(ctx, 1410, 118, 1410, 348, { color: P.cream, width: 1, alpha: 0.16 });
  drawMonogram(ctx, 1462, 148, 50, P.cream, { meridian: true, axisAlpha: 0.6 });
  drawText(ctx, 'EST. 2016', 1487, 262, {
    size: 7.2, family: F.sans600, tracking: 0.19, color: P.cream, alpha: 0.48, align: 'center',
  });

  // footer
  drawText(ctx, 'EST. 2016 · NEIGHBOURHOOD GROCER', 56, 378, {
    size: 7.8, family: F.sans500, tracking: 0.19, color: P.cream, alpha: 0.45,
  });
  drawText(ctx, 'OPEN 7 DAYS · 7AM – 9PM', W - 56, 378, {
    size: 7.8, family: F.sans500, tracking: 0.19, color: P.cream, alpha: 0.45, align: 'right',
  });

  return canvas;
}

export async function renderAllAisles({ log = console.log } = {}) {
  const entries = [];
  for (const aisle of AISLES) {
    const n = String(aisle.num).padStart(2, '0');
    const rel = `aisle/aisle-${n}.webp`;
    const canvas = renderAisleSign(aisle);
    const out = await saveWebp(canvas, rel, { quality: 94 });
    entries.push({
      id: `aisle-${n}`,
      label: `AISLE ${n}`,
      file: rel,
      width: out.width,
      height: out.height,
      transparent: false,
      intendedUse: `Double-sided hanging aisle sign, aisle ${n}. Categories: ${aisle.categories.join(' · ')}. Same artwork on both faces.`,
      aspect: aspectLabel(W, H),
      category: 'aisle',
      designWidth: W,
      designHeight: H,
      scale: 2,
      colors: [P.forest, P.cream, P.ochre],
    });
    log(`  aisle ${rel}`);
  }
  return entries;
}
