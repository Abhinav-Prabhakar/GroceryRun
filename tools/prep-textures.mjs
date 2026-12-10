#!/usr/bin/env node
/**
 * Meridian Market — texture pipeline
 * ----------------------------------
 * Downloads pinned CC0 sources into tools/.cache/textures, then writes the
 * optimised texture set into public/textures (+ public/outdoor).
 *
 * Run: node tools/prep-textures.mjs
 * Idempotent: cached downloads are reused; finals are re-rendered deterministically.
 *
 * All sources: Poly Haven (CC0) and ambientCG (CC0 1.0).
 * No AI-generated textures. Normal maps are tangent-space OpenGL (+Y up), which
 * is what three.js expects. Albedo is sRGB; normal/roughness/metalness are data.
 */

import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'tools', '.cache', 'textures');
const AC_DIR = path.join(CACHE, 'ac');
const PH_DIR = path.join(CACHE, 'ph');
const SRC_DIR = path.join(CACHE, 'src');
const OUT = path.join(ROOT, 'public', 'textures');
const OUTDOOR = path.join(ROOT, 'public', 'outdoor');

const LICENSE = 'CC0 1.0 Universal';
const LICENSE_URL = 'https://creativecommons.org/publicdomain/zero/1.0/';
const AC_LICENSE_URL = 'https://docs.ambientcg.com/license/';
const PH_LICENSE_URL = 'https://polyhaven.com/license';

// ---------------------------------------------------------------------------
// Pinned direct download URLs
// ---------------------------------------------------------------------------

const AC_ZIPS = {
  Terrazzo001_4K: 'https://ambientcg.com/get?file=Terrazzo001_4K-JPG.zip',
  Concrete034_1K: 'https://ambientcg.com/get?file=Concrete034_1K-JPG.zip',
  Metal009_1K: 'https://ambientcg.com/get?file=Metal009_1K-JPG.zip',
  Metal029_1K: 'https://ambientcg.com/get?file=Metal029_1K-JPG.zip',
  OfficeCeiling001_1K: 'https://ambientcg.com/get?file=OfficeCeiling001_1K-JPG.zip',
  Cardboard002_1K: 'https://ambientcg.com/get?file=Cardboard002_1K-JPG.zip',
  Marble021_1K: 'https://ambientcg.com/get?file=Marble021_1K-JPG.zip',
};

const PH_MAPS = {
  oak_wood_planks: {
    diff: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/oak_wood_planks/oak_wood_planks_diff_2k.jpg',
    normal: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/oak_wood_planks/oak_wood_planks_nor_gl_2k.jpg',
    arm: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/oak_wood_planks/oak_wood_planks_arm_2k.jpg',
  },
  walnut_veneer: {
    diff: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/walnut_veneer/walnut_veneer_diff_2k.jpg',
    normal: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/walnut_veneer/walnut_veneer_nor_gl_2k.jpg',
    arm: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/walnut_veneer/walnut_veneer_arm_2k.jpg',
  },
  plastered_wall: {
    diff: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/plastered_wall/plastered_wall_diff_2k.jpg',
    normal: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/plastered_wall/plastered_wall_nor_gl_2k.jpg',
    arm: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/plastered_wall/plastered_wall_arm_2k.jpg',
  },
  rough_linen: {
    diff: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/rough_linen/rough_linen_diff_2k.jpg',
    normal: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/rough_linen/rough_linen_nor_gl_2k.jpg',
    arm: 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/rough_linen/rough_linen_arm_2k.jpg',
  },
};

const HDRI_URL =
  'https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/modern_evening_street.jpg';

// ---------------------------------------------------------------------------
// Materials
// ---------------------------------------------------------------------------
// grade: sRGB-space look development applied to the albedo only.
// normal.strength: <1 flattens tangent-space normals around neutral 128.
// rough.a/b: out = a * in + b, applied to the roughness map bytes.

