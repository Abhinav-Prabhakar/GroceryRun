// Window graphics — transparent PNGs at 2x.
import {
  P, F, makeCanvas, paperField, drawText, drawRule, drawDottedLeader,
  rgba, savePng, aspectLabel, measureText,
} from './core.mjs';
import { drawMonogram } from './marks.mjs';
import { HOLIDAY_HOURS, STORE_INFO } from './data.mjs';

function roundedPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// --- produce line motif -----------------------------------------------------
function stroke(ctx, color, width = 2.4) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

function lineTomato(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.translate(x, y - r * 0.94);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5 - 0.15);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.18, -r * 0.32, r * 0.05, -r * 0.5);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(2, -r * 0.3, -r * 0.16, -r * 0.52);
  ctx.stroke();
  ctx.restore();
}

function linePear(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.62);
  ctx.bezierCurveTo(x - s * 0.18, y - s * 0.52, x - s * 0.18, y - s * 0.3, x - s * 0.46, y - s * 0.02);
  ctx.bezierCurveTo(x - s * 0.76, y + s * 0.3, x - s * 0.54, y + s * 0.62, x, y + s * 0.62);
  ctx.bezierCurveTo(x + s * 0.54, y + s * 0.62, x + s * 0.76, y + s * 0.3, x + s * 0.46, y - s * 0.02);
  ctx.bezierCurveTo(x + s * 0.18, y - s * 0.3, x + s * 0.18, y - s * 0.52, x, y - s * 0.62);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.6);
  ctx.quadraticCurveTo(x - 2, y - s * 0.84, x + s * 0.06, y - s * 0.98);
  ctx.stroke();
  ctx.save();
  ctx.translate(x + 4, y - s * 0.86);
  ctx.rotate(-0.55);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(s * 0.22, -s * 0.2, s * 0.4, -s * 0.12);
  ctx.quadraticCurveTo(s * 0.26, s * 0.12, 0, 0);
  ctx.stroke();
  ctx.restore();
}

function lineLemon(ctx, x, y, rx, ry) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.24);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-rx * 0.99, 0, rx * 0.09, ry * 0.12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(rx * 0.99, 0, rx * 0.09, ry * 0.12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(x + rx * 0.3, y - ry * 0.9);
  ctx.rotate(-0.4);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(rx * 0.3, -ry * 0.4, rx * 0.52, -ry * 0.32);
  ctx.quadraticCurveTo(rx * 0.4, ry * 0.1, 0, 0);
  ctx.stroke();
  ctx.restore();
}

function lineRadish(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x - s * 0.34, y - s * 0.18);
  ctx.bezierCurveTo(x - s * 0.5, y + s * 0.32, x - s * 0.2, y + s * 0.68, x, y + s * 0.78);
  ctx.bezierCurveTo(x + s * 0.2, y + s * 0.68, x + s * 0.5, y + s * 0.32, x + s * 0.34, y - s * 0.18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.76);
  ctx.quadraticCurveTo(x + 4, y + s * 0.94, x - 2, y + s * 1.02);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - s * 0.16, y - s * 0.2);
  ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.5, x - s * 0.24, y - s * 0.82);
  ctx.moveTo(x, y - s * 0.22);
  ctx.quadraticCurveTo(x - s * 0.06, y - s * 0.6, x + s * 0.02, y - s * 0.94);
  ctx.moveTo(x + s * 0.16, y - s * 0.2);
  ctx.quadraticCurveTo(x + s * 0.38, y - s * 0.46, x + s * 0.34, y - s * 0.78);
  ctx.stroke();
}

function drawProduceMotif(ctx, x, y, w, { color = P.cream, accent = P.ochre } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 1000, w / 1000);
  stroke(ctx, color, 3.2);
  lineTomato(ctx, 100, 58, 52);
  linePear(ctx, 292, 24, 82);
  lineLemon(ctx, 476, 76, 58, 40);
  lineRadish(ctx, 672, 8, 58);
  lineTomato(ctx, 850, 62, 44);
  // ground rule and ticks
  stroke(ctx, rgba(color, 0.5), 1.6);
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.lineTo(960, 150);
  ctx.stroke();
  for (const tx of [0, 960]) {
    ctx.beginPath();
    ctx.moveTo(tx, 143);
    ctx.lineTo(tx, 157);
    ctx.stroke();
  }
  // accent stems
  stroke(ctx, rgba(accent, 0.9), 2.2);
  ctx.beginPath();
  ctx.arc(100, 58, 4.5, 0, Math.PI * 2);
  ctx.moveTo(292, 34);
  ctx.lineTo(292, 18);
  ctx.stroke();
  ctx.restore();
}

