// Build the MERIDIAN MARKET product system:
//   96 front-of-pack labels -> 6 x 2048 WebP atlases
//   1 contact sheet -> public/products/contact-sheet.jpg
//   128 shelf tags -> public/products/tags.webp
//   src/data/catalog.json, src/data/tags.json, public/products/README.md
//
// Run with: npm run gen:products
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  SANS,
  SERIF,
  drawBarcode,
  drawBlock,
  drawText,
  fillRR,
  fitBlock,
  fitSize,
  line,
  rgba,
  rngFor,
  shade,
  strokeRR,
  tint,
  toHex,
} from './lib/paint.mjs';
import { BRANDS, brandFor, renderLabel } from './lib/templates.mjs';
import { PRODUCTS, EXTRA_TAGS } from './lib/catalog-data.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'public', 'products');
const DATA = path.join(ROOT, 'src', 'data');
const FONTS = path.join(ROOT, 'public', 'fonts');

const CELL = 512;
const ATLAS_SIZE = 2048;
const ATLAS_COLS = 4;
const ATLAS_ROWS = 4;
const ATLASES = 6;
const BLEED = 4;
const TAG_COLS = 8;
const TAG_ROWS = 16;
const TAG_W = 256;
const TAG_H = 128;

GlobalFonts.registerFromPath(path.join(FONTS, 'Fraunces-Variable.ttf'), SERIF);
GlobalFonts.registerFromPath(path.join(FONTS, 'Inter-Variable.ttf'), SANS);

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(DATA, { recursive: true });

/* ------------------------------------------------------------------ */
/* sanity checks on the authored catalogue                            */
/* ------------------------------------------------------------------ */

const EXPECTED_CATEGORIES = {
  cereal: 6,
  snacks: 7,
  beverages: 8,
  canned: 6,
  'pasta-rice': 6,
  'sauces-oils': 6,
  baking: 5,
  'coffee-tea': 6,
  dairy: 6,
  frozen: 6,
  household: 6,
  'personal-care': 4,
  pet: 4,
  baby: 4,
  international: 5,
  candy: 4,
  condiments: 4,
  'paper-goods': 3,
};
const VALID_SHAPES = new Set(['box', 'bag', 'can', 'bottle', 'tub', 'jar', 'carton', 'pouch', 'tray']);

function assertCatalogue() {
  if (PRODUCTS.length !== 96) throw new Error(`Expected 96 products, found ${PRODUCTS.length}`);
  if (EXTRA_TAGS.length !== 32) throw new Error(`Expected 32 extra tags, found ${EXTRA_TAGS.length}`);
  const ids = new Set();
  const counts = {};
  for (const p of PRODUCTS) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id)) throw new Error(`Bad id: ${p.id}`);
    if (ids.has(p.id)) throw new Error(`Duplicate id: ${p.id}`);
    ids.add(p.id);
    if (!BRANDS[p.brandKey]) throw new Error(`Unknown brand ${p.brandKey} on ${p.id}`);
    if (!VALID_SHAPES.has(p.shape)) throw new Error(`Bad shape ${p.shape} on ${p.id}`);
    if (!Array.isArray(p.dims) || p.dims.length !== 3 || p.dims.some((n) => !(n > 0))) {
      throw new Error(`Bad dims on ${p.id}`);
    }
    if (!(p.price > 0)) throw new Error(`Bad price on ${p.id}`);
    if (!['matte', 'satin', 'gloss'].includes(p.finish)) throw new Error(`Bad finish on ${p.id}`);
    if (!p.weight) throw new Error(`Missing weight on ${p.id}`);
    if (!/^\$[0-9]+\.[0-9]{2} \/ /.test(p.unitPrice)) throw new Error(`Bad unit price on ${p.id}`);
    if (!p.claims || p.claims.length < 2) throw new Error(`Missing claims on ${p.id}`);
    counts[p.category] = (counts[p.category] || 0) + 1;
  }
  for (const [cat, n] of Object.entries(EXPECTED_CATEGORIES)) {
    if (counts[cat] !== n) throw new Error(`Category ${cat}: expected ${n}, found ${counts[cat] || 0}`);
  }
  if (Object.keys(counts).length !== 18) throw new Error('Expected 18 categories');
  if (Object.keys(BRANDS).length !== 18) throw new Error('Expected 18 brand families');
}
assertCatalogue();