const MATERIALS = [
  {
    id: 'floor.terrazzo',
    category: 'floor',
    name: 'terrazzo',
    displayName: 'Polished terrazzo, warm light grey',
    note: 'Hero floor. 2k, 2.8 m repeat; fine aggregate, warm cement base, near-flat polished normal. Slight warming/desaturation in albedo. If the floor reads repetitive at distance, layer a second offset sample of the albedo at ~7.9 m with low weight.',
    tileMeters: 2.8,
    size: 2048,
    ac: { id: 'Terrazzo001', key: 'Terrazzo001_4K' },
    grade: 'terrazzo',
    normalStrength: 1.0,
    rough: { a: 1.0, b: 0 },
    metalness: 0.0,
  },
  {
    id: 'floor.concrete_honed',
    category: 'floor',
    name: 'concrete_honed',
    displayName: 'Honed concrete, light grey',
    note: 'Back-of-house/stockroom. Smooth trowelled concrete with fine pores; normal softened for a honed finish.',
    tileMeters: 2.0,
    size: 1024,
    ac: { id: 'Concrete034', key: 'Concrete034_1K' },
    grade: 'concrete',
    normalStrength: 0.55,
    rough: { a: 1.0, b: 0 },
    metalness: 0.0,
  },
  {
    id: 'metal.stainless',
    category: 'metal',
    name: 'stainless',
    displayName: 'Brushed stainless steel',
    note: 'Fine horizontal brush grain with light wear. Metalness map is constant white; set metalness=1 and skip the sampler if desired.',
    tileMeters: 1.0,
    size: 1024,
    ac: { id: 'Metal009', key: 'Metal009_1K' },
    grade: 'stainless',
    normalStrength: 1.2,
    rough: { a: 0.8, b: 8 },
    metalness: 1.0,
    includeMetalnessMap: true,
  },
  {
    id: 'metal.painted_white',
    category: 'metal',
    name: 'painted_white',
    displayName: 'Powder-coated steel, warm white',
    note: 'Fixture steel. Recoloured from a near-black powder-coat scan to Chalk white; orange-peel normal retained. Metalness 0 (paint).',
    tileMeters: 1.0,
    size: 1024,
    ac: { id: 'Metal029', key: 'Metal029_1K' },
    grade: 'white',
    normalStrength: 1.0,
    rough: { a: 0.45, b: 90 },
    metalness: 0.0,
    derivedFrom: 'Metal029',
  },
  {
    id: 'metal.painted_dark',
    category: 'metal',
    name: 'painted_dark',
    displayName: 'Powder-coated steel, near-black',
    note: 'Shelf ends and dark fixture steel. Satin powder coat with fine orange peel; metalness 0 (paint).',
    tileMeters: 1.0,
    size: 1024,
    ac: { id: 'Metal029', key: 'Metal029_1K' },
    grade: 'dark',
    normalStrength: 1.0,
    rough: { a: 0.9, b: 24 },
    metalness: 0.0,
  },
  {
    id: 'wood.oak',
    category: 'wood',
    name: 'oak',
    displayName: 'Varnished oak planks',
    note: 'Warm oak with fine grain and subtle varnish sheen. Source sample is 1.2 m across; matches fixture and café cladding use.',
    tileMeters: 1.2,
    size: 1024,
    ph: 'oak_wood_planks',
    grade: 'oak',
    normalStrength: 1.4,
    rough: { a: 1.0, b: 0 },
    metalness: 0.0,
  },
  {
    id: 'wood.walnut',
    category: 'wood',
    name: 'walnut',
    displayName: 'Dark walnut veneer',
    note: 'Wine-rack walnut. Vertical grain, deepened toward the brand walnut token while keeping grain contrast.',
    tileMeters: 1.8,
    size: 1024,
    ph: 'walnut_veneer',
    grade: 'walnut',
    normalStrength: 1.0,
    rough: { a: 0.9, b: 0 },
    metalness: 0.0,
  },
  {
    id: 'wall.plaster_warm',
    category: 'wall',
    name: 'plaster_warm',
    displayName: 'Warm off-white plaster',
    note: 'Fine lime-plaster texture, lifted to Cream and warmed. Normal softened so it reads as a painted wall, not stucco.',
    tileMeters: 2.0,
    size: 1024,
    ph: 'plastered_wall',
    grade: 'plaster',
    normalStrength: 0.5,
    rough: { a: 1.0, b: 0 },
    metalness: 0.0,
  },
  {
    id: 'ceiling.acoustic',
    category: 'ceiling',
    name: 'acoustic',
    displayName: 'White acoustic ceiling tile',
    note: '4 x 4 suspended acoustic tiles per map; 1.2 m module = 4.8 m repeat. Faint perforation/fissure surface and grid.',
    tileMeters: 4.8,
    size: 1024,
    ac: { id: 'OfficeCeiling001', key: 'OfficeCeiling001_1K' },
    grade: 'acoustic',
    normalStrength: 0.8,
    rough: { a: 1.0, b: 0 },
    metalness: 0.0,
  },
  {
    id: 'cardboard.kraft',
    category: 'cardboard',
    name: 'kraft',
    displayName: 'Kraft corrugated cardboard',
    note: 'Clean single-wall kraft board with visible flutes. The orange-leaning scan is pulled toward a natural tan kraft tone.',
    tileMeters: 1.0,
    size: 1024,
    ac: { id: 'Cardboard002', key: 'Cardboard002_1K' },
    grade: 'cardboard',
    normalStrength: 1.0,
    rough: { a: 1.0, b: 0 },
    metalness: 0.0,
  },
  {
    id: 'stone.quartz',
    category: 'stone',
    name: 'quartz',
    displayName: 'White quartz countertop',
    note: 'Polished white engineered-stone look with faint warm veining. Roughness raised slightly to avoid a mirror finish.',
    tileMeters: 1.6,
    size: 1024,
    ac: { id: 'Marble021', key: 'Marble021_1K' },
    grade: 'quartz',
    normalStrength: 1.0,
    rough: { a: 0.8, b: 20 },
    metalness: 0.0,
  },
  {
    id: 'fabric.linen',
    category: 'fabric',
    name: 'linen',
    displayName: 'Neutral slub linen',
    note: 'Café banquette upholstery. Real slub weave, desaturated from blue to a warm oatmeal/greige. 0.27 m source scale.',
    tileMeters: 0.27,
    size: 1024,
    ph: 'rough_linen',
    grade: 'linen',
    normalStrength: 0.8,
    rough: { a: 1.0, b: 0 },
    metalness: 0.0,
  },
];

