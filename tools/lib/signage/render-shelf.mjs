// Shelf-talker atlas — 2048 x 2048, 4 x 4 cells of 512.
import {
  P, F, makeCanvas, paperField, drawText, drawRule, measureText, fitSize, rgba, savePng,
} from './core.mjs';
import { drawMonogram } from './marks.mjs';
import { SHELF_TALKERS } from './data.mjs';

const CELL = 512;
const COLS = 4;
const ROWS = 4;

const colorMap = {
  cream: P.cream, forest: P.forest, terracotta: P.terracotta,
  ochre: P.ochre, ink: P.ink, chalk: P.chalk,
};

function renderCell(talker, index) {
  const bg = colorMap[talker.bg];
  const fg = colorMap[talker.fg];
  const accent = colorMap[talker.accent];
  const dark = talker.bg === 'forest' || talker.bg === 'ink' || talker.bg === 'terracotta';
  const { canvas, ctx } = makeCanvas(CELL, CELL, 1, bg);
  paperField(ctx, CELL, CELL, bg, { grain: dark ? 0.055 : 0.04 });

  // cut/frame line
  ctx.strokeStyle = rgba(fg, 0.24);
  ctx.lineWidth = 1;
  ctx.strokeRect(17, 17, CELL - 34, CELL - 34);

  // header
  drawMonogram(ctx, 30, 27, 19, fg, { meridian: true, alpha: 0.9, axisAlpha: 0.65 });
  drawText(ctx, 'MERIDIAN MARKET', 58, 41, {
    size: 6.2, family: F.sans600, tracking: 0.22, color: fg, alpha: 0.72,
  });
  drawText(ctx, `${String(index + 1).padStart(2, '0')} / 16`, CELL - 30, 41, {
    size: 6.2, family: F.sans600, tracking: 0.18, color: fg, alpha: 0.45, align: 'right',
  });

  // main block, fitted to the card
  const maxWidth = CELL - 88;
  const maxHeight = 232;
  const isPrice = talker.kind === 'price';
  const family = isPrice ? F.sans700 : F.display400;
  const tracking = isPrice ? -0.005 : 0.008;
  const leading = isPrice ? 0.9 : 0.88;
  const lines = talker.lines;

  if (isPrice) {
    const amount = lines[lines.length - 1];
    let aSize = 138;
    while (aSize > 60 && measureText(ctx, amount, { size: aSize, family, tracking }) > maxWidth) aSize -= 2;
    const lead = lines.slice(0, -1).join(' ');
    const lSize = 44;
    drawText(ctx, lead, CELL / 2, 206, {
      size: lSize, family: F.sans600, tracking: 0.02, color: fg, align: 'center', maxWidth,
    });
    drawText(ctx, amount, CELL / 2, 352, {
      size: aSize, family, tracking, color: fg, align: 'center', maxWidth,
    });
  } else {
    let size = 124;
    while (size > 30) {
      const widths = lines.map((line) => measureText(ctx, line, { size, family, tracking }));
      const blockH = 0.72 * size + (lines.length - 1) * size * leading;
      if (Math.max(...widths) <= maxWidth && blockH <= maxHeight) break;
      size -= 2;
    }
    const firstBaseline = 256 - ((lines.length - 1) * size * leading) / 2 + 0.36 * size;
    lines.forEach((line, i) => {
      drawText(ctx, line, CELL / 2, firstBaseline + i * size * leading, {
        size, family, tracking, color: fg, align: 'center', maxWidth,
      });
    });
  }

  // accent rule + sub at the foot
  const ruleY = 414;
  drawRule(ctx, CELL / 2 - 14, ruleY, CELL / 2 + 14, ruleY, { color: accent, width: 2.4 });
  drawText(ctx, talker.sub, CELL / 2, 446, {
    size: 8, family: F.sans600, tracking: 0.2, color: fg, alpha: 0.82,
    align: 'center', maxWidth: CELL - 80,
  });

  // ochre corner tick
  ctx.fillStyle = rgba(accent, 0.9);
  ctx.fillRect(CELL - 44, CELL - 44, 14, 3);
  ctx.fillRect(CELL - 33, CELL - 44, 3, 14);

  return canvas;
}

export function renderShelfAtlas() {
  const { canvas, ctx } = makeCanvas(CELL * COLS, CELL * ROWS, 1, P.cream);
  SHELF_TALKERS.forEach((talker, i) => {
    const cell = renderCell(talker, i);
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    ctx.drawImage(cell, col * CELL, row * CELL);
  });
  return canvas;
}

export async function renderShelfTalkers({ log = console.log } = {}) {
  const canvas = renderShelfAtlas();
  const rel = 'shelf-talkers/atlas.png';
  const out = await savePng(canvas, rel);
  log(`  shelf  ${rel}`);
  return [{
    id: 'shelf-talkers-atlas',
    label: 'SHELF-TALKER ATLAS · 16',
    file: rel,
    width: out.width,
    height: out.height,
    transparent: false,
    intendedUse: 'Shelf-talker print atlas — 4 × 4 grid of 512 × 512 cards. Trim on cell edges. Sixteen designs: organic, local, staff pick, new, 2 for $6, save $2, limited, Meridian Select, small batch, peak season, no added sugar, family size, taste of the week, refill & save, only 12 left, ask for a taste.',
    aspect: '1:1',
    category: 'shelf-talker',
    designWidth: 2048,
    designHeight: 2048,
    scale: 1,
    cell: 512,
    columns: COLS,
    rows: ROWS,
    colors: [P.cream, P.forest, P.terracotta, P.ochre, P.ink, P.chalk],
  }];
}
