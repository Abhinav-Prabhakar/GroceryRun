// Brand families and front-of-pack layout systems.
import {
  SANS,
  SERIF,
  arcText,
  between,
  clipPath,
  diamond,
  dots,
  drawBarcode,
  drawBlock,
  drawMicroPanel,
  drawRecycle,
  drawSeal,
  drawText,
  ellipse,
  fillRR,
  fitBlock,
  fitSize,
  gradient,
  hatch,
  inkOn,
  isDark,
  line,
  mix,
  paperBase,
  radial,
  rgba,
  rngFor,
  rr,
  setType,
  shade,
  star,
  strokeRR,
  tint,
  weightLines,
  wrapText,
} from './paint.mjs';
import { drawArt } from './art.mjs';

/* ------------------------------------------------------------------ */
/* brands                                                              */
/* ------------------------------------------------------------------ */

export const BRANDS = {
  fieldfold: {
    name: 'Field & Fold',
    template: 'archive',
    palette: {
      bg: '#EFE5D0',
      ink: '#26362B',
      accent: '#C69A46',
      accent2: '#B5623F',
      cream: '#F8F1E2',
      panel: '#F5EBD8',
      mid: '#8A956C',
      deep: '#4C3A28',
      leaf: '#6D7F52',
      leaf2: '#9AA574',
    },
    colorways: [
      {},
      { bg: '#F3E9D4', accent: '#3E5B45', accent2: '#C3923F', panel: '#F8F0DE' },
      { bg: '#E7D7BB', accent: '#A95638', accent2: '#C69A46', panel: '#F4E6CC' },
      { bg: '#F4EEDF', accent: '#7A8B61', accent2: '#B5623F', panel: '#FAF5E9' },
    ],
  },
  harvestlane: {
    name: 'Harvest Lane',
    template: 'harvest',
    palette: {
      bg: '#F3EBD8',
      ink: '#2B392D',
      accent: '#BD6240',
      accent2: '#D7A248',
      cream: '#F7EFDD',
      panel: '#FBF4E4',
      mid: '#8B966A',
      deep: '#4A3527',
      leaf: '#6F8051',
      leaf2: '#A1AC7B',
    },
    colorways: [
      {},
      { bg: '#F0E5CE', accent: '#A95436', accent2: '#CFA14A' },
      { bg: '#F4EEDD', accent: '#A9753E', accent2: '#B65D3C' },
    ],
  },
  northlight: {
    name: 'Northlight',
    template: 'minimal',
    palette: {
      bg: '#F5F3EC',
      ink: '#1B2821',
      accent: '#12382C',
      accent2: '#C7D4C5',
      cream: '#FBFAF4',
      panel: '#DDE5DA',
      mid: '#8AA095',
      deep: '#132A21',
      leaf: '#6C8A76',
      leaf2: '#B2C5B1',
    },
    colorways: [
      {},
      { bg: '#F1F1E9', accent: '#234A3C', panel: '#D8E1D6' },
      { bg: '#EDF0EA', accent: '#365B4A', panel: '#CFDCD2' },
    ],
  },
  oldmill: {
    name: 'Old Mill',
    template: 'letterpress',
    palette: {
      bg: '#D9C4A2',
      ink: '#2F332A',
      accent: '#A64D31',
      accent2: '#C7923B',
      cream: '#F3E8D3',
      panel: '#F5EAD6',
      mid: '#7B7E54',
      deep: '#4A3828',
      leaf: '#6C7A4C',
      leaf2: '#9CA36A',
    },
    colorways: [
      {},
      { bg: '#D3BF9D', accent: '#345340', accent2: '#A64D31' },
      { bg: '#E8D8BA', accent: '#4A6A72', accent2: '#A64D31', panel: '#F8F0DE' },
      { bg: '#CDB58F', accent: '#8F4129', accent2: '#345340' },
    ],
  },
  peak: {
    name: 'Peak Provisions',
    template: 'peak',
    palette: {
      bg: '#1E3244',
      ink: '#F3EEDF',
      accent: '#D9A441',
      accent2: '#B55E3D',
      cream: '#F2ECDD',
      panel: '#2C4558',
      mid: '#5B7480',
      deep: '#12202C',
      leaf: '#7D8E72',
      leaf2: '#A7B08D',
    },
    colorways: [
      {},
      { bg: '#243B4C', accent: '#D9A441', accent2: '#C06A47' },
      { bg: '#1B2E3B', accent: '#C99A3E', accent2: '#B55E3D' },
    ],
  },
  copper: {
    name: 'Copper Kettle',
    template: 'badge',
    palette: {
      bg: '#F0E4CC',
      ink: '#322F27',
      accent: '#A9673F',
      accent2: '#224234',
      cream: '#F8F0DD',
      panel: '#F6EDD9',
      mid: '#8F9271',
      deep: '#51392A',
      leaf: '#6E7C51',
      leaf2: '#9DA474',
    },
    colorways: [
      {},
      { bg: '#EBDFC6', accent: '#A45F36', accent2: '#2F4A3B' },
      { bg: '#F3EAD6', accent: '#8C5030', accent2: '#6C7B4A' },
    ],
  },
  sunny: {
    name: 'Sunny Isle',
    template: 'tropical',
    palette: {
      bg: '#D86F4C',
      ink: '#243428',
      accent: '#E8A13C',
      accent2: '#8BAA5A',
      cream: '#F7EEDC',
      panel: '#F7EEDC',
      mid: '#D8A05B',
      deep: '#5A3A28',
      leaf: '#51764C',
      leaf2: '#8BA45F',
    },
    colorways: [
      { bg: '#D86F4C' },
      { bg: '#DE9A3C' },
      { bg: '#8DA253' },
      { bg: '#3E7168' },
      { bg: '#C98240' },
      { bg: '#B9593C' },
    ],
  },
  daybreak: {
    name: 'Daybreak',
    template: 'sunrise',
    palette: {
      bg: '#F3E5CB',
      ink: '#4A2C22',
      accent: '#D98A52',
      accent2: '#B85235',
      cream: '#FBF2DE',
      panel: '#EFC08A',
      mid: '#E0A36A',
      deep: '#8D4A31',
      leaf: '#74804F',
      leaf2: '#A3A36B',
    },
    colorways: [
      { accent: '#E08A43', accent2: '#C45132', panel: '#F0B675' },
      { accent: '#D98175', accent2: '#B54B43', panel: '#EDB6A4' },
      { accent: '#C9543B', accent2: '#8E3A31', panel: '#E79C7F' },
    ],
  },
  blueheron: {
    name: 'Blue Heron',
    template: 'medallion',
    palette: {
      bg: '#1D3A48',
      ink: '#F2E9D5',
      accent: '#C69C4C',
      accent2: '#B6553A',
      cream: '#F2E9D5',
      panel: '#F5EDDB',
      mid: '#648290',
      deep: '#112833',
      leaf: '#71836A',
      leaf2: '#A4AF8B',
    },
    colorways: [
      {},
      { accent: '#D0A85C', accent2: '#B6553A' },
      { bg: '#22414E', accent: '#C69C4C' },
    ],
  },
  marrow: {
    name: 'Marrow & Sage',
    template: 'medallion',
    palette: {
      bg: '#143C2B',
      ink: '#F1E8D3',
      accent: '#C9A154',
      accent2: '#B44E33',
      cream: '#F1E8D3',
      panel: '#F4ECDA',
      mid: '#6D8668',
      deep: '#0B2A1D',
      leaf: '#7F926A',
      leaf2: '#AAB58B',
    },
    colorways: [
      {},
      { accent: '#D2AB5D', bg: '#173F2E' },
      { accent: '#C9A154', bg: '#113626', accent2: '#A64C33' },
    ],
  },
  cinder: {
    name: 'Cinder & Oak',
    template: 'dark',
    palette: {
      bg: '#2A211C',
      ink: '#F0E6D2',
      accent: '#C28A51',
      accent2: '#D9A441',
      cream: '#F0E6D2',
      panel: '#3A2C24',
      mid: '#7D674F',
      deep: '#17120F',
      leaf: '#7D805B',
      leaf2: '#A8A076',
    },
    colorways: [
      {},
      { bg: '#241C18', accent: '#B97A43' },
      { bg: '#31251E', accent: '#D0A05A' },
    ],
  },
  wildroot: {
    name: 'Wildroot',
    template: 'dark',
    palette: {
      bg: '#172C23',
      ink: '#EFE7D6',
      accent: '#C9A45D',
      accent2: '#A7B596',
      cream: '#EFE7D6',
      panel: '#243A2F',
      mid: '#6D826D',
      deep: '#0B1B14',
      leaf: '#879778',
      leaf2: '#B2BE9F',
    },
    colorways: [{}, { bg: '#1B3228', accent: '#D2AD66' }],
  },
  meadow: {
    name: 'Meadow Milk',
    template: 'dairy',
    palette: {
      bg: '#F4EEDF',
      ink: '#263A38',
      accent: '#3E6570',
      accent2: '#99B6BD',
      cream: '#FBF6E9',
      panel: '#CFE0E3',
      mid: '#8CA5A7',
      deep: '#2C484B',
      leaf: '#77906B',
      leaf2: '#A8B88A',
    },
    colorways: [
      {},
      { bg: '#F6F1E4', accent: '#436D72', panel: '#C8DDE0' },
      { bg: '#F1ECDF', accent: '#355B68', panel: '#D7E4E2' },
    ],
  },
  iron: {
    name: 'Iron & Ember',
    template: 'industrial',
    palette: {
      bg: '#EFE7D5',
      ink: '#20211D',
      accent: '#B06A42',
      accent2: '#D9A441',
      cream: '#F6EFDF',
      panel: '#20211D',
      mid: '#846B53',
      deep: '#121310',
      leaf: '#6F7B53',
      leaf2: '#A4A87C',
    },
    colorways: [
      {},
      { bg: '#ECE3D0', accent: '#A9633D' },
      { bg: '#F2EADA', accent: '#9B5B39' },
    ],
  },
  cleanslate: {
    name: 'Clean Slate',
    template: 'clean',
    palette: {
      bg: '#F8F6F0',
      ink: '#1C231F',
      accent: '#12382C',
      accent2: '#B9C9B5',
      cream: '#FFFFFF',
      panel: '#E4EBE2',
      mid: '#8FA28F',
      deep: '#20352B',
      leaf: '#6D8A72',
      leaf2: '#AFC2AD',
    },
    colorways: [
      {},
      { bg: '#F7F5ED', accent: '#1D4536', panel: '#DDE7DA' },
      { bg: '#F9F8F2', accent: '#12382C', panel: '#E8EFE5' },
    ],
  },
  pip: {
    name: 'Pip & Petal',
    template: 'soft',
    palette: {
      bg: '#F1DCD0',
      ink: '#2C4537',
      accent: '#C68C7A',
      accent2: '#C9D5C0',
      cream: '#F9F2E6',
      panel: '#CBD6C2',
      mid: '#9BAF96',
      deep: '#4D3C32',
      leaf: '#829873',
      leaf2: '#B3C2A3',
    },
    colorways: [
      {},
      { bg: '#F3E1D5', accent: '#BC8472' },
      { bg: '#E9E7D5', accent: '#B98573', panel: '#C9D6BF' },
    ],
  },
  tandem: {
    name: 'Tandem',
    template: 'playful',
    palette: {
      bg: '#D9A441',
      ink: '#23241F',
      accent: '#B55B3B',
      accent2: '#F4EAD5',
      cream: '#F4EAD5',
      panel: '#F4EAD5',
      mid: '#7D8251',
      deep: '#3A2E22',
      leaf: '#6E7B52',
      leaf2: '#A2AB7C',
    },
    colorways: [
      {},
      { bg: '#D3A24B', accent: '#A95438' },
      { bg: '#DCA947', accent: '#B25D3A' },
    ],
  },
  sugar: {
    name: 'Sugar House',
    template: 'retro',
    palette: {
      bg: '#C9DED2',
      ink: '#4B3428',
      accent: '#C9786D',
      accent2: '#D9B36A',
      cream: '#F7EEDC',
      panel: '#F3E5D0',
      mid: '#8FA692',
      deep: '#5A3A2C',
      leaf: '#7E906C',
      leaf2: '#ACB78C',
    },
    colorways: [
      {},
      { bg: '#EFD3C8', accent: '#B66A62', accent2: '#D2A75E' },
      { bg: '#D6E2CF', accent: '#C28A76', accent2: '#C99A50' },
      { bg: '#E9D8BC', accent: '#B56A5D', accent2: '#C7A15B' },
    ],
  },
};