// ---------------------------------------------------------------------------
// Source metadata (for manifest + CREDITS)
// ---------------------------------------------------------------------------

const PH_META = {
  oak_wood_planks: {
    title: 'Oak Wood Planks',
    author: 'Dimitrios Savva',
    page: 'https://polyhaven.com/a/oak_wood_planks',
  },
  walnut_veneer: {
    title: 'Walnut Veneer',
    author: 'Jenelle van Heerden',
    page: 'https://polyhaven.com/a/walnut_veneer',
  },
  plastered_wall: {
    title: 'Plastered Wall',
    author: 'Amal Kumar',
    page: 'https://polyhaven.com/a/plastered_wall',
  },
  rough_linen: {
    title: 'Rough Linen',
    author: 'colormass (photography), Rico Cilliers (processing)',
    page: 'https://polyhaven.com/a/rough_linen',
  },
  modern_evening_street: {
    title: 'Modern Evening Street',
    author: 'Grzegorz Wronkowski',
    page: 'https://polyhaven.com/a/modern_evening_street',
  },
};

const AC_META = {
  Terrazzo001: { title: 'Terrazzo 001', page: 'https://ambientcg.com/a/Terrazzo001' },
  Concrete034: { title: 'Concrete 034', page: 'https://ambientcg.com/a/Concrete034' },
  Metal009: { title: 'Metal 009', page: 'https://ambientcg.com/a/Metal009' },
  Metal029: { title: 'Metal 029', page: 'https://ambientcg.com/a/Metal029' },
  OfficeCeiling001: { title: 'Office Ceiling 001', page: 'https://ambientcg.com/a/OfficeCeiling001' },
  Cardboard002: { title: 'Cardboard 002', page: 'https://ambientcg.com/a/Cardboard002' },
  Marble021: { title: 'Marble 021', page: 'https://ambientcg.com/a/Marble021' },
};

