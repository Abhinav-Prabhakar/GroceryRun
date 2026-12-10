// Meridian Market — generate every brand and signage asset, then manifest,
// contact sheet and validation.  Run: npm run gen:signage
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  P, F, ROOT, SIGNS_DIR, BRAND_DIR, registerFonts, makeCanvas, paperField,
  drawText, drawRule, rgba, loadCanvasImage,
} from './lib/signage/core.mjs';
import { buildLogoSvgs, buildLogoRasters, buildBrandBoard } from './lib/signage/logos.mjs';
import { drawMonogram } from './lib/signage/marks.mjs';
import { renderAllDepartments } from './lib/signage/render-dept.mjs';
import { renderAllAisles } from './lib/signage/render-aisle.mjs';
import { renderAllPosters } from './lib/signage/render-poster.mjs';
import { renderAllPriceBoards } from './lib/signage/render-price.mjs';
import { renderAllWayfinding } from './lib/signage/render-wayfinding.mjs';
import { renderShelfTalkers } from './lib/signage/render-shelf.mjs';
import { renderAllWindow } from './lib/signage/render-window.mjs';
import { renderAllFloor } from './lib/signage/render-floor.mjs';
import { renderAllMenus } from './lib/signage/render-menu.mjs';

const PALETTE = {
  name: 'Meridian Market',
  version: '1.0',
  updated: '2026-12-09',
  description: 'A warm, editorial palette for a neighbourhood grocer: forest and paper, with terracotta and ochre for price and season.',
  colors: [
    { name: 'Forest', hex: P.forest, role: 'Primary field; type on cream and chalk; wayfinding and aisle signs' },
    { name: 'Cream', hex: P.cream, role: 'Warm paper field; type on forest; menu and poster stock' },
    { name: 'Chalk', hex: P.chalk, role: 'Lightest field for price boards and fresh-cut posters' },
    { name: 'Terracotta', hex: P.terracotta, role: 'Tomato accent: price stamps, section marks, holiday highlight' },
    { name: 'Ochre', hex: P.ochre, role: 'Secondary accent: prices, seals, illustration highlight' },
    { name: 'Oak', hex: P.oak, role: 'Bakery band and timber reference' },
    { name: 'Walnut', hex: P.walnut, role: 'Wine poster field and dark timber reference' },
    { name: 'Ink', hex: P.ink, role: 'Near-black for high-contrast shelf talkers' },
  ],
  typography: {
    display: { family: 'Fraunces', usage: 'Department names, poster headlines, menu headers, wordmark' },
    text: { family: 'Inter', usage: 'Descriptors, prices, small caps, wayfinding labels, legal notes' },
    rules: [
      'Department names in all caps, Fraunces 400, 1–2% tracking.',
      'Poster heroes in Fraunces 300 with generous leading and tight left alignment.',
      'Small caps are Inter 500–600 at 0.16–0.30em tracking; never fake small caps.',
      'Hairline rules at 1px and 10–28% ink; avoid boxes unless the box is the sign.',
    ],
  },
  imagery: {
    approach: 'Vector still lifes and line illustrations only — no stock photography, no AI imagery.',
    motifs: 'Produce, wheat, coffee, wine, flowers and the monogram, all drawn as solid or hairline vectors.',
  },
};

