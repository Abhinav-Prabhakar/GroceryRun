// Vector logo lockups built from real glyph outlines, plus raster previews.
import fs from 'node:fs';
import path from 'node:path';
import opentype from './vendor/opentype.cjs';
import { BRAND_DIR, FONT_DIR, P, svgToPng, paperField, makeCanvas, drawText, F } from './core.mjs';
import { drawMonogram } from './marks.mjs';

const FONT_DISPLAY = path.join(FONT_DIR, 'fraunces-display-300.ttf');
const FONT_SANS = path.join(FONT_DIR, 'inter-text-500.ttf');

let displayFont;
let sansFont;
function fonts() {
  if (!displayFont) {
    displayFont = opentype.loadSync(FONT_DISPLAY);
    sansFont = opentype.loadSync(FONT_SANS);
  }
  return { displayFont, sansFont };
}

function textToPath(font, text, { size, tracking = 0 }) {
  const scale = size / font.unitsPerEm;
  let x = 0;
  let prev = null;
  const parts = [];
  for (const ch of Array.from(text)) {
    const glyph = font.charToGlyph(ch);
    if (prev && font.getKerningValue) {
      const kern = font.getKerningValue(prev, glyph);
      if (kern) x += kern * scale;
    }
    if (ch !== ' ') {
      const p = glyph.getPath(x, 0, size);
      const d = p.toPathData(2);
      if (d) parts.push(d);
    }
    x += glyph.advanceWidth * scale + tracking * size;
    prev = glyph;
  }
  return { d: parts.join(' '), width: x - tracking * size };
}

function pathEl(d, color, extra = '') {
  return `<path d="${d}" fill="${color}"${extra}/>`;
}