export function brandFor(key) {
  return BRANDS[key] || BRANDS.fieldfold;
}

export function resolveColors(brand, product) {
  const cw = brand.colorways[(product.colorway || 0) % brand.colorways.length] || {};
  return { ...brand.palette, ...cw, ...(product.colors || {}) };
}

function artPalette(C, onDark = false, product = null) {
  const over = (product && product.artColors) || {};
  if (onDark) {
    return {
      ink: C.cream,
      accent: C.accent,
      accent2: C.accent2,
      cream: C.panel,
      deep: C.deep,
      mid: mix(C.mid, C.cream, 0.12),
      light: tint(C.accent, 0.42),
      leaf: C.leaf,
      leaf2: C.leaf2,
      ...over,
    };
  }
  return {
    ink: C.ink,
    accent: C.accent,
    accent2: C.accent2,
    cream: C.cream,
    deep: C.deep,
    mid: C.mid,
    light: tint(C.accent, 0.45),
    leaf: C.leaf,
    leaf2: C.leaf2,
    ...over,
  };
}

/* ------------------------------------------------------------------ */
/* small shared pieces                                                 */
/* ------------------------------------------------------------------ */

function lot(p) {
  const n = rngFor(`${p.id}:lot`);
  return `LOT ${String(1000 + Math.floor(n() * 8999))}`;
}

function weightBlock(ctx, x, y, p, color, { align = 'left', size = 8.2, label = 5.2, tracking = 0.35 } = {}) {
  const w = weightLines(p.weight);
  drawText(ctx, w[0], x, y, {
    size: label,
    family: SANS,
    weight: 700,
    tracking: 0.9,
    color,
    align,
  });
  drawText(ctx, w[1], x, y + size + 2.2, {
    size,
    family: SANS,
    weight: 700,
    tracking,
    color,
    align,
  });
}

function claimsLine(ctx, claims, x, y, color, { size = 6.6, gap = 8, tracking = 1.4, align = 'center' } = {}) {
  const text = claims.join('   ·   ');
  const s = fitSize(ctx, text, {
    maxWidth: 400,
    maxSize: size,
    minSize: 4.6,
    family: SANS,
    weight: 700,
    tracking,
  });
  drawText(ctx, text, x, y, {
    size: s,
    family: SANS,
    weight: 700,
    tracking,
    color,
    align,
  });
}

function footerClassic(
  ctx,
  p,
  C,
  {
    y = 396,
    rule = 'rgba(38,45,36,0.28)',
    ink = C.ink,
    muted = null,
    barcodeBg = '#FCF8ED',
    barcodeInk = '#191713',
    seal = true,
    sealArc = 'FAMILY OWNED',
    sealCenter = 'F&F',
    sealSub = 'SINCE 1998',
    sealFill = 'transparent',
    sealRing = null,
    micro = true,
    recycleColor = null,
    ruleOnly = false,
  } = {},
) {
  const mu = muted || rgba(ink, 0.68);
  if (rule) line(ctx, 28, y, 484, y, rule, 0.7);
  weightBlock(ctx, 30, y + 17, p, ink);
  if (micro) {
    drawMicroPanel(ctx, 30, y + 34, 122, {
      category: p.category,
      rng: rngFor(`${p.id}:panel`),
      ink,
      ingredients: p.ingredients,
      compact: true,
      maxIngredients: 2,
    });
  }
  if (!ruleOnly) {
    drawBarcode(ctx, 356, y + 10, 124, 48, p.id, {
      bg: barcodeBg,
      ink: barcodeInk,
      digits: true,
    });
    drawRecycle(ctx, 461, y + 74, 9, recycleColor || ink, 0.9);
    drawText(ctx, 'PLEASE RECYCLE', 474, y + 76, {
      size: 3.6,
      family: SANS,
      weight: 700,
      tracking: 0.2,
      color: recycleColor || ink,
      align: 'right',
    });
  }
  if (seal) {
    drawSeal(ctx, 246, y + 42, 32, {
      fill: sealFill,
      ring: sealRing || ink,
      ink,
      arc: sealArc,
      center: sealCenter,
      sub: sealSub,
    });
    drawText(ctx, lot(p), 246, y + 88, {
      size: 4.2,
      family: SANS,
      weight: 600,
      tracking: 0.5,
      color: mu,
      align: 'center',
    });
  }
}

function footerDark(ctx, p, C, { y = 404, seal = false } = {}) {
  const ink = C.cream;
  line(ctx, 28, y, 484, y, rgba(ink, 0.35), 0.7);
  weightBlock(ctx, 30, y + 17, p, ink);
  drawMicroPanel(ctx, 30, y + 35, 118, {
    category: p.category,
    rng: rngFor(`${p.id}:panel`),
    ink: rgba(ink, 0.9),
    ingredients: p.ingredients,
    compact: true,
    maxIngredients: 2,
  });
  drawBarcode(ctx, 356, y + 10, 124, 48, p.id, {
    bg: C.panel,
    ink: '#171410',
    digits: true,
  });
  drawRecycle(ctx, 461, y + 74, 9, rgba(ink, 0.85), 0.9);
  drawText(ctx, 'PLEASE RECYCLE', 474, y + 76, {
    size: 3.6,
    family: SANS,
    weight: 600,
    tracking: 0.2,
    color: rgba(ink, 0.8),
    align: 'right',
  });
  if (seal) {
    drawSeal(ctx, 246, y + 40, 30, {
      fill: 'transparent',
      ring: rgba(ink, 0.8),
      ink,
      arc: p.category === 'coffee-tea' ? 'SMALL BATCH' : 'BOTANICAL',
      center: p.sealCenter || 'EST',
      sub: p.sealSub || '2012',
    });
  }
  drawText(ctx, lot(p), 246, y + 88, {
    size: 4.1,
    family: SANS,
    weight: 600,
    tracking: 0.4,
    color: rgba(ink, 0.55),
    align: 'center',
  });
}

function descriptor(ctx, text, x, y, color, { size = 6.4, tracking = 1.8, align = 'center' } = {}) {
  drawText(ctx, text.toUpperCase(), x, y, {
    size,
    family: SANS,
    weight: 700,
    tracking,
    color,
    align,
  });
}

function keyline(ctx, inset, color, lw = 1) {
  strokeRR(ctx, inset, inset, 512 - inset * 2, 512 - inset * 2, 1.5, color, lw);
}

function gingham(ctx, x, y, w, h, a, b, cell = 8, alpha = 0.75) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = rgba(a, alpha);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = rgba(b, alpha * 0.55);
  for (let i = x; i < x + w; i += cell * 2) ctx.fillRect(i, y, cell, h);
  for (let j = y; j < y + h; j += cell * 2) ctx.fillRect(x, j, w, cell);
  ctx.restore();
}