// ---------------------------------------------------------------------------
// Download / cache
// ---------------------------------------------------------------------------

async function download(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 1024) return dest;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const tmp = `${dest}.part`;
  process.stdout.write(`  download ${path.basename(dest)} … `);
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1024) throw new Error(`Suspiciously small download: ${url}`);
  fs.writeFileSync(tmp, buf);
  fs.renameSync(tmp, dest);
  console.log(`${(buf.length / 1e6).toFixed(1)} MB`);
  return dest;
}

async function acSource(asset) {
  const zipName = `${asset.key}-JPG.zip`;
  const zip = path.join(SRC_DIR, zipName);
  const dir = path.join(AC_DIR, asset.key);
  const marker = path.join(dir, '.ready');
  await download(AC_ZIPS[asset.key], zip);
  if (!fs.existsSync(marker)) {
    fs.mkdirSync(dir, { recursive: true });
    execFileSync('unzip', ['-o', '-q', zip, '-d', dir]);
    fs.writeFileSync(marker, new Date().toISOString());
  }
  return dir;
}

async function phSource(id) {
  const dir = path.join(PH_DIR, id);
  fs.mkdirSync(dir, { recursive: true });
  const urls = PH_MAPS[id];
  for (const url of Object.values(urls)) {
    const name = path.basename(new URL(url).pathname);
    await download(url, path.join(dir, name));
  }
  return dir;
}

// ---------------------------------------------------------------------------
// Image helpers
// ---------------------------------------------------------------------------

function warmMatrix(r = 1.02, g = 1.0, b = 0.955) {
  return [
    [r, 0.004, 0],
    [0, g, 0],
    [0, 0.004, b],
  ];
}

async function applyGrade(img, grade) {
  switch (grade) {
    case 'terrazzo':
      // Pull a little chroma out of the pink cement, keep the chips alive,
      // and lean the neutral toward warm grey.
      return img.modulate({ saturation: 0.9 }).recomb(warmMatrix(1.02, 1.0, 0.955));
    case 'concrete':
      return img.linear(1.03, 1);
    case 'stainless':
      return img.linear(1.15, 1);
    case 'white':
      // Recolour the black powder coat to warm white, preserving its micro-mottle.
      return img
        .greyscale()
        .linear(0.35, 222)
        .recomb([
          [1.0, 0, 0],
          [0, 0.995, 0],
          [0, 0, 0.965],
        ]);
    case 'dark':
      return img.linear(1.12, 4);
    case 'oak':
      return img.linear(1.02, 0);
    case 'walnut':
      return img.linear(0.68, 0).modulate({ saturation: 1.05 });
    case 'plaster':
      return img
        .linear([1.28, 1.3, 1.36], [10, 10, 14])
        .recomb([
          [1.01, 0.004, 0],
          [0, 1.025, 0],
          [0, 0.004, 0.985],
        ]);
    case 'acoustic':
      return img;
    case 'cardboard':
      return img
        .modulate({ brightness: 1.0, saturation: 0.62 })
        .linear([1.0, 1.0, 1.06], [0, 0, 6]);
    case 'quartz':
      return img.linear(1.02, 0);
    case 'linen':
      return img
        .greyscale()
        .linear(0.8, 65)
        .recomb([
          [1.03, 0, 0],
          [0, 0.995, 0],
          [0, 0, 0.9],
        ]);
    default:
      throw new Error(`Unknown grade ${grade}`);
  }
}

