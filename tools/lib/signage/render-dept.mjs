// Department signage: 1600 x 600 design, rendered 2x.
import {
  P, F, makeCanvas, paperField, drawText, drawTextTop, drawRule, drawTickRule,
  rgba, saveWebp, aspectLabel,
} from './core.mjs';
import { drawMonogram, drawIllustration } from './marks.mjs';
import { DEPARTMENTS, DEPT_VARIANTS, STORE_INFO } from './data.mjs';

const W = 1600;
const H = 600;

const themes = {
  forest: {
    bg: P.forest,
    ink: P.cream,
    muted: 0.74,
    accent: P.ochre,
    rule: 0.2,
    illo: P.cream,
    illoAccent: P.ochre,
    frame: 0.16,
    grain: 0.055,
  },
  cream: {
    bg: P.cream,
    ink: P.forest,
    muted: 0.72,
    accent: P.terracotta,
    rule: 0.2,
    illo: P.forest,
    illoAccent: P.terracotta,
    frame: 0.14,
    grain: 0.045,
  },
  editorial: {
    bg: P.chalk,
    ink: P.forest,
    muted: 0.7,
    accent: P.terracotta,
    rule: 0.16,
    illo: P.forest,
    illoAccent: P.ochre,
    frame: 0.1,
    grain: 0.04,
  },
};

function meta(ctx, dept, t, variant) {
  const muted = rgba(t.ink, t.muted);
  drawMonogram(ctx, 64, 40, 32, t.ink, { meridian: true, alpha: 0.95, axisAlpha: 0.8 });
  drawText(ctx, 'MERIDIAN MARKET', 106, 64, {
    size: 9.4, family: F.sans600, tracking: 0.24, color: t.ink, alpha: 0.92,
  });
  drawText(ctx, `DEPT. ${String(dept.index).padStart(2, '0')} / 16`, W - 64, 64, {
    size: 9.4, family: F.sans600, tracking: 0.2,
    color: variant === 'editorial' ? t.accent : t.accent, align: 'right',
  });
  drawText(ctx, STORE_INFO.address, 64, 554, {
    size: 8.6, family: F.sans500, tracking: 0.19, color: t.ink, alpha: 0.46,
  });
  drawText(ctx, STORE_INFO.est, W - 64, 554, {
    size: 8.6, family: F.sans500, tracking: 0.19, color: t.ink, alpha: 0.46, align: 'right',
  });
  return muted;
}

function nameBlock(ctx, dept, t, x, maxWidth, size = 108) {
  drawRule(ctx, x, 296, x + 58, 296, { color: t.accent, width: 3 });
  const name = drawText(ctx, dept.name, x, 402, {
    size, family: F.display400, tracking: 0.012, color: t.ink, maxWidth, minSize: 64,
  });
  drawText(ctx, dept.line, x + 2, 462, {
    size: 15.6, family: F.sans400, tracking: 0.045, color: t.ink, alpha: 0.75, maxWidth: maxWidth - 20,
  });
  return name;
}

