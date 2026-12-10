// Editorial posters — 1200 x 1800 design, 2x.
import {
  P, F, makeCanvas, paperField, drawText, drawRule, rgba,
  saveWebp, aspectLabel,
} from './core.mjs';
import { drawIllustration, drawMonogram } from './marks.mjs';
import { drawProduceStill, drawCutFruitStill, drawGift } from './stills.mjs';
import { POSTERS, STORE_INFO } from './data.mjs';

const W = 1200;
const H = 1800;

const themes = {
  forest: { bg: P.forest, ink: P.cream, accent: P.ochre, muted: 0.72, grain: 0.06 },
  walnut: { bg: P.walnut, ink: P.cream, accent: P.ochre, muted: 0.72, grain: 0.06 },
  cream: { bg: P.cream, ink: P.forest, accent: P.oak, muted: 0.68, grain: 0.045 },
  chalk: { bg: P.chalk, ink: P.forest, accent: P.terracotta, muted: 0.68, grain: 0.04 },
};

function chrome(ctx, poster, t, { footer = true } = {}) {
  drawMonogram(ctx, 72, 54, 28, t.ink, { meridian: true, alpha: 0.9, axisAlpha: 0.7 });
  drawText(ctx, 'MERIDIAN MARKET', 110, 76, {
    size: 8.2, family: F.sans600, tracking: 0.24, color: t.ink, alpha: 0.88,
  });
  drawText(ctx, `POSTER ${String(poster.index).padStart(2, '0')}`, W - 72, 76, {
    size: 8.2, family: F.sans600, tracking: 0.22, color: t.accent, align: 'right',
  });
  if (footer) {
    drawRule(ctx, 72, 1698, W - 72, 1698, { color: t.ink, width: 1, alpha: 0.2 });
    drawText(ctx, STORE_INFO.address, 72, 1734, {
      size: 7.8, family: F.sans500, tracking: 0.19, color: t.ink, alpha: 0.48,
    });
    drawText(ctx, STORE_INFO.est, W - 72, 1734, {
      size: 7.8, family: F.sans500, tracking: 0.19, color: t.ink, alpha: 0.48, align: 'right',
    });
  }
}

function hero(ctx, lines, { x = 84, top = 380, size = 168, leading = 1.0, color }) {
  let y = top;
  const out = [];
  for (const line of lines) {
    const r = drawText(ctx, line, x, y, {
      size, family: F.display300, tracking: 0.015, color, maxWidth: W - 2 * 72 - 16,
    });
    out.push(r);
    y += size * leading;
  }
  return out;
}

function footerBlock(ctx, poster, t, { y = 1528, width = 760, bodySize = 21 } = {}) {
  drawText(ctx, poster.body, 84, y, {
    size: bodySize, family: F.sans400, tracking: 0.012, color: t.ink, alpha: 0.82, maxWidth: width,
  });
  drawRule(ctx, 84, y + 34, 148, y + 34, { color: t.accent, width: 2 });
  drawText(ctx, poster.footer, 84, y + 68, {
    size: 9.6, family: F.sans600, tracking: 0.2, color: t.accent,
  });
  if (poster.teaser) {
    drawText(ctx, poster.teaser, W - 84, y + 68, {
      size: 9.6, family: F.sans600, tracking: 0.16, color: t.ink, alpha: 0.62, align: 'right',
    });
  }
}