async function resizeMaybe(img, file, size, kernel = 'lanczos3') {
  const meta = await sharp(file).metadata();
  if (meta.width === size && meta.height === size) return img;
  return img.resize(size, size, { fit: 'fill', kernel });
}

async function writeWebp(img, dest, quality, extra = {}) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const tmp = `${dest}.part`;
  await img
    .removeAlpha()
    .webp({ quality, effort: 6, smartSubsample: true, ...extra })
    .toFile(tmp);
  fs.renameSync(tmp, dest);
}

// ---------------------------------------------------------------------------
// Processing
// ---------------------------------------------------------------------------

async function processTexture(m) {
  const size = m.size;
  const files = {};

  let albedoFile;
  let normalFile;
  let roughFile;
  let metalFile = null;

  if (m.ac) {
    const dir = await acSource(m.ac);
    const prefix = `${m.ac.key}-JPG`;
    albedoFile = path.join(dir, `${prefix}_Color.jpg`);
    normalFile = path.join(dir, `${prefix}_NormalGL.jpg`);
    roughFile = path.join(dir, `${prefix}_Roughness.jpg`);
    if (m.includeMetalnessMap) metalFile = path.join(dir, `${prefix}_Metalness.jpg`);
  } else if (m.ph) {
    const dir = await phSource(m.ph);
    albedoFile = path.join(dir, `${m.ph}_diff_2k.jpg`);
    normalFile = path.join(dir, `${m.ph}_nor_gl_2k.jpg`);
    roughFile = path.join(dir, `${m.ph}_arm_2k.jpg`);
  } else {
    throw new Error(`No source for ${m.id}`);
  }

  // Albedo (sRGB)
  {
    let img = sharp(albedoFile);
    img = await resizeMaybe(img, albedoFile, size);
    img = await applyGrade(img, m.grade);
    const dest = path.join(OUT, m.category, `${m.name}_albedo.webp`);
    await writeWebp(img, dest, 88);
    files.albedo = dest;
  }

  // Normal (linear, OpenGL tangent space)
  {
    let img = sharp(normalFile);
    img = await resizeMaybe(img, normalFile, size);
    if (m.normalStrength !== 1) {
      const a = m.normalStrength;
      const b = 128 * (1 - a);
      img = img.linear([a, a, 1], [b, b, 0]);
    }
    const dest = path.join(OUT, m.category, `${m.name}_normal.webp`);
    await writeWebp(img, dest, 95);
    files.normal = dest;
  }

  // Roughness (linear data). Poly Haven packs it in ARM's green channel.
  {
    let img = sharp(roughFile);
    if (m.ph) img = img.extractChannel('green');
    img = await resizeMaybe(img, roughFile, size);
    if (m.rough.a !== 1 || m.rough.b !== 0) img = img.linear(m.rough.a, m.rough.b);
    const dest = path.join(OUT, m.category, `${m.name}_roughness.webp`);
    await writeWebp(img, dest, 88);
    files.roughness = dest;
  }

  // Metalness (optional map; otherwise the manifest records a constant)
  if (metalFile) {
    let img = sharp(metalFile);
    img = await resizeMaybe(img, metalFile, size);
    const dest = path.join(OUT, m.category, `${m.name}_metalness.webp`);
    await writeWebp(img, dest, 88);
    files.metalness = dest;
  }

  const sourceMeta = m.ac ? AC_META[m.ac.id] : PH_META[m.ph];
  const source = m.ac
    ? {
        library: 'ambientCG',
        title: sourceMeta.title,
        author: 'ambientCG',
        page: sourceMeta.page,
        license: LICENSE,
        licenseUrl: AC_LICENSE_URL,
      }
    : {
        library: 'Poly Haven',
        title: sourceMeta.title,
        author: sourceMeta.author,
        page: sourceMeta.page,
        license: LICENSE,
        licenseUrl: PH_LICENSE_URL,
      };

  const colorSpace = {
    albedo: 'srgb',
    normal: 'linear (tangent-space OpenGL +Y)',
    roughness: 'linear (grayscale data)',
  };
  if (files.metalness) colorSpace.metalness = 'linear (grayscale data)';

  return {
    id: m.id,
    name: m.displayName,
    files: Object.fromEntries(
      Object.entries(files).map(([k, v]) => [
        k,
        path.relative(OUT, v).split(path.sep).join('/'),
      ]),
    ),
    tileMeters: m.tileMeters,
    colorSpace,
    metalness: m.metalness,
    note: m.note,
    source: source.page,
    sourceTitle: source.title,
    author: source.author,
    library: source.library,
    license: `${LICENSE} (${source.licenseUrl})`,
    modifications: modificationsFor(m),
  };
}