function sunburst(ctx, cx, cy, r, color, rays = 32, alpha = 0.15) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / rays / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function scallopEdge(ctx, x, y, w, h, color) {
  ctx.beginPath();
  const r = 7;
  ctx.moveTo(x, y + r);
  for (let xx = x; xx < x + w; xx += r * 2) {
    ctx.quadraticCurveTo(xx + r, y - r * 0.8, xx + r * 2, y + r);
  }
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function brandName(ctx, brand, x, y, color, { size = 11, tracking = 3, align = 'center', family = SERIF, weight = 700 } = {}) {
  drawText(ctx, brand.name.toUpperCase(), x, y, {
    size,
    family,
    weight,
    tracking,
    color,
    align,
  });
}

/* ------------------------------------------------------------------ */
/* 1. ARCHIVE — Field & Fold                                           */
/* ------------------------------------------------------------------ */

function archive(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:archive`);
  paperBase(ctx, { base: C.bg, rng });
  hatch(ctx, {
    x: 14,
    y: 14,
    w: 484,
    h: 484,
    angle: 0.5,
    gap: 5,
    color: rgba(C.ink, 0.022),
    lw: 0.5,
  });

  keyline(ctx, 14, rgba(C.ink, 0.32), 0.8);
  keyline(ctx, 18.5, rgba(C.accent, 0.35), 0.5);

  descriptor(ctx, 'FAMILY FARMED · SMALL BATCH', 256, 27, rgba(C.ink, 0.6), {
    size: 4.8,
    tracking: 1.6,
  });

  brandName(ctx, brand, 256, 45, C.ink, { size: 12.5, tracking: 3.4 });
  line(ctx, 150, 53.5, 222, 53.5, rgba(C.ink, 0.35), 0.55);
  diamond(ctx, 256, 53, 2.1, C.accent);
  line(ctx, 290, 53.5, 362, 53.5, rgba(C.ink, 0.35), 0.55);

  descriptor(ctx, p.descriptor, 256, 69, rgba(C.ink, 0.78), { size: 6.2, tracking: 1.9 });

  // arch illustration
  const ax = 118;
  const aw = 276;
  const top = 181;
  const bottom = 272;
  ctx.beginPath();
  ctx.moveTo(ax, bottom);
  ctx.lineTo(ax, top);
  ctx.arc(256, top, aw / 2, Math.PI, 0);
  ctx.lineTo(ax + aw, bottom);
  ctx.closePath();
  const ag = gradient(ctx, 0, 120, 0, 280, [
    [0, C.panel],
    [1, tint(C.bg, 0.15)],
  ]);
  ctx.fillStyle = ag;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.33);
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ax + 5, bottom - 5);
  ctx.lineTo(ax + 5, top + 2);
  ctx.arc(256, top + 2, aw / 2 - 5, Math.PI, 0);
  ctx.lineTo(ax + aw - 5, bottom - 5);
  ctx.strokeStyle = rgba(C.accent, 0.4);
  ctx.lineWidth = 0.5;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ax + 2, bottom - 2);
  ctx.lineTo(ax + 2, top + 4);
  ctx.arc(256, top + 4, aw / 2 - 2, Math.PI, 0);
  ctx.lineTo(ax + aw - 2, bottom - 2);
  ctx.closePath();
  ctx.clip();
  sunburst(ctx, 256, 195, 150, C.accent, 36, 0.07);
  drawArt(ctx, p.art, 256, 188, 238, artPalette(C, false, p), rng);
  ctx.restore();

  // name
  const block = fitBlock(ctx, p.name, {
    maxWidth: 420,
    maxLines: 2,
    maxSize: p.name.length > 16 ? 38 : 44,
    minSize: 25,
    family: SERIF,
    weight: 700,
    style: '',
    lineFactor: 0.98,
  });
  const nameTop = block.lines.length > 1 ? 284 : 292;
  drawBlock(ctx, block, 256, nameTop, { color: C.ink, align: 'center', family: SERIF, weight: 700 });
  const variantY = nameTop + block.height + 9;
  drawText(ctx, p.variant, 256, variantY, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 380,
      maxSize: 16,
      minSize: 10,
      family: SERIF,
      weight: 400,
      style: 'italic',
    }),
    family: SERIF,
    weight: 400,
    style: 'italic',
    color: rgba(C.ink, 0.82),
    align: 'center',
  });

  claimsLine(ctx, p.claims, 256, Math.min(387, variantY + 24), rgba(C.ink, 0.75), {
    size: 6.4,
    tracking: 1.25,
  });

  footerClassic(ctx, p, C, {
    y: 396,
    ink: C.ink,
    seal: true,
    sealArc: 'FAMILY OWNED',
    sealCenter: p.sealCenter || 'F&F',
    sealSub: p.sealSub || 'EST. 1998',
    sealRing: rgba(C.ink, 0.7),
    barcodeBg: '#FCF8ED',
    recycleColor: C.ink,
  });
  finish(ctx, C, rng, false, 1);
}

/* ------------------------------------------------------------------ */
/* 2. HARVEST — Harvest Lane                                          */
/* ------------------------------------------------------------------ */

function harvest(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:harvest`);
  paperBase(ctx, { base: C.bg, rng });

  // coloured top field
  const band = gradient(ctx, 0, 0, 0, 230, [
    [0, shade(C.accent, 0.03)],
    [1, C.accent],
  ]);
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, 512, 228);
  // press lines
  for (let y = 16; y < 220; y += 12) {
    line(ctx, 0, y, 512, y, rgba(C.cream, 0.045), 0.5);
  }
  sunburst(ctx, 440, 90, 150, C.accent2, 28, 0.08);
  line(ctx, 16, 12, 496, 12, rgba(C.cream, 0.52), 0.7);
  line(ctx, 16, 216, 496, 216, rgba(C.cream, 0.4), 0.6);

  brandName(ctx, brand, 256, 42, C.cream, { size: 13, tracking: 4, family: SERIF, weight: 700 });
  descriptor(ctx, p.descriptor, 256, 62, rgba(C.cream, 0.82), { size: 6.2, tracking: 2 });

  const block = fitBlock(ctx, p.name, {
    maxWidth: 430,
    maxLines: 2,
    maxSize: p.name.length > 16 ? 36 : 43,
    minSize: 23,
    family: SERIF,
    weight: 800,
    lineFactor: 0.96,
  });
  const nameTop = block.lines.length > 1 ? 78 : 88;
  drawBlock(ctx, block, 256, nameTop, { color: C.cream, align: 'center', family: SERIF, weight: 800 });
  drawText(ctx, p.variant, 256, nameTop + block.height + 10, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 380,
      maxSize: 15,
      minSize: 9,
      family: SERIF,
      weight: 400,
      style: 'italic',
    }),
    family: SERIF,
    weight: 400,
    style: 'italic',
    color: rgba(C.cream, 0.94),
    align: 'center',
  });

  // art disc
  ctx.save();
  ctx.shadowColor = 'rgba(38,28,16,0.18)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.arc(256, 300, 86, 0, Math.PI * 2);
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(256, 300, 86, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.ink, 0.25);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 300, 80, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.accent, 0.35);
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.arc(256, 300, 78, 0, Math.PI * 2);
  ctx.clip();
  sunburst(ctx, 256, 300, 100, C.accent, 24, 0.06);
  drawArt(ctx, p.art, 256, 296, 194, artPalette(C, false, p), rng);
  ctx.restore();

  drawSeal(ctx, 398, 288, 30, {
    fill: C.accent2,
    ring: rgba(C.cream, 0.8),
    ink: C.ink,
    arc: 'OLD FASHIONED',
    center: p.sealCenter || '1974',
    sub: 'HARVEST LANE',
  });

  claimsLine(ctx, p.claims, 256, 405, rgba(C.ink, 0.8), { size: 6.6, tracking: 1.35 });
  footerClassic(ctx, p, C, {
    y: 414,
    ink: C.ink,
    seal: false,
    micro: true,
    barcodeBg: '#FCF8ED',
  });
  finish(ctx, C, rng, false, 1);
}

/* ------------------------------------------------------------------ */
/* 3. MINIMAL — Northlight                                             */
/* ------------------------------------------------------------------ */

function minimal(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:minimal`);
  paperBase(ctx, { base: C.bg, rng });

  ctx.fillStyle = C.accent;
  ctx.fillRect(0, 0, 512, 10);

  drawText(ctx, brand.name.toUpperCase(), 34, 40, {
    size: 12,
    family: SANS,
    weight: 700,
    tracking: 3.2,
    color: C.accent,
  });
  drawText(ctx, 'DAILY GOODS', 34, 52, {
    size: 4.8,
    family: SANS,
    weight: 600,
    tracking: 1.1,
    color: rgba(C.ink, 0.5),
  });
  drawText(ctx, p.num || 'NO. 04', 478, 40, {
    size: 7,
    family: SANS,
    weight: 600,
    tracking: 1.2,
    color: rgba(C.ink, 0.55),
    align: 'right',
  });
  line(ctx, 34, 62, 478, 62, rgba(C.ink, 0.28), 0.6);

  descriptor(ctx, p.descriptor, 34, 82, rgba(C.ink, 0.56), {
    size: 5.7,
    tracking: 1.7,
    align: 'left',
  });

  const block = fitBlock(ctx, p.name, {
    maxWidth: 282,
    maxLines: 3,
    maxSize: 50,
    minSize: 25,
    family: SANS,
    weight: 600,
    lineFactor: 0.94,
  });
  drawBlock(ctx, block, 34, 104, { color: C.ink, align: 'left', family: SANS, weight: 600, tracking: -0.9 });
  const variantY = 104 + block.height + 10;
  drawText(ctx, p.variant, 34, variantY, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 262,
      maxSize: 14,
      minSize: 9,
      family: SANS,
      weight: 500,
    }),
    family: SANS,
    weight: 500,
    color: rgba(C.ink, 0.72),
    tracking: -0.1,
  });

  // illustration field
  ctx.beginPath();
  ctx.arc(370, 238, 122, 0, Math.PI * 2);
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(370, 238, 122, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.accent, 0.25);
  ctx.lineWidth = 0.7;
  ctx.stroke();
  clipPath(
    ctx,
    (c) => c.arc(370, 238, 121, 0, Math.PI * 2),
    (c) => {
      sunburst(c, 370, 238, 140, C.accent, 18, 0.035);
      drawArt(c, p.art, 370, 240, 210, artPalette(C, false, p), rng);
    },
  );
  drawText(ctx, p.origin || 'VERMONT', 478, 322, {
    size: 4.4,
    family: SANS,
    weight: 600,
    tracking: 1.2,
    color: rgba(C.ink, 0.4),
    align: 'right',
  });

  // benefit stack
  const benefits = p.claims.slice(0, 3);
  let by = 300;
  for (const b of benefits) {
    ctx.beginPath();
    ctx.arc(37.5, by - 2.3, 4.3, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(C.accent, 0.55);
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(37.5, by - 2.3, 1.3, 0, Math.PI * 2);
    ctx.fillStyle = C.accent;
    ctx.fill();
    drawText(ctx, b, 48, by, {
      size: 6.2,
      family: SANS,
      weight: 600,
      tracking: 1,
      color: rgba(C.ink, 0.72),
    });
    by += 14;
  }

  line(ctx, 34, 392, 478, 392, rgba(C.ink, 0.25), 0.6);
  drawMicroPanel(ctx, 34, 404, 126, {
    category: p.category,
    rng: rngFor(`${p.id}:panel`),
    ink: rgba(C.ink, 0.88),
    ingredients: p.ingredients,
    compact: true,
    maxIngredients: 2,
  });
  weightBlock(ctx, 214, 408, p, C.ink);
  drawText(ctx, p.origin || '', 214, 438, {
    size: 4.4,
    family: SANS,
    weight: 600,
    tracking: 0.8,
    color: rgba(C.ink, 0.45),
  });
  drawBarcode(ctx, 372, 406, 108, 46, p.id, { bg: '#FCFAF2', ink: '#171512' });
  drawRecycle(ctx, 470, 468, 9, rgba(C.ink, 0.75), 0.9);
  drawText(ctx, 'RECYCLE', 482, 470, {
    size: 3.5,
    family: SANS,
    weight: 700,
    color: rgba(C.ink, 0.6),
    align: 'right',
  });
  finish(ctx, C, rng, false, 1);
}

/* ------------------------------------------------------------------ */
/* 4. LETTERPRESS — Old Mill                                          */
/* ------------------------------------------------------------------ */

function letterpress(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:letterpress`);
  paperBase(ctx, { base: C.bg, rng, kraft: true });

  // ornamental border
  keyline(ctx, 13, rgba(C.ink, 0.8), 1.5);
  keyline(ctx, 18, rgba(C.ink, 0.45), 0.6);
  keyline(ctx, 22, rgba(C.accent, 0.38), 0.5);
  for (const [x, y, sx, sy] of [
    [23, 23, 1, 1],
    [489, 23, -1, 1],
    [23, 489, 1, -1],
    [489, 489, -1, -1],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    line(ctx, 0, 0, 26, 0, rgba(C.accent, 0.8), 0.8);
    line(ctx, 0, 0, 0, 26, rgba(C.accent, 0.8), 0.8);
    line(ctx, 6, 6, 18, 6, rgba(C.accent, 0.4), 0.5);
    line(ctx, 6, 6, 6, 18, rgba(C.accent, 0.4), 0.5);
    ctx.restore();
  }

  descriptor(ctx, 'STONE GROUND · EST. 1904', 256, 35, rgba(C.ink, 0.6), {
    size: 5.2,
    tracking: 2.1,
  });
  drawText(ctx, brand.name.toUpperCase(), 256, 64, {
    size: 25,
    family: SERIF,
    weight: 800,
    tracking: 1,
    color: C.accent,
    align: 'center',
  });
  line(ctx, 152, 73, 226, 73, rgba(C.ink, 0.5), 0.6);
  diamond(ctx, 256, 73, 2.2, C.accent2);
  line(ctx, 286, 73, 360, 73, rgba(C.ink, 0.5), 0.6);
  descriptor(ctx, p.descriptor, 256, 87, rgba(C.ink, 0.7), { size: 5.9, tracking: 1.7 });

  // central oval frame
  ctx.beginPath();
  ctx.ellipse(256, 205, 151, 108, 0, 0, Math.PI * 2);
  ctx.fillStyle = rgba(C.panel, 0.55);
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.35);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(256, 205, 144, 101, 0, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.accent, 0.5);
  ctx.lineWidth = 0.5;
  ctx.stroke();
  clipPath(
    ctx,
    (c) => c.ellipse(256, 205, 143, 100, 0, 0, Math.PI * 2),
    (c) => {
      sunburst(c, 256, 205, 140, C.accent, 32, 0.05);
      drawArt(c, p.art, 256, 205, 218, artPalette(C, false, p), rng);
    },
  );
  // little ornament ticks
  for (const a of [-1.9, -1.24, 1.24, 1.9]) {
    const x = 256 + Math.cos(a) * 155;
    const y = 205 + Math.sin(a) * 111;
    star(ctx, x, y, 3, 4, 0.2, rgba(C.accent, 0.8), a);
  }

  drawSeal(ctx, 393, 276, 31, {
    fill: C.accent,
    ring: rgba(C.cream, 0.9),
    ink: C.cream,
    arc: p.stamp || '100% DURUM',
    center: p.sealCenter || '1904',
    sub: 'OLD MILL',
  });

  const block = fitBlock(ctx, p.name, {
    maxWidth: 420,
    maxLines: 2,
    maxSize: p.name.length > 16 ? 36 : 43,
    minSize: 23,
    family: SERIF,
    weight: 800,
    lineFactor: 0.98,
  });
  const nameTop = block.lines.length > 1 ? 294 : 304;
  drawBlock(ctx, block, 256, nameTop, { color: C.ink, align: 'center', family: SERIF, weight: 800 });
  const variantY = nameTop + block.height + 7;
  drawText(ctx, p.variant, 256, variantY, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 380,
      maxSize: 15,
      minSize: 9,
      family: SERIF,
      weight: 400,
      style: 'italic',
    }),
    family: SERIF,
    weight: 400,
    style: 'italic',
    color: rgba(C.ink, 0.8),
    align: 'center',
  });
  drawText(ctx, p.origin || 'MILLED IN SMALL BATCHES', 256, Math.min(386, variantY + 17), {
    size: 5,
    family: SANS,
    weight: 600,
    tracking: 1.6,
    color: rgba(C.ink, 0.55),
    align: 'center',
  });

  // footer cream plate
  fillRR(ctx, 18, 400, 476, 94, 2, rgba(C.panel, 0.85));
  strokeRR(ctx, 18, 400, 476, 94, 2, rgba(C.ink, 0.3), 0.7);
  line(ctx, 26, 407, 486, 407, rgba(C.accent, 0.4), 0.5);
  weightBlock(ctx, 32, 418, p, C.ink);
  drawMicroPanel(ctx, 140, 417, 127, {
    category: p.category,
    rng: rngFor(`${p.id}:panel`),
    ink: rgba(C.ink, 0.88),
    ingredients: p.ingredients,
    compact: true,
    maxIngredients: 2,
  });
  drawBarcode(ctx, 356, 419, 120, 46, p.id, { bg: '#FBF5E7', ink: '#191713' });
  drawRecycle(ctx, 462, 480, 8.5, rgba(C.ink, 0.7), 0.9);
  drawText(ctx, 'RECYCLE', 474, 481, {
    size: 3.5,
    family: SANS,
    weight: 700,
    color: rgba(C.ink, 0.6),
    align: 'right',
  });
  drawText(ctx, lot(p), 32, 481, {
    size: 4.2,
    family: SANS,
    weight: 600,
    tracking: 0.4,
    color: rgba(C.ink, 0.5),
  });
  finish(ctx, C, rng, false, 1);
}

