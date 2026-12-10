// Department price boards — 2000 x 520 design, 2x.
import {
  P, F, makeCanvas, paperField, drawText, drawRule, drawDottedLeader as dotted,
  measureText, rgba, saveWebp, aspectLabel,
} from './core.mjs';
import { drawMonogram } from './marks.mjs';
import { PRICE_BOARDS } from './data.mjs';

const W = 2000;
const H = 520;

function stamp(ctx, label, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.035);
  ctx.strokeStyle = P.terracotta;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(0, 0, 236, 64);
  ctx.strokeStyle = rgba(P.terracotta, 0.55);
  ctx.lineWidth = 0.9;
  ctx.strokeRect(5, 5, 226, 54);
  drawText(ctx, label, 118, 33, {
    size: 14, family: F.sans700, tracking: 0.12, color: P.terracotta, align: 'center',
  });
  drawText(ctx, 'CUT TO ORDER', 118, 49, {
    size: 7.5, family: F.sans600, tracking: 0.18, color: P.terracotta, align: 'center', alpha: 0.8,
  });
  ctx.restore();
}

export function renderPriceBoard(board) {
  const { canvas, ctx } = makeCanvas(W, H, 2, P.chalk);
  paperField(ctx, W, H, P.chalk, { grain: 0.04 });

  // header band
  ctx.fillStyle = P.forest;
  ctx.fillRect(0, 0, W, 56);
  drawText(ctx, 'MERIDIAN MARKET', 50, 35, {
    size: 8.6, family: F.sans600, tracking: 0.26, color: P.cream, alpha: 0.92,
  });
  drawText(ctx, 'CASE PRICES · DECEMBER 2026', W - 50, 35, {
    size: 8.2, family: F.sans600, tracking: 0.2, color: P.cream, alpha: 0.72, align: 'right',
  });

  // department block
  drawRule(ctx, 52, 92, 112, 92, { color: P.terracotta, width: 2.6 });
  drawText(ctx, board.dept, 52, 180, {
    size: 86, family: F.display400, tracking: 0.01, color: P.forest, maxWidth: 600, minSize: 50,
  });
  drawText(ctx, board.sub, 54, 218, {
    size: 11.6, family: F.sans600, tracking: 0.16, color: P.terracotta, maxWidth: 590,
  });

  if (board.stamp) stamp(ctx, board.stamp, 54, 286);

  // small colophon
  drawMonogram(ctx, 54, 430, 24, P.forest, { meridian: true, alpha: 0.55, axisAlpha: 0.6 });
  drawText(ctx, `DEPT. ${board.index} / 16 · PRICE BOARD`, 90, 450, {
    size: 8.2, family: F.sans600, tracking: 0.19, color: P.forest, alpha: 0.44,
  });

  // divider
  drawRule(ctx, 690, 92, 690, 470, { color: P.forest, width: 1, alpha: 0.14 });

  // prices
  const colX = [730, 1360];
  const colRight = [1280, 1950];
  const rowBase = [142, 268, 394];
  for (let i = 0; i < board.items.length; i++) {
    const item = board.items[i];
    const col = Math.floor(i / 3);
    const row = i % 3;
    const x = colX[col];
    const right = colRight[col];
    const y = rowBase[row];

    drawText(ctx, item.name.toUpperCase(), x, y, {
      size: 18.6, family: F.sans600, tracking: 0.02, color: P.forest, maxWidth: right - x - 110,
    });
    drawText(ctx, item.unit.toUpperCase(), x, y + 22, {
      size: 9.2, family: F.sans500, tracking: 0.14, color: P.forest, alpha: 0.46,
    });
    const nameW = measureText(ctx, item.name.toUpperCase(), {
      size: 18.6, family: F.sans600, tracking: 0.02,
    });
    dotted(ctx, x + nameW + 18, right - 100, y - 6, {
      color: P.forest, alpha: 0.26, gap: 7, radius: 0.75,
    });
    drawText(ctx, item.price, right, y, {
      size: 28, family: F.sans600, tracking: 0.005, color: P.forest, align: 'right',
    });
    if (row < 2) drawRule(ctx, x, y + 42, right, y + 42, { color: P.forest, width: 1, alpha: 0.11 });
  }
  drawRule(ctx, 1320, 92, 1320, 470, { color: P.forest, width: 1, alpha: 0.1 });

  // baseline rule
  drawRule(ctx, 50, 490, W - 50, 490, { color: P.forest, width: 1, alpha: 0.16 });

  return canvas;
}

export async function renderAllPriceBoards({ log = console.log } = {}) {
  const entries = [];
  for (const board of PRICE_BOARDS) {
    const rel = `price-board/${board.slug}.webp`;
    const canvas = renderPriceBoard(board);
    const out = await saveWebp(canvas, rel, { quality: 95 });
    entries.push({
      id: `price-${board.slug}`,
      label: `PRICE BOARD · ${board.dept}`,
      file: rel,
      width: out.width,
      height: out.height,
      transparent: false,
      intendedUse: `Case price board above the ${board.dept.toLowerCase()} case — ${board.zone}. Lists six sample prices with units.`,
      aspect: aspectLabel(W, H),
      category: 'price-board',
      designWidth: W,
      designHeight: H,
      scale: 2,
      colors: [P.chalk, P.forest, P.terracotta],
    });
    log(`  price ${rel}`);
  }
  return entries;
}