function modificationsFor(m) {
  const parts = ['resized with sharp', 'metadata stripped', 'WebP encode'];
  switch (m.grade) {
    case 'terrazzo':
      parts.push('slight desaturation and warm balance');
      break;
    case 'walnut':
      parts.push('darkened toward brand walnut');
      break;
    case 'plaster':
      parts.push('lifted to warm cream');
      break;
    case 'white':
      parts.push('recoloured from black powder coat to warm white');
      break;
    case 'dark':
      parts.push('slight lift for near-black steel');
      break;
    case 'linen':
      parts.push('desaturated from blue to neutral oatmeal');
      break;
    case 'cardboard':
      parts.push('orange scan pulled toward tan kraft');
      break;
    default:
      break;
  }
  if (m.normalStrength !== 1) parts.push(`normal strength ${m.normalStrength}`);
  if (m.rough.a !== 1 || m.rough.b !== 0) parts.push('roughness remapped');
  return parts.join(', ');
}

// ---------------------------------------------------------------------------
// Outdoor HDRI preview
// ---------------------------------------------------------------------------

async function processOutdoor() {
  fs.mkdirSync(OUTDOOR, { recursive: true });
  const src = path.join(CACHE, 'modern_evening_street.jpg');
  await download(HDRI_URL, src);
  const dest = path.join(OUTDOOR, 'dusk_city.jpg');
  const tmp = `${dest}.part`;
  await sharp(src)
    .resize(2048, 1024, { fit: 'fill', kernel: 'lanczos3' })
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(tmp);
  fs.renameSync(tmp, dest);
  const meta = PH_META.modern_evening_street;
  return {
    id: 'outdoor.dusk_city',
    name: 'Dusk city street (equirectangular)',
    files: { equirect: path.relative(OUT, dest).split(path.sep).join('/') },
    tileMeters: null,
    colorSpace: { equirect: 'srgb' },
    note: '2:1 equirectangular tonemapped preview of a blue-hour European office street. Visual backdrop for storefront glass; not used as an IBL/lighting source. 2048 x 1024.',
    source: meta.page,
    sourceTitle: meta.title,
    author: meta.author,
    library: 'Poly Haven',
    license: `${LICENSE} (${PH_LICENSE_URL})`,
    modifications: 'tonemapped JPG resized to 2048 x 1024, metadata stripped',
  };
}

// ---------------------------------------------------------------------------
// Contact sheet
// ---------------------------------------------------------------------------