const NOTES = `# Meridian Market — brand notes

## The idea
A neighbourhood grocer with the manners of a good restaurant and the prices of a
real shop. The identity is built from two materials: **forest green** like the
paint on the front door, and **warm paper** like a receipt, a menu or a paper bag.
Everything else — terracotta, ochre, oak — is produce, timber and price.

## The mark
The monogram is a geometric **M** drawn as three thin meridian lines: two outer
stems and a central valley, crossed by a single vertical meridian. It is drawn
on a 512-unit grid with a 29-unit stroke, so it holds at 24 px in a browser tab
and at three metres on a wall. The meridian line runs from y 52 to y 460 at a
3.6-unit stroke — a quiet axis, not a decoration.

Minimum size: 24 px digital, 10 mm print. Clear space: the height of the M on
all sides. Do not outline, shadow, gradient or rotate the mark. On forest, use
the cream reverse.

## Lockups
- \`logo.svg\` — primary horizontal lockup: monogram, two-line MERIDIAN MARKET
  wordmark and the descriptor “EST. 2016 · NEIGHBOURHOOD GROCER”.
- \`logo-wordmark.svg\` — stacked, centred wordmark for large-format and signage.
- \`logo-mark.svg\` / \`logo-mark-reverse.svg\` — monogram, forest or cream.
- \`logo-roundel.svg\` — forest disc and cream monogram for seals and window glass.
- \`favicon.svg\` — the roundel at tab size.

All wordmark and descriptor lettering is converted to outlines from Fraunces and
Inter, so the logos never depend on fonts being installed.

## Palette
| Colour | Hex | Use |
| --- | --- | --- |
| Forest | \`#10382C\` | Primary field, type on paper |
| Cream | \`#F3EEE3\` | Paper field, type on forest |
| Chalk | \`#FBFAF6\` | Price boards, fresh-cut posters |
| Terracotta | \`#C0603C\` | Accent, stamps, Dec 25 highlight |
| Ochre | \`#D9A441\` | Prices, seals, illustration accents |
| Oak | \`#A9784C\` | Bakery band, timber reference |
| Walnut | \`#4A3428\` | Wine poster field |
| Ink | \`#151515\` | High-contrast shelf talkers |

## Typography
**Fraunces** carries the voice: department names, poster headlines and prices at
display sizes. **Inter** does the work: descriptors, units, opening hours,
wayfinding and the small caps that make the system feel edited rather than
decorated. Use real static instances (the generated files in
\`tools/lib/signage/fonts/\`) rather than faux weights.

## Voice
Confident, warm, specific. Short sentences. Real information: \`$6.50\`,
\`1 lb\`, \`7AM – 9PM\`, \`DEC 20–23\`. Never “artisanal”, never “curated
experiences”, never an exclamation mark. A little humour is allowed in the
shelf talkers; the walls stay calm.

## The signage system
- **Department signs** (1600 × 600 design): forest, cream and editorial
  variants. Forest is the default for destination walls; cream warms service
  counters; editorial is for quiet corridors, with a forest side panel and an
  over-scale department index.
- **Aisle signs** (1600 × 440): double-sided hanging boards, forest field,
  ochre numbering, six categories in two columns.
- **Posters** (1200 × 1800): editorial grocery posters with vector still lifes
  and one idea each.
- **Price boards** (2000 × 520): cream field, forest header, six lines with
  dotted leaders and real units.
- **Wayfinding** (900 × 900): cream disc, forest pictogram, directional rule.
- **Shelf talkers** (512 × 512, 4 × 4 atlas): sixteen cards for season, price,
  staff picks and small-batch stories.
- **Window and floor** graphics: transparent decals, floor arrows in cream and
  forest, a cart-corral sign and a seamless tonal M pattern.
- **Menu boards**: café (2000 × 1200), bread, deli and meat (1600 × 1000).

## Files and production
All rasters are rendered at **2×** their design size and saved as WebP or PNG;
transparent decals keep an alpha channel. \`public/signs/manifest.json\` lists
every file with design size, output size, category, variant and intended use.
Type and marks were rendered with @napi-rs/canvas and sharp; no external images
were used.
`;

function writeBrandDocs() {
  fs.mkdirSync(BRAND_DIR, { recursive: true });
  fs.writeFileSync(path.join(BRAND_DIR, 'palette.json'), `${JSON.stringify(PALETTE, null, 2)}\n`);
  fs.writeFileSync(path.join(BRAND_DIR, 'brand-notes.md'), NOTES);
}