// --- holiday hours decal ---------------------------------------------------
export function renderHolidayDecal() {
  const W = 1000;
  const H = 1400;
  const { canvas, ctx } = makeCanvas(W, H, 2);
  const pad = 34;
  roundedPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 26);
  ctx.save();
  ctx.clip();
  paperField(ctx, W, H, P.cream, { grain: 0.05 });
  ctx.restore();
  roundedPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 26);
  ctx.strokeStyle = rgba(P.forest, 0.16);
  ctx.lineWidth = 1;
  ctx.stroke();

  // header
  drawMonogram(ctx, 78, 78, 30, P.forest, { meridian: true, alpha: 0.9, axisAlpha: 0.7 });
  drawText(ctx, 'MERIDIAN MARKET', 120, 100, {
    size: 8.4, family: F.sans600, tracking: 0.24, color: P.forest, alpha: 0.9,
  });
  drawText(ctx, 'DECEMBER 2026', W - 78, 100, {
    size: 8, family: F.sans600, tracking: 0.2, color: P.terracotta, align: 'right',
  });

  // header
  drawText(ctx, 'OPEN LATE,', 78, 232, {
    size: 10.2, family: F.sans600, tracking: 0.26, color: P.terracotta,
  });
  drawText(ctx, HOLIDAY_HOURS.header[0], 76, 350, {
    size: 128, family: F.display300, tracking: 0.015, color: P.forest,
  });
  drawText(ctx, HOLIDAY_HOURS.header[1], 76, 466, {
    size: 128, family: F.display300, tracking: 0.015, color: P.forest,
  });
  drawRule(ctx, 78, 512, W - 78, 512, { color: P.forest, width: 1, alpha: 0.2 });

  // rows
  const today = 'DEC 25';
  let y = 566;
  for (const [days, hours] of HOLIDAY_HOURS.rows) {
    if (days === today) {
      ctx.fillStyle = P.terracotta;
      ctx.fillRect(62, y - 38, W - 124, 56);
      drawText(ctx, days, 78, y, {
        size: 13, family: F.sans600, tracking: 0.18, color: P.cream,
      });
      drawText(ctx, hours === 'CLOSED' ? 'CLOSED' : hours, W - 78, y, {
        size: 14, family: F.sans600, tracking: 0.08, color: P.cream, align: 'right',
      });
    } else {
      drawText(ctx, days, 78, y, {
        size: 13, family: F.sans600, tracking: 0.18, color: P.forest,
      });
      drawDottedLeader(ctx, 300, W - 250, y - 5, {
        color: P.forest, alpha: 0.25, gap: 7, radius: 0.75,
      });
      drawText(ctx, hours, W - 78, y, {
        size: 14, family: F.sans500, tracking: 0.06, color: P.forest, align: 'right',
      });
    }
    y += 76;
  }

  drawRule(ctx, 78, 1120, W - 78, 1120, { color: P.forest, width: 1, alpha: 0.18 });
  drawText(ctx, HOLIDAY_HOURS.note, 78, 1158, {
    size: 10, family: F.sans500, tracking: 0.1, color: P.forest, alpha: 0.64,
  });
  drawText(ctx, 'ORDER HAMPERS BY DEC 20', 78, 1190, {
    size: 9.6, family: F.sans600, tracking: 0.18, color: P.terracotta,
  });

  drawMonogram(ctx, 78, 1264, 26, P.forest, { meridian: true, alpha: 0.5, axisAlpha: 0.6 });
  drawText(ctx, `${STORE_INFO.address} · ${STORE_INFO.phone}`, 118, 1284, {
    size: 8, family: F.sans500, tracking: 0.18, color: P.forest, alpha: 0.5,
  });

  return canvas;
}