async function makeContactSheet(materials) {
  const cell = 420;
  const labelH = 46;
  const headerH = 96;
  const cols = 4;
  const rows = Math.ceil(materials.length / cols);
  const width = cols * cell;
  const height = headerH + rows * (cell + labelH);

  const composites = [];
  composites.push({
    input: Buffer.from(
      `<svg width="${width}" height="${headerH}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#101312"/>
        <text x="28" y="42" font-family="Helvetica" font-size="30" fill="#F3EEE3" font-weight="bold">MERIDIAN MARKET — texture set</text>
        <text x="28" y="72" font-family="Helvetica" font-size="16" fill="#A8AFA9">albedo review sheet · CC0 Poly Haven + ambientCG · 2k floor, 1k supporting maps</text>
      </svg>`,
    ),
    left: 0,
    top: 0,
  });

  for (let i = 0; i < materials.length; i++) {
    const m = materials[i];
    const isEquirect = Boolean(m.files.equirect);
    const image = path.join(OUT, m.files.albedo || m.files.equirect);
    const x = (i % cols) * cell;
    const y = headerH + Math.floor(i / cols) * (cell + labelH);
    const thumb = await sharp(image)
      .resize(cell - 8, isEquirect ? Math.round((cell - 8) / 2) : cell - 8, {
        fit: 'fill',
      })
      .jpeg({ quality: 86 })
      .toBuffer();
    const thumbMeta = await sharp(thumb).metadata();
    const thumbH = thumbMeta.height || cell - 8;
    composites.push({
      input: thumb,
      left: x + 4,
      top: isEquirect ? y + cell - thumbH - 8 : y + 4,
    });
    const label = `${m.id.split('.')[1]} — ${m.tileMeters ? m.tileMeters + ' m' : 'background'}`;
    const svg = `<svg width="${cell}" height="${labelH}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#101312"/>
      <text x="10" y="20" font-family="Helvetica" font-size="16" fill="#F3EEE3">${label}</text>
      <text x="10" y="38" font-family="Helvetica" font-size="12" fill="#8F9992">${m.name}</text>
    </svg>`;
    composites.push({ input: Buffer.from(svg), left: x, top: y + cell });
  }

  const dest = path.join(OUT, 'contact-sheet.jpg');
  const tmp = `${dest}.part`;
  await sharp({
    create: { width, height, channels: 3, background: '#101312' },
  })
    .composite(composites)
    .jpeg({ quality: 87, mozjpeg: true })
    .toFile(tmp);
  fs.renameSync(tmp, dest);
  return dest;
}

// ---------------------------------------------------------------------------
// CREDITS
// ---------------------------------------------------------------------------