/* ------------------------------------------------------------------ */
/* label rendering                                                     */
/* ------------------------------------------------------------------ */

function meanEdgeColors(canvas) {
  const ctx = canvas.getContext('2d');
  const { data } = ctx.getImageData(0, 0, CELL, CELL);
  const edge = 7;
  let sr = 0, sg = 0, sb = 0, sn = 0;
  let tr = 0, tg = 0, tb = 0, tn = 0;
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      const i = (y * CELL + x) * 4;
      if (x < edge || x >= CELL - edge) {
        sr += data[i]; sg += data[i + 1]; sb += data[i + 2]; sn++;
      }
      if (y < edge || y >= CELL - edge) {
        tr += data[i]; tg += data[i + 1]; tb += data[i + 2]; tn++;
      }
    }
  }
  return {
    side: toHex(sr / sn, sg / sn, sb / sn),
    top: toHex(tr / tn, tg / tn, tb / tn),
  };
}

function renderCell(product, brand) {
  const work = createCanvas(CELL * 2, CELL * 2);
  const wctx = work.getContext('2d');
  wctx.scale(2, 2);
  wctx.fillStyle = '#EFE7D5';
  wctx.fillRect(0, 0, CELL, CELL);
  renderLabel(wctx, product, brand);

  const canvas = createCanvas(CELL, CELL);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(work, 0, 0, CELL, CELL);

  const colors = meanEdgeColors(canvas);
  // 4 px bleed sampled from the label's own edges: no visible atlas seams,
  // and the extruded box sides inherit a credible average package colour.
  ctx.fillStyle = colors.side;
  ctx.fillRect(0, 0, BLEED, CELL);
  ctx.fillRect(CELL - BLEED, 0, BLEED, CELL);
  ctx.fillStyle = colors.top;
  ctx.fillRect(0, 0, CELL, BLEED);
  ctx.fillRect(0, CELL - BLEED, CELL, BLEED);
  return { canvas, colors };
}

console.log('Rendering 96 packaging labels at 2x …');
const CELLS = [];
const atlasBuckets = Array.from({ length: ATLASES }, () => []);
for (let i = 0; i < PRODUCTS.length; i++) {
  const p = PRODUCTS[i];
  const brand = brandFor(p.brandKey);
  let cell;
  try {
    cell = renderCell(p, brand);
  } catch (err) {
    console.error(`Label failed: ${p.id} (${brand.template})`);
    throw err;
  }
  const atlas = i % ATLASES;
  const k = atlasBuckets[atlas].length;
  const col = k % ATLAS_COLS;
  const row = Math.floor(k / ATLAS_COLS);
  CELLS.push({
    product: p,
    brand,
    canvas: cell.canvas,
    colors: cell.colors,
    atlas,
    cell: [col, row],
  });
  atlasBuckets[atlas].push(CELLS[i]);
}
if (atlasBuckets.some((b) => b.length !== 16)) throw new Error('Atlas packing did not yield 16 labels each');

/* ------------------------------------------------------------------ */
/* atlases                                                             */
/* ------------------------------------------------------------------ */

const atlasDefs = [];
for (let a = 0; a < ATLASES; a++) {
  const canvas = createCanvas(ATLAS_SIZE, ATLAS_SIZE);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#E9E2D2';
  ctx.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);
  for (const item of atlasBuckets[a]) {
    const [col, row] = item.cell;
    ctx.drawImage(item.canvas, col * CELL, row * CELL);
  }
  const file = `atlas-${a}.webp`;
  const buf = await canvas.encode('webp', 92);
  fs.writeFileSync(path.join(OUT, file), buf);
  atlasDefs.push({
    file: `/products/${file}`,
    size: ATLAS_SIZE,
    cols: ATLAS_COLS,
    rows: ATLAS_ROWS,
    cell: CELL,
  });
  console.log(`  ${file}  ${(buf.length / 1024 / 1024).toFixed(2)} MB`);
}

