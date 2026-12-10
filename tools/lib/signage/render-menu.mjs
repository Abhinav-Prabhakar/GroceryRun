// Menu boards: café, bakery, deli, meat.
import {
  P, F, makeCanvas, paperField, drawText, drawRule, drawDottedLeader,
  measureText, rgba, savePng, aspectLabel,
} from './core.mjs';
import { drawMonogram } from './marks.mjs';
import { CAFE_MENU, BREAD_BOARD, DELI_BOARD, MEAT_BOARD, STORE_INFO } from './data.mjs';

function chrome(ctx, W, label, { color = P.forest, accent = P.terracotta, ruleY = 56 } = {}) {
  drawMonogram(ctx, 64, 40, 28, color, { meridian: true, alpha: 0.9, axisAlpha: 0.7 });
  drawText(ctx, 'MERIDIAN MARKET', 102, 62, {
    size: 8.6, family: F.sans600, tracking: 0.24, color, alpha: 0.88,
  });
  drawText(ctx, label, W - 64, 62, {
    size: 8.4, family: F.sans600, tracking: 0.2, color: accent, align: 'right',
  });
  if (ruleY) drawRule(ctx, 64, ruleY, W - 64, ruleY, { color, width: 1, alpha: 0.16 });
}

function itemRow(ctx, name, price, unit, x, right, y, {
  ink = P.forest, accent = P.terracotta, nameSize = 22, priceSize = 24, dotAlpha = 0.26,
} = {}) {
  drawText(ctx, name, x, y, {
    size: nameSize, family: F.sans500, tracking: 0.01, color: ink, maxWidth: right - x - 150,
  });
  if (unit) {
    drawText(ctx, unit, x, y + 19, {
      size: 8, family: F.sans600, tracking: 0.16, color: accent, alpha: 0.9,
    });
  }
  const nw = measureText(ctx, name, { size: nameSize, family: F.sans500, tracking: 0.01 });
  drawDottedLeader(ctx, x + nw + 16, right - 92, y - 5, {
    color: ink, alpha: dotAlpha, gap: 7, radius: 0.75,
  });
  drawText(ctx, price, right, y, {
    size: priceSize, family: F.sans600, tracking: 0.005, color: ink, align: 'right',
  });
}

// --- café -------------------------------------------------------------------
export async function renderCafeMenu({ log = console.log } = {}) {
  const W = 2000;
  const H = 1200;
  const { canvas, ctx } = makeCanvas(W, H, 2, P.chalk);
  paperField(ctx, W, H, P.chalk, { grain: 0.04 });

  // forest header band
  ctx.fillStyle = P.forest;
  ctx.fillRect(0, 0, W, 196);
  drawMonogram(ctx, 64, 44, 34, P.cream, { meridian: true, alpha: 0.95, axisAlpha: 0.7 });
  drawText(ctx, 'MERIDIAN CAFÉ', 118, 116, {
    size: 88, family: F.display400, tracking: 0.01, color: P.cream,
  });
  drawText(ctx, CAFE_MENU.sub, 122, 158, {
    size: 10.4, family: F.sans600, tracking: 0.28, color: P.ochre,
  });
  drawText(ctx, 'OPEN DAILY · 7AM – 4PM', W - 64, 116, {
    size: 9, family: F.sans600, tracking: 0.22, color: P.cream, alpha: 0.88, align: 'right',
  });
  drawText(ctx, 'ALL PRICES INCLUDE TAX', W - 64, 148, {
    size: 8, family: F.sans500, tracking: 0.2, color: P.cream, alpha: 0.5, align: 'right',
  });

  const colX = [70, 710, 1350];
  const colRight = [650, 1290, 1930];
  CAFE_MENU.sections.forEach((section, ci) => {
    const x = colX[ci];
    const right = colRight[ci];
    drawText(ctx, section.title, x, 284, {
      size: 13, family: F.sans600, tracking: 0.22, color: P.terracotta,
    });
    drawRule(ctx, x, 302, right, 302, { color: P.forest, width: 1, alpha: 0.22 });
    let y = 366;
    section.items.forEach(([name, price]) => {
      itemRow(ctx, name, `$${price}`, null, x, right, y, {
        nameSize: 21.5, priceSize: 22,
      });
      drawRule(ctx, x, y + 30, right, y + 30, { color: P.forest, width: 1, alpha: 0.1 });
      y += 96;
    });
  });

  drawRule(ctx, 70, 1012, W - 70, 1012, { color: P.forest, width: 1, alpha: 0.18 });
  drawText(ctx, CAFE_MENU.note, 70, 1054, {
    size: 9.6, family: F.sans600, tracking: 0.16, color: P.forest, alpha: 0.62,
  });
  drawText(ctx, CAFE_MENU.footer, W - 70, 1054, {
    size: 9.6, family: F.sans600, tracking: 0.16, color: P.terracotta, align: 'right',
  });
  drawText(ctx, `${STORE_INFO.address} · ${STORE_INFO.phone}`, 70, 1120, {
    size: 8, family: F.sans500, tracking: 0.18, color: P.forest, alpha: 0.45,
  });

  const rel = 'menu/cafe-menu.png';
  const out = await savePng(canvas, rel);
  log(`  menu   ${rel}`);
  return [{
    id: 'menu-cafe', label: 'CAFÉ MENU', file: rel, width: out.width, height: out.height, transparent: false,
    intendedUse: 'Café menu board above the espresso bar — espresso, filter and bakery sections with prices.',
    aspect: aspectLabel(W, H), category: 'menu', designWidth: W, designHeight: H, scale: 2,
    colors: [P.chalk, P.forest, P.cream, P.terracotta, P.ochre],
  }];
}