// --- open hours panel -------------------------------------------------------
export function renderOpenPanel() {
  const W = 1000;
  const H = 1400;
  const { canvas, ctx } = makeCanvas(W, H, 2);
  const pad = 30;
  roundedPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 24);
  ctx.save();
  ctx.clip();
  paperField(ctx, W, H, P.forest, { grain: 0.055 });
  ctx.restore();
  roundedPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 24);
  ctx.strokeStyle = rgba(P.cream, 0.2);
  ctx.lineWidth = 1;
  ctx.stroke();

  drawMonogram(ctx, 72, 74, 30, P.cream, { meridian: true, alpha: 0.9, axisAlpha: 0.7 });
  drawText(ctx, 'MERIDIAN MARKET', 114, 96, {
    size: 8.4, family: F.sans600, tracking: 0.24, color: P.cream, alpha: 0.9,
  });

  drawText(ctx, 'OPEN', 58, 430, {
    size: 300, family: F.display300, tracking: 0.01, color: P.cream, maxWidth: W - 120,
  });
  drawText(ctx, 'SEVEN DAYS A WEEK', 72, 492, {
    size: 13, family: F.sans600, tracking: 0.3, color: P.ochre,
  });
  drawRule(ctx, 72, 540, W - 72, 540, { color: P.cream, width: 1, alpha: 0.22 });

  const rows = [
    ['MON – FRI', '7AM – 9PM'],
    ['SATURDAY', '7AM – 9PM'],
    ['SUNDAY', '7AM – 9PM'],
    ['CAFÉ, DAILY', '7AM – 4PM'],
    ['PHARMACY, MON – FRI', '9AM – 7PM'],
  ];
  let y = 600;
  for (const [days, hours] of rows) {
    drawText(ctx, days, 72, y, {
      size: 11.4, family: F.sans600, tracking: 0.16, color: P.cream, alpha: 0.9,
    });
    drawDottedLeader(ctx, 330, W - 250, y - 4, {
      color: P.cream, alpha: 0.24, gap: 7, radius: 0.7,
    });
    drawText(ctx, hours, W - 72, y, {
      size: 13.6, family: F.sans500, tracking: 0.06, color: P.cream, align: 'right',
    });
    drawRule(ctx, 72, y + 28, W - 72, y + 28, { color: P.cream, width: 1, alpha: 0.12 });
    y += 94;
  }

  drawText(ctx, 'HOLIDAY HOURS POSTED IN WINDOW', 72, 1090, {
    size: 8.6, family: F.sans600, tracking: 0.2, color: P.ochre,
  });
  drawText(ctx, 'THE CAFÉ CLOSES AT 4PM EVERY DAY.', 72, 1122, {
    size: 8.6, family: F.sans500, tracking: 0.12, color: P.cream, alpha: 0.58,
  });

  drawRule(ctx, 72, 1240, W - 72, 1240, { color: P.cream, width: 1, alpha: 0.2 });
  drawText(ctx, STORE_INFO.address, 72, 1280, {
    size: 8.2, family: F.sans500, tracking: 0.18, color: P.cream, alpha: 0.5,
  });
  drawText(ctx, STORE_INFO.phone, W - 72, 1280, {
    size: 8.2, family: F.sans500, tracking: 0.18, color: P.cream, alpha: 0.5, align: 'right',
  });

  return canvas;
}

// --- large glass decal ------------------------------------------------------
export function renderGlassDecal() {
  const W = 2400;
  const H = 1200;
  const { canvas, ctx } = makeCanvas(W, H, 2);

  drawText(ctx, 'MERIDIAN', 140, 520, {
    size: 320, family: F.display300, tracking: 0.012, color: P.cream, maxWidth: 2120,
  });
  drawText(ctx, 'MARKET', 152, 630, {
    size: 82, family: F.sans600, tracking: 0.5, color: P.cream, alpha: 0.86,
  });
  drawRule(ctx, 152, 700, 2248, 700, { color: P.cream, width: 1, alpha: 0.28 });

  drawProduceMotif(ctx, 148, 752, 1080, { color: P.cream, accent: P.ochre });

  // seal at right
  ctx.strokeStyle = rgba(P.ochre, 0.9);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(2040, 868, 132, 0, Math.PI * 2);
  ctx.stroke();
  drawMonogram(ctx, 1946, 774, 188, P.cream, { meridian: true, alpha: 0.95, axisAlpha: 0.7 });
  drawText(ctx, 'EST. 2016', 2040, 1052, {
    size: 11, family: F.sans600, tracking: 0.3, color: P.ochre, align: 'center',
  });

  drawText(ctx, `${STORE_INFO.address} · OPEN 7 DAYS · 7AM – 9PM`, 152, 1108, {
    size: 12, family: F.sans500, tracking: 0.24, color: P.cream, alpha: 0.52,
  });

  return canvas;
}

export async function renderAllWindow({ log = console.log } = {}) {
  const entries = [];
  const jobs = [
    ['holiday-hours', 'window/holiday-hours.png', renderHolidayDecal, 1000, 1400,
      'HOLIDAY HOURS DECAL',
      'Holiday-hours window decal — rounded cream cling, forest type, terracotta highlight for Dec 25. Transparent outside the panel.'],
    ['open-hours', 'window/open-hours.png', renderOpenPanel, 1000, 1400,
      'OPEN HOURS PANEL',
      'Regular-hours window panel — “OPEN” over the weekly hours and café/pharmacy times. Transparent outside the rounded panel.'],
    ['glass-decal', 'window/meridian-glass.png', renderGlassDecal, 2400, 1200,
      'MERIDIAN GLASS DECAL',
      'Large storefront glass decal — MERIDIAN wordmark, MARKET descriptor, produce line motif and roundel seal. Completely transparent background.'],
  ];
  for (const [id, rel, fn, w, h, label, use] of jobs) {
    const canvas = fn();
    const out = await savePng(canvas, rel);
    entries.push({
      id: `window-${id}`,
      label,
      file: rel,
      width: out.width,
      height: out.height,
      transparent: true,
      intendedUse: use,
      aspect: aspectLabel(w, h),
      category: 'window',
      designWidth: w,
      designHeight: h,
      scale: 2,
      colors: [P.forest, P.cream, P.terracotta, P.ochre],
    });
    log(`  window ${rel}`);
  }
  return entries;
}