const DEPARTMENT_NAME = {
  cereal: 'CEREAL', snacks: 'SNACKS', beverages: 'BEVERAGES', canned: 'CANNED',
  'pasta-rice': 'PASTA & RICE', 'sauces-oils': 'SAUCES & OILS', baking: 'BAKING',
  'coffee-tea': 'COFFEE & TEA', dairy: 'DAIRY', frozen: 'FROZEN',
  household: 'HOUSEHOLD', 'personal-care': 'PERSONAL CARE', pet: 'PET', baby: 'BABY',
  international: 'INTERNATIONAL', candy: 'CANDY', condiments: 'CONDIMENTS',
  'paper-goods': 'PAPER GOODS', Produce: 'PRODUCE', Bakery: 'BAKERY', Deli: 'DELI',
  Seafood: 'SEAFOOD', Meat: 'MEAT', Dairy: 'DAIRY', Café: 'CAFÉ',
};

/* ------------------------------------------------------------------ */
/* contact sheet                                                       */
/* ------------------------------------------------------------------ */

console.log('Building contact sheet …');
{
  const cols = 8;
  const rows = 12;
  const cap = 46;
  const margin = 48;
  const header = 112;
  const W = margin * 2 + cols * CELL;
  const H = header + rows * (CELL + cap) + margin;
  const sheet = createCanvas(W, H);
  const ctx = sheet.getContext('2d');
  ctx.fillStyle = '#F2ECDE';
  ctx.fillRect(0, 0, W, H);
  // header
  ctx.fillStyle = '#10382C';
  ctx.fillRect(0, 0, W, 8);
  drawText(ctx, 'MERIDIAN MARKET', margin, header - 52, {
    size: 38, family: SERIF, weight: 800, tracking: 2.2, color: '#14352A',
  });
  drawText(ctx, 'HOUSE LABELS · FRONT OF PACK', margin, header - 26, {
    size: 10, family: SANS, weight: 700, tracking: 3.2, color: '#7D6C54',
  });
  drawText(ctx, '96 SKUS · 6 ATLASES · 18 DEPARTMENTS · 18 BRAND FAMILIES', W - margin, header - 52, {
    size: 12.5, family: SANS, weight: 600, tracking: 1.4, color: '#5A6653', align: 'right',
  });
  line(ctx, margin, header - 12, W - margin, header - 12, 'rgba(20,53,42,0.3)', 1);

  for (let i = 0; i < CELLS.length; i++) {
    const item = CELLS[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = margin + col * CELL;
    const y = header + row * (CELL + cap);
    ctx.drawImage(item.canvas, x, y);
    ctx.strokeStyle = 'rgba(22,32,25,0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1);

    // caption
    ctx.fillStyle = '#FAF5E9';
    ctx.fillRect(x + 1, y + CELL, CELL - 2, cap);
    drawText(ctx, item.brand.name.toUpperCase(), x + 14, y + CELL + 18, {
      size: 10.5, family: SANS, weight: 800, tracking: 1.3, color: '#1C3A2D',
    });
    drawText(ctx, DEPARTMENT_NAME[item.product.category] || item.product.category.toUpperCase(), x + 14, y + CELL + 33, {
      size: 7.4, family: SANS, weight: 700, tracking: 1.1, color: '#A05A3C',
    });
    const caption = item.product.variant ? `${item.product.name} · ${item.product.variant}` : item.product.name;
    drawText(ctx, caption, x + CELL - 14, y + CELL + 33, {
      size: fitSize(ctx, caption, {
        maxWidth: 350, maxSize: 9.2, minSize: 6.8, family: SANS, weight: 500, tracking: 0.05,
      }),
      family: SANS, weight: 500, tracking: 0.05, color: '#4B4A40', align: 'right',
    });
  }
  const buf = await sheet.encode('jpeg', 88);
  fs.writeFileSync(path.join(OUT, 'contact-sheet.jpg'), buf);
  console.log(`  contact-sheet.jpg ${W} x ${H}  ${(buf.length / 1024 / 1024).toFixed(2)} MB`);
}

/* ------------------------------------------------------------------ */
/* shelf tags                                                          */
/* ------------------------------------------------------------------ */

const MEMBER_IDS = new Set([
  'harvest-oat-maple-almond',
  'herons-catch-albacore',
  'copper-kettle-corn',
  'meadow-yogurt-plain',
  'good-dog-chicken',
  'everyday-paper-12-rolls',
]);
const MEMBER_LABELS = new Set(['Sourdough Loaf', 'Rotisserie Chicken']);

const SALE_IDS = new Set([
  'ridge-runner-sea-salt',
  'sun-press-orange',
  'island-spark-lime',
  'oldmill-rigatoni',
  'groveside-olive-oil',
  'clean-start-cinnamon-oat',
  'trail-day-fruit-nut',
  'clear-day-lemon-dish',
  'little-pip-fragrance-free-wipes',
  'butter-toffee-sea-salt',
  'kitchen-cloth-2-rolls',
  'sour-orchard-cherry',
]);
const SALE_LABELS = new Set(['Blueberries 1 pt', 'Rotisserie Chicken']);

const DEALS = {
  'ridge-runner-sea-salt': ['2 FOR $7', '$3.50 / ea'],
  'sun-press-orange': ['2 FOR $8', '$4.00 / ea'],
  'island-spark-lime': ['4 FOR $6', '$1.50 / ea'],
  'oldmill-rigatoni': ['2 FOR $4', '$2.00 / ea'],
  'clean-start-cinnamon-oat': ['2 FOR $10', '$5.00 / ea'],
  'trail-day-fruit-nut': ['2 FOR $12', '$6.00 / ea'],
  'clear-day-lemon-dish': ['2 FOR $8', '$4.00 / ea'],
  'little-pip-fragrance-free-wipes': ['2 FOR $10', '$5.00 / ea'],
  'butter-toffee-sea-salt': ['2 FOR $9', '$4.50 / ea'],
  'sour-orchard-cherry': ['2 FOR $7', '$3.50 / ea'],
  'Blueberries 1 pt': ['2 FOR $7', '$3.50 / pt'],
  'Rotisserie Chicken': ['2 FOR $18', '$9.00 / ea'],
};

const tagSource = [
  ...PRODUCTS.map((p, i) => ({
    id: p.id,
    label: `${p.name} ${p.variant}`,
    category: p.category,
    price: p.price,
    unitPrice: p.unitPrice,
    seed: `tag-${i}-${p.id}`,
  })),
  ...EXTRA_TAGS.map((t, i) => ({
    id: `extra-${i}`,
    label: t.label,
    category: t.category,
    price: t.price,
    unitPrice: t.unitPrice,
    seed: `tag-x-${i}-${t.label}`,
  })),
];
if (tagSource.length !== 128) throw new Error(`Expected 128 tags, found ${tagSource.length}`);

const tagItems = [];
for (let i = 0; i < tagSource.length; i++) {
  const item = tagSource[i];
  const isMember = MEMBER_IDS.has(item.id) || MEMBER_LABELS.has(item.label);
  const isSale = !isMember && (SALE_IDS.has(item.id) || SALE_LABELS.has(item.label));
  const kind = isMember ? 'member' : isSale ? 'sale' : 'regular';
  let price = item.price;
  let unitPrice = item.unitPrice;
  const scaleUnit = (unit, before, after) => {
    const m = String(unit).match(/\$([0-9.]+)/);
    if (!m) return unit;
    const next = (Number(m[1]) * (after / before)).toFixed(2);
    return unit.replace(m[0], `$${next}`);
  };
  if (isMember) {
    price = Math.max(0.49, Number((item.price - 0.5).toFixed(2)));
    unitPrice = scaleUnit(item.unitPrice, item.price, price);
  } else if (isSale) {
    const deal = DEALS[item.id] || DEALS[item.label];
    if (deal) {
      price = deal[0];
      unitPrice = deal[1];
    } else {
      price = Math.max(0.49, Number((item.price - 0.3).toFixed(2)));
      unitPrice = scaleUnit(item.unitPrice, item.price, price);
    }
  }
  tagItems.push({
    cell: [i % TAG_COLS, Math.floor(i / TAG_COLS)],
    label: item.label,
    price,
    unitPrice,
    kind,
    _category: item.category,
    _seed: item.seed,
  });
}

const TAG_THEME = {
  regular: {
    bg: '#FBF7EC', rail: '#10382C', railInk: '#F4ECDA', ink: '#1B2921',
    muted: 'rgba(27,41,33,0.62)', price: '#10382C', accent: '#A85A3B', plate: '#FFFDF6',
  },
  sale: {
    bg: '#F5E2B6', rail: '#B4553C', railInk: '#FFF4DE', ink: '#472C1E',
    muted: 'rgba(71,44,30,0.66)', price: '#A63D2A', accent: '#8C432B', plate: '#FBF3DF',
  },
  member: {
    bg: '#10382C', rail: '#D9A441', railInk: '#1D2A21', ink: '#F4ECD9',
    muted: 'rgba(244,236,217,0.66)', price: '#F3E6C6', accent: '#D9A441', plate: '#FBF6E9',
  },
};

function renderTag(ctx, item) {
  const T = TAG_THEME[item.kind];
  ctx.fillStyle = T.bg;
  ctx.fillRect(0, 0, TAG_W, TAG_H);
  // paper grain
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = `rgba(${item.kind === 'member' ? '255,255,255' : '40,30,18'},${0.012 + (i % 5) * 0.004})`;
    ctx.fillRect((i * 73) % TAG_W, (i * 41) % TAG_H, 0.6, 0.6);
  }
  // header rail
  ctx.fillStyle = T.rail;
  ctx.fillRect(0, 0, TAG_W, 17);
  ctx.fillStyle = T.railInk;
  ctx.font = `700 6.4px ${SANS}`;
  ctx.letterSpacing = '0.9px';
  ctx.textAlign = 'left';
  ctx.fillText('MERIDIAN MARKET', 9, 11.2);
  ctx.textAlign = 'right';
  ctx.letterSpacing = '0.7px';
  ctx.fillText((DEPARTMENT_NAME[item._category] || item._category).toUpperCase(), TAG_W - 9, 11.2);
  ctx.textAlign = 'left';

  if (item.kind === 'sale') {
    fillRR(ctx, 195, 25, 52, 14, 2.5, '#B4553C');
    drawText(ctx, 'SALE', 221, 35, {
      size: 7.4, family: SANS, weight: 800, tracking: 1.2, color: '#FFF4DE', align: 'center',
    });
  } else if (item.kind === 'member') {
    fillRR(ctx, 187, 25, 60, 14, 2.5, '#D9A441');
    drawText(ctx, 'MEMBER PRICE', 217, 35, {
      size: 5.9, family: SANS, weight: 800, tracking: 0.55, color: '#1D2A21', align: 'center',
    });
  }

  const block = fitBlock(ctx, item.label, {
    maxWidth: 154, maxLines: 2, maxSize: 13, minSize: 8.2,
    family: SANS, weight: 700, lineFactor: 1.0,
  });
  drawBlock(ctx, block, 10, 32, {
    color: T.ink, align: 'left', family: SANS, weight: 700, tracking: -0.1,
  });

  drawText(ctx, item.unitPrice, 10, 68, {
    size: fitSize(ctx, item.unitPrice, {
      maxWidth: 148, maxSize: 6.6, minSize: 5.1, family: SANS, weight: 600, tracking: 0.3,
    }),
    family: SANS, weight: 600, tracking: 0.3, color: T.muted,
  });

  const priceText = typeof item.price === 'number' ? `$${item.price.toFixed(2)}` : item.price;
  const priceSize = fitSize(ctx, priceText, {
    maxWidth: 154, maxSize: 31, minSize: 15, family: SANS, weight: 800, tracking: -0.8,
  });
  drawText(ctx, priceText, 9, 111, {
    size: priceSize, family: SANS, weight: 800, tracking: priceText.length > 7 ? -0.6 : -1.1,
    color: T.price,
  });

  // barcode plate
  const bx = 166;
  const by = 77;
  fillRR(ctx, bx - 4, by - 4, 86, 42, 3, T.plate);
  drawBarcode(ctx, bx, by, 78, 29, item._seed, {
    bg: null, ink: '#171512', digits: false, border: false,
  });
  drawText(ctx, String(10000 + ((item._seed.length * 733) % 89999)), 205, 113, {
    size: 4.1, family: SANS, weight: 600, tracking: 0.5, color: 'rgba(23,21,18,0.7)', align: 'center',
  });
  drawText(ctx, 'UNIT PRICE', 205, 73, {
    size: 4.2, family: SANS, weight: 700, tracking: 0.7, color: T.muted, align: 'center',
  });
  // bottom microcopy
  drawText(ctx, item.kind === 'sale' ? 'WITH CARD · WHILE SUPPLIES LAST' : 'PRICE GOOD THROUGH SUNDAY', 10, 123.5, {
    size: 3.9, family: SANS, weight: 600, tracking: 0.35, color: T.muted,
  });
  // notch
  ctx.fillStyle = T.rail;
  ctx.beginPath();
  ctx.arc(TAG_W - 12, 17, 2.2, 0, Math.PI);
  ctx.fill();
}