function makeCredits(entries) {
  const lines = [];
  lines.push('# Texture credits');
  lines.push('');
  lines.push(
    'All texture and HDRI sources below are released under the **Creative Commons CC0 1.0 Universal** license (public domain dedication). No attribution is required; we credit the authors anyway. No AI-generated imagery is used.',
  );
  lines.push('');
  lines.push(`- Poly Haven license: ${PH_LICENSE_URL}`);
  lines.push(`- ambientCG license: ${AC_LICENSE_URL}`);
  lines.push(`- CC0 text: ${LICENSE_URL}`);
  lines.push('');
  lines.push('| Material | Source asset | Author | Source URL | License | Processing |');
  lines.push('|---|---|---|---|---|---|');
  for (const e of entries) {
    lines.push(
      `| \`${e.id}\` | ${e.sourceTitle} (${e.library}) | ${e.author} | ${e.source} | CC0 1.0 | ${e.modifications} |`,
    );
  }
  lines.push('');
  lines.push('## Notes');
  lines.push('');
  lines.push(
    '- Map convention: albedo sRGB; normal maps tangent-space OpenGL (+Y up), matching three.js; roughness/metalness are linear data.',
  );
  lines.push(
    '- Normals were resized as data (no colour management). `floor/concrete_honed` and `wall/plaster_warm` normals were deliberately softened; the terrazzo normal is essentially flat, as polished stone should be.',
  );
  lines.push(
    '- `metal/painted_white` is recoloured from the ambientCG Metal029 powder-coat scan (CC0) so its orange-peel normal matches the painted-dark family.',
  );
  lines.push(
    '- `fabric/linen` is a real slub-linen scan desaturated from blue to a neutral oatmeal; the weave and normal are untouched.',
  );
  lines.push(
    '- `outdoor/dusk_city.jpg` is the tonemapped preview of a Poly Haven HDRI, used only as a visual backdrop — not for image-based lighting.',
  );
  lines.push('');
  lines.push(`_Generated by tools/prep-textures.mjs._`);
  return lines.join('\n') + '\n';
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

async function validate(manifest) {
  const problems = [];
  let total = 0;
  console.log('\nValidation');
  for (const m of manifest.materials) {
    for (const [kind, rel] of Object.entries(m.files)) {
      const file = path.resolve(OUT, rel);
      if (!fs.existsSync(file)) {
        problems.push(`missing ${file}`);
        continue;
      }
      const st = fs.statSync(file);
      total += st.size;
      if (kind === 'equirect') {
        const meta = await sharp(file).metadata();
        if (meta.width !== 2048 || meta.height !== 1024)
          problems.push(`${rel}: ${meta.width}x${meta.height}, expected 2048x1024`);
        continue;
      }
      const meta = await sharp(file).metadata();
      const expected = m.id === 'floor.terrazzo' ? 2048 : 1024;
      if (meta.width !== expected || meta.height !== expected)
        problems.push(`${rel}: ${meta.width}x${meta.height}, expected ${expected}`);
      if (meta.format !== 'webp') problems.push(`${rel}: not webp (${meta.format})`);
      if (st.size > 4 * 1024 * 1024) problems.push(`${rel}: ${(st.size / 1e6).toFixed(1)} MB is large`);
    }
  }
  // payable extras count too
  for (const extra of ['contact-sheet.jpg', 'manifest.json']) {
    const f = path.join(OUT, extra);
    if (fs.existsSync(f)) total += fs.statSync(f).size;
  }
  if (fs.existsSync(path.join(OUT, 'CREDITS.md'))) total += fs.statSync(path.join(OUT, 'CREDITS.md')).size;
  console.log(`  payload: ${(total / 1e6).toFixed(2)} MB (limit 30 MB)`);
  if (problems.length) {
    for (const p of problems) console.log(`  ✗ ${p}`);
    throw new Error(`${problems.length} validation problem(s)`);
  }
  if (total > 30 * 1024 * 1024) throw new Error('payload over 30 MB');
  console.log(`  ✓ ${manifest.materials.length} materials, all files resolve, dimensions correct`);
  return total;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  console.log('Meridian Market — preparing CC0 PBR textures\n');

  const entries = [];
  for (const m of MATERIALS) {
    console.log(`${m.id}`);
    entries.push(await processTexture(m));
  }

  console.log('outdoor.dusk_city');
  entries.push(await processOutdoor());

  const manifest = {
    generator: 'tools/prep-textures.mjs',
    baseDir: 'public/textures',
    licenseNote:
      'All sources are CC0 1.0. Albedo is sRGB; normal/roughness/metalness are linear data. Normal maps are tangent-space OpenGL (+Y), three.js compatible.',
    totalMaterials: entries.length,
    materials: entries,
  };
  fs.writeFileSync(
    path.join(OUT, 'manifest.json'),
    JSON.stringify(manifest, null, 2) + '\n',
  );

  const sheet = await makeContactSheet(entries);
  fs.writeFileSync(path.join(OUT, 'CREDITS.md'), makeCredits(entries));

  const total = await validate(manifest);
  console.log(`\nWrote ${entries.length} materials.`);
  console.log(`Contact sheet: ${path.relative(ROOT, sheet)}`);
  console.log(`Manifest: ${path.relative(ROOT, path.join(OUT, 'manifest.json'))}`);
  console.log(`Total payload: ${(total / 1e6).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