// --- bakery -----------------------------------------------------------------
export async function renderBreadBoard({ log = console.log } = {}) {
  const W = 1600;
  const H = 1000;
  const { canvas, ctx } = makeCanvas(W, H, 2, P.cream);
  paperField(ctx, W, H, P.cream, { grain: 0.045 });

  chrome(ctx, W, 'BREAD BOARD · 02', { color: P.forest, accent: P.terracotta });

  drawText(ctx, BREAD_BOARD.header, 64, 190, {
    size: 76, family: F.display400, tracking: 0.01, color: P.forest, maxWidth: 900,
  });
  drawText(ctx, BREAD_BOARD.sub, 66, 230, {
    size: 9.4, family: F.sans600, tracking: 0.22, color: P.forest, alpha: 0.55, maxWidth: 900,
  });

  // hero panel
  ctx.fillStyle = P.forest;
  ctx.fillRect(64, 286, 664, 386);
  drawText(ctx, 'SOURDOUGH', 104, 424, {
    size: 74, family: F.display300, tracking: 0.012, color: P.cream,
  });
  drawText(ctx, '$6.50', 102, 578, {
    size: 132, family: F.display400, tracking: 0.005, color: P.ochre,
  });
  drawText(ctx, '1 LOAF · BAKED TWICE DAILY', 106, 626, {
    size: 8.6, family: F.sans600, tracking: 0.2, color: P.cream, alpha: 0.6,
  });
  drawRule(ctx, 104, 338, 160, 338, { color: P.terracotta, width: 3 });

  // list
  drawText(ctx, "TODAY'S BREADS", 820, 320, {
    size: 12, family: F.sans600, tracking: 0.22, color: P.terracotta,
  });
  drawRule(ctx, 820, 338, W - 64, 338, { color: P.forest, width: 1, alpha: 0.2 });
  let y = 404;
  for (const [name, price] of BREAD_BOARD.items) {
    itemRow(ctx, name, price, null, 820, W - 64, y, { nameSize: 23, priceSize: 24 });
    drawRule(ctx, 820, y + 28, W - 64, y + 28, { color: P.forest, width: 1, alpha: 0.1 });
    y += 88;
  }

  drawRule(ctx, 64, 812, W - 64, 812, { color: P.forest, width: 1, alpha: 0.18 });
  drawText(ctx, BREAD_BOARD.note, 64, 852, {
    size: 9.4, family: F.sans600, tracking: 0.16, color: P.forest, alpha: 0.7,
  });
  drawText(ctx, 'SOURDOUGH · $6.50', W - 64, 852, {
    size: 9.4, family: F.sans600, tracking: 0.16, color: P.terracotta, align: 'right',
  });
  drawText(ctx, `${STORE_INFO.address} · BAKED HERE FROM 7AM`, 64, 930, {
    size: 8, family: F.sans500, tracking: 0.18, color: P.forest, alpha: 0.45,
  });

  const rel = 'menu/bread-board.png';
  const out = await savePng(canvas, rel);
  log(`  menu   ${rel}`);
  return [{
    id: 'menu-bread', label: 'BREAD BOARD', file: rel, width: out.width, height: out.height, transparent: false,
    intendedUse: 'Bakery bread board — “SOURDOUGH · $6.50” hero and five further loaves.',
    aspect: aspectLabel(W, H), category: 'menu', designWidth: W, designHeight: H, scale: 2,
    colors: [P.cream, P.forest, P.ochre, P.terracotta],
  }];
}