console.log('Rendering 128 shelf tags …');
{
  const sheet = createCanvas(ATLAS_SIZE, ATLAS_SIZE);
  const sctx = sheet.getContext('2d');
  sctx.fillStyle = '#E6DDCB';
  sctx.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);
  for (const item of tagItems) {
    const work = createCanvas(TAG_W * 2, TAG_H * 2);
    const wctx = work.getContext('2d');
    wctx.scale(2, 2);
    renderTag(wctx, item);
    const tag = createCanvas(TAG_W, TAG_H);
    const tctx = tag.getContext('2d');
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = 'high';
    tctx.drawImage(work, 0, 0, TAG_W, TAG_H);
    const [col, row] = item.cell;
    sctx.drawImage(tag, col * TAG_W, row * TAG_H);
  }
  const buf = await sheet.encode('webp', 92);
  fs.writeFileSync(path.join(OUT, 'tags.webp'), buf);
  console.log(`  tags.webp 2048 x 2048  ${(buf.length / 1024 / 1024).toFixed(2)} MB`);
}

/* ------------------------------------------------------------------ */
/* JSON                                                                */
/* ------------------------------------------------------------------ */

const catalog = {
  atlases: atlasDefs,
  products: CELLS.map((item) => ({
    id: item.product.id,
    name: item.product.name,
    variant: item.product.variant,
    brand: item.brand.name,
    category: item.product.category,
    shape: item.product.shape,
    dims: item.product.dims,
    atlas: item.atlas,
    cell: item.cell,
    sideColor: item.colors.side,
    topColor: item.colors.top,
    finish: item.product.finish,
    price: item.product.price,
    unitPrice: item.product.unitPrice,
    weight: item.product.weight,
  })),
};
fs.writeFileSync(path.join(DATA, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n');

const tagsJson = {
  file: '/products/tags.webp',
  size: ATLAS_SIZE,
  cols: TAG_COLS,
  rows: TAG_ROWS,
  items: tagItems.map(({ cell, label, price, unitPrice, kind }) => ({ cell, label, price, unitPrice, kind })),
};
fs.writeFileSync(path.join(DATA, 'tags.json'), JSON.stringify(tagsJson, null, 2) + '\n');

/* ------------------------------------------------------------------ */
/* README                                                              */
/* ------------------------------------------------------------------ */

const brandNames = Object.values(BRANDS).map((b) => b.name);
const categoryLines = Object.entries(EXPECTED_CATEGORIES)
  .map(([cat, n]) => `| ${cat} | ${n} |`)
  .join('\n');
const atlasLines = atlasDefs
  .map((a, i) => `| \`${a.file}\` | ${atlasBuckets[i].length} SKUs | ${a.size} × ${a.size} | ${a.cols} × ${a.rows} × ${a.cell} px |`)
  .join('\n');

const readme = `# MERIDIAN MARKET · Product System

Generated packaging art for the store: **96 front-of-pack labels**, six texture
atlases, a contact sheet, and **128 shelf tags**. Everything is deterministic —
the same data and seed always produce the same pixels.

The runtime manifests are generated into \`src/data/\`; atlas and tag textures
live in \`public/products/\`.

## Regenerate

\`\`\`bash
npm run gen:products
\`\`\`

Requires \`@napi-rs/canvas\` and \`sharp\` (already in devDependencies). Only local
fonts are used: **Fraunces** (display) and **Inter** (information), both from
\`public/fonts/\`.

## Atlas layout

Six WebP atlases at **2048 × 2048**, each a 4 × 4 grid of **512 × 512** cells.
Cells are rendered at 1024 px and downsampled, then given a 4 px edge-colour
bleed sampled from the label's own borders. Row 0 is the top row; product
coordinates are \`cell: [col, row]\`.

| File | Contents | Dimensions | Grid |
|---|---|---|---|
${atlasLines}

Products are interleaved across atlases (\`atlas = index % 6\`), so every atlas
mixes departments for a varied shelf run.

## Contact sheet

\`public/products/contact-sheet.jpg\` — all 96 labels in catalogue order with
brand and department captions. Use it for art review; it is not a runtime asset.

## Shelf tags

\`public/products/tags.webp\` — **2048 × 2048**, 8 columns × 16 rows of
**256 × 128** tags (128 tags). Tags are shelf-edge cards with the store rail,
department, product name, US price, unit price and a barcode. Kinds are
\`regular\`, \`sale\` and \`member\`; sale tags occasionally show multi-buy deals.

## Catalogue

\`src/data/catalog.json\` follows the \`Catalog\` schema in
\`src/world/products.ts\`: six atlas definitions plus 96 products with
\`id\`, \`name\`, \`variant\`, \`brand\`, \`category\`, \`shape\`, \`dims\`,
\`atlas\`, \`cell\`, \`sideColor\`, \`topColor\`, \`finish\`, \`price\`,
\`unitPrice\` and \`weight\`.

\`src/data/tags.json\` follows the \`TagCatalog\` schema: \`file\`, \`size\`,
\`cols\`, \`rows\`, and 128 \`items\` with \`cell\`, \`label\`, \`price\`,
\`unitPrice\` and \`kind\`.

## Departments (96 SKUs)

| Department | SKUs |
|---|---|
${categoryLines}

## Brand families (${brandNames.length})

${brandNames.map((n) => `- ${n}`).join('\n')}

Each family has its own front-of-pack system — archive, colour field,
minimal, letterpress, expedition block, badge, tropical, sunrise, medallion,
dark foil, dairy, industrial, clean, soft, playful and retro. Product artwork is
vector: fruit, grain, pasta, fish, dairy, coffee, household, care, pet, baby,
paper goods and pantry staples, all drawn with the label's own palette.

## Notes on the art

- Every cell is a complete front panel: brand hierarchy, product name, variant,
  descriptor, vector illustration, net weight, claims, barcode, a compact
  ingredient / nutrition panel, recycling mark and lot code.
- Paper grain, long fibres, a soft light falloff and a vignette are added per
  cell before downsampling.
- Names and copy are original fiction. No real trademarks are used.
- Prices are plausible US retail prices; unit prices are derived from the
  declared net weight or count.

## Validation

The generator asserts 96 unique kebab-case ids, the 18-category distribution,
valid brand templates, shapes and finishes, positive dimensions and prices,
16 labels per atlas, 128 tags, and re-reads the generated image headers to
confirm dimensions and cell mapping.
A summary is printed at the end of every run.
`;
fs.writeFileSync(path.join(OUT, 'README.md'), readme);

/* ------------------------------------------------------------------ */
/* validation                                                          */
/* ------------------------------------------------------------------ */

console.log('\nValidating outputs …');
const summary = [];
for (const [i, a] of atlasDefs.entries()) {
  const meta = await sharp(path.join(OUT, `atlas-${i}.webp`)).metadata();
  if (meta.width !== ATLAS_SIZE || meta.height !== ATLAS_SIZE) {
    throw new Error(`Atlas ${i} is ${meta.width}x${meta.height}`);
  }
  const raw = await sharp(path.join(OUT, `atlas-${i}.webp`)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const channels = raw.info.channels;
  const { data } = raw;
  let occupied = 0;
  let drift = 0;
  let checks = 0;
  const seen = new Set();
  for (const item of atlasBuckets[i]) {
    const [col, row] = item.cell;
    const cellCtx = item.canvas.getContext('2d');
    const src = cellCtx.getImageData(0, 0, CELL, CELL).data;
    const px = (row * CELL + CELL / 2) * ATLAS_SIZE + (col * CELL + CELL / 2);
    const idx = px * channels;
    const max = Math.max(data[idx], data[idx + 1], data[idx + 2]);
    if (max > 8) occupied++;
    seen.add(`${col},${row}`);
    for (const [sx, sy] of [[32, 32], [256, 32], [480, 32], [32, 256], [256, 256], [480, 256], [32, 480], [256, 480], [480, 480]]) {
      const ax = col * CELL + sx;
      const ay = row * CELL + sy;
      const ai = (ay * ATLAS_SIZE + ax) * channels;
      const si = (sy * CELL + sx) * 4;
      drift += (Math.abs(data[ai] - src[si]) + Math.abs(data[ai + 1] - src[si + 1]) + Math.abs(data[ai + 2] - src[si + 2])) / 3;
      checks++;
    }
  }
  drift /= checks;
  if (drift > 14) throw new Error(`Atlas ${i} cell mapping drift ${drift.toFixed(1)}`);
  if (seen.size !== 16) throw new Error(`Atlas ${i} has duplicate/missing cells`);
  summary.push(`atlas-${i}: ${meta.width}x${meta.height}, ${occupied}/16 occupied, mapping drift ${drift.toFixed(1)}, ${(fs.statSync(path.join(OUT, `atlas-${i}.webp`)).size / 1048576).toFixed(2)} MB`);
}
const tagMeta = await sharp(path.join(OUT, 'tags.webp')).metadata();
if (tagMeta.width !== 2048 || tagMeta.height !== 2048) throw new Error('tags.webp has wrong size');
const contactMeta = await sharp(path.join(OUT, 'contact-sheet.jpg')).metadata();

const parsedCatalog = JSON.parse(fs.readFileSync(path.join(DATA, 'catalog.json'), 'utf8'));
const parsedTags = JSON.parse(fs.readFileSync(path.join(DATA, 'tags.json'), 'utf8'));
if (parsedCatalog.products.length !== 96) throw new Error('catalog.json product count');
if (new Set(parsedCatalog.products.map((p) => p.id)).size !== 96) throw new Error('catalog.json duplicate ids');
if (parsedTags.items.length !== 128) throw new Error('tags.json item count');
const tagCells = new Set(parsedTags.items.map((t) => t.cell.join(',')));
if (tagCells.size !== 128) throw new Error('tags.json duplicate cells');
if (parsedTags.items.some((t) => !['regular', 'sale', 'member'].includes(t.kind))) {
  throw new Error('tags.json bad kind');
}
if (parsedTags.items.some((t) => t.cell[0] < 0 || t.cell[0] >= TAG_COLS || t.cell[1] < 0 || t.cell[1] >= TAG_ROWS)) {
  throw new Error('tags.json cell out of range');
}
if (parsedTags.items.some((t) => !(typeof t.price === 'number' || /^[0-9]+ FOR \$[0-9]+$/.test(t.price)))) {
  throw new Error('tags.json bad price');
}
if (parsedCatalog.products.some((p) => p.cell[0] < 0 || p.cell[0] >= ATLAS_COLS || p.cell[1] < 0 || p.cell[1] >= ATLAS_ROWS)) {
  throw new Error('catalog.json cell out of range');
}
if (parsedCatalog.products.some((p) => !/^#[0-9a-f]{6}$/i.test(p.sideColor) || !/^#[0-9a-f]{6}$/i.test(p.topColor))) {
  throw new Error('catalog.json colour fields');
}
const brandCount = new Set(parsedCatalog.products.map((p) => p.brand)).size;
if (brandCount !== 18) throw new Error(`Expected 18 brands, found ${brandCount}`);

console.log(summary.join('\n'));
console.log(`tags.webp: ${tagMeta.width}x${tagMeta.height}, ${parsedTags.items.length} tags (${parsedTags.items.filter((t) => t.kind === 'sale').length} sale, ${parsedTags.items.filter((t) => t.kind === 'member').length} member)`);
console.log(`contact-sheet.jpg: ${contactMeta.width}x${contactMeta.height}`);
console.log(`catalog.json: ${parsedCatalog.products.length} products, 6 atlases, ${brandCount} brands`);
console.log('Done.');