/* ------------------------------------------------------------------ */
/* 5. PEAK — Peak Provisions                                          */
/* ------------------------------------------------------------------ */

function peak(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:peak`);
  paperBase(ctx, { base: C.bg, rng });
  // night sky wash
  const sky = gradient(ctx, 0, 0, 0, 420, [
    [0, shade(C.bg, 0.1)],
    [0.55, C.bg],
    [1, mix(C.bg, C.mid, 0.28)],
  ]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);
  // stars
  for (let i = 0; i < 34; i++) {
    ctx.beginPath();
    ctx.arc(20 + ((i * 97) % 470), 46 + ((i * 53) % 160), 0.5 + (i % 3) * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = rgba(C.cream, 0.25 + (i % 5) * 0.06);
    ctx.fill();
  }

  // mountain layers
  const mountains = [
    { y: 362, col: mix(C.bg, C.mid, 0.35), pts: [[0, 420], [70, 330], [128, 374], [196, 292], [270, 378], [340, 322], [410, 386], [472, 340], [512, 390], [512, 460], [0, 460]] },
    { y: 400, col: mix(C.bg, C.mid, 0.55), pts: [[0, 440], [60, 386], [144, 420], [220, 360], [300, 424], [370, 376], [448, 426], [512, 398], [512, 480], [0, 480]] },
  ];
  for (const m of mountains) {
    ctx.beginPath();
    ctx.moveTo(m.pts[0][0], m.pts[0][1]);
    for (const pt of m.pts.slice(1)) ctx.lineTo(pt[0], pt[1]);
    ctx.closePath();
    ctx.fillStyle = m.col;
    ctx.fill();
  }
  // snow caps
  for (const [x, y, w] of [
    [196, 292, 32],
    [340, 322, 24],
    [70, 330, 22],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - w * 0.5, y + w * 0.42);
    ctx.lineTo(x + w * 0.42, y + w * 0.44);
    ctx.closePath();
    ctx.fillStyle = rgba(C.cream, 0.55);
    ctx.fill();
  }

  brandName(ctx, brand, 256, 39, C.cream, { size: 11.5, tracking: 4.2, family: SANS, weight: 700 });
  descriptor(ctx, p.descriptor, 256, 58, C.accent, { size: 5.9, tracking: 2.4 });

  const block = fitBlock(ctx, p.name, {
    maxWidth: 430,
    maxLines: 2,
    maxSize: p.name.length > 15 ? 36 : 43,
    minSize: 23,
    family: SANS,
    weight: 800,
    lineFactor: 0.94,
  });
  const nameTop = block.lines.length > 1 ? 76 : 88;
  drawBlock(ctx, block, 256, nameTop, { color: C.cream, align: 'center', family: SANS, weight: 800, tracking: -0.7 });
  drawText(ctx, p.variant, 256, nameTop + block.height + 11, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 360,
      maxSize: 13,
      minSize: 8,
      family: SANS,
      weight: 700,
      tracking: 1.4,
    }),
    family: SANS,
    weight: 700,
    tracking: 1.4,
    color: C.accent,
    align: 'center',
  });

  drawArt(ctx, p.art, 256, 296, 218, artPalette(C, true, p), rng);

  drawSeal(ctx, 427, 260, 31, {
    fill: C.accent2,
    ring: rgba(C.cream, 0.9),
    ink: C.cream,
    arc: 'TRAIL TESTED',
    center: p.sealCenter || '5K',
    sub: 'HIGH ALTITUDE',
  });

  claimsLine(ctx, p.claims, 256, 404, rgba(C.cream, 0.9), { size: 6.2, tracking: 1.5 });

  // footer cream
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 420, 512, 92);
  ctx.fillStyle = C.accent;
  ctx.fillRect(0, 420, 512, 4);
  weightBlock(ctx, 28, 438, p, C.ink);
  drawMicroPanel(ctx, 136, 436, 127, {
    category: p.category,
    rng: rngFor(`${p.id}:panel`),
    ink: rgba(C.ink, 0.88),
    ingredients: p.ingredients,
    compact: true,
    maxIngredients: 2,
  });
  drawBarcode(ctx, 356, 438, 120, 46, p.id, { bg: '#FFFFFF', ink: '#191713' });
  drawRecycle(ctx, 462, 496, 8.5, rgba(C.ink, 0.7), 0.9);
  drawText(ctx, 'RECYCLE', 474, 497, {
    size: 3.5,
    family: SANS,
    weight: 700,
    color: rgba(C.ink, 0.6),
    align: 'right',
  });
  drawText(ctx, lot(p), 28, 496, {
    size: 4.1,
    family: SANS,
    weight: 600,
    tracking: 0.4,
    color: rgba(C.ink, 0.5),
  });
  finish(ctx, C, rng, true, 0.9);
}

/* ------------------------------------------------------------------ */
/* 6. BADGE — Copper Kettle                                           */
/* ------------------------------------------------------------------ */

function badge(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:badge`);
  paperBase(ctx, { base: C.bg, rng });
  hatch(ctx, { x: 0, y: 0, w: 512, h: 512, angle: -0.75, gap: 4.2, color: rgba(C.ink, 0.025), lw: 0.5 });

  keyline(ctx, 14, rgba(C.ink, 0.18), 0.6);
  brandName(ctx, brand, 256, 40, C.accent, { size: 12, tracking: 3.6 });
  descriptor(ctx, 'SMALL BATCH · EST. 2012', 256, 55, rgba(C.ink, 0.55), {
    size: 4.9,
    tracking: 1.7,
  });
  descriptor(ctx, p.descriptor, 256, 74, rgba(C.ink, 0.78), { size: 6.1, tracking: 1.8 });

  // main badge
  const cx = 256;
  const cy = 202;
  const r = 108;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.accent, 0.35);
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  const bg = radial(ctx, cx - 30, cy - 40, 10, cx, cy, r * 1.1, [
    [0, tint(C.panel, 0.3)],
    [0.7, C.panel],
    [1, shade(C.panel, 0.07)],
  ]);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.5);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 8, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.accent, 0.7);
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 12, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.ink, 0.18);
  ctx.lineWidth = 0.45;
  ctx.stroke();

  clipPath(
    ctx,
    (c) => c.arc(cx, cy, r - 14, 0, Math.PI * 2),
    (c) => {
      sunburst(c, cx, cy + 4, 120, C.accent, 24, 0.06);
      drawArt(c, p.art, cx, cy + 2, 182, artPalette(C, false, p), rng);
    },
  );

  arcText(ctx, 'HANDMADE IN SMALL BATCHES', cx, cy, r - 19, -Math.PI / 2, {
    size: 5.1,
    family: SANS,
    weight: 700,
    tracking: 1.4,
    color: rgba(C.ink, 0.75),
  });
  arcText(ctx, 'COPPER KETTLE · KITCHEN CRAFT', cx, cy, r - 19, Math.PI / 2, {
    size: 4.5,
    family: SANS,
    weight: 700,
    tracking: 1,
    color: rgba(C.ink, 0.65),
    flip: true,
  });
  for (const a of [0, Math.PI]) {
    diamond(ctx, cx + Math.cos(a) * (r - 19), cy + Math.sin(a) * (r - 19), 2.4, C.accent);
  }

  // name below
  const block = fitBlock(ctx, p.name, {
    maxWidth: 400,
    maxLines: 2,
    maxSize: p.name.length > 15 ? 35 : 41,
    minSize: 22,
    family: SERIF,
    weight: 800,
    lineFactor: 0.98,
  });
  const nameTop = block.lines.length > 1 ? 314 : 322;
  drawBlock(ctx, block, 256, nameTop, { color: C.ink, align: 'center', family: SERIF, weight: 800 });
  drawText(ctx, p.variant, 256, nameTop + block.height + 6, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 380,
      maxSize: 14.5,
      minSize: 9,
      family: SERIF,
      weight: 400,
      style: 'italic',
    }),
    family: SERIF,
    weight: 400,
    style: 'italic',
    color: rgba(C.ink, 0.78),
    align: 'center',
  });
  claimsLine(ctx, p.claims, 256, 387, rgba(C.ink, 0.7), { size: 6.1, tracking: 1.2 });
  footerClassic(ctx, p, C, {
    y: 398,
    ink: C.ink,
    seal: true,
    sealArc: 'KITCHEN CRAFT',
    sealCenter: p.sealCenter || 'CK',
    sealSub: 'BATCH 27',
    sealRing: rgba(C.ink, 0.7),
    barcodeBg: '#FCF8ED',
  });
  finish(ctx, C, rng, false, 1);
}