function renderCoffee(poster, t) {
  const { canvas, ctx } = makeCanvas(W, H, 2, t.bg);
  paperField(ctx, W, H, t.bg, { grain: t.grain });
  chrome(ctx, poster, t);
  // terracotta sun + cup
  ctx.fillStyle = P.terracotta;
  ctx.beginPath();
  ctx.arc(836, 1188, 252, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(P.ochre, 0.6);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(836, 1188, 268, 0, Math.PI * 2);
  ctx.stroke();
  drawIllustration(ctx, 'cafe', 836, 1168, 455, {
    color: P.cream, accent: P.ochre, ring: 0,
  });
  drawText(ctx, 'MERIDIAN CAFÉ', 84, 280, {
    size: 11, family: F.sans600, tracking: 0.26, color: P.ochre,
  });
  hero(ctx, poster.lines, { top: 440, size: 176, leading: 0.99, color: P.cream });
  footerBlock(ctx, poster, t, { y: 1518, width: 640 });
  return canvas;
}

function renderHoliday(poster, t) {
  const { canvas, ctx } = makeCanvas(W, H, 2, t.bg);
  paperField(ctx, W, H, t.bg, { grain: t.grain });
  chrome(ctx, poster, t);
  // ochre disc with a wrapped gift
  ctx.fillStyle = P.ochre;
  ctx.beginPath();
  ctx.arc(826, 1158, 248, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(P.ochre, 0.55);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(826, 1158, 264, 0, Math.PI * 2);
  ctx.stroke();
  drawGift(ctx, 826, 1152, 392, { box: P.cream, ribbon: P.terracotta, shade: P.creamDeep });
  drawText(ctx, poster.kicker, 84, 280, {
    size: 10.4, family: F.sans600, tracking: 0.26, color: P.ochre,
  });
  hero(ctx, poster.lines, { top: 440, size: 154, leading: 1.0, color: P.cream });
  footerBlock(ctx, poster, t, { y: 1500, width: 780 });
  return canvas;
}

function renderWine(poster, t) {
  const { canvas, ctx } = makeCanvas(W, H, 2, t.bg);
  paperField(ctx, W, H, t.bg, { grain: t.grain });
  chrome(ctx, poster, t);
  ctx.fillStyle = P.terracotta;
  ctx.beginPath();
  ctx.arc(832, 1176, 244, 0, Math.PI * 2);
  ctx.fill();
  drawIllustration(ctx, 'beer-wine', 832, 1176, 450, {
    color: P.cream, accent: P.ochre, ring: 0,
  });
  drawText(ctx, poster.kicker, 84, 280, {
    size: 10.4, family: F.sans600, tracking: 0.24, color: P.ochre,
  });
  hero(ctx, poster.lines, { top: 440, size: 152, leading: 1.0, color: P.cream });
  footerBlock(ctx, poster, t, { y: 1500, width: 780 });
  return canvas;
}

function renderBakery(poster, t) {
  const { canvas, ctx } = makeCanvas(W, H, 2, t.bg);
  paperField(ctx, W, H, t.bg, { grain: t.grain });

  // flour dust
  ctx.fillStyle = 'rgba(169,120,76,0.16)';
  const dust = [[860, 260, 1.6], [948, 220, 1.1], [1040, 300, 1.4], [900, 500, 1.0], [1080, 450, 1.3], [990, 540, 0.9]];
  for (const [x, y, r] of dust) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // oak disc with cream wheat
  ctx.fillStyle = P.ochre;
  ctx.beginPath();
  ctx.arc(836, 1152, 248, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(P.oak, 0.4);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(836, 1152, 264, 0, Math.PI * 2);
  ctx.stroke();
  drawIllustration(ctx, 'bakery', 836, 1152, 380, {
    color: P.forest, accent: P.terracotta, ring: 0,
  });
  chrome(ctx, poster, t, { footer: false });
  drawText(ctx, poster.kicker, 84, 280, {
    size: 10.2, family: F.sans600, tracking: 0.22, color: P.terracotta,
  });
  hero(ctx, poster.lines, { top: 440, size: 178, leading: 1.0, color: P.forest });
  drawText(ctx, poster.body, 84, 1390, {
    size: 21, family: F.sans400, tracking: 0.012, color: P.forest, alpha: 0.8, maxWidth: 700,
  });
  // oak band
  ctx.fillStyle = P.oak;
  ctx.fillRect(0, 1468, W, 230);
  ctx.fillStyle = 'rgba(251,250,246,0.9)';
  drawText(ctx, 'SOURDOUGH · $6.50', 84, 1568, {
    size: 68, family: F.display300, tracking: 0.02, color: P.chalk,
  });
  drawText(ctx, 'BAKED TWICE DAILY · FROM 7AM', 86, 1624, {
    size: 9.6, family: F.sans600, tracking: 0.22, color: P.chalk, alpha: 0.9,
  });
  drawText(ctx, 'FROM OUR OVEN', W - 84, 1624, {
    size: 9.2, family: F.sans600, tracking: 0.22, color: P.chalk, alpha: 0.7, align: 'right',
  });
  // chrome footer sits on cream below the band
  drawRule(ctx, 72, 1726, W - 72, 1726, { color: P.forest, width: 1, alpha: 0.18 });
  drawText(ctx, STORE_INFO.address, 72, 1760, {
    size: 7.8, family: F.sans500, tracking: 0.19, color: P.forest, alpha: 0.48,
  });
  drawText(ctx, 'EST. 2016', W - 72, 1760, {
    size: 7.8, family: F.sans500, tracking: 0.19, color: P.forest, alpha: 0.48, align: 'right',
  });
  return canvas;
}

function renderProduce(poster, t) {
  const { canvas, ctx } = makeCanvas(W, H, 2, t.bg);
  paperField(ctx, W, H, t.bg, { grain: t.grain });
  chrome(ctx, poster, t);
  drawText(ctx, poster.kicker, 84, 280, {
    size: 10.2, family: F.sans600, tracking: 0.24, color: P.terracotta,
  });
  hero(ctx, poster.lines, { top: 440, size: 170, leading: 1.0, color: P.forest });
  drawProduceStill(ctx, 40, 700, 1120, 784);
  footerBlock(ctx, poster, t, { y: 1520, width: 700, bodySize: 21 });
  return canvas;
}

function renderFruit(poster, t) {
  const { canvas, ctx } = makeCanvas(W, H, 2, t.bg);
  paperField(ctx, W, H, t.bg, { grain: t.grain });
  chrome(ctx, poster, t);
  drawText(ctx, poster.kicker, 84, 280, {
    size: 10.2, family: F.sans600, tracking: 0.24, color: P.terracotta,
  });
  hero(ctx, poster.lines, { top: 420, size: 160, leading: 0.98, color: P.forest });
  drawCutFruitStill(ctx, 20, 780, 1160, 750);
  // price block
  ctx.fillStyle = P.terracotta;
  ctx.fillRect(84, 1538, 330, 118);
  drawText(ctx, 'FROM', 108, 1572, {
    size: 9.6, family: F.sans600, tracking: 0.22, color: P.cream, alpha: 0.88,
  });
  drawText(ctx, '$6.50', 106, 1628, {
    size: 50, family: F.display400, tracking: 0.005, color: P.cream,
  });
  drawText(ctx, '/ LB', 274, 1628, {
    size: 14, family: F.sans600, tracking: 0.12, color: P.cream, alpha: 0.86,
  });
  drawText(ctx, 'Fresh cut fruit, made in store every morning.', 468, 1576, {
    size: 19, family: F.sans400, tracking: 0.01, color: P.forest, alpha: 0.82, maxWidth: 640,
  });
  drawText(ctx, poster.footer, 468, 1618, {
    size: 9.4, family: F.sans600, tracking: 0.18, color: P.terracotta,
  });
  return canvas;
}

export function renderPoster(poster) {
  const t = themes[poster.theme];
  switch (poster.slug) {
    case 'coffee': return renderCoffee(poster, t);
    case 'holiday': return renderHoliday(poster, t);
    case 'wine': return renderWine(poster, t);
    case 'bakery': return renderBakery(poster, t);
    case 'produce': return renderProduce(poster, t);
    case 'fresh-cut-fruit': return renderFruit(poster, t);
    default: throw new Error(`No poster renderer for ${poster.slug}`);
  }
}

export async function renderAllPosters({ log = console.log } = {}) {
  const entries = [];
  for (const poster of POSTERS) {
    const rel = `poster/${poster.slug}.webp`;
    const canvas = renderPoster(poster);
    const out = await saveWebp(canvas, rel, { quality: 95 });
    entries.push({
      id: `poster-${poster.slug}`,
      label: `POSTER ${String(poster.index).padStart(2, '0')} · ${poster.title.toUpperCase()}`,
      file: rel,
      width: out.width,
      height: out.height,
      transparent: false,
      intendedUse: `Portrait poster — “${poster.title}”. Hangs on endcaps, back-of-house walls and the café. ${poster.theme} field.`,
      aspect: aspectLabel(W, H),
      category: 'poster',
      designWidth: W,
      designHeight: H,
      scale: 2,
      colors: [themes[poster.theme].bg, themes[poster.theme].ink, themes[poster.theme].accent],
    });
    log(`  poster ${rel}`);
  }
  return entries;
}