function svgDoc(w, h, title, desc, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d">
<title id="t">${title}</title>
<desc id="d">${desc}</desc>
${body}
</svg>
`;
}

export function buildLogoSvgs() {
  const { displayFont, sansFont } = fonts();
  const forest = P.forest;
  const cream = P.cream;

  // -------------------------------------------------------------------------
  // Horizontal lockup — mark + two-line wordmark + descriptor.
  // -------------------------------------------------------------------------
  const lockW = 1560;
  const lockH = 660;
  const markSize = 340;
  const markX = 78;
  const markY = 130;
  const wordX = 520;
  const wordSize = 182;
  const wordTrack = 0.105;
  const line1 = textToPath(displayFont, 'MERIDIAN', { size: wordSize, tracking: wordTrack });
  const line2 = textToPath(displayFont, 'MARKET', { size: wordSize, tracking: wordTrack });
  const desc = textToPath(sansFont, 'EST. 2016  ·  NEIGHBOURHOOD GROCER', { size: 23, tracking: 0.19 });
  const lockBody = `
  <g stroke="${forest}" stroke-width="${(29 / 512) * markSize}" fill="none" stroke-linecap="butt" stroke-linejoin="miter">
    <line x1="${markX + markSize / 2}" y1="${markY + (52 / 512) * markSize}" x2="${markX + markSize / 2}" y2="${markY + (460 / 512) * markSize}" stroke-width="${(3.6 / 512) * markSize}"/>
    <path d="M${markX + (128 / 512) * markSize} ${markY + (390 / 512) * markSize} L${markX + (128 / 512) * markSize} ${markY + (122 / 512) * markSize} L${markX + (256 / 512) * markSize} ${markY + (330 / 512) * markSize} L${markX + (384 / 512) * markSize} ${markY + (122 / 512) * markSize} L${markX + (384 / 512) * markSize} ${markY + (390 / 512) * markSize}"/>
  </g>
  <g transform="translate(${wordX} 342)">${pathEl(line1.d, forest)}</g>
  <g transform="translate(${wordX} 522)">${pathEl(line2.d, forest)}</g>
  <line x1="${wordX + 2}" y1="562" x2="${lockW - 64}" y2="562" stroke="${forest}" stroke-opacity="0.28" stroke-width="1.4"/>
  <g transform="translate(${wordX + 2} 614)">${pathEl(desc.d, forest, ' fill-opacity="0.82"')}</g>
  `;
  const logo = svgDoc(lockW, lockH, 'Meridian Market — primary lockup',
    'The Meridian Market monogram and wordmark in forest green on a transparent field.',
    lockBody);

  // -------------------------------------------------------------------------
  // Wordmark only — stacked, centred.
  // -------------------------------------------------------------------------
  const wmW = 1560;
  const wmH = 700;
  const wmSize = 208;
  const wmTrack = 0.105;
  const wm1 = textToPath(displayFont, 'MERIDIAN', { size: wmSize, tracking: wmTrack });
  const wm2 = textToPath(displayFont, 'MARKET', { size: wmSize, tracking: wmTrack });
  const wmDesc = textToPath(sansFont, 'EST. 2016  ·  NEIGHBOURHOOD GROCER', { size: 24, tracking: 0.22 });
  const wmBody = `
  <g transform="translate(${(wmW - wm1.width) / 2} 300)">${pathEl(wm1.d, forest)}</g>
  <g transform="translate(${(wmW - wm2.width) / 2} 512)">${pathEl(wm2.d, forest)}</g>
  <line x1="${(wmW - wm1.width) / 2}" y1="556" x2="${(wmW + wm1.width) / 2}" y2="556" stroke="${forest}" stroke-opacity="0.28" stroke-width="1.4"/>
  <g transform="translate(${(wmW - wmDesc.width) / 2} 610)">${pathEl(wmDesc.d, forest, ' fill-opacity="0.85"')}</g>
  `;
  const wordmark = svgDoc(wmW, wmH, 'Meridian Market — wordmark',
    'The Meridian Market name set in Fraunces with generous letter-spacing.',
    wmBody);

  // -------------------------------------------------------------------------
  // Monogram — transparent, forest.
  // -------------------------------------------------------------------------
  const markBody = `
  <g stroke="${forest}" fill="none" stroke-linecap="butt" stroke-linejoin="miter" shape-rendering="geometricPrecision">
    <line x1="256" y1="52" x2="256" y2="460" stroke-width="3.6"/>
    <path d="M128 390 L128 122 L256 330 L384 122 L384 390" stroke-width="29"/>
  </g>`;
  const mark = svgDoc(512, 512, 'Meridian Market — monogram',
    'A geometric M drawn with a central meridian line.', markBody);

  const reverseMark = svgDoc(512, 512, 'Meridian Market — monogram, reverse',
    'The monogram in cream for use on forest green.',
    markBody.replaceAll(forest, cream));

  // -------------------------------------------------------------------------
  // Roundel — forest disc, cream monogram.
  // -------------------------------------------------------------------------
  const badgeBody = `
  <circle cx="256" cy="256" r="252" fill="${forest}"/>
  <circle cx="256" cy="256" r="228" fill="none" stroke="${cream}" stroke-opacity="0.45" stroke-width="2"/>
  <g transform="translate(86 86) scale(0.672)" stroke="${cream}" fill="none" stroke-linecap="butt" stroke-linejoin="miter">
    <line x1="256" y1="96" x2="256" y2="416" stroke-width="3.4" stroke-opacity="0.6"/>
    <path d="M128 390 L128 122 L256 330 L384 122 L384 390" stroke-width="29"/>
  </g>`;
  const badge = svgDoc(512, 512, 'Meridian Market — roundel',
    'Forest green roundel with the cream Meridian monogram.', badgeBody);

  fs.mkdirSync(BRAND_DIR, { recursive: true });
  const files = {
    'logo.svg': logo,
    'logo-wordmark.svg': wordmark,
    'logo-mark.svg': mark,
    'logo-mark-reverse.svg': reverseMark,
    'logo-roundel.svg': badge,
    'favicon.svg': badge,
  };
  for (const [file, svg] of Object.entries(files)) {
    fs.writeFileSync(path.join(BRAND_DIR, file), svg);
  }
  return { files: Object.keys(files), widths: { line1: line1.width, line2: line2.width, desc: desc.width, wm1: wm1.width, wm2: wm2.width } };
}

export async function buildLogoRasters() {
  const read = (f) => fs.readFileSync(path.join(BRAND_DIR, f));
  const out = [];
  out.push(await svgToPng(read('logo.svg'), 'logo.png', { width: 2400 }));
  out.push(await svgToPng(read('logo.svg'), 'logo@1600.png', { width: 1600 }));
  out.push(await svgToPng(read('logo-mark.svg'), 'logo-mark.png', { width: 1024 }));
  out.push(await svgToPng(read('logo-mark-reverse.svg'), 'logo-mark-reverse.png', { width: 1024 }));
  out.push(await svgToPng(read('logo-roundel.svg'), 'logo-roundel.png', { width: 1024 }));
  out.push(await svgToPng(read('logo-wordmark.svg'), 'logo-wordmark.png', { width: 2000 }));
  return out;
}

// A simple brand board for human review (also used at the top of the contact sheet).
export async function buildBrandBoard() {
  const { w, h } = { w: 2400, h: 1350 };
  const { canvas, ctx } = makeCanvas(w, h, 1, P.cream);
  paperField(ctx, w, h, P.cream, { grain: 0.04 });
  // header
  ctx.fillStyle = P.forest;
  ctx.beginPath();
  ctx.roundRect(110, 100, 2180, 1.4, 1);
  ctx.fill();
  drawText(ctx, 'MERIDIAN MARKET', 110, 175, { size: 30, family: F.sans600, tracking: 0.22, color: P.forest });
  drawText(ctx, 'BRAND SHEET · 2026', 2290, 175, { size: 22, family: F.sans500, tracking: 0.18, color: P.terracotta, align: 'right' });

  drawMonogram(ctx, 140, 300, 520, P.forest);
  drawText(ctx, 'MERIDIAN', 780, 520, { size: 176, family: F.display300, tracking: 0.105, color: P.forest });
  drawText(ctx, 'MARKET', 785, 690, { size: 176, family: F.display300, tracking: 0.105, color: P.forest });
  drawText(ctx, 'EST. 2016  ·  NEIGHBOURHOOD GROCER', 788, 770, { size: 24, family: F.sans500, tracking: 0.21, color: P.forest, alpha: 0.85 });
  drawText(ctx, 'A geometric M built from meridian lines. Forest, cream, ochre.', 788, 828, { size: 28, family: F.text400, tracking: 0.005, color: P.forest, alpha: 0.7 });

  // palette chips
  const chips = [
    ['FOREST', P.forest, 'text'], ['CREAM', P.cream, 'ink'], ['CHALK', P.chalk, 'ink'],
    ['TERRACOTTA', P.terracotta, 'text'], ['OCHRE', P.ochre, 'ink'], ['OAK', P.oak, 'text'],
    ['WALNUT', P.walnut, 'text'], ['INK', P.ink, 'text'],
  ];
  const chipW = 246;
  chips.forEach(([name, color, mode], i) => {
    const x = 110 + i * (chipW + 26);
    ctx.fillStyle = color;
    ctx.fillRect(x, 1020, chipW, 170);
    ctx.strokeStyle = 'rgba(21,21,21,0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, 1020, chipW, 170);
    drawText(ctx, name, x, 1228, { size: 18, family: F.sans600, tracking: 0.16, color: P.forest });
    drawText(ctx, color.toUpperCase(), x + chipW, 1228, { size: 16, family: F.sans400, tracking: 0.08, color: P.forest, align: 'right', alpha: 0.6 });
  });
  const buf = canvas.toBuffer('image/png');
  const sharp = (await import('sharp')).default;
  await sharp(buf).jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toFile(path.join(BRAND_DIR, 'brand-sheet.jpg'));
  return 'brand-sheet.jpg';
}