// --- deli -------------------------------------------------------------------
export async function renderDeliBoard({ log = console.log } = {}) {
  const W = 1600;
  const H = 1000;
  const { canvas, ctx } = makeCanvas(W, H, 2, P.forest);
  paperField(ctx, W, H, P.forest, { grain: 0.055 });

  drawMonogram(ctx, 64, 40, 28, P.cream, { meridian: true, alpha: 0.9, axisAlpha: 0.7 });
  drawText(ctx, 'MERIDIAN MARKET', 102, 62, {
    size: 8.6, family: F.sans600, tracking: 0.24, color: P.cream, alpha: 0.88,
  });
  drawText(ctx, 'DELI BOARD · 04', W - 64, 62, {
    size: 8.4, family: F.sans600, tracking: 0.2, color: P.ochre, align: 'right',
  });
  drawRule(ctx, 64, 94, W - 64, 94, { color: P.cream, width: 1, alpha: 0.18 });

  drawText(ctx, DELI_BOARD.header, 64, 228, {
    size: 76, family: F.display400, tracking: 0.01, color: P.cream, maxWidth: 1100,
  });
  drawText(ctx, DELI_BOARD.sub, 68, 270, {
    size: 9.6, family: F.sans600, tracking: 0.22, color: P.ochre,
  });

  const colX = [64, 830];
  const colRight = [760, W - 64];
  const rows = [420, 572, 724];
  DELI_BOARD.items.forEach(([name, price, unit], i) => {
    const col = Math.floor(i / 3);
    const row = i % 3;
    const x = colX[col];
    const right = colRight[col];
    const y = rows[row];
    itemRow(ctx, name, price, unit, x, right, y, {
      ink: P.cream, accent: P.ochre, nameSize: 29, priceSize: 33, dotAlpha: 0.3,
    });
    drawRule(ctx, x, y + 34, right, y + 34, { color: P.cream, width: 1, alpha: 0.12 });
  });

  drawRule(ctx, 64, 806, W - 64, 806, { color: P.cream, width: 1, alpha: 0.18 });
  drawText(ctx, DELI_BOARD.note, 64, 848, {
    size: 9.6, family: F.sans600, tracking: 0.18, color: P.cream, alpha: 0.7,
  });
  drawText(ctx, 'DEPT. 04 / 16 · EAST WALL', W - 64, 848, {
    size: 8.6, family: F.sans600, tracking: 0.18, color: P.ochre, align: 'right',
  });
  drawText(ctx, `${STORE_INFO.address} · MADE IN HOUSE`, 64, 926, {
    size: 8, family: F.sans500, tracking: 0.18, color: P.cream, alpha: 0.42,
  });

  const rel = 'menu/deli-board.png';
  const out = await savePng(canvas, rel);
  log(`  menu   ${rel}`);
  return [{
    id: 'menu-deli', label: 'DELI BOARD', file: rel, width: out.width, height: out.height, transparent: false,
    intendedUse: 'Deli counter board — six sliced-to-order items with lb/each units, cream on forest.',
    aspect: aspectLabel(W, H), category: 'menu', designWidth: W, designHeight: H, scale: 2,
    colors: [P.forest, P.cream, P.ochre],
  }];
}