/* ------------------------------------------------------------------ */
/* 7. TROPICAL — Sunny Isle                                           */
/* ------------------------------------------------------------------ */

function tropical(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:tropical`);
  paperBase(ctx, { base: C.bg, rng });
  const fg = C.cream;
  const dark = mix(C.bg, '#1b1710', 0.55);

  // big sun disc behind illustration
  ctx.beginPath();
  ctx.arc(372, 238, 142, 0, Math.PI * 2);
  ctx.fillStyle = rgba(C.cream, 0.16);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(372, 238, 132, 0, Math.PI * 2);
  ctx.fillStyle = rgba(C.cream, 0.18);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(372, 238, 122, 0, Math.PI * 2);
  ctx.fillStyle = C.cream;
  ctx.fill();
  ctx.strokeStyle = rgba(dark, 0.18);
  ctx.lineWidth = 0.8;
  ctx.stroke();

  clipPath(
    ctx,
    (c) => c.arc(372, 238, 121, 0, Math.PI * 2),
    (c) => {
      sunburst(c, 372, 244, 140, C.accent, 24, 0.08);
      drawArt(c, p.art, 372, 244, 196, artPalette(C, false, p), rng);
    },
  );

  drawText(ctx, brand.name.toUpperCase(), 32, 42, {
    size: 13,
    family: SANS,
    weight: 800,
    tracking: 3.6,
    color: fg,
  });
  drawText(ctx, 'TROPICAL PANTRY', 32, 55, {
    size: 4.9,
    family: SANS,
    weight: 700,
    tracking: 1.5,
    color: rgba(fg, 0.7),
  });
  descriptor(ctx, p.descriptor, 32, 82, rgba(fg, 0.88), {
    size: 5.8,
    tracking: 1.8,
    align: 'left',
  });

  const block = fitBlock(ctx, p.name, {
    maxWidth: 258,
    maxLines: 3,
    maxSize: p.name.length > 14 ? 37 : 44,
    minSize: 22,
    family: SERIF,
    weight: 800,
    lineFactor: 0.96,
  });
  drawBlock(ctx, block, 32, 108, { color: fg, align: 'left', family: SERIF, weight: 800 });
  const variantY = 108 + block.height + 14;
  fillRR(ctx, 32, variantY - 13, Math.min(224, 30 + p.variant.length * 6.5), 24, 12, rgba(dark, 0.82));
  drawText(ctx, p.variant, 44, variantY + 3, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 200,
      maxSize: 11.5,
      minSize: 8,
      family: SANS,
      weight: 700,
    }),
    family: SANS,
    weight: 700,
    color: fg,
  });

  // vertical claim rail
  const railY = 316;
  p.claims.slice(0, 3).forEach((claim, i) => {
    drawText(ctx, claim, 34, railY + i * 14, {
      size: 5.4,
      family: SANS,
      weight: 700,
      tracking: 1.1,
      color: rgba(fg, 0.85),
    });
  });

  drawSeal(ctx, 440, 76, 38, {
    fill: rgba(C.cream, 0.95),
    ring: C.ink,
    ink: C.ink,
    arc: p.badge || 'COLD PRESSED',
    center: p.sealCenter || 'NO. 1',
    sub: 'SUNNY ISLE',
  });

  // footer plate
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.quadraticCurveTo(256, 406, 512, 420);
  ctx.lineTo(512, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fillStyle = C.cream;
  ctx.fill();
  ctx.strokeStyle = rgba(dark, 0.2);
  ctx.lineWidth = 0.8;
  ctx.stroke();

  weightBlock(ctx, 30, 438, p, C.ink);
  drawMicroPanel(ctx, 138, 436, 126, {
    category: p.category,
    rng: rngFor(`${p.id}:panel`),
    ink: rgba(C.ink, 0.88),
    ingredients: p.ingredients,
    compact: true,
    maxIngredients: 2,
  });
  drawBarcode(ctx, 356, 438, 120, 46, p.id, { bg: '#FFFFFF', ink: '#191713' });
  drawRecycle(ctx, 462, 496, 8.5, rgba(C.ink, 0.7), 0.9);
  drawText(ctx, 'RECYCLE', 474, 497, {
    size: 3.5,
    family: SANS,
    weight: 700,
    color: rgba(C.ink, 0.6),
    align: 'right',
  });
  finish(ctx, C, rng, false, 0.95);
}

/* ------------------------------------------------------------------ */
/* 8. SUNRISE — Daybreak                                              */
/* ------------------------------------------------------------------ */

function sunrise(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:sunrise`);
  paperBase(ctx, { base: C.bg, rng });
  const baseG = gradient(ctx, 0, 0, 0, 512, [
    [0, C.bg],
    [0.45, mix(C.bg, C.panel, 0.32)],
    [0.8, C.panel],
    [1, C.accent],
  ]);
  ctx.fillStyle = baseG;
  ctx.fillRect(0, 0, 512, 512);

  // sun
  const sun = radial(ctx, 256, 248, 10, 256, 248, 150, [
    [0, rgba(tint(C.accent, 0.55), 0.9)],
    [0.65, rgba(C.accent, 0.45)],
    [1, rgba(C.accent, 0)],
  ]);
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 512, 512);
  ctx.beginPath();
  ctx.arc(256, 244, 82, 0, Math.PI * 2);
  ctx.fillStyle = rgba(C.cream, 0.5);
  ctx.fill();

  drawText(ctx, brand.name.toUpperCase(), 256, 39, {
    size: 13,
    family: SANS,
    weight: 800,
    tracking: 4.5,
    color: C.ink,
    align: 'center',
  });
  descriptor(ctx, p.descriptor, 256, 59, rgba(C.ink, 0.65), { size: 5.7, tracking: 2.2 });

  // art
  drawArt(ctx, p.art, 256, 230, 224, artPalette(C, false, p), rng);

  // flavour ribbon
  const ry = 302;
  ctx.beginPath();
  ctx.moveTo(118, ry);
  ctx.quadraticCurveTo(256, ry - 14, 394, ry);
  ctx.lineTo(394, ry + 22);
  ctx.quadraticCurveTo(256, ry + 8, 118, ry + 22);
  ctx.closePath();
  ctx.fillStyle = rgba(C.cream, 0.85);
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.15);
  ctx.lineWidth = 0.6;
  ctx.stroke();
  drawText(ctx, p.variant, 256, ry + 12, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 240,
      maxSize: 12,
      minSize: 8,
      family: SANS,
      weight: 700,
      tracking: 0.8,
    }),
    family: SANS,
    weight: 700,
    tracking: 0.8,
    color: C.ink,
    align: 'center',
  });

  const block = fitBlock(ctx, p.name, {
    maxWidth: 430,
    maxLines: 2,
    maxSize: p.name.length > 16 ? 36 : 44,
    minSize: 23,
    family: SERIF,
    weight: 800,
    lineFactor: 0.96,
  });
  const nameTop = 332;
  drawBlock(ctx, block, 256, nameTop, { color: C.ink, align: 'center', family: SERIF, weight: 800 });
  claimsLine(ctx, p.claims, 256, nameTop + block.height + 14, rgba(C.ink, 0.68), {
    size: 6,
    tracking: 1.5,
  });

  // circular side stamp
  drawSeal(ctx, 78, 156, 34, {
    fill: rgba(C.cream, 0.8),
    ring: rgba(C.ink, 0.5),
    ink: C.ink,
    arc: 'COLD PRESSED',
    center: '100%',
    sub: 'JUICE',
  });
  drawText(ctx, 'SUN PRESS', 480, 449, {
    size: 3.8,
    family: SANS,
    weight: 700,
    tracking: 1,
    color: rgba(C.ink, 0.4),
    align: 'right',
  });

  // footer
  ctx.fillStyle = rgba(C.cream, 0.92);
  ctx.fillRect(0, 416, 512, 96);
  line(ctx, 0, 416, 512, 416, rgba(C.ink, 0.22), 0.7);
  weightBlock(ctx, 28, 434, p, C.ink);
  drawMicroPanel(ctx, 136, 432, 126, {
    category: p.category,
    rng: rngFor(`${p.id}:panel`),
    ink: rgba(C.ink, 0.88),
    ingredients: p.ingredients,
    compact: true,
    maxIngredients: 2,
  });
  drawBarcode(ctx, 356, 434, 120, 46, p.id, { bg: '#FFFFFF', ink: '#191713' });
  drawRecycle(ctx, 462, 494, 8.5, rgba(C.ink, 0.7), 0.9);
  drawText(ctx, 'RECYCLE', 474, 495, {
    size: 3.5,
    family: SANS,
    weight: 700,
    color: rgba(C.ink, 0.6),
    align: 'right',
  });
  finish(ctx, C, rng, false, 0.95);
}

/* ------------------------------------------------------------------ */
/* 9. MEDALLION — Blue Heron / Marrow & Sage                          */
/* ------------------------------------------------------------------ */