async function writeManifest(entries) {
  const byCategory = {};
  for (const entry of entries) {
    byCategory[entry.category] = (byCategory[entry.category] ?? 0) + 1;
  }
  const manifest = {
    name: 'Meridian Market — Environmental Graphics',
    version: '1.0.0',
    generated: new Date().toISOString().slice(0, 10),
    designScale: 2,
    palette: '../brand/palette.json',
    brand: {
      logos: [
        'logo.svg', 'logo-wordmark.svg', 'logo-mark.svg', 'logo-mark-reverse.svg',
        'logo-roundel.svg', 'favicon.svg', 'logo.png', 'logo@1600.png',
        'logo-mark.png', 'logo-mark-reverse.png', 'logo-roundel.png',
        'logo-wordmark.png', 'brand-sheet.jpg',
      ].map((file) => `../brand/${file}`),
      palette: '../brand/palette.json',
      notes: '../brand/brand-notes.md',
    },
    counts: { total: entries.length, byCategory },
    contactSheet: 'contact-sheet.jpg',
    entries,
  };
  fs.mkdirSync(SIGNS_DIR, { recursive: true });
  fs.writeFileSync(path.join(SIGNS_DIR, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}

// ---------------------------------------------------------------------------
// Contact sheet
// ---------------------------------------------------------------------------
function displayLabel(entry) {
  return entry.label ?? entry.id.toUpperCase();
}

async function buildContactSheet(entries, manifest) {
  const W = 3200;
  const MARGIN = 100;
  const GAP = 30;
  const COLS = 6;
  const TILE_W = (W - MARGIN * 2 - GAP * (COLS - 1)) / COLS;
  const IMG_W = TILE_W - 28;
  const IMG_H = 280;
  const TILE_H = 350;
  const HEADER_H = 360;
  const SECTION_H = 104;
  const FOOTER_H = 110;

  const byId = new Map(entries.map((e) => [e.id, e]));
  const pick = (ids) => ids.map((id) => byId.get(id)).filter(Boolean);

  const brandItems = [
    { label: 'PRIMARY LOCKUP', file: path.join(BRAND_DIR, 'logo.svg'), transparent: true, dims: 'SVG' },
    { label: 'MONOGRAM', file: path.join(BRAND_DIR, 'logo-mark.svg'), transparent: true, dims: 'SVG' },
    { label: 'ROUNDEL', file: path.join(BRAND_DIR, 'logo-roundel.svg'), transparent: true, dims: 'SVG' },
    { label: 'BRAND SHEET', file: path.join(BRAND_DIR, 'brand-sheet.jpg'), transparent: false, dims: '2400×1350' },
  ];
  const signItem = (entry) => ({
    label: displayLabel(entry),
    file: path.join(SIGNS_DIR, entry.file),
    transparent: entry.transparent,
    dims: `${entry.width}×${entry.height}`,
  });

  const deptPrimary = entries.filter((e) => e.category === 'department' && !e.label.includes(' · '));
  const deptSamples = pick(['dept-produce-cream', 'dept-bakery-forest', 'dept-checkout-cream', 'dept-restrooms-forest']);
  const sections = [
    { title: '01 / BRAND', items: brandItems },
    { title: '02 / DEPARTMENT SIGNS', items: [...deptPrimary, ...deptSamples].map(signItem) },
    { title: '03 / AISLE SIGNS', items: entries.filter((e) => e.category === 'aisle').map(signItem) },
    { title: '04 / POSTERS', items: entries.filter((e) => e.category === 'poster').map(signItem) },
    { title: '05 / PRICE BOARDS', items: entries.filter((e) => e.category === 'price-board').map(signItem) },
    { title: '06 / WAYFINDING', items: entries.filter((e) => e.category === 'wayfinding').map(signItem) },
    { title: '07 / SHELF TALKERS', items: entries.filter((e) => e.category === 'shelf-talker').map(signItem) },
    { title: '08 / WINDOW GRAPHICS', items: entries.filter((e) => e.category === 'window').map(signItem) },
    { title: '09 / FLOOR & WALL', items: entries.filter((e) => e.category === 'floor').map(signItem) },
    { title: '10 / MENU BOARDS', items: entries.filter((e) => e.category === 'menu').map(signItem) },
  ];

  let rows = 0;
  for (const section of sections) {
    section.rows = Math.ceil(section.items.length / COLS);
    rows += section.rows;
  }
  const H = HEADER_H + sections.length * SECTION_H + rows * TILE_H + FOOTER_H;

  const { canvas, ctx } = makeCanvas(W, H, 1, P.cream);
  paperField(ctx, W, H, P.cream, { grain: 0.04 });

  // header
  ctx.fillStyle = P.forest;
  ctx.fillRect(0, 0, W, HEADER_H);
  drawMonogram(ctx, MARGIN, 90, 92, P.cream, { meridian: true, alpha: 0.95, axisAlpha: 0.7 });
  drawText(ctx, 'MERIDIAN MARKET', 222, 174, {
    size: 86, family: F.display300, tracking: 0.02, color: P.cream,
  });
  drawText(ctx, 'ENVIRONMENTAL GRAPHICS · 2026', 226, 226, {
    size: 14, family: F.sans600, tracking: 0.3, color: P.ochre,
  });
  drawText(ctx, 'NEIGHBOURHOOD GROCER · 48 MERIDIAN LANE', 226, 258, {
    size: 10, family: F.sans500, tracking: 0.22, color: P.cream, alpha: 0.5,
  });

  drawText(ctx, 'SIGNAGE SYSTEM', W - MARGIN, 138, {
    size: 11, family: F.sans600, tracking: 0.28, color: P.cream, alpha: 0.75, align: 'right',
  });
  drawText(ctx, `${manifest.counts.total} FILES · ${Object.keys(manifest.counts.byCategory).length} SIGN TYPES`, W - MARGIN, 166, {
    size: 10, family: F.sans500, tracking: 0.2, color: P.cream, alpha: 0.5, align: 'right',
  });
  const chip = 34;
  const chipGap = 8;
  const chipStart = W - MARGIN - (PALETTE.colors.length * (chip + chipGap)) + chipGap;
  PALETTE.colors.forEach((color, i) => {
    ctx.fillStyle = color.hex;
    ctx.fillRect(chipStart + i * (chip + chipGap), 216, chip, chip);
    ctx.strokeStyle = rgba(P.cream, 0.3);
    ctx.lineWidth = 1;
    ctx.strokeRect(chipStart + i * (chip + chipGap), 216, chip, chip);
  });

  let y = HEADER_H;
  for (const section of sections) {
    drawText(ctx, section.title, MARGIN, y + 62, {
      size: 36, family: F.display400, tracking: 0.02, color: P.forest,
    });
    drawText(ctx, `${section.items.length} ASSETS`, W - MARGIN, y + 58, {
      size: 9.5, family: F.sans600, tracking: 0.22, color: P.terracotta, align: 'right',
    });
    drawRule(ctx, MARGIN, y + 82, W - MARGIN, y + 82, { color: P.forest, width: 1, alpha: 0.2 });
    y += SECTION_H;

    for (let i = 0; i < section.items.length; i++) {
      const item = section.items[i];
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const x = MARGIN + col * (TILE_W + GAP);
      const ty = y + row * TILE_H;
      const ix = x + 14;
      const iy = ty + 10;

      // image well
      if (item.transparent) {
        ctx.fillStyle = '#D8DCD3';
        ctx.fillRect(ix, iy, IMG_W, IMG_H);
        ctx.fillStyle = '#C8CEC4';
        const s = 20;
        for (let yy = 0; yy < IMG_H; yy += s) {
          for (let xx = 0; xx < IMG_W; xx += s) {
            if (((xx / s) + (yy / s)) % 2 === 0) ctx.fillRect(ix + xx, iy + yy, s, s);
          }
        }
      } else {
        ctx.fillStyle = P.creamDeep;
        ctx.fillRect(ix, iy, IMG_W, IMG_H);
      }

      const buf = await sharp(item.file)
        .resize({ width: IMG_W - 8, height: IMG_H - 8, fit: 'inside', withoutEnlargement: false })
        .png()
        .toBuffer();
      const img = await loadCanvasImage(buf);
      ctx.drawImage(img, ix + (IMG_W - img.width) / 2, iy + (IMG_H - img.height) / 2, img.width, img.height);
      ctx.strokeStyle = rgba(P.forest, 0.16);
      ctx.lineWidth = 1;
      ctx.strokeRect(ix + 0.5, iy + 0.5, IMG_W - 1, IMG_H - 1);

      drawText(ctx, item.label, x + 14, ty + IMG_H + 36, {
        size: 14, family: F.sans600, tracking: 0.1, color: P.forest, alpha: 0.9, maxWidth: IMG_W,
      });
      drawText(ctx, item.dims, x + 14, ty + IMG_H + 53, {
        size: 9.5, family: F.sans500, tracking: 0.14, color: P.forest, alpha: 0.42,
      });
    }
    y += section.rows * TILE_H;
  }

  drawRule(ctx, MARGIN, H - 78, W - MARGIN, H - 78, { color: P.forest, width: 1, alpha: 0.2 });
  drawText(ctx, 'MERIDIAN MARKET · BRAND & SIGNAGE', MARGIN, H - 38, {
    size: 9.5, family: F.sans500, tracking: 0.2, color: P.forest, alpha: 0.55,
  });
  drawText(ctx, 'MANIFEST · public/signs/manifest.json', W - MARGIN, H - 38, {
    size: 9.5, family: F.sans500, tracking: 0.2, color: P.forest, alpha: 0.45, align: 'right',
  });

  const out = path.join(SIGNS_DIR, 'contact-sheet.jpg');
  const buf = canvas.toBuffer('image/png');
  const meta = await sharp(buf).jpeg({ quality: 86, chromaSubsampling: '4:4:4' }).toFile(out);
  return { file: out, width: meta.width, height: meta.height, size: meta.size };
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

async function validateBrand() {
  const expected = [
    ['logo.svg', 1560, 660],
    ['logo-wordmark.svg', 1560, 700],
    ['logo-mark.svg', 512, 512],
    ['logo-mark-reverse.svg', 512, 512],
    ['logo-roundel.svg', 512, 512],
    ['favicon.svg', 512, 512],
    ['logo.png', 2400, null],
    ['logo@1600.png', 1600, null],
    ['logo-mark.png', 1024, 1024],
    ['logo-mark-reverse.png', 1024, 1024],
    ['logo-roundel.png', 1024, 1024],
    ['logo-wordmark.png', 2000, null],
    ['brand-sheet.jpg', 2400, 1350],
  ];
  const problems = [];
  for (const [file, w, h] of expected) {
    const abs = path.join(BRAND_DIR, file);
    if (!fs.existsSync(abs)) {
      problems.push(`missing brand file: ${file}`);
      continue;
    }
    const meta = await sharp(abs).metadata();
    if (w && meta.width !== w) problems.push(`brand width: ${file} is ${meta.width}, expected ${w}`);
    if (h && meta.height !== h) problems.push(`brand height: ${file} is ${meta.height}, expected ${h}`);
  }
  for (const file of ['palette.json', 'brand-notes.md']) {
    const abs = path.join(BRAND_DIR, file);
    if (!fs.existsSync(abs) || fs.statSync(abs).size < 100) problems.push(`missing brand doc: ${file}`);
  }
  if (problems.length) throw new Error(`Brand validation failed:\n${problems.join('\n')}`);
  return expected.length + 2;
}

async function validate(entries) {
  const problems = [];
  const ids = new Set();
  for (const entry of entries) {
    if (ids.has(entry.id)) problems.push(`duplicate id: ${entry.id}`);
    ids.add(entry.id);
    const abs = path.join(SIGNS_DIR, entry.file);
    if (!fs.existsSync(abs)) {
      problems.push(`missing file: ${entry.file}`);
      continue;
    }
    const meta = await sharp(abs).metadata();
    if (meta.width !== entry.width || meta.height !== entry.height) {
      problems.push(`dimension mismatch: ${entry.file} is ${meta.width}×${meta.height}, manifest says ${entry.width}×${entry.height}`);
    }
    const stats = await sharp(abs).stats();
    const alpha = stats.channels[3];
    if (entry.transparent) {
      if (!alpha || alpha.min > 8) problems.push(`expected transparency: ${entry.file}`);
    } else if (alpha && alpha.min < 250) {
      problems.push(`expected opaque image: ${entry.file}`);
    }
  }
  if (problems.length) {
    throw new Error(`Validation failed:\n${problems.join('\n')}`);
  }
  return { files: entries.length, ids: ids.size };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const started = Date.now();
  console.log('Meridian Market — generating brand and signage');
  registerFonts();
  writeBrandDocs();

  buildLogoSvgs();
  await buildLogoRasters();
  await buildBrandBoard();
  console.log('  brand  logos + sheets');

  const entries = [];
  entries.push(...await renderAllDepartments({ log: () => {} }));
  console.log(`  dept   ${entries.length} department signs`);
  entries.push(...await renderAllAisles({ log: () => {} }));
  entries.push(...await renderAllPosters({ log: () => {} }));
  entries.push(...await renderAllPriceBoards({ log: () => {} }));
  entries.push(...await renderAllWayfinding({ log: () => {} }));
  entries.push(...await renderShelfTalkers({ log: () => {} }));
  entries.push(...await renderAllWindow({ log: () => {} }));
  entries.push(...await renderAllFloor({ log: () => {} }));
  entries.push(...await renderAllMenus({ log: () => {} }));

  const manifest = await writeManifest(entries);
  console.log(`  manifest · ${manifest.counts.total} entries`);

  const sheet = await buildContactSheet(entries, manifest);
  console.log(`  contact · ${sheet.width}×${sheet.height} · ${(sheet.size / 1024 / 1024).toFixed(1)} MB`);

  const sheetMeta = await sharp(path.join(SIGNS_DIR, 'contact-sheet.jpg')).metadata();
  if (!sheetMeta.width || !sheetMeta.height) throw new Error('contact-sheet.jpg did not render');
  const brandCount = await validateBrand();
  const result = await validate(entries);
  console.log(`  validate · brand ${brandCount} files`);
  const bytes = entries.reduce((sum, e) => sum + fs.statSync(path.join(SIGNS_DIR, e.file)).size, 0);
  console.log(`  validate · ${result.files} files, ${(bytes / 1024 / 1024).toFixed(1)} MB total`);
  console.log(`Done in ${((Date.now() - started) / 1000).toFixed(1)}s`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