export function renderDeptSign(dept, variant) {
  const t = themes[variant];
  const { canvas, ctx } = makeCanvas(W, H, 2, t.bg);
  paperField(ctx, W, H, t.bg, { grain: t.grain });

  // fine frame
  ctx.strokeStyle = rgba(t.ink, t.frame);
  ctx.lineWidth = 1;
  ctx.strokeRect(34, 34, W - 68, H - 68);

  if (variant === 'editorial') {
    // forest side panel
    ctx.fillStyle = P.forest;
    ctx.fillRect(0, 0, 104, H);
    drawMonogram(ctx, 34, 40, 36, P.cream, { meridian: true, axisAlpha: 0.6 });
    ctx.save();
    ctx.translate(80, 560);
    ctx.rotate(-Math.PI / 2);
    drawText(ctx, 'MERIDIAN MARKET · NEIGHBOURHOOD GROCER', 0, 0, {
      size: 7.2, family: F.sans600, tracking: 0.24, color: P.cream, alpha: 0.62,
    });
    ctx.restore();

    drawText(ctx, 'MERIDIAN MARKET', 160, 64, {
      size: 9.4, family: F.sans600, tracking: 0.24, color: t.ink, alpha: 0.92,
    });
    drawText(ctx, `DEPT. ${String(dept.index).padStart(2, '0')} / 16`, W - 64, 64, {
      size: 9.4, family: F.sans600, tracking: 0.2, color: t.accent, align: 'right',
    });
    drawText(ctx, String(dept.index).padStart(2, '0'), W - 64, 300, {
      size: 250, family: F.display300, tracking: 0.0, color: rgba(t.accent, 0.28), align: 'right',
    });
    drawRule(ctx, 160, 296, 218, 296, { color: t.accent, width: 3 });
    drawText(ctx, dept.name, 160, 402, {
      size: 106, family: F.display400, tracking: 0.012, color: t.ink, maxWidth: 1290, minSize: 64,
    });
    drawText(ctx, dept.line, 162, 462, {
      size: 15.6, family: F.sans400, tracking: 0.045, color: t.ink, alpha: 0.72, maxWidth: 1120,
    });
    drawRule(ctx, 160, 512, W - 64, 512, { color: t.ink, width: 1, alpha: 0.12 });
    drawText(ctx, STORE_INFO.address, 160, 554, {
      size: 8.6, family: F.sans500, tracking: 0.19, color: t.ink, alpha: 0.46,
    });
    drawText(ctx, STORE_INFO.est, W - 64, 554, {
      size: 8.6, family: F.sans500, tracking: 0.19, color: t.ink, alpha: 0.46, align: 'right',
    });
  } else {
    if (variant === 'cream') {
      ctx.fillStyle = P.terracotta;
      ctx.fillRect(0, 0, 10, H);
    }
    meta(ctx, dept, t, variant);
    drawRule(ctx, 1110, 148, 1110, 488, { color: t.ink, width: 1, alpha: 0.13 });
    nameBlock(ctx, dept, t, 64, 990);
    drawIllustration(ctx, dept.illustration, 1320, 328, 324, {
      color: t.illo, accent: t.illoAccent, alpha: 0.95, ring: 0.16,
    });
    // small maker's note at the illustration foot
    drawText(ctx, dept.nav.toUpperCase(), 1320, 520, {
      size: 7.8, family: F.sans600, tracking: 0.28, color: t.ink, alpha: 0.38, align: 'center',
    });
  }

  return { canvas, meta: { color: variant } };
}

export async function renderAllDepartments({ log = console.log } = {}) {
  const entries = [];
  for (const dept of DEPARTMENTS) {
    const variants = [dept.primary, ...['forest', 'cream', 'editorial'].filter((v) => v !== dept.primary)];
    for (const variant of variants) {
      const isPrimary = variant === dept.primary;
      const rel = `dept/${dept.slug}${isPrimary ? '' : `--${variant}`}.webp`;
      const { canvas } = renderDeptSign(dept, variant);
      const out = await saveWebp(canvas, rel, { quality: 94 });
      entries.push({
        id: `dept-${dept.slug}${isPrimary ? '' : `-${variant}`}`,
        label: isPrimary ? dept.name : `${dept.name} · ${DEPT_VARIANTS[variant].label.toUpperCase()}`,
        file: rel,
        width: out.width,
        height: out.height,
        transparent: false,
        intendedUse: `${isPrimary ? 'Primary' : 'Alternate'} department sign — ${dept.zone}. ${DEPT_VARIANTS[variant].label}: ${DEPT_VARIANTS[variant].note}`,
        aspect: aspectLabel(W, H),
        category: 'department',
        variant,
        designWidth: W,
        designHeight: H,
        scale: 2,
        zone: dept.zone,
        colors: [themes[variant].bg, themes[variant].ink, themes[variant].accent],
      });
      log(`  dept  ${rel}`);
    }
  }
  return entries;
}