function medallion(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:medallion`);
  paperBase(ctx, { base: C.bg, rng });
  // subtle engraved pattern
  if (brand.name === 'Blue Heron') {
    ctx.save();
    ctx.globalAlpha = 0.1;
    for (let y = 30; y < 512; y += 18) {
      for (let x = 30; x < 512; x += 18) {
        ctx.beginPath();
        ctx.arc(x + ((y / 18) % 2) * 9, y, 8, 0.2, Math.PI * 0.8);
        ctx.strokeStyle = C.cream;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
    ctx.restore();
  } else {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(256, 230, 190 + i * 16, -2.7, -0.4);
      ctx.strokeStyle = rgba(C.cream, 0.06);
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }

  keyline(ctx, 14, rgba(C.cream, 0.5), 0.7);
  keyline(ctx, 19, rgba(C.accent, 0.45), 0.5);

  brandName(ctx, brand, 256, 43, C.cream, { size: 13, tracking: 4.2 });
  descriptor(ctx, brand.name === 'Blue Heron' ? 'FROM COLD NORTHERN WATERS' : 'GROWN & PUT UP BY HAND', 256, 59, rgba(C.cream, 0.68), {
    size: 4.8,
    tracking: 1.8,
  });
  descriptor(ctx, p.descriptor, 256, 80, C.accent, { size: 6.1, tracking: 2.1 });

  // cream medallion
  const cy = 200;
  const rx = 154;
  const ry = 118;
  ctx.beginPath();
  ctx.ellipse(256, cy, rx + 6, ry + 6, 0, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.accent, 0.55);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(256, cy, rx, ry, 0, 0, Math.PI * 2);
  const mg = radial(ctx, 226, 156, 20, 256, cy, ry * 1.2, [
    [0, tint(C.panel, 0.3)],
    [0.7, C.panel],
    [1, shade(C.panel, 0.07)],
  ]);
  ctx.fillStyle = mg;
  ctx.fill();
  ctx.strokeStyle = rgba(C.cream, 0.8);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(256, cy, rx - 6, ry - 6, 0, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.accent, 0.45);
  ctx.lineWidth = 0.5;
  ctx.stroke();
  clipPath(
    ctx,
    (c) => c.ellipse(256, cy, rx - 8, ry - 8, 0, 0, Math.PI * 2),
    (c) => {
      sunburst(c, 256, cy, 160, C.accent, 28, 0.05);
      drawArt(c, p.art, 256, cy + 4, 226, artPalette(C, false, p), rng);
    },
  );
  for (const a of [Math.PI * 0.12, Math.PI * 0.88]) {
    diamond(ctx, 256 + Math.cos(a + Math.PI) * 0, 0, 0, 'transparent');
  }

  // name
  const block = fitBlock(ctx, p.name, {
    maxWidth: 410,
    maxLines: 2,
    maxSize: p.name.length > 15 ? 34 : 41,
    minSize: 22,
    family: SERIF,
    weight: 700,
    lineFactor: 0.98,
  });
  const nameTop = block.lines.length > 1 ? 326 : 334;
  drawBlock(ctx, block, 256, nameTop, { color: C.cream, align: 'center', family: SERIF, weight: 700 });
  drawText(ctx, p.variant, 256, nameTop + block.height + 7, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 370,
      maxSize: 14.5,
      minSize: 9,
      family: SERIF,
      weight: 400,
      style: 'italic',
    }),
    family: SERIF,
    weight: 400,
    style: 'italic',
    color: C.accent,
    align: 'center',
  });
  claimsLine(ctx, p.claims, 256, 397, rgba(C.cream, 0.7), { size: 5.9, tracking: 1.4 });

  footerDark(ctx, p, C, { y: 408 });
  if (brand.name === 'Blue Heron') {
    gingham(ctx, 0, 498, 512, 14, C.cream, C.accent2, 7, 0.45);
  }
  finish(ctx, C, rng, true, 1);
}

/* ------------------------------------------------------------------ */
/* 10. DARK — Cinder & Oak / Wildroot                                 */
/* ------------------------------------------------------------------ */

function dark(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:dark`);
  paperBase(ctx, { base: C.bg, rng });
  const glow = radial(ctx, 256, 180, 20, 256, 180, 300, [
    [0, rgba(mix(C.bg, C.panel, 0.7), 0.8)],
    [0.7, rgba(C.bg, 0)],
    [1, rgba(C.bg, 0)],
  ]);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);

  // gold border + corner ticks
  strokeRR(ctx, 15, 15, 482, 482, 1, rgba(C.accent, 0.55), 0.8);
  strokeRR(ctx, 20, 20, 472, 472, 1, rgba(C.accent, 0.22), 0.5);
  for (const [x, y, sx, sy] of [
    [15, 15, 1, 1],
    [497, 15, -1, 1],
    [15, 497, 1, -1],
    [497, 497, -1, -1],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    line(ctx, 0, 0, 16, 0, C.accent, 1.1);
    line(ctx, 0, 0, 0, 16, C.accent, 1.1);
    ctx.restore();
  }

  // vertical foil edge
  const foil = gradient(ctx, 0, 0, 8, 0, [
    [0, shade(C.accent, 0.35)],
    [0.4, C.accent],
    [1, shade(C.accent, 0.4)],
  ]);
  ctx.fillStyle = foil;
  ctx.fillRect(0, 0, 7, 512);

  brandName(ctx, brand, 256, 46, C.cream, { size: 12.5, tracking: 4.2, family: SERIF, weight: 700 });
  descriptor(ctx, brand.name === 'Cinder & Oak' ? 'COFFEE ROASTERS · EST. 2014' : 'BOTANICAL GOODS · EST. 2016', 256, 62, rgba(C.cream, 0.62), {
    size: 4.8,
    tracking: 1.8,
  });
  descriptor(ctx, p.descriptor, 256, 83, C.accent, { size: 6, tracking: 2.1 });

  // art with halo
  ctx.beginPath();
  ctx.arc(256, 206, 100, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.accent, 0.22);
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 206, 92, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.accent, 0.12);
  ctx.lineWidth = 0.5;
  ctx.stroke();
  drawArt(ctx, p.art, 256, 204, 224, artPalette(C, true, p), rng);

  drawSeal(ctx, 418, 118, 34, {
    fill: 'transparent',
    ring: rgba(C.accent, 0.85),
    ink: C.accent,
    arc: p.stamp || 'SMALL BATCH',
    center: p.sealCenter || 'NO. 7',
    sub: brand.name === 'Cinder & Oak' ? 'ROASTED' : 'DISTILLED',
  });

  const block = fitBlock(ctx, p.name, {
    maxWidth: 400,
    maxLines: 2,
    maxSize: p.name.length > 15 ? 35 : 41,
    minSize: 22,
    family: SERIF,
    weight: 700,
    lineFactor: 0.98,
  });
  const nameTop = block.lines.length > 1 ? 318 : 326;
  drawBlock(ctx, block, 256, nameTop, { color: C.cream, align: 'center', family: SERIF, weight: 700 });
  drawText(ctx, p.variant, 256, nameTop + block.height + 7, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 360,
      maxSize: 14,
      minSize: 8,
      family: SERIF,
      weight: 400,
      style: 'italic',
    }),
    family: SERIF,
    weight: 400,
    style: 'italic',
    color: C.accent,
    align: 'center',
  });

  // roast / strength dots
  if (p.dots) {
    const startX = 256 - (p.dots * 13 - 5) / 2;
    for (let i = 0; i < p.dots; i++) {
      ctx.beginPath();
      ctx.arc(startX + i * 13, 386, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = i < (p.dotsOn || p.dots) ? C.accent : rgba(C.cream, 0.18);
      ctx.fill();
    }
    drawText(ctx, p.dotsLabel || 'ROAST', 256 + 70, 388, {
      size: 4.4,
      family: SANS,
      weight: 600,
      tracking: 1.1,
      color: rgba(C.cream, 0.55),
    });
  } else {
    claimsLine(ctx, p.claims, 256, 386, rgba(C.cream, 0.7), { size: 5.9, tracking: 1.4 });
  }
  if (p.origin) {
    drawText(ctx, p.origin.toUpperCase(), 256, 401, {
      size: 4.5,
      family: SANS,
      weight: 600,
      tracking: 1.4,
      color: rgba(C.cream, 0.55),
      align: 'center',
    });
  }

  footerDark(ctx, p, C, { y: 414 });
  finish(ctx, C, rng, true, 1);
}

/* ------------------------------------------------------------------ */
/* 11. DAIRY — Meadow Milk                                            */
/* ------------------------------------------------------------------ */