// --- meat -------------------------------------------------------------------
export async function renderMeatBoard({ log = console.log } = {}) {
  const W = 1600;
  const H = 1000;
  const { canvas, ctx } = makeCanvas(W, H, 2, P.chalk);
  paperField(ctx, W, H, P.chalk, { grain: 0.04 });

  chrome(ctx, W, 'MEAT BOARD · 05', { color: P.forest, accent: P.terracotta });

  drawText(ctx, MEAT_BOARD.header, 64, 206, {
    size: 72, family: F.display400, tracking: 0.015, color: P.forest, maxWidth: 1000,
  });
  drawText(ctx, MEAT_BOARD.sub, 66, 248, {
    size: 9.4, family: F.sans600, tracking: 0.22, color: P.terracotta,
  });

  // stamp
  ctx.save();
  ctx.translate(W - 320, 150);
  ctx.rotate(-0.04);
  ctx.strokeStyle = P.terracotta;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(0, 0, 232, 74);
  ctx.strokeStyle = rgba(P.terracotta, 0.5);
  ctx.lineWidth = 0.9;
  ctx.strokeRect(5, 5, 222, 64);
  drawText(ctx, MEAT_BOARD.stamp, 116, 36, {
    size: 17, family: F.sans700, tracking: 0.08, color: P.terracotta, align: 'center',
  });
  drawText(ctx, 'CUT TO ORDER', 116, 57, {
    size: 8.4, family: F.sans600, tracking: 0.18, color: P.terracotta, align: 'center',
  });
  ctx.restore();

  const colX = [64, 830];
  const colRight = [760, W - 64];
  const rows = [404, 540, 676];
  MEAT_BOARD.items.forEach(([name, price, unit], i) => {
    const col = Math.floor(i / 3);
    const row = i % 3;
    const x = colX[col];
    const right = colRight[col];
    const y = rows[row];
    itemRow(ctx, name, price, unit, x, right, y, {
      ink: P.forest, accent: P.terracotta, nameSize: 28, priceSize: 32,
    });
    drawRule(ctx, x, y + 34, right, y + 34, { color: P.forest, width: 1, alpha: 0.12 });
  });

  drawRule(ctx, 64, 820, W - 64, 820, { color: P.forest, width: 1, alpha: 0.18 });
  drawText(ctx, MEAT_BOARD.note, 64, 862, {
    size: 9.6, family: F.sans600, tracking: 0.18, color: P.forest, alpha: 0.7,
  });
  drawText(ctx, 'DEPT. 05 / 16 · NORTH WALL', W - 64, 862, {
    size: 8.6, family: F.sans600, tracking: 0.18, color: P.terracotta, align: 'right',
  });
  drawText(ctx, `${STORE_INFO.address} · OUR BUTCHERS ARE HAPPY TO HELP`, 64, 920, {
    size: 8, family: F.sans500, tracking: 0.18, color: P.forest, alpha: 0.45,
  });

  const rel = 'menu/meat-board.png';
  const out = await savePng(canvas, rel);
  log(`  menu   ${rel}`);
  return [{
    id: 'menu-meat', label: 'MEAT BOARD', file: rel, width: out.width, height: out.height, transparent: false,
    intendedUse: 'Butcher counter board — six cuts with prices and units, USDA Choice stamp, chalk field.',
    aspect: aspectLabel(W, H), category: 'menu', designWidth: W, designHeight: H, scale: 2,
    colors: [P.chalk, P.forest, P.terracotta],
  }];
}

export async function renderAllMenus({ log = console.log } = {}) {
  const out = [];
  out.push(...(await renderCafeMenu({ log })));
  out.push(...(await renderBreadBoard({ log })));
  out.push(...(await renderDeliBoard({ log })));
  out.push(...(await renderMeatBoard({ log })));
  return out;
}