function dairy(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:dairy`);
  paperBase(ctx, { base: C.bg, rng });

  // soft sky arch
  ctx.beginPath();
  ctx.moveTo(28, 300);
  ctx.lineTo(28, 190);
  ctx.arc(256, 190, 228, Math.PI, 0);
  ctx.lineTo(484, 300);
  ctx.closePath();
  ctx.fillStyle = rgba(C.panel, 0.65);
  ctx.fill();

  // clouds / meadow marks
  ctx.strokeStyle = rgba(C.cream, 0.8);
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const [x, y, s] of [
    [84, 112, 1],
    [428, 146, 0.75],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x - 22 * s, y);
    ctx.bezierCurveTo(x - 14 * s, y - 14 * s, x + 6 * s, y - 10 * s, x + 12 * s, y);
    ctx.bezierCurveTo(x + 26 * s, y - 2 * s, x + 30 * s, y + 7 * s, x + 24 * s, y + 8 * s);
    ctx.lineTo(x - 22 * s, y + 8 * s);
    ctx.stroke();
  }

  drawText(ctx, brand.name.toUpperCase(), 256, 42, {
    size: 19,
    family: SERIF,
    weight: 800,
    tracking: 1.2,
    color: C.accent,
    align: 'center',
  });
  descriptor(ctx, 'DAIRY, SIMPLY', 256, 58, rgba(C.ink, 0.55), { size: 4.8, tracking: 2 });

  drawSeal(ctx, 438, 98, 27, {
    fill: C.cream,
    ring: rgba(C.accent, 0.5),
    ink: C.accent,
    arc: 'GRASS FED',
    center: 'A2',
    sub: 'FAMILY DAIRY',
  });

  // art
  ctx.beginPath();
  ctx.arc(256, 214, 105, 0, Math.PI * 2);
  ctx.fillStyle = rgba(C.cream, 0.5);
  ctx.fill();
  drawArt(ctx, p.art, 256, 214, 200, artPalette(C, false, p), rng);

  // name
  const block = fitBlock(ctx, p.name, {
    maxWidth: 410,
    maxLines: 2,
    maxSize: p.name.length > 16 ? 34 : 41,
    minSize: 22,
    family: SERIF,
    weight: 800,
    lineFactor: 0.98,
  });
  const nameTop = 320;
  drawBlock(ctx, block, 256, nameTop, { color: C.accent, align: 'center', family: SERIF, weight: 800 });
  drawText(ctx, p.variant, 256, nameTop + block.height + 7, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 370,
      maxSize: 14.5,
      minSize: 9,
      family: SERIF,
      weight: 400,
      style: 'italic',
    }),
    family: SERIF,
    weight: 400,
    style: 'italic',
    color: rgba(C.ink, 0.72),
    align: 'center',
  });
  claimsLine(ctx, p.claims, 256, 387, rgba(C.ink, 0.65), { size: 6, tracking: 1.4 });

  // grass
  ctx.strokeStyle = rgba(C.leaf, 0.4);
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 18; i++) {
    const x = 34 + i * 26 + (i % 3) * 4;
    ctx.beginPath();
    ctx.moveTo(x, 397);
    ctx.quadraticCurveTo(x + 4, 387, x + 1, 380 + (i % 4) * 2);
    ctx.stroke();
  }

  footerClassic(ctx, p, C, {
    y: 404,
    ink: C.ink,
    seal: false,
    barcodeBg: '#FFFFFF',
    recycleColor: C.ink,
  });
  finish(ctx, C, rng, false, 1);
}

/* ------------------------------------------------------------------ */
/* 12. INDUSTRIAL — Iron & Ember                                      */
/* ------------------------------------------------------------------ */

function industrial(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:industrial`);
  paperBase(ctx, { base: C.bg, rng });

  // black header
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 0, 512, 156);
  // hazard diagonals
  ctx.save();
  ctx.beginPath();
  ctx.rect(360, 0, 152, 156);
  ctx.clip();
  ctx.strokeStyle = rgba(C.accent, 0.35);
  ctx.lineWidth = 11;
  for (let x = 280; x < 560; x += 28) {
    line(ctx, x, 0, x - 90, 156, rgba(C.accent, 0.22), 11);
  }
  ctx.restore();

  drawText(ctx, brand.name.toUpperCase(), 30, 38, {
    size: 15,
    family: SANS,
    weight: 900,
    tracking: 0.8,
    color: C.cream,
  });
  drawText(ctx, 'HEAVY DUTY GOODS', 30, 51, {
    size: 4.6,
    family: SANS,
    weight: 600,
    tracking: 1.5,
    color: rgba(C.cream, 0.55),
  });
  drawText(ctx, 'EST. 2016', 482, 38, {
    size: 4.8,
    family: SANS,
    weight: 700,
    tracking: 1.2,
    color: rgba(C.cream, 0.55),
    align: 'right',
  });

  const block = fitBlock(ctx, p.name, {
    maxWidth: 430,
    maxLines: 2,
    maxSize: p.name.length > 15 ? 33 : 37,
    minSize: 21,
    family: SANS,
    weight: 800,
    lineFactor: 0.94,
  });
  const nameTop = block.lines.length > 1 ? 62 : 68;
  drawBlock(ctx, block, 30, nameTop, { color: C.cream, align: 'left', family: SANS, weight: 800, tracking: -0.5 });
  drawText(ctx, p.variant.toUpperCase(), 30, nameTop + block.height + 8, {
    size: fitSize(ctx, p.variant.toUpperCase(), {
      maxWidth: 330,
      maxSize: 9.5,
      minSize: 6.5,
      family: SANS,
      weight: 700,
      tracking: 1.5,
    }),
    family: SANS,
    weight: 700,
    tracking: 1.5,
    color: C.accent2,
  });

  // large flat art
  drawArt(ctx, p.art, 256, 286, 230, artPalette(C, false, p), rng);

  drawSeal(ctx, 430, 264, 33, {
    fill: C.accent,
    ring: rgba(C.cream, 0.9),
    ink: C.cream,
    arc: p.stamp || 'TOUGH ON GREASE',
    center: p.sealCenter || 'PRO',
    sub: 'PLANT POWERED',
  });

  // claims chips
  let cx = 300;
  p.claims.slice(0, 2).forEach((claim, i) => {
    const w = 8 + claim.length * 4.1;
    fillRR(ctx, 300 - w / 2 + i * 0, 377 + i * 0, w, 13, 6.5, 'transparent');
    drawText(ctx, claim, 300, 386 + i * 14, {
      size: 4.6,
      family: SANS,
      weight: 700,
      tracking: 0.7,
      color: rgba(C.ink, 0.6),
      align: 'center',
    });
  });

  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 402, 512, 110);
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 402, 512, 3);
  weightBlock(ctx, 28, 420, p, C.ink);
  drawMicroPanel(ctx, 136, 418, 127, {
    category: p.category,
    rng: rngFor(`${p.id}:panel`),
    ink: rgba(C.ink, 0.88),
    ingredients: p.ingredients,
    compact: true,
    maxIngredients: 2,
  });
  drawBarcode(ctx, 356, 420, 120, 46, p.id, { bg: '#FFFFFF', ink: '#191713' });
  drawRecycle(ctx, 462, 480, 8.5, rgba(C.ink, 0.65), 0.9);
  drawText(ctx, 'RECYCLE', 474, 481, {
    size: 3.5,
    family: SANS,
    weight: 700,
    color: rgba(C.ink, 0.55),
    align: 'right',
  });
  drawText(ctx, lot(p), 28, 480, {
    size: 4.1,
    family: SANS,
    weight: 600,
    tracking: 0.4,
    color: rgba(C.ink, 0.5),
  });
  finish(ctx, C, rng, false, 1);
}

/* ------------------------------------------------------------------ */
/* 13. CLEAN — Clean Slate                                            */
/* ------------------------------------------------------------------ */

function clean(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:clean`);
  paperBase(ctx, { base: C.bg, rng });

  ctx.fillStyle = C.accent;
  ctx.fillRect(0, 0, 512, 7);

  drawText(ctx, brand.name.toUpperCase(), 34, 41, {
    size: 11,
    family: SANS,
    weight: 700,
    tracking: 3.3,
    color: C.accent,
  });
  ctx.beginPath();
  ctx.arc(203, 37.5, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = C.accent;
  ctx.fill();
  drawText(ctx, p.descriptor.toUpperCase(), 34, 55, {
    size: 4.7,
    family: SANS,
    weight: 600,
    tracking: 1.3,
    color: rgba(C.ink, 0.45),
  });
  drawText(ctx, 'PLAIN GOODS', 478, 41, {
    size: 4.8,
    family: SANS,
    weight: 600,
    tracking: 1.2,
    color: rgba(C.ink, 0.45),
    align: 'right',
  });
  line(ctx, 34, 64, 478, 64, rgba(C.ink, 0.2), 0.6);

  // big ghost numeral
  const big = p.big || (String(p.weight).match(/[\d.]+/) || [''])[0];
  drawText(ctx, big, 468, 252, {
    size: fitSize(ctx, big, {
      maxWidth: 300,
      maxSize: 200,
      minSize: 80,
      family: SERIF,
      weight: 800,
    }),
    family: SERIF,
    weight: 800,
    color: rgba(C.accent, 0.08),
    align: 'right',
  });

  // art lower right
  ctx.beginPath();
  ctx.arc(366, 292, 106, 0, Math.PI * 2);
  ctx.fillStyle = rgba(C.panel, 0.55);
  ctx.fill();
  drawArt(ctx, p.art, 366, 292, 216, artPalette(C, false, p), rng);
  drawText(ctx, p.num || 'NO. 01', 478, 176, {
    size: 5,
    family: SANS,
    weight: 600,
    tracking: 1.2,
    color: rgba(C.ink, 0.4),
    align: 'right',
  });

  const block = fitBlock(ctx, p.name, {
    maxWidth: 298,
    maxLines: 3,
    maxSize: 46,
    minSize: 24,
    family: SANS,
    weight: 500,
    lineFactor: 0.96,
  });
  drawBlock(ctx, block, 34, 120, { color: C.ink, align: 'left', family: SANS, weight: 500, tracking: -0.7 });
  drawText(ctx, p.variant, 34, 120 + block.height + 9, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 285,
      maxSize: 12.5,
      minSize: 8,
      family: SANS,
      weight: 500,
    }),
    family: SANS,
    weight: 500,
    color: rgba(C.ink, 0.6),
  });

  // benefit bullets under copy
  let by = 330;
  p.claims.slice(0, 3).forEach((claim) => {
    drawText(ctx, '—', 34, by, { size: 6, family: SANS, weight: 500, color: rgba(C.accent, 0.7) });
    drawText(ctx, claim, 45, by, {
      size: 5.7,
      family: SANS,
      weight: 600,
      tracking: 0.8,
      color: rgba(C.ink, 0.62),
    });
    by += 14;
  });

  line(ctx, 34, 392, 478, 392, rgba(C.ink, 0.18), 0.6);
  drawMicroPanel(ctx, 34, 403, 125, {
    category: p.category,
    rng: rngFor(`${p.id}:panel`),
    ink: rgba(C.ink, 0.85),
    ingredients: p.ingredients,
    compact: true,
    maxIngredients: 2,
  });
  weightBlock(ctx, 212, 408, p, C.ink);
  drawText(ctx, p.origin || 'RECYCLED FIBRE · MADE IN USA', 212, 438, {
    size: 4.2,
    family: SANS,
    weight: 600,
    tracking: 0.6,
    color: rgba(C.ink, 0.42),
  });
  drawBarcode(ctx, 372, 405, 108, 46, p.id, { bg: '#FFFFFF', ink: '#171512' });
  drawRecycle(ctx, 470, 466, 9, rgba(C.accent, 0.85), 0.9);
  drawText(ctx, 'RECYCLE', 482, 468, {
    size: 3.5,
    family: SANS,
    weight: 700,
    color: rgba(C.ink, 0.55),
    align: 'right',
  });
  finish(ctx, C, rng, false, 0.9);
}

/* ------------------------------------------------------------------ */
/* 14. SOFT — Pip & Petal                                             */
/* ------------------------------------------------------------------ */

function soft(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:soft`);
  paperBase(ctx, { base: C.bg, rng });

  // organic sage blob
  ctx.save();
  const blob = ctx.createLinearGradient(260, 80, 460, 380);
  blob.addColorStop(0, rgba(C.panel, 0.55));
  blob.addColorStop(1, rgba(C.panel, 0.25));
  ctx.fillStyle = blob;
  ctx.beginPath();
  ctx.moveTo(430, 54);
  ctx.bezierCurveTo(510, 90, 500, 220, 474, 292);
  ctx.bezierCurveTo(452, 354, 410, 394, 348, 370);
  ctx.bezierCurveTo(298, 350, 304, 268, 338, 218);
  ctx.bezierCurveTo(370, 170, 368, 96, 430, 54);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  brandName(ctx, brand, 256, 42, C.ink, { size: 17, tracking: 1.8, family: SERIF, weight: 700 });
  drawText(ctx, 'for little ones', 256, 58, {
    size: 7,
    family: SERIF,
    weight: 400,
    style: 'italic',
    color: rgba(C.ink, 0.6),
    align: 'center',
  });
  descriptor(ctx, p.descriptor, 256, 80, rgba(C.ink, 0.6), { size: 5.2, tracking: 1.6 });

  // cream medallion
  ctx.beginPath();
  ctx.arc(256, 206, 108, 0, Math.PI * 2);
  ctx.fillStyle = C.cream;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(256, 206, 108, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.accent, 0.5);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 206, 102, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.ink, 0.15);
  ctx.lineWidth = 0.5;
  ctx.stroke();
  clipPath(
    ctx,
    (c) => c.arc(256, 206, 101, 0, Math.PI * 2),
    (c) => {
      drawArt(c, p.art, 256, 208, 198, artPalette(C, false, p), rng);
    },
  );
  // florals
  for (const [x, y, s, rot] of [
    [116, 164, 0.62, -0.5],
    [404, 284, 0.54, 0.5],
    [140, 302, 0.44, 0.1],
  ]) {
    drawArt(ctx, 'flower:chamomile', x, y, 84 * s, { ...artPalette(C, false, p), accent: C.accent, leaf: C.leaf }, rng);
  }

  const block = fitBlock(ctx, p.name, {
    maxWidth: 400,
    maxLines: 2,
    maxSize: p.name.length > 16 ? 32 : 38,
    minSize: 21,
    family: SERIF,
    weight: 700,
    lineFactor: 0.98,
  });
  const nameTop = 320;
  drawBlock(ctx, block, 256, nameTop, { color: C.ink, align: 'center', family: SERIF, weight: 700 });
  drawText(ctx, p.variant, 256, nameTop + block.height + 7, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 360,
      maxSize: 13.5,
      minSize: 8,
      family: SERIF,
      weight: 400,
      style: 'italic',
    }),
    family: SERIF,
    weight: 400,
    style: 'italic',
    color: rgba(C.ink, 0.65),
    align: 'center',
  });
  claimsLine(ctx, p.claims, 256, 389, rgba(C.ink, 0.55), { size: 5.6, tracking: 1.2 });

  // scalloped footer
  scallopEdge(ctx, 0, 410, 512, 102, rgba(C.cream, 0.9));
  weightBlock(ctx, 28, 432, p, C.ink);
  drawMicroPanel(ctx, 136, 430, 126, {
    category: p.category,
    rng: rngFor(`${p.id}:panel`),
    ink: rgba(C.ink, 0.88),
    ingredients: p.ingredients,
    compact: true,
    maxIngredients: 2,
  });
  drawBarcode(ctx, 356, 432, 120, 46, p.id, { bg: '#FFFFFF', ink: '#191713' });
  drawRecycle(ctx, 462, 492, 8.5, rgba(C.ink, 0.65), 0.9);
  drawText(ctx, 'RECYCLE', 474, 493, {
    size: 3.5,
    family: SANS,
    weight: 700,
    color: rgba(C.ink, 0.55),
    align: 'right',
  });
  finish(ctx, C, rng, false, 1);
}

/* ------------------------------------------------------------------ */
/* 15. PLAYFUL — Tandem                                                */
/* ------------------------------------------------------------------ */

function playful(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:playful`);
  paperBase(ctx, { base: C.bg, rng });

  // confetti / paw marks
  for (let i = 0; i < 18; i++) {
    const x = 24 + ((i * 71) % 464);
    const y = 24 + ((i * 57) % 340);
    ctx.beginPath();
    ctx.arc(x, y, 1.2 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fillStyle = rgba(C.ink, 0.12 + (i % 4) * 0.03);
    ctx.fill();
  }

  drawText(ctx, brand.name.toUpperCase(), 34, 45, {
    size: 19,
    family: SANS,
    weight: 900,
    tracking: 1.6,
    color: C.ink,
  });
  drawText(ctx, 'GOOD THINGS FOR GOOD ANIMALS', 34, 60, {
    size: 4.6,
    family: SANS,
    weight: 700,
    tracking: 1.2,
    color: rgba(C.ink, 0.55),
  });

  // paw logo
  ctx.save();
  ctx.translate(462, 48);
  ctx.rotate(0.2);
  ctx.fillStyle = C.ink;
  ctx.beginPath();
  ctx.ellipse(0, 5, 7, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const a = -2.5 + i * 0.55;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 9, Math.sin(a) * 9 - 2, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // art stage
  ctx.beginPath();
  ctx.arc(256, 212, 118, 0, Math.PI * 2);
  ctx.fillStyle = rgba(C.cream, 0.45);
  ctx.fill();
  drawArt(ctx, p.art, 256, 210, 226, artPalette(C, false, p), rng);

  // label plaque
  ctx.save();
  ctx.shadowColor = 'rgba(40,30,18,0.18)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  fillRR(ctx, 20, 318, 472, 78, 12, C.cream);
  ctx.restore();
  strokeRR(ctx, 20, 318, 472, 78, 12, rgba(C.ink, 0.8), 2);
  strokeRR(ctx, 26, 324, 460, 66, 9, rgba(C.ink, 0.2), 0.7);

  const block = fitBlock(ctx, p.name, {
    maxWidth: 426,
    maxLines: 2,
    maxSize: p.name.length > 16 ? 31 : 36,
    minSize: 20,
    family: SANS,
    weight: 800,
    lineFactor: 0.94,
  });
  const nameTop = block.lines.length > 1 ? 328 : 334;
  drawBlock(ctx, block, 256, nameTop, { color: C.ink, align: 'center', family: SANS, weight: 800, tracking: -0.3 });
  drawText(ctx, p.variant, 256, nameTop + block.height + 5, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 330,
      maxSize: 9.5,
      minSize: 6.5,
      family: SANS,
      weight: 700,
      tracking: 0.7,
    }),
    family: SANS,
    weight: 700,
    tracking: 0.7,
    color: C.accent,
    align: 'center',
  });
  drawText(ctx, p.claims.slice(0, 3).join('  ·  '), 256, 408, {
    size: 4.9,
    family: SANS,
    weight: 700,
    tracking: 1,
    color: rgba(C.ink, 0.6),
    align: 'center',
  });

  // footer
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 420, 512, 92);
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 420, 512, 2);
  weightBlock(ctx, 28, 438, p, C.ink);
  drawMicroPanel(ctx, 136, 436, 127, {
    category: p.category,
    rng: rngFor(`${p.id}:panel`),
    ink: rgba(C.ink, 0.88),
    ingredients: p.ingredients,
    compact: true,
    maxIngredients: 2,
  });
  drawBarcode(ctx, 356, 438, 120, 46, p.id, { bg: '#FFFFFF', ink: '#191713' });
  drawRecycle(ctx, 462, 496, 8.5, rgba(C.ink, 0.65), 0.9);
  drawText(ctx, 'RECYCLE', 474, 497, {
    size: 3.5,
    family: SANS,
    weight: 700,
    color: rgba(C.ink, 0.55),
    align: 'right',
  });
  finish(ctx, C, rng, false, 1);
}

/* ------------------------------------------------------------------ */
/* 16. RETRO — Sugar House                                            */
/* ------------------------------------------------------------------ */

function retro(ctx, p, brand) {
  const C = resolveColors(brand, p);
  const rng = rngFor(`${p.id}:retro`);
  paperBase(ctx, { base: C.bg, rng });
  // pinstripes
  for (let y = 0; y < 512; y += 18) {
    line(ctx, 0, y, 512, y, rgba(C.cream, 0.16), 1.2);
  }
  for (let y = 9; y < 512; y += 36) {
    line(ctx, 0, y, 512, y, rgba(C.ink, 0.035), 0.5);
  }

  // cream header scallop
  scallopEdge(ctx, 0, 0, 512, 108, C.cream);
  drawText(ctx, brand.name, 256, 47, {
    size: 30,
    family: SERIF,
    weight: 800,
    style: 'italic',
    color: C.ink,
    align: 'center',
  });
  descriptor(ctx, 'CANDY MAKERS · EST. 1958', 256, 66, rgba(C.ink, 0.55), {
    size: 4.6,
    tracking: 1.8,
  });
  descriptor(ctx, p.descriptor, 256, 90, rgba(C.ink, 0.65), { size: 5.2, tracking: 1.7 });

  // art circle
  ctx.beginPath();
  ctx.arc(256, 206, 104, 0, Math.PI * 2);
  ctx.fillStyle = rgba(C.cream, 0.9);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(256, 206, 97, 0, Math.PI * 2);
  ctx.strokeStyle = rgba(C.accent, 0.35);
  ctx.lineWidth = 0.7;
  ctx.stroke();
  clipPath(
    ctx,
    (c) => c.arc(256, 206, 97, 0, Math.PI * 2),
    (c) => {
      sunburst(c, 256, 206, 100, C.accent, 20, 0.08);
      drawArt(c, p.art, 256, 208, 204, artPalette(C, false, p), rng);
    },
  );
  // confetti
  for (let i = 0; i < 16; i++) {
    const a = (i * 2.399) % (Math.PI * 2);
    const rr2 = 122 + (i % 4) * 9;
    const x = 256 + Math.cos(a) * rr2;
    const y = 206 + Math.sin(a) * rr2 * 0.9;
    if (i % 2) {
      ctx.beginPath();
      ctx.arc(x, y, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = rgba(C.accent2, 0.75);
      ctx.fill();
    } else {
      star(ctx, x, y, 3.2, 4, 0.18, rgba(C.accent, 0.7), a);
    }
  }

  const block = fitBlock(ctx, p.name, {
    maxWidth: 420,
    maxLines: 2,
    maxSize: p.name.length > 16 ? 34 : 41,
    minSize: 21,
    family: SERIF,
    weight: 800,
    lineFactor: 0.98,
  });
  const nameTop = 318;
  drawBlock(ctx, block, 256, nameTop, { color: C.ink, align: 'center', family: SERIF, weight: 800 });
  drawText(ctx, p.variant, 256, nameTop + block.height + 7, {
    size: fitSize(ctx, p.variant, {
      maxWidth: 360,
      maxSize: 14,
      minSize: 8,
      family: SERIF,
      weight: 400,
      style: 'italic',
    }),
    family: SERIF,
    weight: 400,
    style: 'italic',
    color: rgba(C.ink, 0.7),
    align: 'center',
  });
  claimsLine(ctx, p.claims, 256, 392, rgba(C.ink, 0.6), { size: 5.7, tracking: 1.3 });

  // cream footer
  scallopEdge(ctx, 0, 418, 512, 94, C.cream);
  weightBlock(ctx, 28, 438, p, C.ink);
  drawMicroPanel(ctx, 136, 436, 126, {
    category: p.category,
    rng: rngFor(`${p.id}:panel`),
    ink: rgba(C.ink, 0.88),
    ingredients: p.ingredients,
    compact: true,
    maxIngredients: 2,
  });
  drawBarcode(ctx, 356, 438, 120, 46, p.id, { bg: '#FFFFFF', ink: '#191713' });
  drawRecycle(ctx, 462, 498, 8.5, rgba(C.ink, 0.65), 0.9);
  drawText(ctx, 'RECYCLE', 474, 499, {
    size: 3.5,
    family: SANS,
    weight: 700,
    color: rgba(C.ink, 0.55),
    align: 'right',
  });
  finish(ctx, C, rng, false, 1);
}

/* ------------------------------------------------------------------ */
/* finish + dispatch                                                   */
/* ------------------------------------------------------------------ */

import { finishPrint } from './paint.mjs';

function finish(ctx, C, rng, dark, strength) {
  finishPrint(ctx, { rng, dark, strength });
}

const TEMPLATES = {
  archive,
  harvest,
  minimal,
  letterpress,
  peak,
  badge,
  tropical,
  sunrise,
  medallion,
  dark,
  dairy,
  industrial,
  clean,
  soft,
  playful,
  retro,
};

export function renderLabel(ctx, product, brand) {
  const fn = TEMPLATES[brand.template] || archive;
  fn(ctx, product, brand);
}
