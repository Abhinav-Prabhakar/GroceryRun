// Vector food / object illustrations. Drawn in a local 200 x 200 box,
// centred on (0,0), then scaled by the caller. Everything uses the label's
// art palette so the same drawing works on cream, forest or espresso stock.
import { Path2D } from '@napi-rs/canvas';
import {
  arcText,
  diamond,
  fillRR,
  gradient,
  line,
  mix,
  radial,
  rgba,
  rr,
  setType,
  shade,
  star,
  strokeRR,
  tint,
  drawText,
} from './paint.mjs';

const TAU = Math.PI * 2;

function base(P) {
  return {
    ink: P.ink,
    accent: P.accent,
    accent2: P.accent2,
    cream: P.cream,
    deep: P.deep,
    mid: P.mid || mix(P.accent, P.ink, 0.3),
    light: P.light || tint(P.accent, 0.45),
    leaf: P.leaf || mix(P.mid || '#74805c', '#4f6b49', 0.4),
    leaf2: P.leaf2 || mix(P.leaf || '#5e7250', '#9aa475', 0.4),
  };
}

function out(ctx, c, w = 1.4) {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function shadow(ctx, x, y, rx, ry, alpha = 0.16) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
  g.addColorStop(0, `rgba(18,16,11,${alpha})`);
  g.addColorStop(0.7, `rgba(18,16,11,${alpha * 0.45})`);
  g.addColorStop(1, 'rgba(18,16,11,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function leaf(ctx, x, y, len, wid, rot, fill, ink, vein = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.25, -wid, len * 0.8, -wid * 0.7, len, 0);
  ctx.bezierCurveTo(len * 0.8, wid * 0.7, len * 0.25, wid, 0, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (ink) out(ctx, ink, Math.max(0.7, wid * 0.055));
  if (vein) {
    ctx.beginPath();
    ctx.moveTo(len * 0.06, 0);
    ctx.quadraticCurveTo(len * 0.5, wid * 0.04, len * 0.9, 0);
    ctx.strokeStyle = vein;
    ctx.lineWidth = 0.65;
    ctx.stroke();
    for (let i = 1; i <= 3; i++) {
      const t = i / 4;
      ctx.beginPath();
      ctx.moveTo(len * t, 0);
      ctx.lineTo(len * (t + 0.09), -wid * 0.5 * (1 - t * 0.4));
      ctx.moveTo(len * t, 0);
      ctx.lineTo(len * (t + 0.08), wid * 0.45 * (1 - t * 0.4));
      ctx.stroke();
    }
  }
  ctx.restore();
}

function petalFlower(ctx, cx, cy, r, petal, center, ink, petals = 10, rot = 0) {
  for (let i = 0; i < petals; i++) {
    const a = rot + (i * TAU) / petals;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * r * 0.52, cy + Math.sin(a) * r * 0.52);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.42, r * 0.22, 0, 0, TAU);
    ctx.fillStyle = petal;
    ctx.fill();
    if (ink) out(ctx, ink, 0.55);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.26, 0, TAU);
  ctx.fillStyle = center;
  ctx.fill();
  if (ink) out(ctx, ink, 0.6);
  // pollen dots
  ctx.fillStyle = rgba(ink, 0.55);
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + 0.3;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r * 0.13, cy + Math.sin(a) * r * 0.13, r * 0.025, 0, TAU);
    ctx.fill();
  }
}

function sprig(ctx, kind, x, y, scale, rot, P, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale * flip, scale);
  const ink = P.ink;
  if (kind === 'rosemary') {
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.quadraticCurveTo(2, 0, 0, -45);
    ctx.strokeStyle = P.leaf;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const yy = 26 - i * 6.2;
      const w = 13 * (1 - i / 18);
      leaf(ctx, 0, yy, w * 0.8, 2.2, -0.55, P.leaf, ink);
      leaf(ctx, 0, yy, w * 0.8, 2.2, Math.PI + 0.55, P.leaf2, ink);
    }
  } else if (kind === 'mint') {
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.quadraticCurveTo(8, 0, 0, -48);
    ctx.strokeStyle = P.leaf;
    ctx.lineWidth = 2;
    ctx.stroke();
    const pairs = [
      [0, -30, 20],
      [-2, -15, 22],
      [0, 2, 24],
      [2, 18, 21],
    ];
    for (const [px, py, l] of pairs) {
      leaf(ctx, px, py, l, 13, -0.68, P.leaf, ink, rgba(ink, 0.3));
      leaf(ctx, px, py, l, 13, Math.PI + 0.68, P.leaf2, ink, rgba(ink, 0.3));
    }
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.quadraticCurveTo(-14, -58, -25, -44);
    ctx.strokeStyle = P.leaf;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else if (kind === 'dill') {
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.quadraticCurveTo(3, 0, 0, -46);
    ctx.strokeStyle = P.leaf;
    ctx.lineWidth = 1.7;
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const yy = 26 - i * 8.5;
      for (const s of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const a = -0.9 + j * 0.55;
          leaf(ctx, 0, yy, 12 - j * 1.4, 1.4, s * a, P.leaf, null);
        }
      }
    }
  } else if (kind === 'basil') {
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.quadraticCurveTo(6, 0, 0, -48);
    ctx.strokeStyle = P.leaf;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      leaf(ctx, 0, 26 - i * 22, 30 - i * 3, 20 - i * 2, -0.7, P.leaf, ink, rgba(ink, 0.32));
      leaf(ctx, 0, 26 - i * 22, 30 - i * 3, 20 - i * 2, Math.PI + 0.7, P.leaf2, ink, rgba(ink, 0.32));
    }
  } else if (kind === 'chamomile') {
    for (const [fx, fy, fr] of [
      [-12, -28, 12],
      [12, -36, 10],
      [2, -10, 9],
    ]) {
      ctx.beginPath();
      ctx.moveTo(0, 40);
      ctx.quadraticCurveTo(fx * 0.4, 10, fx, fy + fr * 0.6);
      ctx.strokeStyle = P.leaf;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      petalFlower(ctx, fx, fy, fr, P.cream, P.accent, ink, 12, fy * 0.03);
    }
    leaf(ctx, 0, 32, 20, 8, -0.5, P.leaf, ink);
    leaf(ctx, 0, 24, 18, 7, Math.PI + 0.5, P.leaf2, ink);
  } else if (kind === 'olive') {
    ctx.beginPath();
    ctx.moveTo(-30, 30);
    ctx.quadraticCurveTo(0, 10, 34, -34);
    ctx.strokeStyle = P.leaf;
    ctx.lineWidth = 2;
    ctx.stroke();
    const pairs = [
      [-18, 16, 16],
      [-4, 4, 17],
      [10, -10, 15],
      [22, -23, 13],
    ];
    for (const [lx, ly, l] of pairs) {
      leaf(ctx, lx, ly, l, 5.2, -0.9, P.leaf, ink);
      leaf(ctx, lx, ly, l, 5.2, Math.PI + 0.9, P.leaf2, ink);
    }
    for (const [ox, oy] of [
      [-10, 20],
      [3, 8],
      [16, -5],
    ]) {
      ctx.beginPath();
      ctx.ellipse(ox, oy, 5.5, 7, -0.6, 0, TAU);
      ctx.fillStyle = P.deep;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(ox - 1, oy - 1, 2, 2.6, -0.6, 0, TAU);
      ctx.fillStyle = rgba(P.light, 0.55);
      ctx.fill();
    }
  } else if (kind === 'wheat') {
    grainHead(ctx, 0, 0, 1, [0, 0], P, 'wheat', 1.1);
  }
  ctx.restore();
}

function grainShape(ctx, x, y, len, wid, rot, fill, ink) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.25, -wid, len * 0.72, -wid * 0.8, len, 0);
  ctx.bezierCurveTo(len * 0.72, wid * 0.8, len * 0.25, wid, 0, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (ink) out(ctx, ink, Math.max(0.55, wid * 0.07));
  ctx.beginPath();
  ctx.moveTo(len * 0.18, 0);
  ctx.quadraticCurveTo(len * 0.55, -wid * 0.18, len * 0.82, 0);
  ctx.strokeStyle = rgba(ink, 0.45);
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.restore();
}

function grainHead(ctx, x, y, dir, ctrl, P, kind = 'wheat', scale = 1) {
  const len = (kind === 'oats' ? 66 : 78) * scale;
  ctx.save();
  ctx.translate(x, y);
  // stem
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.quadraticCurveTo(dir * 5, 10, 0, -len + 12);
  ctx.strokeStyle = P.leaf;
  ctx.lineWidth = 2.3;
  ctx.lineCap = 'round';
  ctx.stroke();
  const grains = kind === 'oats' ? 7 : 9;
  for (let i = 0; i < grains; i++) {
    const t = i / (grains - 1);
    const yy = -8 - t * (len - 22);
    const sz = (kind === 'oats' ? 9.4 : 7.6) * (1 - t * 0.3) * scale;
    for (const side of [-1, 1]) {
      const rot = side === 1 ? -1.02 : Math.PI + 1.02;
      grainShape(
        ctx,
        side * 1.5,
        yy,
        sz,
        sz * 0.42,
        rot,
        t > 0.48 ? P.accent : P.light,
        rgba(P.ink, 0.55),
      );
    }
  }
  grainShape(ctx, 0, -len + 11, 8.6 * scale, 3.5 * scale, -Math.PI / 2, P.accent, rgba(P.ink, 0.5));
  // awns
  ctx.strokeStyle = rgba(P.ink, 0.5);
  ctx.lineWidth = 0.45;
  for (let i = 0; i < grains; i += 2) {
    const yy = -10 - (i / (grains - 1)) * (len - 24);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 5, yy);
      ctx.quadraticCurveTo(side * 13, yy - 7, side * 10, yy - 20);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function grainScene(ctx, kind, P) {
  const G = base(P);
  shadow(ctx, 0, 68, 74, 14, 0.14);
  if (kind === 'wheat') {
    for (const [sx, sy, ang, sc] of [
      [-44, 62, -0.26, 0.98],
      [44, 64, 0.24, 0.96],
      [0, 68, 0, 1.08],
    ]) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      grainHead(ctx, 0, 0, ang, [0, 0], G, 'wheat', sc);
      ctx.restore();
    }
    leaf(ctx, -18, 58, 48, 12, Math.PI + 0.95, G.leaf, G.ink);
    leaf(ctx, 20, 46, 42, 11, -0.86, G.leaf2, G.ink);
    leaf(ctx, 0, 38, 38, 10, -0.6, G.leaf, G.ink);
    // sheaf tie
    ctx.beginPath();
    ctx.arc(0, 54, 27, 0.1, Math.PI - 0.1);
    ctx.strokeStyle = G.accent2;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.strokeStyle = G.ink;
    ctx.lineWidth = 0.7;
    ctx.stroke();
  } else if (kind === 'oats') {
    for (const [sx, sy, ang, sc] of [
      [-48, 64, -0.36, 0.98],
      [46, 66, 0.34, 0.94],
      [0, 68, -0.02, 1.08],
    ]) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      grainHead(ctx, 0, 0, ang, [0, 0], G, 'oats', sc);
      ctx.restore();
    }
    leaf(ctx, -28, 54, 44, 13, Math.PI + 1.02, G.leaf, G.ink);
    leaf(ctx, 30, 48, 42, 12, -0.98, G.leaf2, G.ink);
    leaf(ctx, 0, 38, 35, 10, -0.55, G.leaf, G.ink);
    // scattered groats / almonds
    for (const [x, y, r] of [
      [-62, 68, 5],
      [58, 72, 4.5],
      [44, 84, 3.6],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.4);
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 1.6, 0, 0, TAU);
      ctx.fillStyle = G.accent2;
      ctx.fill();
      out(ctx, G.ink, 0.6);
      ctx.restore();
    }
  } else if (kind === 'barley') {
    for (const [sx, sy, ang, sc] of [
      [-12, 80, -0.1, 1],
      [16, 80, 0.2, 0.9],
    ]) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      grainHead(ctx, 0, 0, ang, [0, 0], G, 'wheat', sc);
      ctx.restore();
    }
    leaf(ctx, 0, 68, 34, 10, Math.PI + 0.8, G.leaf, G.ink);
  }
}

/* ------------------------------------------------------------------ */
/* fruit                                                               */
/* ------------------------------------------------------------------ */

function citrusFace(ctx, cx, cy, r, skin, flesh, P, segments = 9) {
  ctx.save();
  const ink = rgba(P.ink, 0.72);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  const rind = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.2, cx, cy, r);
  rind.addColorStop(0, tint(skin, 0.25));
  rind.addColorStop(1, shade(skin, 0.15));
  ctx.fillStyle = rind;
  ctx.fill();
  out(ctx, ink, Math.max(0.8, r * 0.028));
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.88, 0, TAU);
  ctx.fillStyle = tint(P.cream, 0.55);
  ctx.fill();
  out(ctx, rgba(ink, 0.55), Math.max(0.5, r * 0.015));
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.8, 0, TAU);
  ctx.fillStyle = flesh;
  ctx.fill();
  // segments
  for (let i = 0; i < segments; i++) {
    const a0 = (i * TAU) / segments + 0.035;
    const a1 = ((i + 1) * TAU) / segments - 0.035;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos((a0 + a1) / 2) * r * 0.08, cy + Math.sin((a0 + a1) / 2) * r * 0.08);
    ctx.arc(cx, cy, r * 0.76, a0, a1);
    ctx.closePath();
    const g = radial(ctx, cx - r * 0.2, cy - r * 0.2, 0, cx, cy, r * 0.8, [
      [0, tint(flesh, 0.25)],
      [0.7, flesh],
      [1, shade(flesh, 0.13)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(ink, 0.22), Math.max(0.4, r * 0.012));
  }
  // seeds
  for (const a of [-2.1, 0.25, 2.6]) {
    ctx.save();
    ctx.translate(cx + Math.cos(a) * r * 0.32, cy + Math.sin(a) * r * 0.32);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.045, r * 0.085, 0, 0, TAU);
    ctx.fillStyle = tint(P.cream, 0.55);
    ctx.fill();
    out(ctx, rgba(ink, 0.4), 0.4);
    ctx.restore();
  }
  // gloss
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.32, cy - r * 0.36, r * 0.22, r * 0.09, -0.7, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fill();
  ctx.restore();
}

function wholeRoundFruit(ctx, cx, cy, r, skin, P, leafRot = -0.7) {
  ctx.save();
  const g = radial(ctx, cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.08, [
    [0, tint(skin, 0.35)],
    [0.55, skin],
    [1, shade(skin, 0.22)],
  ]);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(P.ink, 0.62), Math.max(0.8, r * 0.03));
  // speckle
  ctx.fillStyle = rgba(shade(skin, 0.35), 0.28);
  for (let i = 0; i < 20; i++) {
    const a = (i * 2.399) % TAU;
    const rr2 = r * (0.15 + ((i * 37) % 70) / 100);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2, Math.max(0.5, r * 0.018), 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.35, cy - r * 0.38, r * 0.25, r * 0.1, -0.65, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fill();
  // stem + leaf
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.05, cy - r * 0.93);
  ctx.quadraticCurveTo(cx + r * 0.12, cy - r * 1.14, cx + r * 0.19, cy - r * 1.18);
  ctx.strokeStyle = shade(P.leaf, 0.35);
  ctx.lineWidth = Math.max(1.2, r * 0.055);
  ctx.lineCap = 'round';
  ctx.stroke();
  leaf(
    ctx,
    cx + r * 0.16,
    cy - r * 1.06,
    r * 0.72,
    r * 0.3,
    leafRot,
    P.leaf,
    rgba(P.ink, 0.5),
    rgba(P.ink, 0.28),
  );
  ctx.restore();
}

function apple(ctx, P, kind = 'apple') {
  const G = base(P);
  shadow(ctx, 0, 70, 74, 13, 0.15);
  const skin = G.accent;
  // left whole apple
  ctx.save();
  ctx.translate(-18, 2);
  const g = radial(ctx, -18, -22, 6, 0, 0, 58, [
    [0, tint(skin, 0.42)],
    [0.55, skin],
    [1, shade(skin, 0.25)],
  ]);
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.bezierCurveTo(-10, -52, -48, -46, -48, -4);
  ctx.bezierCurveTo(-48, 32, -24, 49, 0, 50);
  ctx.bezierCurveTo(24, 49, 48, 32, 48, -4);
  ctx.bezierCurveTo(48, -46, 10, -52, 0, -38);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.62), 1.3);
  // blush
  const bg = radial(ctx, 14, 8, 0, 14, 8, 40, [
    [0, rgba(shade(skin, 0.14), 0.6)],
    [1, rgba(shade(skin, 0.14), 0)],
  ]);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(6, 14, 35, 30, 0.2, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-24, -22, 13, 6, -0.6, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.32)';
  ctx.fill();
  // stem
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.quadraticCurveTo(4, -54, 12, -59);
  ctx.strokeStyle = shade(G.leaf, 0.5);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.stroke();
  leaf(ctx, 10, -50, 30, 13, -0.55, G.leaf, rgba(G.ink, 0.45), rgba(G.ink, 0.24));
  ctx.restore();
  if (kind === 'apple') {
    // cut half
    ctx.save();
    ctx.translate(54, 30);
    ctx.rotate(0.12);
    ctx.beginPath();
    ctx.moveTo(-28, -18);
    ctx.bezierCurveTo(-31, 10, -18, 26, 0, 27);
    ctx.bezierCurveTo(18, 26, 31, 10, 28, -18);
    ctx.closePath();
    ctx.fillStyle = tint(G.cream, 0.3);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.55), 1.1);
    ctx.beginPath();
    ctx.ellipse(0, 4, 3.2, 8.5, 0.1, 0, TAU);
    ctx.fillStyle = shade(skin, 0.08);
    ctx.fill();
    for (const [sx, sy] of [
      [-10, -5],
      [10, -5],
      [-7, 14],
      [7, 14],
    ]) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, 2.2, 4.2, 0.3, 0, TAU);
      ctx.fillStyle = G.deep;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, TAU);
    ctx.strokeStyle = rgba(skin, 0.4);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  } else if (kind === 'pear') {
    // replace with pear handled separately
  }
}

function pear(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 76, 66, 12, 0.15);
  ctx.save();
  ctx.translate(-10, 0);
  const skin = G.accent;
  const g = radial(ctx, -16, -10, 4, 10, 8, 68, [
    [0, tint(skin, 0.5)],
    [0.55, skin],
    [1, shade(skin, 0.2)],
  ]);
  ctx.beginPath();
  ctx.moveTo(2, -56);
  ctx.bezierCurveTo(-8, -38, -10, -20, -28, -2);
  ctx.bezierCurveTo(-48, 18, -42, 55, -6, 58);
  ctx.bezierCurveTo(32, 61, 52, 30, 36, 4);
  ctx.bezierCurveTo(20, -20, 16, -38, 14, -56);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.62), 1.3);
  ctx.beginPath();
  ctx.ellipse(-20, 10, 14, 7, -0.7, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fill();
  // blush
  ctx.fillStyle = rgba(shade(skin, 0.18), 0.35);
  ctx.beginPath();
  ctx.ellipse(18, 32, 30, 22, 0.2, 0, TAU);
  ctx.fill();
  // stem
  ctx.beginPath();
  ctx.moveTo(6, -55);
  ctx.quadraticCurveTo(10, -68, 19, -71);
  ctx.strokeStyle = shade(G.leaf, 0.45);
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.stroke();
  leaf(ctx, 16, -66, 27, 12, -0.5, G.leaf, rgba(G.ink, 0.45), rgba(G.ink, 0.24));
  ctx.restore();
  // half pear
  ctx.save();
  ctx.translate(60, 38);
  ctx.rotate(-0.1);
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.bezierCurveTo(-7, -22, -7, -8, -20, 2);
  ctx.bezierCurveTo(-31, 14, -26, 34, -2, 35);
  ctx.bezierCurveTo(23, 36, 31, 16, 22, 2);
  ctx.bezierCurveTo(10, -10, 9, -24, 6, -36);
  ctx.closePath();
  ctx.fillStyle = tint(G.cream, 0.3);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.55), 1);
  ctx.beginPath();
  ctx.ellipse(1, 10, 2.4, 6, 0.1, 0, TAU);
  ctx.fillStyle = shade(skin, 0.1);
  ctx.fill();
  for (const [sx, sy] of [
    [-8, 0],
    [7, 2],
  ]) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, 1.7, 3.3, 0.3, 0, TAU);
    ctx.fillStyle = G.deep;
    ctx.fill();
  }
  ctx.restore();
}

function orange(ctx, P, skin = '#df8b3f', kind = 'orange') {
  const G = base(P);
  shadow(ctx, 0, 74, 72, 12, 0.15);
  wholeRoundFruit(ctx, -24, -4, 47, skin, G, -0.7);
  citrusFace(ctx, 52, 34, 39, skin, kind === 'grapefruit' ? '#e39a86' : kind === 'lemon' ? '#e5c95d' : '#e8a34d', G, kind === 'grapefruit' ? 10 : 9);
  leaf(ctx, -8, -48, 34, 13, -0.55, G.leaf, rgba(G.ink, 0.4), rgba(G.ink, 0.2));
  // little blossoms
  for (const [x, y, r] of [
    [-64, 30, 10],
    [8, 72, 8],
  ]) {
    petalFlower(ctx, x, y, r, G.cream, G.accent, rgba(G.ink, 0.4), 6, 0.4);
  }
}

function berries(ctx, P, kind = 'blueberry') {
  const G = base(P);
  shadow(ctx, 0, 72, 76, 13, 0.14);
  const baseCol = kind === 'blueberry' ? '#4d5f7a' : '#8e3f4d';
  const light = kind === 'blueberry' ? '#8194b0' : '#bb6472';
  // leaves behind
  leaf(ctx, -6, 22, 56, 21, -1.0, G.leaf, G.ink, rgba(G.ink, 0.2));
  leaf(ctx, -4, 28, 48, 18, Math.PI + 0.9, G.leaf2, G.ink, rgba(G.ink, 0.2));
  const pts = [
    [-44, 18, 21],
    [-18, 28, 24],
    [12, 20, 22],
    [38, 28, 19],
    [-30, -12, 20],
    [2, -16, 23],
    [30, -6, 19],
    [-8, 52, 18],
  ];
  for (const [x, y, r] of pts) {
    ctx.save();
    const g = radial(ctx, x - r * 0.4, y - r * 0.4, 1, x, y, r * 1.1, [
      [0, tint(baseCol, 0.4)],
      [0.6, mix(baseCol, light, 0.25)],
      [1, shade(baseCol, 0.22)],
    ]);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.45), 0.8);
    // crown
    ctx.beginPath();
    ctx.arc(x, y - r * 0.2, r * 0.24, 0, TAU);
    ctx.fillStyle = rgba(G.deep, 0.85);
    ctx.fill();
    star(ctx, x, y - r * 0.2, r * 0.17, 5, 0.35, null, 0);
    ctx.strokeStyle = rgba(G.light, 0.65);
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x - r * 0.3, y - r * 0.4, r * 0.27, r * 0.12, -0.7, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fill();
    ctx.restore();
  }
  if (kind === 'blueberry') {
    // cut berry
    ctx.save();
    ctx.translate(60, 56);
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, TAU);
    ctx.fillStyle = tint(G.cream, 0.2);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 0.8);
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(Math.cos((i * TAU) / 5) * 6.5, Math.sin((i * TAU) / 5) * 6.5, 3.2, 0, TAU);
      ctx.fillStyle = kind === 'blueberry' ? '#66728a' : '#a54e5d';
      ctx.fill();
    }
    ctx.restore();
  }
}

function mango(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 74, 72, 13, 0.14);
  const skin = G.accent;
  ctx.save();
  ctx.translate(-18, 2);
  ctx.rotate(-0.32);
  const g = radial(ctx, -28, -32, 4, 0, 0, 68, [
    [0, tint(skin, 0.42)],
    [0.5, skin],
    [1, shade(skin, 0.2)],
  ]);
  ctx.beginPath();
  ctx.ellipse(0, 0, 40, 57, 0, 0, TAU);
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.5), 1.2);
  const blush = radial(ctx, 18, -12, 0, 18, -12, 38, [
    [0, rgba('#c64d39', 0.5)],
    [1, rgba('#c64d39', 0)],
  ]);
  ctx.fillStyle = blush;
  ctx.beginPath();
  ctx.ellipse(16, 12, 30, 26, 0.2, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-14, -30, 10, 20, 0.2, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.strokeStyle = shade(G.leaf, 0.3);
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.lineTo(-6, -65);
  ctx.stroke();
  ctx.restore();
  leaf(ctx, -16, -58, 30, 11, -0.6, G.leaf, rgba(G.ink, 0.4), rgba(G.ink, 0.2));
  // cut cheek
  ctx.save();
  ctx.translate(58, 36);
  ctx.rotate(0.22);
  ctx.beginPath();
  ctx.ellipse(0, 0, 31, 38, 0, 0, TAU);
  ctx.fillStyle = tint(G.accent2, 0.1);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.5), 1);
  ctx.beginPath();
  ctx.ellipse(0, 4, 22, 29, 0, 0, TAU);
  ctx.fillStyle = G.accent2;
  ctx.fill();
  ctx.strokeStyle = rgba(G.ink, 0.25);
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 8 - 3, -27);
    ctx.lineTo(i * 8 + 2, 33);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(0, -2, 8, 13, 0, 0, TAU);
  ctx.fillStyle = shade(skin, 0.1);
  ctx.fill();
  ctx.restore();
}

function pineapple(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 80, 58, 12, 0.14);
  // crown
  for (let i = 0; i < 7; i++) {
    const a = -1.9 + i * 0.28;
    leaf(ctx, 0, 34, 34 + (i % 3) * 6, 6.5, a, i % 2 ? G.leaf : G.leaf2, rgba(G.ink, 0.35));
  }
  // body
  const g = gradient(ctx, -30, 0, 30, 20, [
    [0, tint(G.accent, 0.35)],
    [0.5, G.accent],
    [1, shade(G.accent, 0.2)],
  ]);
  ctx.beginPath();
  ctx.ellipse(0, 40, 38, 52, 0, 0, TAU);
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.5), 1.2);
  // diamond pattern
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 40, 37, 51, 0, 0, TAU);
  ctx.clip();
  ctx.strokeStyle = rgba(shade(G.accent, 0.45), 0.65);
  ctx.lineWidth = 1.1;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 13 - 60, -20);
    ctx.lineTo(i * 13 + 60, 105);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i * 13 + 60, -20);
    ctx.lineTo(i * 13 - 60, 105);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (let i = -3; i <= 3; i++) {
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.arc(i * 13 + (j % 2) * 6.5, 10 + j * 20, 3, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
  leaf(ctx, 0, 30, 30, 12, -1.15, G.leaf, rgba(G.ink, 0.4));
  leaf(ctx, 0, 30, 30, 12, -1.95, G.leaf2, rgba(G.ink, 0.4));
  // cut wedge
  ctx.save();
  ctx.translate(52, 48);
  ctx.rotate(0.2);
  ctx.beginPath();
  ctx.moveTo(-25, -20);
  ctx.quadraticCurveTo(0, -30, 25, -20);
  ctx.lineTo(18, 30);
  ctx.quadraticCurveTo(0, 38, -18, 30);
  ctx.closePath();
  ctx.fillStyle = G.accent2;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.4), 0.9);
  ctx.beginPath();
  ctx.ellipse(0, -19, 24, 8, 0, 0, TAU);
  ctx.fillStyle = shade(G.accent2, 0.1);
  ctx.fill();
  ctx.restore();
}

function tomato(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 72, 78, 13, 0.14);
  const skin = G.accent;
  // vine
  ctx.strokeStyle = G.leaf;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-62, 32);
  ctx.quadraticCurveTo(-42, -34, -4, -56);
  ctx.quadraticCurveTo(38, -58, 62, 6);
  ctx.stroke();
  for (const [x, y, r] of [
    [-40, 20, 34],
    [32, 24, 31],
    [-2, -24, 38],
  ]) {
    wholeRoundFruitTomato(ctx, x, y, r, skin, G);
  }
  for (const [x, y, r] of [
    [-40, 20, 10],
    [32, 24, 9],
    [-2, -24, 11],
  ]) {
    calyx(ctx, x, y - r * 0.78, 9, G.leaf, G.ink);
  }
  // cut tomato
  ctx.save();
  ctx.translate(58, 54);
  ctx.rotate(-0.15);
  ctx.beginPath();
  ctx.arc(0, 0, 23, 0, TAU);
  ctx.fillStyle = shade(skin, 0.12);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 0.8);
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, TAU);
  ctx.fillStyle = tint(G.accent2 || '#d97a4a', 0.25);
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + 0.12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 17, a, a + 0.72);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? tint(G.accent2 || '#d97a4a', 0.45) : G.accent2 || '#d97a4a';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, TAU);
  ctx.fillStyle = tint(G.cream, 0.3);
  ctx.fill();
  ctx.restore();
  leaf(ctx, -70, 30, 30, 11, -0.4, G.leaf, G.ink);
  leaf(ctx, 52, -30, 26, 9, 0.7, G.leaf2, G.ink);
}

function wholeRoundFruitTomato(ctx, cx, cy, r, skin, G) {
  const g = radial(ctx, cx - r * 0.35, cy - r * 0.4, 2, cx, cy, r * 1.1, [
    [0, tint(skin, 0.35)],
    [0.55, skin],
    [1, shade(skin, 0.22)],
  ]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * 0.94, 0, 0, TAU);
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.45), 1);
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.32, cy - r * 0.36, r * 0.24, r * 0.1, -0.6, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fill();
}

function calyx(ctx, x, y, size, fill, ink) {
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * TAU) / 5;
    leaf(ctx, x, y, size, 3.4, a - 0.15, fill, rgba(ink, 0.45));
  }
  ctx.beginPath();
  ctx.arc(x, y, 2.2, 0, TAU);
  ctx.fillStyle = shade(fill, 0.25);
  ctx.fill();
}

function pepper(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 70, 72, 12, 0.14);
  for (const [x, y, rot, sc, col] of [
    [-30, 10, -0.35, 1, G.accent],
    [22, 22, 0.35, 0.9, G.accent2],
    [0, -14, -0.05, 1.05, G.accent],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(sc, sc);
    const g = gradient(ctx, -18, 0, 18, 30, [
      [0, tint(col, 0.3)],
      [0.5, col],
      [1, shade(col, 0.28)],
    ]);
    ctx.beginPath();
    ctx.moveTo(-16, -38);
    ctx.bezierCurveTo(-34, -4, -18, 48, 2, 50);
    ctx.bezierCurveTo(16, 48, 22, 6, 8, -38);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.5), 1);
    ctx.beginPath();
    ctx.ellipse(-8, 4, 5, 26, 0.1, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fill();
    // stem
    ctx.beginPath();
    ctx.moveTo(-2, -37);
    ctx.quadraticCurveTo(0, -50, 8, -54);
    ctx.strokeStyle = G.leaf;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }
  leaf(ctx, -58, 44, 26, 10, -0.4, G.leaf, G.ink);
  leaf(ctx, 52, 46, 23, 9, Math.PI + 0.4, G.leaf2, G.ink);
}

function cucumber(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 66, 76, 12, 0.14);
  // whole cucumber diagonal
  ctx.save();
  ctx.translate(-6, 4);
  ctx.rotate(-0.55);
  const g = gradient(ctx, -50, 0, 50, 0, [
    [0, shade(G.leaf, 0.15)],
    [0.45, G.leaf],
    [0.75, G.leaf2],
    [1, shade(G.leaf, 0.2)],
  ]);
  ctx.beginPath();
  ctx.ellipse(0, 0, 57, 18, 0, 0, TAU);
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.5), 1);
  ctx.strokeStyle = rgba(tint(G.leaf2, 0.4), 0.5);
  ctx.lineWidth = 1.2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(-48, i * 6);
    ctx.quadraticCurveTo(0, i * 8, 48, i * 6);
    ctx.stroke();
  }
  ctx.fillStyle = rgba(G.leaf2, 0.6);
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.arc(-42 + i * 6.5, Math.sin(i * 2.1) * 8, 1.1, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  // slice
  ctx.save();
  ctx.translate(52, 34);
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, TAU);
  ctx.fillStyle = shade(G.leaf, 0.1);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 29, 0, TAU);
  ctx.fillStyle = tint(G.leaf2, 0.55);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.3), 0.7);
  ctx.strokeStyle = rgba(G.ink, 0.25);
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, 10 + i * 7, 0, TAU);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + 0.2;
    ctx.save();
    ctx.translate(Math.cos(a) * 12, Math.sin(a) * 12);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.1, 2, 0, 0, TAU);
    ctx.fillStyle = tint(G.cream, 0.45);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // mint
  sprig(ctx, 'mint', 62, 40, 0.55, 0.5, G, -1);
}

function coconut(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 66, 70, 12, 0.14);
  // half shell
  ctx.save();
  ctx.translate(-18, 8);
  ctx.beginPath();
  ctx.arc(0, 0, 46, Math.PI, TAU);
  ctx.closePath();
  ctx.fillStyle = shade(G.deep, 0.18);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.6), 1.2);
  // husk texture
  ctx.strokeStyle = rgba(G.ink, 0.35);
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, 44, Math.PI + i * 0.22, Math.PI + i * 0.22 + 0.18);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(0, 4, 38, 15, 0, 0, TAU);
  ctx.fillStyle = tint(G.cream, 0.45);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.4), 0.8);
  ctx.beginPath();
  ctx.ellipse(0, 6, 25, 8, 0, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fill();
  ctx.restore();
  // milk pour
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(24, -18);
  ctx.bezierCurveTo(30, -40, 50, -30, 54, -10);
  ctx.bezierCurveTo(58, 8, 48, 26, 44, 38);
  ctx.lineTo(32, 38);
  ctx.bezierCurveTo(34, 20, 30, 0, 24, -18);
  ctx.closePath();
  ctx.fillStyle = tint(G.cream, 0.55);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 0.8);
  ctx.beginPath();
  ctx.arc(66, 50, 13, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(80, 55, 6, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fill();
  ctx.restore();
  leaf(ctx, 42, -38, 34, 12, 0.55, G.leaf, G.ink);
}

/* ------------------------------------------------------------------ */
/* coffee / tea                                                        */
/* ------------------------------------------------------------------ */

function coffee(ctx, P, kind = 'cup') {
  const G = base(P);
  shadow(ctx, 0, 64, 70, 11, 0.16);
  if (kind === 'iced') {
    // tall glass
    ctx.save();
    ctx.translate(-14, 0);
    ctx.beginPath();
    ctx.moveTo(-25, -48);
    ctx.lineTo(-19, 53);
    ctx.quadraticCurveTo(0, 60, 19, 53);
    ctx.lineTo(25, -48);
    ctx.closePath();
    ctx.fillStyle = rgba(G.cream, 0.22);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.45), 1.1);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = G.accent2;
    ctx.fillRect(-26, -10, 52, 64);
    // ice
    for (const [x, y, s, r] of [
      [-10, -24, 7, 0.3],
      [7, -8, 6, -0.4],
      [-6, 12, 6.5, 0.2],
      [8, 28, 5.5, 0.6],
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(r);
      fillRR(ctx, -s, -s, s * 2, s * 2, 2.2, rgba(G.cream, 0.32));
      strokeRR(ctx, -s, -s, s * 2, s * 2, 2.2, rgba(G.cream, 0.45), 0.7);
      ctx.restore();
    }
    ctx.restore();
    // straw
    line(ctx, 8, -62, 14, -40, G.accent, 3.2, 'round');
    ctx.restore();
    // beans
    for (const [x, y, r] of [
      [46, 44, 8],
      [60, 32, 7],
    ]) coffeeBean(ctx, x, y, r, -0.4, G);
  } else if (kind === 'tea') {
    // glass cup with amber tea
    ctx.save();
    ctx.translate(-8, 0);
    ctx.beginPath();
    ctx.moveTo(-35, -20);
    ctx.quadraticCurveTo(-30, 46, 0, 48);
    ctx.quadraticCurveTo(30, 46, 35, -20);
    ctx.closePath();
    ctx.fillStyle = rgba(G.cream, 0.16);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.45), 1.1);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = rgba(G.accent, 0.82);
    ctx.fillRect(-40, 2, 80, 55);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(-34, 2, 8, 55);
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(0, -20, 35, 9, 0, 0, TAU);
    ctx.strokeStyle = rgba(G.ink, 0.5);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // tea bag string
    line(ctx, 6, -18, 30, -56, rgba(G.ink, 0.45), 0.7);
    fillRR(ctx, 26, -64, 17, 14, 1.5, G.cream);
    strokeRR(ctx, 26, -64, 17, 14, 1.5, rgba(G.ink, 0.4), 0.6);
    drawText(ctx, 'TEA', 34.5, -55, {
      size: 4.2,
      family: 'Inter',
      weight: 700,
      color: rgba(G.ink, 0.75),
      align: 'center',
      tracking: 0.25,
    });
    // lemon
    citrusFace(ctx, 58, 34, 19, '#d9b241', '#e7cd75', G, 8);
    // leaves
    sprig(ctx, 'mint', -52, 18, 0.62, -0.25, G, -1);
    ctx.restore();
  } else if (kind === 'beans') {
    // scoop of beans
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 30, 54, 34, 0, 0, TAU);
    ctx.fillStyle = G.deep;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 1);
    for (const [x, y, r, rot] of [
      [-32, 18, 10, -0.5],
      [-12, 24, 11, 0.2],
      [10, 18, 10, 0.7],
      [30, 26, 9, -0.2],
      [-22, 2, 9, 0.4],
      [2, 4, 11, -0.5],
      [24, 4, 9, 0.15],
      [-6, -16, 10, 0.5],
      [18, -16, 8, -0.5],
    ]) {
      coffeeBean(ctx, x, y, r, rot, G);
    }
    // wooden scoop handle
    line(ctx, 20, 10, 68, -42, G.accent2, 9, 'round');
    line(ctx, 20, 10, 68, -42, rgba(G.ink, 0.25), 1, 'round');
    ctx.restore();
  } else {
    // cup + saucer
    ctx.save();
    ctx.translate(-8, 0);
    // saucer
    ctx.beginPath();
    ctx.ellipse(0, 38, 62, 14, 0, 0, TAU);
    ctx.fillStyle = G.cream;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.45), 1);
    ctx.beginPath();
    ctx.ellipse(0, 38, 46, 9, 0, 0, TAU);
    ctx.strokeStyle = rgba(G.ink, 0.22);
    ctx.lineWidth = 0.7;
    ctx.stroke();
    // handle
    ctx.beginPath();
    ctx.arc(44, 10, 17, -1.1, 1.6);
    ctx.strokeStyle = G.cream;
    ctx.lineWidth = 8;
    ctx.stroke();
    out(ctx, rgba(G.ink, 0.4), 1);
    // body
    ctx.beginPath();
    ctx.moveTo(-44, -16);
    ctx.quadraticCurveTo(-38, 30, -26, 34);
    ctx.quadraticCurveTo(0, 44, 28, 34);
    ctx.quadraticCurveTo(40, 28, 44, -16);
    ctx.closePath();
    const g = gradient(ctx, -40, 0, 40, 0, [
      [0, tint(G.cream, 0.12)],
      [0.5, G.cream],
      [1, shade(G.cream, 0.12)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.5), 1.2);
    // rim + coffee
    ctx.beginPath();
    ctx.ellipse(0, -16, 44, 11, 0, 0, TAU);
    ctx.fillStyle = shade(G.cream, 0.04);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 0.8);
    ctx.beginPath();
    ctx.ellipse(0, -15, 38, 8.5, 0, 0, TAU);
    const cg = radial(ctx, -8, -18, 2, 0, -15, 38, [
      [0, tint(G.accent2, 0.2)],
      [0.6, G.accent2],
      [1, shade(G.accent2, 0.35)],
    ]);
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-12, -18, 12, 3, -0.1, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fill();
    // steam
    ctx.strokeStyle = rgba(G.ink, 0.3);
    ctx.lineWidth = 1.4;
    for (const dx of [-18, 0, 18]) {
      ctx.beginPath();
      ctx.moveTo(dx, -32);
      ctx.bezierCurveTo(dx - 6, -44, dx + 6, -50, dx, -62);
      ctx.stroke();
    }
    // beans
    for (const [x, y, r, rot] of [
      [48, 38, 8, 0.4],
      [62, 44, 6.5, -0.3],
    ]) {
      coffeeBean(ctx, x, y, r, rot, G);
    }
    ctx.restore();
  }
}

function coffeeBean(ctx, x, y, r, rot, G) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const g = radial(ctx, -r * 0.3, -r * 0.3, 0, 0, 0, r * 1.2, [
    [0, tint(G.accent2, 0.28)],
    [0.6, G.accent2],
    [1, shade(G.accent2, 0.35)],
  ]);
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.72, 0, 0, TAU);
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.55), Math.max(0.5, r * 0.08));
  ctx.beginPath();
  ctx.moveTo(-r * 0.75, 0);
  ctx.bezierCurveTo(-r * 0.2, r * 0.5, r * 0.2, -r * 0.5, r * 0.75, 0);
  ctx.strokeStyle = rgba(G.ink, 0.65);
  ctx.lineWidth = Math.max(0.6, r * 0.09);
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* cherries, beans, trail mix, sugar, vanilla, baking powder            */
/* ------------------------------------------------------------------ */

function cherryScene(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 62, 64, 11, 0.15);
  const skin = G.accent;
  // stems
  ctx.strokeStyle = G.leaf;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (const [x, y, sx, sy] of [
    [-34, 12, -6, -54],
    [10, 22, -4, -54],
    [42, 8, -2, -52],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, y - 8);
    ctx.quadraticCurveTo(x + sx * 0.35, y + sy * 0.6, 0, -58);
    ctx.stroke();
  }
  // leaf
  leaf(ctx, -4, -56, 30, 12, -0.55, G.leaf, rgba(G.ink, 0.4), rgba(G.ink, 0.2));
  leaf(ctx, -4, -56, 24, 10, Math.PI + 0.5, G.leaf2, rgba(G.ink, 0.4));
  // cherries
  for (const [x, y, r, rot] of [
    [-36, 20, 24, -0.2],
    [18, 30, 22, 0.1],
    [48, 6, 20, 0.25],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const g = radial(ctx, -r * 0.4, -r * 0.45, 2, 0, 0, r * 1.2, [
      [0, tint(skin, 0.45)],
      [0.55, skin],
      [1, shade(skin, 0.35)],
    ]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.5), 1);
    // dimple
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.72, r * 0.22, r * 0.1, 0, 0, TAU);
    ctx.fillStyle = rgba(shade(skin, 0.35), 0.65);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-r * 0.33, -r * 0.36, r * 0.24, r * 0.1, -0.65, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fill();
    ctx.restore();
  }
  petalFlower(ctx, 60, 54, 11, G.cream, G.accent2, rgba(G.ink, 0.3), 5, 0.3);
}

function chickpeaScene(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 68, 66, 11, 0.14);
  const b = bowl(ctx, P, 0, 20, 58, 12, 38, G.cream);
  ctx.beginPath();
  ctx.ellipse(0, 16, 46, 21, 0, 0, TAU);
  ctx.fillStyle = G.accent;
  ctx.fill();
  for (let i = 0; i < 46; i++) {
    const a = (i * 2.399) % TAU;
    const rr2 = 41 * Math.sqrt((i % 23) / 23);
    const x = Math.cos(a) * rr2;
    const y = 14 + Math.sin(a) * rr2 * 0.42;
    const r = 3.6 + (i % 3) * 0.7;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    const g = radial(ctx, x - r * 0.3, y - r * 0.3, 0, x, y, r * 1.2, [
      [0, tint(G.accent, 0.45)],
      [1, shade(G.accent, 0.14)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.25), 0.35);
    ctx.beginPath();
    ctx.arc(x - r * 0.2, y - r * 0.25, r * 0.25, 0, TAU);
    ctx.fillStyle = rgba('#fff8e8', 0.4);
    ctx.fill();
  }
  sprig(ctx, 'mint', 48, 38, 0.7, 0.4, G, 1);
}

function trailMix(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 64, 66, 11, 0.14);
  // linen pouch
  ctx.save();
  ctx.translate(0, 24);
  ctx.beginPath();
  ctx.moveTo(-50, -18);
  ctx.quadraticCurveTo(-58, 36, -46, 44);
  ctx.lineTo(46, 44);
  ctx.quadraticCurveTo(58, 36, 50, -18);
  ctx.closePath();
  ctx.fillStyle = tint(G.cream, 0.1);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 1);
  // fold
  ctx.beginPath();
  ctx.moveTo(-50, -18);
  ctx.quadraticCurveTo(0, -34, 50, -18);
  ctx.quadraticCurveTo(0, -6, -50, -18);
  ctx.fillStyle = tint(G.cream, 0.3);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.3), 0.8);
  ctx.restore();
  // pile above pouch
  ctx.beginPath();
  ctx.ellipse(0, 12, 52, 26, 0, 0, TAU);
  ctx.fillStyle = shade(G.accent, 0.05);
  ctx.fill();
  // almonds
  for (const [x, y, rot] of [
    [-34, 10, -0.5],
    [-12, 4, 0.2],
    [16, 8, 0.6],
    [36, 16, -0.2],
    [-26, 28, 0.4],
    [10, 26, -0.6],
    [40, 2, 0.1],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.5, 11, 0, 0, TAU);
    const g = gradient(ctx, -6, -10, 5, 10, [
      [0, tint(G.accent, 0.5)],
      [1, shade(G.accent, 0.18)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.35), 0.5);
    ctx.beginPath();
    ctx.moveTo(-4, -7);
    ctx.quadraticCurveTo(0, 0, 3, 8);
    ctx.strokeStyle = rgba(G.ink, 0.2);
    ctx.lineWidth = 0.5;
    ctx.stroke();
    ctx.restore();
  }
  // cranberries
  for (const [x, y, r] of [
    [-46, 22, 5],
    [28, 28, 4.5],
    [-4, 24, 4],
    [48, 30, 4],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = '#8F3D42';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 1.5, y - 1.5, 1.5, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fill();
  }
  // pumpkin seeds
  for (const [x, y, rot] of [
    [-20, 18, 0.3],
    [22, 16, -0.4],
    [-40, 2, 0.8],
    [4, 34, 0.1],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.2, 2.4, 0, 0, TAU);
    ctx.fillStyle = '#6E7E4F';
    ctx.fill();
    out(ctx, rgba(G.ink, 0.3), 0.4);
    ctx.restore();
  }
  sprig(ctx, 'mint', -58, 2, 0.55, -0.4, G, 1);
}

function sugarScene(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 64, 64, 11, 0.14);
  // bowl
  const b = bowl(ctx, P, -8, 24, 54, 11, 32, G.cream);
  ctx.beginPath();
  ctx.ellipse(-8, 20, 42, 16, 0, 0, TAU);
  ctx.fillStyle = tint(G.accent, 0.35);
  ctx.fill();
  // cubes
  for (let i = 0; i < 6; i++) {
    const x = -34 + (i % 3) * 22;
    const y = 10 - Math.floor(i / 3) * 17 - (i % 2) * 3;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i - 2) * 0.08);
    fillRR(ctx, -8, -8, 16, 16, 1.5, tint(G.cream, 0.4));
    strokeRR(ctx, -8, -8, 16, 16, 1.5, rgba(G.ink, 0.25), 0.6);
    line(ctx, -8, -2, 8, -2, rgba(G.ink, 0.1), 0.5);
    line(ctx, -8, 4, 8, 4, rgba(G.ink, 0.1), 0.5);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(-6, -6, 5, 5);
    ctx.restore();
  }
  // crystals
  for (let i = 0; i < 20; i++) {
    const x = 16 + Math.cos(i * 2.3) * 34;
    const y = 48 + Math.sin(i * 1.7) * 10;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(i * 0.5);
    ctx.fillStyle = rgba(tint(G.cream, 0.5), 0.8);
    ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
  }
  // spoon
  ctx.save();
  ctx.translate(44, -16);
  ctx.rotate(0.6);
  line(ctx, 0, 0, 34, -42, G.accent2, 4, 'round');
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 12, 0, 0, TAU);
  ctx.fillStyle = G.accent2;
  ctx.fill();
  ctx.restore();
  // cane
  leaf(ctx, -50, -24, 26, 8, -0.7, G.leaf, G.ink);
}

function vanillaScene(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 62, 60, 10, 0.14);
  // pods
  for (const [x, y, rot, len] of [
    [-34, 14, -0.45, 88],
    [4, 20, -0.2, 95],
    [34, 8, 0.5, 78],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-6, -len * 0.4, 6, -len * 0.75, 0, -len);
    ctx.strokeStyle = shade(G.accent2, 0.45);
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#4a2c1b';
    ctx.lineWidth = 4.2;
    ctx.stroke();
    ctx.strokeStyle = rgba('#c18e57', 0.55);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
  // orchid
  petalFlower(ctx, 42, -42, 27, G.cream, G.accent, rgba(G.ink, 0.3), 6, 0.2);
  petalFlower(ctx, 42, -42, 15, tint(G.accent, 0.35), G.cream, rgba(G.ink, 0.2), 5, 0.8);
  leaf(ctx, -44, 30, 34, 12, -0.3, G.leaf, G.ink);
  // dropper bottle
  ctx.save();
  ctx.translate(-54, 32);
  fillRR(ctx, -12, -20, 24, 34, 4, G.accent);
  fillRR(ctx, -6, -32, 12, 14, 2, G.ink);
  ctx.restore();
}

function powderScene(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 66, 60, 10, 0.14);
  // tin
  const x = -18;
  ctx.save();
  ctx.translate(x, 6);
  fillRR(ctx, -32, -44, 64, 84, 5, G.cream);
  strokeRR(ctx, -32, -44, 64, 84, 5, rgba(G.ink, 0.4), 1);
  ctx.beginPath();
  ctx.ellipse(0, -44, 32, 7, 0, 0, TAU);
  ctx.fillStyle = tint(G.cream, 0.25);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 0.7);
  ctx.beginPath();
  ctx.ellipse(0, 40, 32, 7, 0, 0, TAU);
  ctx.fillStyle = shade(G.cream, 0.12);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 0.7);
  fillRR(ctx, -32, -22, 64, 42, 2, G.accent);
  ctx.strokeStyle = rgba(G.accent2, 0.7);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, TAU);
  ctx.stroke();
  drawText(ctx, 'BAKE', 0, 3, {
    size: 6,
    family: 'Fraunces',
    weight: 800,
    color: G.ink,
    align: 'center',
    tracking: 0.4,
  });
  ctx.restore();
  // spoon
  ctx.save();
  ctx.translate(36, -22);
  ctx.rotate(0.55);
  line(ctx, 0, 0, 32, 40, G.accent2, 4, 'round');
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 7, 0, 0, TAU);
  ctx.fillStyle = G.accent2;
  ctx.fill();
  // powder mound
  ctx.beginPath();
  ctx.ellipse(0, -2, 8, 4, 0, 0, TAU);
  ctx.fillStyle = '#FDF9EE';
  ctx.fill();
  ctx.restore();
  // grains
  for (let i = 0; i < 18; i++) {
    const a = (i * 2.3) % TAU;
    const rr2 = 34 + (i % 6) * 7;
    ctx.beginPath();
    ctx.arc(20 + Math.cos(a) * rr2, 50 + Math.sin(a) * rr2 * 0.35, 0.9, 0, TAU);
    ctx.fillStyle = rgba(G.cream, 0.6);
    ctx.fill();
  }
  sprig(ctx, 'wheat', -50, 38, 0.5, 0.3, G, 1);
}

/* ------------------------------------------------------------------ */
/* pasta, rice, grain bowls                                            */
/* ------------------------------------------------------------------ */

function bowl(ctx, P, x = 0, y = 24, rx = 62, ry = 12, depth = 36, fill = null) {
  const G = base(P);
  const col = fill || G.cream;
  const g = gradient(ctx, x - rx, y, x + rx, y + depth, [
    [0, tint(col, 0.1)],
    [0.5, col],
    [1, shade(col, 0.14)],
  ]);
  ctx.beginPath();
  ctx.moveTo(x - rx, y);
  ctx.quadraticCurveTo(x - rx + 3, y + depth, x, y + depth + 4);
  ctx.quadraticCurveTo(x + rx - 3, y + depth, x + rx, y);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.5), 1.1);
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = shade(col, 0.05);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.4), 0.8);
  ctx.beginPath();
  ctx.ellipse(x, y + 1, rx * 0.86, ry * 0.78, 0, 0, TAU);
  ctx.fillStyle = G.deep;
  ctx.fill();
  return { x, y, rx, ry };
}

function pastaScene(ctx, P, kind) {
  const G = base(P);
  shadow(ctx, 0, 82, 76, 12, 0.14);
  if (kind === 'lasagna') {
    // stacked sheets
    for (let i = 0; i < 4; i++) {
      const y = 42 - i * 16;
      ctx.save();
      ctx.translate(-12 + i * 2, y);
      ctx.rotate(-0.05 + i * 0.015);
      ctx.beginPath();
      ctx.moveTo(-58, -7);
      ctx.quadraticCurveTo(-30, -12, 0, -8);
      ctx.quadraticCurveTo(30, -4, 56, -10);
      ctx.lineTo(58, 2);
      ctx.quadraticCurveTo(20, 8, -52, 3);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? G.accent : G.cream;
      ctx.fill();
      out(ctx, rgba(G.ink, 0.4), 0.9);
      if (i % 2) {
        ctx.beginPath();
        ctx.ellipse(-14, 0, 16, 3, 0, 0, TAU);
        ctx.fillStyle = rgba(G.cream, 0.45);
        ctx.fill();
      }
      ctx.restore();
    }
    // sauce + basil on top
    ctx.beginPath();
    ctx.ellipse(-6, -24, 44, 8, 0, 0, TAU);
    ctx.fillStyle = G.accent2;
    ctx.fill();
    leaf(ctx, 12, -30, 24, 10, -0.7, G.leaf, rgba(G.ink, 0.4));
    leaf(ctx, 26, -27, 20, 8, 0.2, G.leaf2, rgba(G.ink, 0.4));
    return;
  }
  if (kind === 'noodles') {
    // nest of noodles
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      const a = -1.2 + i * 0.09;
      ctx.strokeStyle = i % 3 === 0 ? shade(G.accent, 0.12) : G.accent;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.moveTo(-44 + i * 3, 12);
      ctx.bezierCurveTo(-60, -20, -24, -44, 0, -34);
      ctx.bezierCurveTo(28, -22, 52, 4, 34, 22);
      ctx.bezierCurveTo(18, 36, -12, 28, -22, 12);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.strokeStyle = rgba(tint(G.accent, 0.45), 0.5);
      ctx.lineWidth = 1;
      ctx.moveTo(-42 + i * 16, 8);
      ctx.bezierCurveTo(-34 + i * 14, -22, -6 + i * 8, -30, 10 + i * 6, -20);
      ctx.stroke();
    }
    // egg yolk
    ctx.beginPath();
    ctx.arc(34, -12, 13, 0, TAU);
    ctx.fillStyle = G.accent2;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(31, -16, 4, 2.5, -0.5, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fill();
    return;
  }
  // bowl base
  const b = bowl(ctx, P, 0, 32, 63, 12, 30);
  // mound
  ctx.beginPath();
  ctx.ellipse(0, 20, 48, 24, 0, 0, TAU);
  ctx.fillStyle = kind === 'rice' || kind === 'couscous' ? G.cream : G.accent;
  ctx.fill();
  if (kind === 'rigatoni' || kind === 'fusilli' || kind === 'penne') {
    for (let i = 0; i < 9; i++) {
      const x = -42 + (i % 3) * 34 + (i > 5 ? 12 : 0);
      const y = 4 - Math.floor(i / 3) * 16 - (i % 2) * 5;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.8 + (i % 3) * 0.4 + i * 0.05);
      if (kind === 'fusilli') {
        ctx.beginPath();
        for (let j = 0; j <= 8; j++) {
          const t = j / 8;
          ctx.lineTo(-16 + t * 32, Math.sin(t * Math.PI * 4) * 4);
        }
        ctx.strokeStyle = G.accent;
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.strokeStyle = rgba(G.ink, 0.25);
        ctx.lineWidth = 0.7;
        ctx.stroke();
        ctx.strokeStyle = rgba(tint(G.accent, 0.5), 0.8);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        for (let j = 0; j <= 8; j++) {
          const t = j / 8;
          ctx.lineTo(-15 + t * 30, Math.sin(t * Math.PI * 4) * 4 - 1.6);
        }
        ctx.stroke();
      } else {
        fillRR(ctx, -17, -7, 34, 14, 5, G.accent);
        ctx.strokeStyle = rgba(G.ink, 0.4);
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(17, 0, 3.8, 7, 0, 0, TAU);
        ctx.fillStyle = shade(G.accent, 0.35);
        ctx.fill();
        ctx.strokeStyle = rgba(tint(G.accent, 0.4), 0.8);
        ctx.lineWidth = 0.7;
        for (let j = -1; j <= 1; j++) {
          ctx.beginPath();
          ctx.moveTo(-12, j * 3.4);
          ctx.lineTo(12, j * 3.4);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    leaf(ctx, 36, -36, 28, 10, 0.6, G.leaf, rgba(G.ink, 0.4));
    // steam
    ctx.strokeStyle = rgba(G.ink, 0.22);
    ctx.lineWidth = 1.2;
    for (const dx of [-18, 8, 30]) {
      ctx.beginPath();
      ctx.moveTo(dx, -26);
      ctx.bezierCurveTo(dx - 6, -40, dx + 6, -46, dx, -58);
      ctx.stroke();
    }
  } else if (kind === 'rice') {
    // grains
    for (let i = 0; i < 90; i++) {
      const a = (i * 2.399) % TAU;
      const rr2 = 44 * Math.sqrt((i % 45) / 45);
      const x = Math.cos(a) * rr2;
      const y = 16 + Math.sin(a) * rr2 * 0.42;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.7, 1.3, 0, 0, TAU);
      ctx.fillStyle = i % 5 === 0 ? tint(G.cream, 0.4) : G.cream;
      ctx.fill();
      ctx.strokeStyle = rgba(G.ink, 0.16);
      ctx.lineWidth = 0.3;
      ctx.stroke();
      ctx.restore();
    }
    // wooden rice spoon
    ctx.save();
    ctx.translate(40, 12);
    ctx.rotate(0.55);
    line(ctx, 0, 0, 30, 30, G.accent2, 3.6, 'round');
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 7, 0, 0, TAU);
    ctx.fillStyle = tint(G.accent2, 0.16);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.3), 0.5);
    ctx.restore();
    // a few whole spices
    for (let i = 0; i < 5; i++) {
      const x = -16 + i * 9;
      const y = -18 - (i % 2) * 4;
      ctx.beginPath();
      ctx.ellipse(x, y, 2.6, 1.3, 0.6 + i, 0, TAU);
      ctx.fillStyle = i % 2 ? G.leaf : shade(G.accent2, 0.2);
      ctx.fill();
    }
  } else if (kind === 'couscous') {
    for (let i = 0; i < 160; i++) {
      const a = (i * 2.399) % TAU;
      const rr2 = 44 * Math.sqrt((i % 80) / 80);
      const x = Math.cos(a) * rr2;
      const y = 16 + Math.sin(a) * rr2 * 0.4;
      ctx.beginPath();
      ctx.arc(x, y, 1.65, 0, TAU);
      ctx.fillStyle = i % 4 === 0 ? tint(G.accent, 0.4) : G.accent;
      ctx.fill();
    }
    // fork
    line(ctx, 12, -8, 64, -60, G.accent2, 3, 'round');
    for (let i = -2; i <= 2; i++) {
      line(ctx, 60 + i * 2.6, -55, 64 + i * 2.6, -67, G.accent2, 1.4, 'round');
    }
    leaf(ctx, 34, -24, 24, 8, 0.7, G.leaf, rgba(G.ink, 0.4));
  } else if (kind === 'tortilla') {
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate(-4 + i * 2, 14 - i * 8);
      ctx.rotate(-0.03 + i * 0.01);
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 19, 0, 0, TAU);
      ctx.fillStyle = i % 2 ? tint(G.accent, 0.25) : G.accent;
      ctx.fill();
      out(ctx, rgba(G.ink, 0.35), 0.8);
      ctx.beginPath();
      ctx.ellipse(-8, -2, 12, 4, 0, 0, TAU);
      ctx.fillStyle = rgba(shade(G.accent, 0.15), 0.5);
      ctx.fill();
      ctx.restore();
    }
    // cloth
    ctx.beginPath();
    ctx.moveTo(-62, 20);
    ctx.quadraticCurveTo(0, 50, 62, 20);
    ctx.lineTo(62, 40);
    ctx.quadraticCurveTo(0, 62, -62, 40);
    ctx.closePath();
    ctx.fillStyle = rgba(G.cream, 0.65);
    ctx.fill();
    ctx.strokeStyle = rgba(G.accent2, 0.6);
    ctx.lineWidth = 1;
    for (let i = -58; i < 60; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i, 26 + Math.sin(i) * 4);
      ctx.lineTo(i, 52 + Math.sin(i) * 4);
      ctx.stroke();
    }
  }
}

/* ------------------------------------------------------------------ */
/* snacks                                                              */
/* ------------------------------------------------------------------ */

function chip(ctx, x, y, r, rot, col, P, salt = 0.6) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  const pts = 11;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * TAU;
    const rad = r * (0.8 + 0.2 * Math.sin(i * 2.7 + 0.6));
    const px = Math.cos(a) * rad * 1.02;
    const py = Math.sin(a) * rad * 0.7;
    if (i === 0) ctx.moveTo(px, py);
    else {
      const aM = a - 0.28;
      ctx.quadraticCurveTo(
        Math.cos(aM) * rad * 1.22,
        Math.sin(aM) * rad * 0.92,
        px,
        py,
      );
    }
  }
  ctx.closePath();
  const g = gradient(ctx, -r, -r * 0.4, r, r * 0.4, [
    [0, tint(col, 0.42)],
    [0.45, col],
    [1, shade(col, 0.28)],
  ]);
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(P.ink, 0.38), 0.8);
  // pale fried edge
  ctx.beginPath();
  ctx.arc(-r * 0.05, 0, r * 0.82, 0.55, 2.1);
  ctx.strokeStyle = rgba(tint(col, 0.62), 0.65);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // fold crease
  ctx.beginPath();
  ctx.moveTo(-r * 0.72, r * 0.04);
  ctx.quadraticCurveTo(-r * 0.15, -r * 0.4, r * 0.66, -r * 0.02);
  ctx.strokeStyle = rgba(shade(col, 0.3), 0.38);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.6, -r * 0.18);
  ctx.quadraticCurveTo(-r * 0.1, -r * 0.48, r * 0.55, -r * 0.14);
  ctx.strokeStyle = rgba(tint(col, 0.55), 0.4);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  // salt
  const rng = (n) => ((Math.sin(n * 91.7 + x * 4.1 + y * 2.3) + 1) / 2);
  for (let i = 0; i < 10; i++) {
    const a = rng(i) * TAU;
    const rr2 = rng(i + 20) * r * 0.6;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.66, 0.9, 0, TAU);
    ctx.fillStyle = rgba('#fffdf4', salt);
    ctx.fill();
  }
  ctx.restore();
}

function chipsScene(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 62, 70, 12, 0.14);
  // bowl behind? a simple shadow ellipse
  chip(ctx, -36, 26, 40, -0.35, G.accent, G, 0.8);
  chip(ctx, 34, 30, 37, 0.5, tint(G.accent, 0.12), G, 0.7);
  chip(ctx, -2, -2, 44, 0.1, G.accent, G, 0.9);
  chip(ctx, 56, -24, 30, -0.4, shade(G.accent, 0.1), G, 0.6);
  chip(ctx, -64, -30, 28, 0.7, tint(G.accent, 0.25), G, 0.6);
  chip(ctx, 10, 54, 26, 0.85, shade(G.accent, 0.06), G, 0.55);
  // herb
  leaf(ctx, -30, -42, 30, 8, -0.5, G.leaf, rgba(G.ink, 0.35));
  leaf(ctx, -18, -38, 24, 7, -1.3, G.leaf2, rgba(G.ink, 0.35));
}

function pretzel(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 66, 66, 11, 0.15);
  const path = new Path2D();
  // classic pretzel knot, local coords
  path.moveTo(-55, 22);
  path.bezierCurveTo(-70, -22, -30, -54, -2, -28);
  path.bezierCurveTo(28, -58, 72, -20, 54, 24);
  path.bezierCurveTo(44, 48, 20, 46, 6, 26);
  path.bezierCurveTo(-6, 10, -18, 38, -32, 45);
  path.bezierCurveTo(-46, 50, -58, 38, -55, 22);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = shade(G.accent, 0.28);
  ctx.lineWidth = 23;
  ctx.stroke(path);
  ctx.strokeStyle = G.accent;
  ctx.lineWidth = 18;
  ctx.stroke(path);
  ctx.strokeStyle = rgba(tint(G.accent, 0.45), 0.75);
  ctx.lineWidth = 4;
  ctx.stroke(path);
  // salt
  for (let i = 0; i < 34; i++) {
    const a = Math.sin(i * 12.9898) * 43758.5453;
    const t = a - Math.floor(a);
    const t2 = (Math.sin(i * 78.233) * 12543.21) % 1;
    const px = (t2 < 0 ? -t2 : t2) * 108 - 54;
    const py = t * 100 - 52;
    ctx.beginPath();
    ctx.arc(px, py, 0.9 + (i % 3) * 0.22, 0, TAU);
    ctx.fillStyle = 'rgba(255,253,242,0.8)';
    ctx.fill();
  }
  ctx.restore();
}

function crackers(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 64, 68, 11, 0.13);
  for (let i = 0; i < 3; i++) {
    const x = [-26, 22, -2][i];
    const y = [12, 14, -24][i];
    const r = 35;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i - 1) * 0.12);
    ctx.beginPath();
    const n = 14;
    for (let j = 0; j < n; j++) {
      const a = (j / n) * TAU;
      const rad = r * (j % 2 ? 1 : 0.92);
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (j === 0) ctx.moveTo(px, py);
      else ctx.quadraticCurveTo(Math.cos(a - 0.1) * rad, Math.sin(a - 0.1) * rad, px, py);
    }
    ctx.closePath();
    const g = radial(ctx, -r * 0.3, -r * 0.3, 0, 0, 0, r * 1.2, [
      [0, tint(G.accent, 0.35)],
      [0.6, G.accent],
      [1, shade(G.accent, 0.2)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 0.8);
    // docking holes
    for (const [hx, hy] of [
      [-14, -8],
      [0, 2],
      [14, -8],
      [-6, 16],
      [10, 16],
    ]) {
      ctx.beginPath();
      ctx.arc(hx, hy, 1.5, 0, TAU);
      ctx.fillStyle = rgba(G.ink, 0.4);
      ctx.fill();
    }
    // seeds
    for (let j = 0; j < 10; j++) {
      const a = (j * 2.1) % TAU;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 22, Math.sin(a) * 22, 1.1, 0.6, a, 0, TAU);
      ctx.fillStyle = rgba(G.deep, 0.5);
      ctx.fill();
    }
    ctx.restore();
  }
  sprig(ctx, 'rosemary', 44, 24, 0.7, 0.4, G, 1);
}

function popcorn(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 68, 70, 12, 0.14);
  // paper box
  ctx.save();
  ctx.translate(0, 20);
  ctx.beginPath();
  ctx.moveTo(-46, -20);
  ctx.lineTo(46, -20);
  ctx.lineTo(36, 44);
  ctx.lineTo(-36, 44);
  ctx.closePath();
  ctx.fillStyle = G.cream;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.4), 1);
  for (let i = -3; i <= 3; i++) {
    line(ctx, i * 11, -20, i * 9, 44, rgba(G.accent, 0.7), 5);
  }
  ctx.restore();
  for (let i = 0; i < 15; i++) {
    const a = (i * 2.399) % TAU;
    const rr2 = 12 + (i % 7) * 7;
    const x = Math.cos(a) * rr2;
    const y = -22 + Math.sin(a) * rr2 * 0.5;
    const r = 8 + (i % 3) * 2.5;
    ctx.beginPath();
    for (let j = 0; j < 7; j++) {
      const aa = (j / 7) * TAU;
      const rad = r * (j % 2 ? 0.9 : 1.15);
      const px = x + Math.cos(aa) * rad;
      const py = y + Math.sin(aa) * rad;
      if (j === 0) ctx.moveTo(px, py);
      else ctx.quadraticCurveTo(x + Math.cos(aa - 0.25) * rad * 1.25, y + Math.sin(aa - 0.25) * rad * 1.25, px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i % 3 ? tint(G.cream, 0.25) : G.light;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.28), 0.5);
  }
}

/* ------------------------------------------------------------------ */
/* chocolate / candy                                                   */
/* ------------------------------------------------------------------ */

function chocolateBar(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 58, 68, 12, 0.15);
  ctx.save();
  ctx.translate(-2, -2);
  ctx.rotate(-0.18);
  ctx.scale(1.12, 1.1);
  // wrapper
  ctx.beginPath();
  ctx.moveTo(-58, -42);
  ctx.lineTo(52, -48);
  ctx.lineTo(58, 36);
  ctx.lineTo(-54, 42);
  ctx.closePath();
  ctx.fillStyle = G.accent2;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.5), 1);
  // chocolate exposed
  ctx.beginPath();
  ctx.moveTo(-20, -42);
  ctx.lineTo(52, -48);
  ctx.lineTo(58, 36);
  ctx.lineTo(-16, 40);
  ctx.closePath();
  const g = gradient(ctx, -10, -40, 50, 30, [
    [0, tint(G.accent, 0.2)],
    [0.5, G.accent],
    [1, shade(G.accent, 0.28)],
  ]);
  ctx.fillStyle = g;
  ctx.fill();
  // segments
  ctx.strokeStyle = rgba(shade(G.accent, 0.45), 0.7);
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) {
    const y = -28 + i * 20;
    line(ctx, -14, y, 56, y - 5, rgba(shade(G.accent, 0.45), 0.55), 1.1);
  }
  for (let i = 0; i < 2; i++) {
    const x = 10 + i * 22;
    line(ctx, x, -42, x + 4, 38, rgba(shade(G.accent, 0.45), 0.4), 0.9);
  }
  // bevel
  ctx.beginPath();
  ctx.moveTo(-20, -42);
  ctx.lineTo(52, -48);
  ctx.strokeStyle = rgba(tint(G.accent, 0.5), 0.6);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // wrapper fold highlight
  ctx.beginPath();
  ctx.moveTo(-54, 42);
  ctx.lineTo(-20, -42);
  ctx.strokeStyle = rgba(tint(G.accent2, 0.4), 0.5);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
  // cacao notes
  for (const [x, y, r] of [
    [-58, 40, 5],
    [-48, 48, 4],
    [50, 48, 5],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.4);
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 1.3, 0, 0, TAU);
    ctx.fillStyle = G.accent2;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 0.5);
    ctx.restore();
  }
}

function gummyBear(ctx, x, y, s, col, P, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const g = radial(ctx, -s * 0.3, -s * 0.3, 0, 0, 0, s * 1.8, [
    [0, tint(col, 0.4)],
    [0.6, col],
    [1, shade(col, 0.2)],
  ]);
  ctx.fillStyle = g;
  ctx.beginPath();
  // ears
  ctx.arc(-s * 0.52, -s * 0.6, s * 0.34, 0, TAU);
  ctx.arc(s * 0.52, -s * 0.6, s * 0.34, 0, TAU);
  ctx.fill();
  // head
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.35, s * 0.62, s * 0.56, 0, 0, TAU);
  ctx.fill();
  // body
  ctx.beginPath();
  ctx.ellipse(0, s * 0.45, s * 0.8, s * 0.75, 0, 0, TAU);
  ctx.fill();
  // arms
  ctx.beginPath();
  ctx.ellipse(-s * 0.74, s * 0.3, s * 0.36, s * 0.22, 0.4, 0, TAU);
  ctx.ellipse(s * 0.74, s * 0.3, s * 0.36, s * 0.22, -0.4, 0, TAU);
  ctx.fill();
  // legs
  ctx.beginPath();
  ctx.ellipse(-s * 0.4, s * 1.08, s * 0.3, s * 0.26, 0, 0, TAU);
  ctx.ellipse(s * 0.4, s * 1.08, s * 0.3, s * 0.26, 0, 0, TAU);
  ctx.fill();
  // eyes/nose
  ctx.fillStyle = rgba(P.ink, 0.65);
  ctx.beginPath();
  ctx.arc(-s * 0.2, -s * 0.45, s * 0.055, 0, TAU);
  ctx.arc(s * 0.2, -s * 0.45, s * 0.055, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.23, s * 0.09, s * 0.06, 0, 0, TAU);
  ctx.fill();
  // shine
  ctx.beginPath();
  ctx.ellipse(-s * 0.36, -s * 0.6, s * 0.15, s * 0.08, -0.5, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fill();
  ctx.restore();
}

function gummies(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 64, 66, 11, 0.14);
  // sugar crystals
  for (let i = 0; i < 40; i++) {
    const a = (i * 2.1) % TAU;
    const rr2 = 20 + (i % 9) * 7;
    const x = Math.cos(a) * rr2;
    const y = 24 + Math.sin(a) * rr2 * 0.5;
    ctx.fillStyle = rgba(G.cream, 0.55);
    ctx.fillRect(x, y, 1.2, 1.2);
  }
  gummyBear(ctx, -32, 2, 27, G.accent, G, -0.15);
  gummyBear(ctx, 28, 10, 25, G.accent2, G, 0.2);
  gummyBear(ctx, -6, -26, 22, tint(G.accent, 0.3), G, 0.05);
}

function toffee(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 62, 68, 11, 0.14);
  const shards = [
    [
      [-64, 28],
      [-44, -26],
      [-14, -42],
      [-4, 6],
      [-26, 44],
    ],
    [
      [-6, -10],
      [20, -48],
      [54, -28],
      [42, 18],
      [8, 30],
    ],
    [
      [-38, 18],
      [-10, -18],
      [16, 2],
      [2, 34],
      [-22, 42],
    ],
  ];
  for (let i = 0; i < shards.length; i++) {
    ctx.save();
    ctx.beginPath();
    const s = shards[i];
    ctx.moveTo(s[0][0], s[0][1]);
    for (let j = 1; j < s.length; j++) ctx.lineTo(s[j][0], s[j][1]);
    ctx.closePath();
    const g = gradient(ctx, s[0][0], s[0][1], s[2][0], s[2][1], [
      [0, tint(G.accent, 0.4)],
      [0.5, G.accent],
      [1, shade(G.accent, 0.25)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.45), 0.9);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(s[0][0] + 6, s[0][1] + 4);
    ctx.lineTo(s[1][0] + 4, s[1][1] + 4);
    ctx.lineTo(s[2][0] + 2, s[2][1] + 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // almonds
  for (const [x, y, rot] of [
    [-46, 38, 0.4],
    [30, 30, -0.5],
    [8, -40, 0.2],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 11, 0, 0, TAU);
    ctx.fillStyle = tint(G.cream, 0.2);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 0.6);
    ctx.restore();
  }
}

/* ------------------------------------------------------------------ */
/* fish                                                                */
/* ------------------------------------------------------------------ */

function fishShape(ctx, x, y, s, rot, bodyCol, P, kind = 'fish') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  const g = gradient(ctx, -70, -20, 60, 20, [
    [0, tint(bodyCol, 0.3)],
    [0.5, bodyCol],
    [1, shade(bodyCol, 0.22)],
  ]);
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.bezierCurveTo(-40, -34, 20, -38, 48, -12);
  ctx.lineTo(74, -26);
  ctx.lineTo(68, 0);
  ctx.lineTo(74, 26);
  ctx.lineTo(48, 12);
  ctx.bezierCurveTo(20, 38, -40, 34, -70, 0);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(P.ink, 0.55), 1.2);
  // gill
  ctx.beginPath();
  ctx.moveTo(-48, -20);
  ctx.quadraticCurveTo(-34, 0, -48, 20);
  ctx.strokeStyle = rgba(P.ink, 0.35);
  ctx.lineWidth = 1;
  ctx.stroke();
  // eye
  ctx.beginPath();
  ctx.arc(-58, -4, 3.2, 0, TAU);
  ctx.fillStyle = P.ink;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-59, -5, 1, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fill();
  // scales
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.bezierCurveTo(-40, -34, 20, -38, 48, -12);
  ctx.lineTo(74, -26);
  ctx.lineTo(68, 0);
  ctx.lineTo(74, 26);
  ctx.lineTo(48, 12);
  ctx.bezierCurveTo(20, 38, -40, 34, -70, 0);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = rgba(P.ink, 0.18);
  ctx.lineWidth = 0.7;
  for (let i = -30; i < 45; i += 9) {
    for (let j = -18; j <= 18; j += 9) {
      ctx.beginPath();
      ctx.arc(i + (j % 2) * 4, j, 6, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
  }
  ctx.fillStyle = rgba(tint(bodyCol, 0.45), 0.28);
  ctx.beginPath();
  ctx.ellipse(-18, -20, 35, 7, -0.2, 0, TAU);
  ctx.fill();
  ctx.restore();
  // fins
  ctx.beginPath();
  ctx.moveTo(-10, -30);
  ctx.quadraticCurveTo(2, -54, 22, -30);
  ctx.closePath();
  ctx.fillStyle = shade(bodyCol, 0.12);
  ctx.fill();
  out(ctx, rgba(P.ink, 0.35), 0.7);
  ctx.beginPath();
  ctx.moveTo(-10, 30);
  ctx.quadraticCurveTo(0, 48, 20, 28);
  ctx.closePath();
  ctx.fillStyle = shade(bodyCol, 0.05);
  ctx.fill();
  out(ctx, rgba(P.ink, 0.35), 0.7);
  if (kind === 'salmon') {
    ctx.strokeStyle = rgba(P.accent, 0.8);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-50, 0);
    ctx.lineTo(45, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function fishScene(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 62, 70, 12, 0.14);
  fishShape(ctx, -6, 4, 0.74, -0.12, P.mid || '#87969b', G, 'fish');
  fishShape(ctx, 30, 44, 0.42, 0.35, tint(P.accent, 0.25), G);
  // lemon
  citrusFace(ctx, 62, -28, 22, '#d8ad3f', '#e8ce73', G, 8);
  sprig(ctx, 'dill', -58, 34, 0.8, -0.35, G, 1);
}

function sardineScene(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 58, 68, 11, 0.14);
  // tin
  ctx.save();
  ctx.translate(0, 12);
  ctx.rotate(-0.04);
  fillRR(ctx, -68, -34, 136, 76, 8, shade(G.cream, 0.12));
  strokeRR(ctx, -68, -34, 136, 76, 8, rgba(G.ink, 0.45), 1);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-62, -28, 124, 64, 5);
  ctx.clip();
  ctx.fillStyle = G.deep;
  ctx.fillRect(-62, -28, 124, 64);
  fishShape(ctx, -18, -4, 0.48, 0.06, tint(P.accent, 0.1), G);
  fishShape(ctx, 16, 16, 0.44, -0.08, P.accent, G);
  // oil sheen
  ctx.fillStyle = 'rgba(217,164,65,0.18)';
  ctx.fillRect(-62, -20, 124, 10);
  ctx.restore();
  // lid rolled back
  ctx.beginPath();
  ctx.moveTo(-62, -28);
  ctx.quadraticCurveTo(0, -58, 62, -28);
  ctx.lineTo(62, -34);
  ctx.quadraticCurveTo(0, -64, -62, -34);
  ctx.closePath();
  ctx.fillStyle = tint(G.cream, 0.35);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.3), 0.7);
  ctx.restore();
  citrusFace(ctx, 58, 54, 16, '#d8ad3f', '#e8ce73', G, 8);
}

/* ------------------------------------------------------------------ */
/* dairy                                                               */
/* ------------------------------------------------------------------ */

function milkBottle(ctx, x, y, s, P, col = '#f7f3e6') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const G = base(P);
  // shadow
  shadow(ctx, 0, 70, 48, 9, 0.18);
  // bottle path
  ctx.beginPath();
  ctx.moveTo(-32, -66);
  ctx.lineTo(32, -66);
  ctx.quadraticCurveTo(32, -42, 40, -26);
  ctx.quadraticCurveTo(46, -12, 44, 44);
  ctx.quadraticCurveTo(44, 60, 30, 60);
  ctx.lineTo(-30, 60);
  ctx.quadraticCurveTo(-44, 60, -44, 44);
  ctx.quadraticCurveTo(-46, -12, -40, -26);
  ctx.quadraticCurveTo(-32, -42, -32, -66);
  ctx.closePath();
  const g = gradient(ctx, -40, 0, 44, 0, [
    [0, shade(col, 0.1)],
    [0.35, tint(col, 0.2)],
    [0.65, col],
    [1, shade(col, 0.18)],
  ]);
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 1.2);
  // milk line
  ctx.save();
  ctx.clip();
  ctx.fillStyle = rgba('#ffffff', 0.6);
  ctx.fillRect(-50, -18, 100, 84);
  ctx.fillStyle = G.cream;
  ctx.fillRect(-50, -18, 100, 14);
  // cream top
  ctx.fillStyle = tint('#e8c777', 0.3);
  ctx.fillRect(-50, -34, 100, 18);
  ctx.restore();
  // cap
  fillRR(ctx, -34, -78, 68, 16, 4, G.accent);
  strokeRR(ctx, -34, -78, 68, 16, 4, rgba(G.ink, 0.35), 0.8);
  for (let i = -28; i < 30; i += 7) {
    line(ctx, i, -76, i, -64, rgba(G.ink, 0.15), 1);
  }
  // highlight
  ctx.beginPath();
  ctx.ellipse(-22, 10, 6, 34, 0.02, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fill();
  // label band (minimal)
  ctx.beginPath();
  ctx.ellipse(0, 44, 25, 5, 0, 0, TAU);
  ctx.strokeStyle = rgba(G.ink, 0.18);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

function dairyScene(ctx, P, kind) {
  const G = base(P);
  if (kind === 'milk') {
    shadow(ctx, 0, 74, 70, 12, 0.14);
    milkBottle(ctx, -20, 0, 0.92, G);
    // glass of milk
    ctx.save();
    ctx.translate(52, 22);
    ctx.beginPath();
    ctx.moveTo(-22, -30);
    ctx.lineTo(-17, 34);
    ctx.quadraticCurveTo(0, 40, 17, 34);
    ctx.lineTo(22, -30);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
    out(ctx, rgba(G.ink, 0.3), 0.9);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = tint(G.cream, 0.4);
    ctx.fillRect(-24, -6, 48, 46);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(-24, -6, 48, 7);
    ctx.restore();
    ctx.restore();
    // splash
    ctx.beginPath();
    ctx.moveTo(2, 38);
    ctx.bezierCurveTo(-2, 12, 14, 4, 26, 18);
    ctx.bezierCurveTo(36, 28, 30, 46, 14, 48);
    ctx.closePath();
    ctx.fillStyle = tint(G.cream, 0.55);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.2), 0.6);
    sprig(ctx, 'mint', 62, -40, 0.55, 0.6, G, 1);
  } else if (kind === 'yogurt') {
    shadow(ctx, 0, 68, 66, 11, 0.14);
    // bowl
    const b = bowl(ctx, P, 0, 14, 58, 12, 38, G.cream);
    // swirl
    ctx.beginPath();
    ctx.moveTo(-38, 14);
    ctx.bezierCurveTo(-30, -12, 10, -22, 26, -2);
    ctx.bezierCurveTo(38, 12, 14, 22, 2, 10);
    ctx.bezierCurveTo(-8, 0, 8, -4, 14, 4);
    ctx.strokeStyle = tint(G.cream, 0.55);
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.stroke();
    // berries
    for (const [x, y, r] of [
      [-26, 2, 6],
      [22, 4, 7],
      [2, -8, 6],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = '#7c4354';
      ctx.fill();
      out(ctx, rgba(G.ink, 0.35), 0.5);
    }
    // spoon
    ctx.save();
    ctx.translate(38, -28);
    ctx.rotate(0.7);
    line(ctx, 0, 0, 40, -38, G.accent2, 3.2, 'round');
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 12, 0, 0, TAU);
    ctx.fillStyle = G.accent2;
    ctx.fill();
    ctx.restore();
    sprig(ctx, 'mint', 52, 30, 0.6, 0.4, G, 1);
  } else if (kind === 'butter') {
    shadow(ctx, 0, 62, 64, 11, 0.14);
    // parchment
    ctx.save();
    ctx.translate(0, 24);
    ctx.beginPath();
    ctx.moveTo(-64, 0);
    ctx.lineTo(-48, 34);
    ctx.lineTo(48, 34);
    ctx.lineTo(64, 0);
    ctx.lineTo(36, -14);
    ctx.lineTo(-36, -14);
    ctx.closePath();
    ctx.fillStyle = tint(G.cream, 0.2);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.3), 0.8);
    // block
    ctx.beginPath();
    ctx.moveTo(-44, -36);
    ctx.lineTo(30, -46);
    ctx.lineTo(52, -20);
    ctx.lineTo(52, 6);
    ctx.lineTo(-22, 16);
    ctx.lineTo(-44, -8);
    ctx.closePath();
    const g = gradient(ctx, -40, -40, 40, 20, [
      [0, tint(G.accent, 0.38)],
      [0.5, G.accent],
      [1, shade(G.accent, 0.12)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.35), 0.9);
    // top face
    ctx.beginPath();
    ctx.moveTo(-44, -36);
    ctx.lineTo(30, -46);
    ctx.lineTo(52, -20);
    ctx.lineTo(-22, -10);
    ctx.closePath();
    ctx.fillStyle = tint(G.accent, 0.55);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.25), 0.7);
    // ridges
    for (let i = 0; i < 5; i++) {
      line(ctx, -38 + i * 4, -37, -16 + i * 10, 14, rgba(shade(G.accent, 0.25), 0.35), 0.6);
    }
    // knife
    ctx.save();
    ctx.translate(30, -48);
    ctx.rotate(0.55);
    fillRR(ctx, 0, -5, 50, 10, 4, tint(G.cream, 0.3));
    strokeRR(ctx, 0, -5, 50, 10, 4, rgba(G.ink, 0.3), 0.7);
    fillRR(ctx, -34, -4, 36, 8, 3, G.accent2);
    ctx.restore();
    ctx.restore();
    sprig(ctx, 'dill', -62, 34, 0.6, -0.4, G, 1);
  } else if (kind === 'cheese') {
    shadow(ctx, 0, 60, 66, 11, 0.14);
    ctx.save();
    ctx.translate(-6, 4);
    ctx.rotate(-0.08);
    // wedge top
    ctx.beginPath();
    ctx.moveTo(-54, -20);
    ctx.lineTo(40, -38);
    ctx.lineTo(55, 4);
    ctx.lineTo(-28, 10);
    ctx.closePath();
    const g = gradient(ctx, -50, -30, 40, 10, [
      [0, tint(G.accent, 0.5)],
      [0.6, G.accent],
      [1, shade(G.accent, 0.1)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 1);
    // side
    ctx.beginPath();
    ctx.moveTo(-28, 10);
    ctx.lineTo(55, 4);
    ctx.lineTo(50, 34);
    ctx.lineTo(-24, 38);
    ctx.closePath();
    ctx.fillStyle = shade(G.accent, 0.13);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 0.9);
    // rind
    ctx.beginPath();
    ctx.moveTo(-54, -20);
    ctx.lineTo(-28, 10);
    ctx.lineTo(-24, 38);
    ctx.lineTo(-46, 30);
    ctx.lineTo(-58, -2);
    ctx.closePath();
    ctx.fillStyle = shade(G.accent2 || G.accent, 0.1);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.35), 0.8);
    // holes
    for (const [x, y, r] of [
      [-22, -12, 6],
      [10, -18, 5],
      [24, -2, 4],
      [-10, 4, 3.5],
      [30, 20, 3],
    ]) {
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.8, 0.3, 0, TAU);
      ctx.fillStyle = shade(G.accent, 0.22);
      ctx.fill();
      out(ctx, rgba(G.ink, 0.2), 0.4);
    }
    ctx.restore();
    // cloth
    ctx.beginPath();
    ctx.moveTo(-70, 44);
    ctx.quadraticCurveTo(0, 62, 70, 36);
    ctx.lineTo(70, 52);
    ctx.quadraticCurveTo(0, 76, -70, 60);
    ctx.closePath();
    ctx.fillStyle = rgba(G.cream, 0.5);
    ctx.fill();
    sprig(ctx, 'rosemary', 56, 4, 0.6, -0.3, G, -1);
  }
}

/* ------------------------------------------------------------------ */
/* bottles / jars / household / care                                   */
/* ------------------------------------------------------------------ */

function jar(ctx, x, y, s, P, contents, lid) {
  const G = base(P);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // shadow
  shadow(ctx, 0, 50, 40, 8, 0.18);
  // lid
  fillRR(ctx, -31, -58, 62, 18, 4, lid || G.accent2);
  strokeRR(ctx, -31, -58, 62, 18, 4, rgba(G.ink, 0.35), 0.8);
  for (let i = -27; i < 27; i += 5) line(ctx, i, -56, i, -42, rgba(G.ink, 0.12), 0.7);
  // jar body
  ctx.beginPath();
  ctx.moveTo(-34, -40);
  ctx.quadraticCurveTo(-38, -25, -38, 8);
  ctx.quadraticCurveTo(-38, 44, -26, 48);
  ctx.lineTo(26, 48);
  ctx.quadraticCurveTo(38, 44, 38, 8);
  ctx.quadraticCurveTo(38, -25, 34, -40);
  ctx.closePath();
  ctx.fillStyle = rgba(G.cream, 0.13);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 1);
  // content
  ctx.save();
  ctx.clip();
  ctx.fillStyle = contents || G.deep;
  ctx.fillRect(-40, -18, 80, 68);
  // content texture blobs
  for (let i = 0; i < 12; i++) {
    const xx = -34 + ((i * 37) % 68);
    const yy = -10 + ((i * 53) % 50);
    ctx.beginPath();
    ctx.arc(xx, yy, 4 + (i % 3) * 2, 0, TAU);
    ctx.fillStyle = rgba(shade(contents || G.deep, 0.1), 0.5);
    ctx.fill();
  }
  // glass glints
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(-32, -8, 6, 50);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(26, 0, 4, 40);
  ctx.restore();
  // lid neck rim
  ctx.beginPath();
  ctx.ellipse(0, -40, 28, 4, 0, 0, TAU);
  ctx.strokeStyle = rgba(G.ink, 0.25);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

function pumpBottle(ctx, x, y, s, P, col, labelCol, pumpCol) {
  const G = base(P);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  shadow(ctx, 0, 72, 42, 8, 0.17);
  // body
  ctx.beginPath();
  ctx.moveTo(-28, -44);
  ctx.quadraticCurveTo(-30, -30, -34, -20);
  ctx.quadraticCurveTo(-40, 34, -30, 58);
  ctx.quadraticCurveTo(0, 66, 30, 58);
  ctx.quadraticCurveTo(40, 34, 34, -20);
  ctx.quadraticCurveTo(30, -30, 28, -44);
  ctx.closePath();
  const g = gradient(ctx, -34, 0, 36, 0, [
    [0, shade(col, 0.12)],
    [0.35, tint(col, 0.25)],
    [0.7, col],
    [1, shade(col, 0.2)],
  ]);
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 1);
  // label band
  ctx.save();
  ctx.beginPath();
  ctx.rect(-34, -14, 68, 48);
  ctx.clip();
  ctx.fillStyle = labelCol;
  ctx.fillRect(-36, -14, 72, 48);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(-36, -14, 72, 3);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(0, -14, 33, 5, 0, 0, TAU);
  ctx.strokeStyle = rgba(G.ink, 0.15);
  ctx.lineWidth = 0.7;
  ctx.stroke();
  // neck
  fillRR(ctx, -14, -56, 28, 16, 3, shade(col, 0.08));
  strokeRR(ctx, -14, -56, 28, 16, 3, rgba(G.ink, 0.3), 0.7);
  // pump
  fillRR(ctx, -6, -78, 12, 24, 3, pumpCol || G.ink);
  fillRR(ctx, -28, -86, 42, 10, 4, pumpCol || G.ink);
  strokeRR(ctx, -28, -86, 42, 10, 4, rgba(G.ink, 0.2), 0.5);
  fillRR(ctx, -6, -92, 12, 8, 2, pumpCol || G.ink);
  // highlight
  ctx.beginPath();
  ctx.ellipse(-20, 16, 5, 28, 0, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  ctx.fill();
  // botanical
  sprig(ctx, 'rosemary', 46, 24, 0.6, 0.4, G, 1);
  ctx.restore();
}

function sprayBottle(ctx, P, col = '#cfdccb', liquid = '#b8cfb6') {
  const G = base(P);
  ctx.save();
  ctx.translate(-2, 4);
  ctx.scale(1.08, 1.08);
  shadow(ctx, 0, 72, 46, 8, 0.17);
  // body
  ctx.beginPath();
  ctx.moveTo(-30, -30);
  ctx.lineTo(30, -30);
  ctx.quadraticCurveTo(42, 34, 30, 58);
  ctx.quadraticCurveTo(0, 66, -30, 58);
  ctx.quadraticCurveTo(-42, 34, -30, -30);
  ctx.closePath();
  const g = gradient(ctx, -34, 0, 36, 0, [
    [0, shade(col, 0.14)],
    [0.35, tint(col, 0.3)],
    [0.7, col],
    [1, shade(col, 0.22)],
  ]);
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 1);
  // liquid window
  ctx.save();
  ctx.beginPath();
  ctx.rect(-28, 4, 56, 52);
  ctx.clip();
  ctx.fillStyle = rgba(liquid, 0.8);
  ctx.fillRect(-30, 18, 60, 44);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(-30, 18, 60, 4);
  ctx.restore();
  // trigger head
  ctx.beginPath();
  ctx.moveTo(-16, -30);
  ctx.lineTo(-16, -52);
  ctx.lineTo(-32, -62);
  ctx.lineTo(-18, -70);
  ctx.lineTo(-2, -58);
  ctx.lineTo(22, -60);
  ctx.lineTo(28, -48);
  ctx.lineTo(10, -42);
  ctx.lineTo(10, -30);
  ctx.closePath();
  ctx.fillStyle = G.accent2 || shade(col, 0.2);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.4), 0.9);
  // nozzle
  fillRR(ctx, -38, -68, 12, 5, 2, G.ink);
  // trigger
  ctx.beginPath();
  ctx.moveTo(-4, -50);
  ctx.quadraticCurveTo(8, -42, 6, -30);
  ctx.strokeStyle = shade(col, 0.25);
  ctx.lineWidth = 3;
  ctx.stroke();
  // shine
  ctx.beginPath();
  ctx.ellipse(-18, 24, 6, 28, 0, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fill();
  ctx.restore();
  // spray mist
  ctx.save();
  ctx.strokeStyle = rgba(G.accent, 0.55);
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-62, -78 + i * 5);
    ctx.quadraticCurveTo(-80, -74 + i * 6, -94, -70 + i * 7);
    ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(-58 - i * 5, -66 - (i % 3) * 6, 1.2, 0, TAU);
    ctx.fillStyle = rgba(G.accent, 0.5);
    ctx.fill();
  }
  ctx.restore();
  sprig(ctx, 'mint', 48, 38, 0.7, 0.4, G, 1);
}

function jug(ctx, P, col, labelCol) {
  const G = base(P);
  ctx.save();
  shadow(ctx, 0, 72, 48, 8, 0.17);
  const g = gradient(ctx, -40, 0, 40, 0, [
    [0, shade(col, 0.14)],
    [0.35, tint(col, 0.25)],
    [0.7, col],
    [1, shade(col, 0.22)],
  ]);
  ctx.beginPath();
  ctx.moveTo(-36, -55);
  ctx.lineTo(-24, -42);
  ctx.lineTo(-30, -8);
  ctx.quadraticCurveTo(-44, 24, -34, 56);
  ctx.quadraticCurveTo(0, 64, 34, 56);
  ctx.quadraticCurveTo(44, 24, 30, -8);
  ctx.lineTo(24, -42);
  ctx.lineTo(36, -55);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 1);
  // handle
  ctx.beginPath();
  ctx.moveTo(30, -18);
  ctx.bezierCurveTo(62, -20, 64, 24, 30, 30);
  ctx.strokeStyle = shade(col, 0.1);
  ctx.lineWidth = 9;
  ctx.stroke();
  out(ctx, rgba(G.ink, 0.2), 0.8);
  // label
  fillRR(ctx, -30, -2, 60, 42, 3, labelCol);
  setType(ctx, 5, 'Inter', 700, '', 0.4);
  ctx.fillStyle = rgba(G.ink, 0.75);
  ctx.textAlign = 'center';
  ctx.fillText('CLEAN', 0, 20);
  ctx.textAlign = 'left';
  // cap
  fillRR(ctx, -22, -70, 44, 15, 3, G.accent);
  strokeRR(ctx, -22, -70, 44, 15, 3, rgba(G.ink, 0.3), 0.7);
  // shine
  ctx.beginPath();
  ctx.ellipse(-20, 18, 5, 30, 0, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fill();
  ctx.restore();
}

function pads(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 54, 62, 11, 0.15);
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(-10 + i * 5, 20 - i * 11);
    ctx.rotate(-0.06 + i * 0.025);
    ctx.beginPath();
    ctx.ellipse(0, 0, 54, 18, 0, 0, TAU);
    const g = gradient(ctx, -50, -10, 50, 10, [
      [0, tint(G.accent, 0.3)],
      [0.5, G.accent],
      [1, shade(G.accent, 0.22)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 0.8);
    // spiral texture
    ctx.strokeStyle = rgba(tint(G.accent, 0.5), 0.55);
    ctx.lineWidth = 0.7;
    for (let j = 0; j < 5; j++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 14 + j * 8, 4.5 + j * 2.7, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function binBags(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 56, 60, 10, 0.15);
  // roll
  ctx.save();
  ctx.translate(-18, 2);
  ctx.rotate(-0.2);
  ctx.beginPath();
  ctx.ellipse(0, 0, 44, 32, 0, 0, TAU);
  ctx.fillStyle = G.deep;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.5), 1);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 13, 0, 0, TAU);
  ctx.fillStyle = tint(G.cream, 0.3);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 0.7);
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 4.5, 0, 0, TAU);
  ctx.fillStyle = G.accent2;
  ctx.fill();
  // bag tail
  ctx.beginPath();
  ctx.moveTo(36, -22);
  ctx.quadraticCurveTo(70, -10, 64, 18);
  ctx.quadraticCurveTo(54, 40, 34, 28);
  ctx.closePath();
  ctx.fillStyle = rgba(G.cream, 0.4);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.2), 0.7);
  ctx.restore();
  // sheet
  ctx.beginPath();
  ctx.moveTo(40, 34);
  ctx.bezierCurveTo(70, 30, 76, 52, 56, 64);
  ctx.bezierCurveTo(36, 76, 18, 60, 22, 46);
  ctx.closePath();
  ctx.fillStyle = rgba(G.cream, 0.25);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.18), 0.7);
}

function padBottle(ctx, P, kind) {
  const cols = {
    shampoo: ['#d9c6a4', '#e9dbc0', '#2b3b31'],
    bodywash: ['#cfd6c4', '#e9e3d2', '#314438'],
    lotion: ['#e6d3c4', '#f4e9dc', '#3b4035'],
  };
  const [col, label, pump] = cols[kind] || cols.shampoo;
  pumpBottle(ctx, 0, 0, 1, P, col, label, pump);
}

function toothpaste(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 48, 62, 10, 0.14);
  ctx.save();
  ctx.translate(0, 0);
  ctx.rotate(-0.32);
  // tube
  ctx.beginPath();
  ctx.moveTo(-56, -18);
  ctx.lineTo(34, -24);
  ctx.quadraticCurveTo(46, -24, 46, -10);
  ctx.lineTo(46, 12);
  ctx.quadraticCurveTo(46, 24, 34, 24);
  ctx.lineTo(-56, 18);
  ctx.quadraticCurveTo(-64, 12, -64, 0);
  ctx.quadraticCurveTo(-64, -12, -56, -18);
  ctx.closePath();
  const g = gradient(ctx, -60, 0, 44, 0, [
    [0, tint(G.cream, 0.35)],
    [0.5, G.cream],
    [1, shade(G.cream, 0.12)],
  ]);
  ctx.fillStyle = g;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 0.9);
  // crimp
  for (let i = 0; i < 4; i++) line(ctx, -62, -14 + i * 9, -54, -14 + i * 9, rgba(G.ink, 0.2), 0.7);
  // cap
  fillRR(ctx, 42, -18, 20, 36, 4, G.accent2);
  strokeRR(ctx, 42, -18, 20, 36, 4, rgba(G.ink, 0.3), 0.7);
  // mint
  sprig(ctx, 'mint', 10, -34, 0.65, 0.25, G, 1);
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* pet                                                                 */
/* ------------------------------------------------------------------ */

function dog(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 62, 68, 11, 0.14);
  ctx.save();
  ctx.translate(-2, 0);
  ctx.fillStyle = G.ink;
  // tail
  ctx.beginPath();
  ctx.moveTo(-48, 2);
  ctx.bezierCurveTo(-76, -12, -84, -38, -72, -40);
  ctx.bezierCurveTo(-62, -42, -58, -20, -40, -10);
  ctx.closePath();
  ctx.fill();
  // body
  ctx.beginPath();
  ctx.ellipse(-6, 2, 44, 28, -0.04, 0, TAU);
  ctx.fill();
  // chest / neck
  ctx.beginPath();
  ctx.ellipse(30, 0, 24, 27, 0.08, 0, TAU);
  ctx.fill();
  // head
  ctx.beginPath();
  ctx.ellipse(44, -34, 20, 18, -0.08, 0, TAU);
  ctx.fill();
  // muzzle
  ctx.beginPath();
  ctx.ellipse(64, -26, 17, 11, 0.16, 0, TAU);
  ctx.fill();
  // nose
  ctx.beginPath();
  ctx.ellipse(79, -26, 4.4, 3.4, 0.2, 0, TAU);
  ctx.fill();
  // floppy ear
  ctx.beginPath();
  ctx.ellipse(38, -28, 9, 15, 0.45, 0, TAU);
  ctx.fill();
  // legs (back pair, front pair)
  for (const [x, w, top, bot] of [
    [-32, 12, 16, 60],
    [-16, 11, 18, 60],
    [19, 11, 16, 60],
    [34, 12, 15, 60],
  ]) {
    ctx.beginPath();
    ctx.roundRect(x, top, w, bot - top, 5);
    ctx.fill();
  }
  // paws
  for (const x of [-26, -10, 24, 40]) {
    ctx.beginPath();
    ctx.ellipse(x, 60, 8.5, 4.6, 0, 0, TAU);
    ctx.fill();
  }
  // eye + collar
  ctx.fillStyle = G.cream;
  ctx.beginPath();
  ctx.arc(48, -39, 2.9, 0, TAU);
  ctx.fill();
  ctx.fillStyle = G.ink;
  ctx.beginPath();
  ctx.arc(49, -39, 1.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = G.accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(30, -20, 18, 0.3, Math.PI - 0.2);
  ctx.stroke();
  ctx.fillStyle = G.accent2;
  ctx.beginPath();
  ctx.arc(31, -3, 3.2, 0, TAU);
  ctx.fill();
  ctx.restore();
  // paw prints
  for (const [x, y, r, rot] of [
    [58, 38, 1, 0.2],
    [68, 50, 0.8, -0.3],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5 * r, 4 * r, 0, 0, TAU);
    ctx.fillStyle = rgba(G.accent, 0.8);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const a = -2.4 + i * 0.5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 6 * r, Math.sin(a) * 5.5 * r, 1.6 * r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  // bone
  ctx.save();
  ctx.translate(-60, 40);
  ctx.rotate(0.4);
  ctx.fillStyle = G.cream;
  ctx.beginPath();
  ctx.arc(-10, 0, 4.2, 0, TAU);
  ctx.arc(-10, -5.5, 4.2, 0, TAU);
  ctx.arc(10, 0, 4.2, 0, TAU);
  ctx.arc(10, -5.5, 4.2, 0, TAU);
  ctx.fill();
  fillRR(ctx, -10, -8.2, 20, 9.5, 2.4, G.cream);
  strokeRR(ctx, -14, -11, 28, 16, 7, rgba(G.ink, 0.25), 0.6);
  ctx.restore();
}

function cat(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 62, 56, 10, 0.14);
  ctx.save();
  ctx.translate(0, 2);
  ctx.fillStyle = G.ink;
  ctx.beginPath();
  // tail
  ctx.moveTo(34, 48);
  ctx.bezierCurveTo(74, 54, 74, 18, 58, 24);
  ctx.bezierCurveTo(48, 28, 50, 44, 32, 34);
  // body
  ctx.bezierCurveTo(44, 20, 42, -8, 22, -20);
  // head
  ctx.bezierCurveTo(24, -44, 14, -58, 4, -58);
  // ear
  ctx.lineTo(-6, -72);
  ctx.lineTo(-12, -54);
  ctx.bezierCurveTo(-26, -58, -34, -46, -30, -32);
  ctx.bezierCurveTo(-44, -26, -46, -8, -34, 0);
  ctx.bezierCurveTo(-38, 26, -30, 54, -18, 62);
  ctx.lineTo(22, 62);
  ctx.bezierCurveTo(34, 58, 40, 52, 34, 48);
  ctx.closePath();
  ctx.fill();
  // eyes
  ctx.fillStyle = G.accent;
  ctx.beginPath();
  ctx.ellipse(-16, -36, 4, 5, 0, 0, TAU);
  ctx.ellipse(0, -38, 4, 5, 0, 0, TAU);
  ctx.fill();
  // collar
  ctx.strokeStyle = G.accent2;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-6, -18, 16, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-6, -2, 3, 0, TAU);
  ctx.fillStyle = G.accent;
  ctx.fill();
  ctx.restore();
  // fish
  fishShape(ctx, 52, 18, 0.25, -0.3, G.accent, G);
  // paw
  ctx.save();
  ctx.translate(-56, 36);
  ctx.rotate(-0.20);
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 5, 0, 0, TAU);
  ctx.fillStyle = rgba(G.accent, 0.85);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const a = -2.4 + i * 0.5;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 7, Math.sin(a) * 6.5, 1.9, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function bone(ctx, x, y, s, rot, col, ink) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(-28, -10, 10, 0, TAU);
  ctx.arc(-28, 10, 10, 0, TAU);
  ctx.arc(28, -10, 10, 0, TAU);
  ctx.arc(28, 10, 10, 0, TAU);
  ctx.fill();
  fillRR(ctx, -30, -17, 60, 34, 8, col);
  if (ink) {
    ctx.strokeStyle = rgba(ink, 0.3);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-40, -20, 80, 40, 14);
    ctx.stroke();
  }
  ctx.restore();
}

function petScene(ctx, P, kind) {
  const G = base(P);
  if (kind === 'dog') dog(ctx, G);
  else if (kind === 'cat') cat(ctx, G);
  else if (kind === 'biscuit') {
    shadow(ctx, 0, 58, 60, 10, 0.14);
    bone(ctx, 0, 8, 1.2, -0.25, G.accent, G.ink);
    bone(ctx, -34, 32, 0.55, 0.5, G.accent2, G.ink);
    // paw
    ctx.save();
    ctx.translate(38, -38);
    ctx.rotate(0.2);
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 9, 0, 0, TAU);
    ctx.fillStyle = G.ink;
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const a = -2.4 + i * 0.5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 14, Math.sin(a) * 13, 3.3, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  } else if (kind === 'treats') {
    shadow(ctx, 0, 62, 64, 10, 0.14);
    // pouch
    ctx.beginPath();
    ctx.moveTo(-52, -32);
    ctx.lineTo(52, -36);
    ctx.lineTo(44, 58);
    ctx.lineTo(-44, 58);
    ctx.closePath();
    ctx.fillStyle = G.accent;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 0.9);
    // label band
    ctx.beginPath();
    ctx.moveTo(-50, -12);
    ctx.lineTo(50, -16);
    ctx.lineTo(48, 4);
    ctx.lineTo(-48, 8);
    ctx.closePath();
    ctx.fillStyle = tint(G.cream, 0.08);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.2), 0.6);
    // window
    ctx.beginPath();
    ctx.ellipse(0, 26, 31, 20, 0, 0, TAU);
    ctx.fillStyle = rgba(G.cream, 0.55);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.3), 0.7);
    // soft chews in the window
    for (const [x, y, rot] of [[-14, 26, -0.4], [4, 20, 0.3], [14, 30, -0.1], [-2, 34, 0.5]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      fillRR(ctx, -8, -4, 16, 8, 3, shade(G.accent, 0.18));
      strokeRR(ctx, -8, -4, 16, 8, 3, rgba(G.ink, 0.3), 0.5);
      ctx.restore();
    }
    // top seal
    line(ctx, -50, -26, 50, -30, rgba(G.ink, 0.2), 1, 'round', [2, 2]);
    // fish
    fishShape(ctx, 58, -8, 0.22, -0.2, G.accent, G);
  }
}

/* ------------------------------------------------------------------ */
/* baby                                                                */
/* ------------------------------------------------------------------ */

function babyScene(ctx, P, kind) {
  const G = base(P);
  if (kind === 'bowl') {
    shadow(ctx, 0, 64, 62, 10, 0.14);
    const b = bowl(ctx, P, 0, 12, 56, 12, 38, G.cream);
    // cereal mound
    ctx.beginPath();
    ctx.ellipse(0, 10, 42, 20, 0, 0, TAU);
    ctx.fillStyle = G.accent;
    ctx.fill();
    for (let i = 0; i < 40; i++) {
      const a = (i * 2.399) % TAU;
      const rr2 = 38 * Math.sqrt((i % 20) / 20);
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * rr2, 8 + Math.sin(a) * rr2 * 0.45, 2.5, 1.4, a, 0, TAU);
      ctx.fillStyle = i % 3 ? G.accent2 : G.cream;
      ctx.fill();
    }
    // spoon
    ctx.save();
    ctx.translate(46, -26);
    ctx.rotate(0.6);
    line(ctx, 0, 0, 36, -36, G.accent2, 3.2, 'round');
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 11, 0, 0, TAU);
    ctx.fillStyle = G.accent2;
    ctx.fill();
    ctx.restore();
    // steam
    ctx.strokeStyle = rgba(G.ink, 0.22);
    ctx.lineWidth = 1.2;
    for (const dx of [-14, 8]) {
      ctx.beginPath();
      ctx.moveTo(dx, -2);
      ctx.bezierCurveTo(dx - 5, -18, dx + 5, -24, dx, -38);
      ctx.stroke();
    }
    sprig(ctx, 'chamomile', -56, 18, 0.55, -0.3, G, 1);
  } else if (kind === 'puree') {
    shadow(ctx, 0, 60, 62, 10, 0.16);
    // jar
    jar(ctx, -18, 6, 0.95, G, G.accent, G.accent2);
    // pear
    pear(ctx, { ...G, accent: G.accent2, leaf: G.leaf });
    // little spoon
    ctx.save();
    ctx.translate(48, -38);
    ctx.rotate(0.6);
    line(ctx, 0, 0, 35, -35, G.accent, 2.6, 'round');
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 9, 0, 0, TAU);
    ctx.fillStyle = G.accent;
    ctx.fill();
    ctx.restore();
  } else if (kind === 'wipes') {
    shadow(ctx, 0, 54, 64, 10, 0.14);
    ctx.save();
    ctx.translate(0, 4);
    ctx.rotate(-0.05);
    fillRR(ctx, -58, -42, 116, 90, 8, G.accent);
    strokeRR(ctx, -58, -42, 116, 90, 8, rgba(G.ink, 0.3), 0.9);
    // label
    fillRR(ctx, -54, -10, 108, 50, 5, G.cream);
    ctx.beginPath();
    ctx.ellipse(0, 14, 22, 9, 0, 0, TAU);
    ctx.fillStyle = shade(G.cream, 0.05);
    ctx.fill();
    ctx.strokeStyle = rgba(G.ink, 0.3);
    ctx.lineWidth = 0.8;
    ctx.stroke();
    // leaf
    leaf(ctx, -10, 14, 24, 8, -0.6, G.leaf, rgba(G.ink, 0.35));
    // dotted seal
    star(ctx, 38, -26, 12, 12, 0.82, null, 0);
    ctx.strokeStyle = rgba(G.ink, 0.25);
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
    sprig(ctx, 'chamomile', 58, -30, 0.5, 0.3, G, 1);
  } else if (kind === 'yogurt') {
    shadow(ctx, 0, 58, 58, 10, 0.15);
    // cup
    ctx.beginPath();
    ctx.moveTo(-38, -24);
    ctx.lineTo(-30, 48);
    ctx.quadraticCurveTo(0, 56, 30, 48);
    ctx.lineTo(38, -24);
    ctx.closePath();
    ctx.fillStyle = G.cream;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.3), 0.9);
    ctx.beginPath();
    ctx.ellipse(0, -24, 38, 9, 0, 0, TAU);
    ctx.fillStyle = tint(G.cream, 0.4);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.3), 0.8);
    // fruit band
    ctx.save();
    ctx.beginPath();
    ctx.rect(-40, 4, 80, 30);
    ctx.clip();
    ctx.fillStyle = G.accent;
    ctx.fillRect(-40, 4, 80, 30);
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.ellipse(-34 + i * 11, 20, 5, 3, 0.3, 0, TAU);
      ctx.fillStyle = G.accent2;
      ctx.fill();
    }
    ctx.restore();
    // banana
    ctx.save();
    ctx.translate(48, -18);
    ctx.rotate(-0.3);
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.bezierCurveTo(10, -28, 25, -30, 33, -16);
    ctx.bezierCurveTo(28, 8, 12, 18, -2, 0);
    ctx.closePath();
    ctx.fillStyle = '#e2c566';
    ctx.fill();
    out(ctx, rgba(G.ink, 0.35), 0.8);
    ctx.restore();
  }
}

/* ------------------------------------------------------------------ */
/* paper                                                               */
/* ------------------------------------------------------------------ */

function roll(ctx, x, y, r, h, P, col, sheet = 0) {
  const G = base(P);
  ctx.save();
  ctx.translate(x, y);
  // sheet hanging
  if (sheet) {
    ctx.beginPath();
    ctx.moveTo(r * 0.6, 0);
    ctx.quadraticCurveTo(r + sheet, h * 0.4, r * 0.5, h + sheet);
    ctx.lineTo(-r * 0.5, h + sheet * 0.7);
    ctx.quadraticCurveTo(-r * 0.2, h * 0.5, -r * 0.6, 0);
    ctx.closePath();
    ctx.fillStyle = tint(col, 0.4);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.18), 0.6);
  }
  // cylinder
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.32, 0, 0, TAU);
  ctx.fillStyle = tint(col, 0.3);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.3), 0.7);
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.lineTo(-r, h);
  ctx.ellipse(0, h, r, r * 0.32, 0, Math.PI, 0, true);
  ctx.lineTo(r, 0);
  ctx.fillStyle = col;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.25), 0.7);
  // core
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.28, r * 0.12, 0, 0, TAU);
  ctx.fillStyle = shade(col, 0.2);
  ctx.fill();
  // emboss
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.72, r * 0.23, 0, 0, TAU);
  ctx.strokeStyle = rgba(G.ink, 0.14);
  ctx.lineWidth = 0.6;
  ctx.stroke();
  ctx.restore();
}

function paperScene(ctx, P, kind) {
  const G = base(P);
  if (kind === 'towels') {
    shadow(ctx, 0, 66, 68, 12, 0.14);
    roll(ctx, -30, -34, 24, 82, G, G.cream, 0);
    roll(ctx, 26, -18, 22, 74, G, G.cream, 16);
    // printed band
    ctx.save();
    ctx.translate(-30, 18);
    fillRR(ctx, -22, -6, 44, 18, 2, rgba(G.accent, 0.85));
    for (let i = -18; i < 18; i += 8) {
      line(ctx, i, -3, i, 8, rgba(G.cream, 0.6), 0.8);
    }
    ctx.restore();
    sprig(ctx, 'mint', 58, 34, 0.55, 0.5, G, 1);
  } else if (kind === 'tissue') {
    shadow(ctx, 0, 62, 66, 11, 0.14);
    roll(ctx, -30, -8, 26, 64, G, G.cream, 0);
    roll(ctx, 4, -18, 26, 68, G, G.cream, 12);
    roll(ctx, 34, -4, 26, 60, G, G.cream, 0);
    // top sheet
    ctx.beginPath();
    ctx.moveTo(0, -36);
    ctx.quadraticCurveTo(20, -48, 36, -22);
    ctx.quadraticCurveTo(24, -8, 4, -14);
    ctx.closePath();
    ctx.fillStyle = tint(G.cream, 0.5);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.15), 0.6);
  } else if (kind === 'napkins') {
    shadow(ctx, 0, 58, 62, 10, 0.14);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(-34 + i * 5, 20 - i * 10);
      ctx.rotate(-0.1 + i * 0.06);
      ctx.beginPath();
      ctx.moveTo(-48, -20);
      ctx.lineTo(20, -34);
      ctx.lineTo(42, 4);
      ctx.lineTo(-26, 18);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? tint(G.cream, 0.35) : G.cream;
      ctx.fill();
      out(ctx, rgba(G.ink, 0.2), 0.6);
      // emboss tree
      ctx.beginPath();
      ctx.moveTo(6, -16);
      ctx.lineTo(-2, -4);
      ctx.lineTo(4, -4);
      ctx.lineTo(-8, 10);
      ctx.strokeStyle = rgba(G.accent, 0.35);
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }
    sprig(ctx, 'mint', 52, 32, 0.55, 0.4, G, 1);
  }
}

/* ------------------------------------------------------------------ */
/* sauces / condiments                                                 */
/* ------------------------------------------------------------------ */

function sauceScene(ctx, P, kind) {
  const G = base(P);
  if (kind === 'oil') {
    shadow(ctx, 0, 72, 56, 10, 0.15);
    // olive oil bottle
    ctx.save();
    ctx.translate(-12, 0);
    ctx.beginPath();
    ctx.moveTo(-16, -70);
    ctx.lineTo(16, -70);
    ctx.lineTo(16, -42);
    ctx.quadraticCurveTo(34, -30, 36, -6);
    ctx.quadraticCurveTo(38, 54, 26, 60);
    ctx.lineTo(-26, 60);
    ctx.quadraticCurveTo(-38, 54, -36, -6);
    ctx.quadraticCurveTo(-34, -30, -16, -42);
    ctx.closePath();
    const g = gradient(ctx, -30, 0, 34, 0, [
      [0, shade(G.accent2, 0.1)],
      [0.4, G.accent2],
      [0.7, tint(G.accent2, 0.3)],
      [1, shade(G.accent2, 0.2)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 1);
    // label
    fillRR(ctx, -29, -2, 58, 40, 2, G.cream);
    ctx.strokeStyle = rgba(G.ink, 0.2);
    ctx.lineWidth = 0.6;
    ctx.stroke();
    // cap
    fillRR(ctx, -16, -82, 32, 14, 3, G.ink);
    // highlights
    ctx.beginPath();
    ctx.ellipse(-22, 14, 4, 26, 0, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fill();
    ctx.restore();
    // olives
    sprig(ctx, 'olive', 54, 4, 0.95, 0.2, G, 1);
  } else if (kind === 'chili') {
    shadow(ctx, 0, 66, 60, 10, 0.15);
    // bottle
    ctx.save();
    ctx.translate(-18, 0);
    ctx.beginPath();
    ctx.moveTo(-12, -58);
    ctx.lineTo(12, -58);
    ctx.lineTo(12, -38);
    ctx.quadraticCurveTo(26, -26, 28, 4);
    ctx.quadraticCurveTo(28, 50, 18, 56);
    ctx.lineTo(-18, 56);
    ctx.quadraticCurveTo(-28, 50, -28, 4);
    ctx.quadraticCurveTo(-26, -26, -12, -38);
    ctx.closePath();
    const g = gradient(ctx, -24, 0, 26, 0, [
      [0, shade(G.accent2, 0.15)],
      [0.4, G.accent2],
      [1, shade(G.accent2, 0.3)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.35), 1);
    fillRR(ctx, -20, -2, 40, 36, 2, G.cream);
    fillRR(ctx, -10, -66, 20, 12, 3, G.accent);
    ctx.restore();
    // chilies
    pepper(ctx, { ...G, accent: G.accent, accent2: shade(G.accent, 0.1), leaf: G.leaf });
  } else if (kind === 'ketchup') {
    shadow(ctx, 0, 70, 56, 10, 0.15);
    // squeeze bottle
    ctx.save();
    ctx.translate(-10, 2);
    ctx.beginPath();
    ctx.moveTo(-26, -50);
    ctx.lineTo(26, -50);
    ctx.quadraticCurveTo(36, 4, 28, 52);
    ctx.quadraticCurveTo(0, 60, -28, 52);
    ctx.quadraticCurveTo(-36, 4, -26, -50);
    ctx.closePath();
    const g = gradient(ctx, -30, 0, 32, 0, [
      [0, shade(G.accent, 0.25)],
      [0.4, G.accent],
      [1, shade(G.accent, 0.3)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.35), 1);
    // label
    fillRR(ctx, -30, -16, 60, 40, 3, G.cream);
    drawText(ctx, 'TOMATO', 0, 0, {
      size: 7,
      family: 'Fraunces',
      weight: 800,
      color: G.ink,
      align: 'center',
      tracking: 0.4,
    });
    drawText(ctx, 'KETCHUP', 0, 10, {
      size: 5,
      family: 'Inter',
      weight: 600,
      color: shade(G.ink, 0.1),
      align: 'center',
      tracking: 1,
    });
    // cap
    fillRR(ctx, -12, -64, 24, 16, 3, G.ink);
    ctx.restore();
    tomato(ctx, { ...G, accent: G.accent, accent2: G.accent2 });
  } else if (kind === 'mustard') {
    shadow(ctx, 0, 62, 58, 10, 0.15);
    jar(ctx, -12, 0, 0.9, G, G.accent, G.accent2);
    // seed
    for (let i = 0; i < 14; i++) {
      const a = (i * 2.3) % TAU;
      const rr2 = 22 + (i % 5) * 10;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * rr2 + 10, 20 + Math.sin(a) * rr2 * 0.4, 1.8, 0, TAU);
      ctx.fillStyle = G.accent2;
      ctx.fill();
    }
    sprig(ctx, 'chamomile', 50, 12, 0.7, 0.4, G, 1);
  } else if (kind === 'pickles') {
    shadow(ctx, 0, 64, 60, 10, 0.15);
    jar(ctx, -12, 4, 1.02, G, shade(G.leaf, 0.1), G.accent2);
    // cucumber in jar
    cucumber(ctx, { ...G, leaf: G.leaf, leaf2: tint(G.leaf, 0.2) });
    sprig(ctx, 'dill', 48, 10, 0.7, 0.4, G, 1);
  } else if (kind === 'tartar') {
    shadow(ctx, 0, 60, 60, 10, 0.15);
    // bowl
    const b = bowl(ctx, P, -8, 10, 52, 11, 34, G.cream);
    ctx.beginPath();
    ctx.ellipse(-8, 10, 40, 14, 0, 0, TAU);
    ctx.fillStyle = tint(G.cream, 0.55);
    ctx.fill();
    for (const [x, y] of [
      [-18, 6],
      [4, 8],
      [14, 2],
      [-4, 14],
    ]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 3, 1.6, 0.3, 0, TAU);
      ctx.fillStyle = G.leaf;
      ctx.fill();
    }
    citrusFace(ctx, 54, -28, 20, '#d8ad3f', '#e8ce73', G, 8);
    sprig(ctx, 'dill', -58, 28, 0.7, -0.3, G, 1);
  } else if (kind === 'vinegar') {
    shadow(ctx, 0, 70, 56, 10, 0.15);
    ctx.save();
    ctx.translate(-14, 0);
    ctx.beginPath();
    ctx.moveTo(-12, -58);
    ctx.lineTo(12, -58);
    ctx.lineTo(12, -38);
    ctx.quadraticCurveTo(24, -26, 24, 0);
    ctx.quadraticCurveTo(26, 52, 14, 56);
    ctx.lineTo(-14, 56);
    ctx.quadraticCurveTo(-26, 52, -24, 0);
    ctx.quadraticCurveTo(-24, -26, -12, -38);
    ctx.closePath();
    ctx.fillStyle = G.accent2;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.35), 1);
    fillRR(ctx, -18, -2, 36, 34, 2, G.cream);
    fillRR(ctx, -10, -66, 20, 13, 3, G.ink);
    ctx.restore();
    // apple
    apple(ctx, { ...G, accent: G.accent, accent2: shade(G.accent, 0.1) });
  } else if (kind === 'soy') {
    shadow(ctx, 0, 70, 56, 10, 0.15);
    ctx.save();
    ctx.translate(-10, 0);
    ctx.beginPath();
    ctx.moveTo(-14, -60);
    ctx.lineTo(14, -60);
    ctx.lineTo(14, -38);
    ctx.quadraticCurveTo(30, -24, 30, 4);
    ctx.quadraticCurveTo(32, 54, 18, 58);
    ctx.lineTo(-18, 58);
    ctx.quadraticCurveTo(-32, 54, -30, 4);
    ctx.quadraticCurveTo(-30, -24, -14, -38);
    ctx.closePath();
    ctx.fillStyle = G.deep;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 1);
    fillRR(ctx, -21, 0, 42, 38, 2, G.cream);
    ctx.restore();
    // sesame
    for (let i = 0; i < 28; i++) {
      const a = (i * 2.3) % TAU;
      const rr2 = 12 + (i % 9) * 6;
      ctx.save();
      ctx.translate(38 + Math.cos(a) * rr2, 20 + Math.sin(a) * rr2 * 0.6);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.4, 3, 0, 0, TAU);
      ctx.fillStyle = G.cream;
      ctx.fill();
      ctx.restore();
    }
    sprig(ctx, 'basil', 44, 24, 0.6, 0.4, G, 1);
  } else if (kind === 'curry') {
    shadow(ctx, 0, 62, 56, 10, 0.15);
    jar(ctx, -10, 0, 0.86, G, G.accent, G.accent2);
    pepper(ctx, { ...G, accent: G.accent, accent2: shade(G.accent, 0.12) });
    sprig(ctx, 'basil', 54, 30, 0.5, 0.4, G, 1);
  } else if (kind === 'harissa') {
    shadow(ctx, 0, 60, 58, 10, 0.15);
    const b = bowl(ctx, P, -8, 16, 46, 10, 28, G.cream);
    ctx.beginPath();
    ctx.ellipse(-8, 16, 34, 12, 0, 0, TAU);
    ctx.fillStyle = G.accent;
    ctx.fill();
    for (let i = 0; i < 20; i++) {
      const a = (i * 2.3) % TAU;
      ctx.beginPath();
      ctx.arc(-8 + Math.cos(a) * (i % 7) * 4, 14 + Math.sin(a) * (i % 5) * 2.5, 1.3, 0, TAU);
      ctx.fillStyle = G.accent2;
      ctx.fill();
    }
    pepper(ctx, { ...G, accent: G.accent, accent2: shade(G.accent, 0.2) });
    sprig(ctx, 'basil', -56, 12, 0.6, -0.3, G, 1);
  } else if (kind === 'tomato') {
    tomato(ctx, { ...G, accent: G.accent, accent2: G.accent2 });
    sprig(ctx, 'basil', 52, 34, 0.8, 0.5, G, 1);
  } else if (kind === 'pesto') {
    shadow(ctx, 0, 64, 58, 10, 0.15);
    jar(ctx, -14, 2, 1.0, G, shade(G.leaf, 0.08), G.accent2);
    // parmesan shavings + pine nuts
    for (const [x, y, rot] of [[44, 30, 0.4], [54, 20, -0.5], [40, 18, 0.9]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 3, 0, 0, TAU);
      ctx.fillStyle = tint(G.cream, 0.2);
      ctx.fill();
      out(ctx, rgba(G.ink, 0.2), 0.4);
      ctx.restore();
    }
    for (const [x, y] of [[-46, 34], [-52, 26], [14, 38]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 2.6, 1.5, 0.4, 0, TAU);
      ctx.fillStyle = tint(G.cream, 0.35);
      ctx.fill();
    }
    sprig(ctx, 'basil', 46, -14, 0.8, 0.5, G, 1);
  } else if (kind === 'tahini') {
    shadow(ctx, 0, 64, 58, 10, 0.15);
    jar(ctx, -12, 2, 0.98, G, tint(G.accent, 0.18), G.accent2);
    // sesame
    for (let i = 0; i < 26; i++) {
      const a = (i * 2.3) % TAU;
      const rr2 = 16 + (i % 8) * 5.5;
      ctx.save();
      ctx.translate(46 + Math.cos(a) * rr2, 24 + Math.sin(a) * rr2 * 0.55);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.3, 2.6, 0, 0, TAU);
      ctx.fillStyle = tint(G.cream, 0.35);
      ctx.fill();
      ctx.restore();
    }
    sprig(ctx, 'basil', 48, -16, 0.55, 0.4, G, 1);
  } else if (kind === 'miso') {
    shadow(ctx, 0, 58, 56, 10, 0.15);
    // squat tub
    fillRR(ctx, -46, -34, 92, 76, 10, G.cream);
    strokeRR(ctx, -46, -34, 92, 76, 10, rgba(G.ink, 0.4), 1);
    ctx.beginPath();
    ctx.ellipse(0, -34, 46, 10, 0, 0, TAU);
    ctx.fillStyle = tint(G.cream, 0.3);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.3), 0.8);
    fillRR(ctx, -46, -2, 92, 44, 4, G.accent);
    drawText(ctx, 'MISO', 0, 16, { size: 12, family: 'Fraunces', weight: 800, color: G.ink, align: 'center', tracking: 0.6 });
    drawText(ctx, 'WHITE', 0, 27, { size: 5, family: 'Inter', weight: 700, color: rgba(G.ink, 0.75), align: 'center', tracking: 1.6 });
    // scattered grains
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.ellipse(-58 + (i % 4) * 8, 44 + Math.floor(i / 4) * 5, 1.6, 1, 0.3, 0, TAU);
      ctx.fillStyle = rgba(G.accent2, 0.8);
      ctx.fill();
    }
    sprig(ctx, 'basil', 52, -34, 0.55, 0.4, G, 1);
  } else if (kind === 'bbq') {
    shadow(ctx, 0, 70, 56, 10, 0.15);
    ctx.save();
    ctx.translate(-6, 2);
    ctx.beginPath();
    ctx.moveTo(-24, -48);
    ctx.lineTo(24, -48);
    ctx.quadraticCurveTo(34, 2, 26, 50);
    ctx.quadraticCurveTo(0, 58, -26, 50);
    ctx.quadraticCurveTo(-34, 2, -24, -48);
    ctx.closePath();
    const g = gradient(ctx, -28, 0, 30, 0, [
      [0, shade(G.accent, 0.3)],
      [0.35, G.accent],
      [0.7, shade(G.accent, 0.14)],
      [1, shade(G.accent, 0.38)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.35), 1);
    fillRR(ctx, -24, -10, 48, 32, 3, G.cream);
    drawText(ctx, 'SMOKE', 0, 2, { size: 7, family: 'Fraunces', weight: 800, color: G.ink, align: 'center', tracking: 0.3 });
    drawText(ctx, 'BBQ', 0, 12, { size: 5, family: 'Inter', weight: 700, color: rgba(G.ink, 0.7), align: 'center', tracking: 1.6 });
    fillRR(ctx, -11, -60, 22, 14, 3, G.ink);
    ctx.restore();
    // smoke curls
    ctx.strokeStyle = rgba(G.cream, 0.55);
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(28 + i * 9, -46 + i * 3);
      ctx.bezierCurveTo(42 + i * 8, -64 + i * 4, 28 + i * 8, -78 + i * 4, 44 + i * 9, -94 + i * 5);
      ctx.stroke();
    }
  }
}

/* ------------------------------------------------------------------ */
/* frozen                                                              */
/* ------------------------------------------------------------------ */

function frozenScene(ctx, P, kind) {
  const G = base(P);
  if (kind === 'pizza') {
    shadow(ctx, 0, 48, 66, 11, 0.15);
    // pizza top
    ctx.save();
    ctx.translate(0, 0);
    ctx.rotate(-0.1);
    ctx.beginPath();
    ctx.ellipse(0, 0, 62, 58, 0, 0, TAU);
    const crust = radial(ctx, -20, -24, 4, 0, 0, 64, [
      [0, tint(G.accent, 0.45)],
      [0.6, G.accent],
      [1, shade(G.accent, 0.18)],
    ]);
    ctx.fillStyle = crust;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 1);
    ctx.beginPath();
    ctx.ellipse(0, 2, 51, 47, 0, 0, TAU);
    ctx.fillStyle = G.accent2;
    ctx.fill();
    // cheese patches
    for (let i = 0; i < 12; i++) {
      const a = (i * 2.399) % TAU;
      const rr2 = 40 * Math.sqrt((i % 6) / 6);
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * rr2, 2 + Math.sin(a) * rr2 * 0.85, 8 + (i % 3) * 3, 6 + (i % 2) * 4, a, 0, TAU);
      ctx.fillStyle = i % 2 ? tint(G.cream, 0.15) : G.light;
      ctx.fill();
      out(ctx, rgba(G.ink, 0.15), 0.4);
    }
    // basil leaves
    for (const [x, y, r] of [
      [-20, -20, 0.3],
      [22, -4, 2.1],
      [-8, 26, 1.1],
      [30, 28, -0.7],
    ]) {
      leaf(ctx, x, y, 18, 8, r, G.leaf, rgba(G.ink, 0.35));
    }
    ctx.restore();
  } else if (kind === 'waffle') {
    waffle(ctx, P);
  } else if (kind === 'bowl') {
    frozenBowl(ctx, P);
  } else if (kind === 'lasagna') {
    pastaScene(ctx, { ...G, accent: G.cream, accent2: G.accent }, 'lasagna');
  } else if (kind === 'berries') {
    berries(ctx, { ...G, accent: G.accent2, accent2: tint(G.accent, 0.2), leaf: G.leaf }, 'blueberry');
    // frost
    ctx.strokeStyle = 'rgba(240,250,255,0.7)';
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 12; i++) {
      const x = -60 + ((i * 37) % 120);
      const y = -52 + ((i * 53) % 100);
      ctx.beginPath();
      ctx.moveTo(x - 3, y);
      ctx.lineTo(x + 3, y);
      ctx.moveTo(x, y - 3);
      ctx.lineTo(x, y + 3);
      ctx.stroke();
    }
  } else if (kind === 'peas') {
    shadow(ctx, 0, 62, 58, 10, 0.14);
    // open pod
    ctx.save();
    ctx.translate(-8, 0);
    ctx.rotate(-0.35);
    ctx.beginPath();
    ctx.moveTo(-60, 0);
    ctx.quadraticCurveTo(-10, -34, 62, -4);
    ctx.quadraticCurveTo(-4, 26, -60, 0);
    ctx.closePath();
    ctx.fillStyle = G.leaf;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.35), 0.9);
    // peas
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-38 + i * 18, -2 - Math.sin(i) * 3, 7.5, 0, TAU);
      ctx.fillStyle = G.leaf2;
      ctx.fill();
      out(ctx, rgba(G.ink, 0.3), 0.6);
      ctx.beginPath();
      ctx.arc(-40 + i * 18, -4 - Math.sin(i) * 3, 2.2, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fill();
    }
    ctx.restore();
    // loose peas
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(40 + Math.cos(i * 2.3) * 18, 30 + Math.sin(i * 2.3) * 10, 5.5, 0, TAU);
      ctx.fillStyle = G.leaf;
      ctx.fill();
      out(ctx, rgba(G.ink, 0.3), 0.5);
    }
    sprig(ctx, 'mint', 52, -26, 0.55, 0.3, G, 1);
  } else if (kind === 'sorbet') {
    shadow(ctx, 0, 58, 60, 10, 0.16);
    // coupe glass
    ctx.beginPath();
    ctx.moveTo(-48, 8);
    ctx.quadraticCurveTo(-30, 40, -6, 44);
    ctx.lineTo(-4, 58);
    ctx.lineTo(-20, 62);
    ctx.lineTo(20, 62);
    ctx.lineTo(4, 58);
    ctx.lineTo(6, 44);
    ctx.quadraticCurveTo(30, 40, 48, 8);
    ctx.closePath();
    ctx.fillStyle = rgba(G.cream, 0.25);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.35), 0.9);
    // scoops
    for (const [x, y, r, c] of [
      [-20, -4, 24, G.accent],
      [16, -10, 22, G.accent2],
      [0, -28, 20, tint(G.accent, 0.3)],
    ]) {
      const g = radial(ctx, x - r * 0.3, y - r * 0.35, 2, x, y, r * 1.15, [
        [0, tint(c, 0.45)],
        [0.6, c],
        [1, shade(c, 0.18)],
      ]);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = g;
      ctx.fill();
      out(ctx, rgba(G.ink, 0.3), 0.8);
    }
    // mango slice
    ctx.save();
    ctx.translate(60, 34);
    ctx.scale(0.34, 0.34);
    mango(ctx, { ...G, accent: G.accent2, accent2: G.accent });
    ctx.restore();
    sprig(ctx, 'mint', 56, -34, 0.55, 0.4, G, 1);
  }
}

/* ------------------------------------------------------------------ */
/* extra pantry + care + frozen helpers                                */
/* ------------------------------------------------------------------ */

function beanScene(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 66, 64, 11, 0.14);
  bowl(ctx, P, 0, 22, 58, 12, 36, G.cream);
  ctx.beginPath();
  ctx.ellipse(0, 18, 45, 19, 0, 0, TAU);
  ctx.fillStyle = shade(G.accent, 0.05);
  ctx.fill();
  for (let i = 0; i < 38; i++) {
    const a = (i * 2.399) % TAU;
    const rr2 = 40 * Math.sqrt((i % 19) / 19);
    const x = Math.cos(a) * rr2;
    const y = 16 + Math.sin(a) * rr2 * 0.4;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a * 1.3);
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.6, 2.9, 0, 0, TAU);
    ctx.fillStyle = i % 4 ? G.accent : shade(G.accent, 0.16);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.25), 0.35);
    ctx.beginPath();
    ctx.ellipse(-1.1, -0.9, 1.4, 0.7, 0, 0, TAU);
    ctx.fillStyle = rgba(G.cream, 0.35);
    ctx.fill();
    ctx.restore();
  }
  sprig(ctx, 'mint', 50, 34, 0.65, 0.4, G, 1);
}

function soapBar(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 42, 60, 10, 0.16);
  // paper wrap
  ctx.save();
  ctx.translate(0, 4);
  ctx.rotate(-0.08);
  fillRR(ctx, -54, -32, 108, 66, 8, G.cream);
  strokeRR(ctx, -54, -32, 108, 66, 8, rgba(G.ink, 0.3), 0.9);
  // band
  fillRR(ctx, -54, -8, 108, 30, 0, G.accent);
  line(ctx, -54, -8, 54, -8, rgba(G.ink, 0.25), 0.6);
  line(ctx, -54, 22, 54, 22, rgba(G.ink, 0.25), 0.6);
  drawText(ctx, 'PINE TAR', 0, 8, {
    size: 11,
    family: 'Fraunces',
    weight: 800,
    color: G.ink,
    align: 'center',
    tracking: 0.8,
  });
  // debossed bar at edge
  ctx.beginPath();
  ctx.ellipse(0, -32, 54, 8, 0, 0, TAU);
  ctx.fillStyle = tint(G.cream, 0.2);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.25), 0.7);
  ctx.restore();
  // pine sprig
  sprig(ctx, 'rosemary', 52, -32, 0.7, 0.7, G, 1);
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.arc(-62 + (i % 4) * 7, 40 + Math.floor(i / 4) * 6, 1.2, 0, TAU);
    ctx.fillStyle = rgba(G.accent2, 0.7);
    ctx.fill();
  }
}

function waffle(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 56, 66, 11, 0.15);
  for (let k = 0; k < 3; k++) {
    ctx.save();
    ctx.translate(-4 + k * 3, 20 - k * 12);
    ctx.rotate(-0.05 + k * 0.03);
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, TAU);
    const g = radial(ctx, -12, -16, 2, 0, 0, 50, [
      [0, tint(G.accent, 0.15)],
      [0.6, shade(G.accent, 0.06)],
      [1, shade(G.accent, 0.3)],
    ]);
    ctx.fillStyle = g;
    ctx.fill();
    out(ctx, rgba(G.ink, 0.4), 0.9);
    // grid pockets
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 41, 0, TAU);
    ctx.clip();
    for (let i = -3; i <= 3; i++) {
      ctx.fillStyle = rgba(shade(G.accent, 0.45), 0.8);
      ctx.fillRect(i * 14 - 4, -44, 8, 88);
      ctx.fillRect(-44, i * 14 - 4, 88, 8);
    }
    ctx.restore();
    // crisp edge
    ctx.beginPath();
    ctx.arc(0, 0, 41, 0, TAU);
    ctx.strokeStyle = rgba(tint(G.accent, 0.55), 0.8);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
  // butter
  ctx.save();
  ctx.translate(6, -22);
  ctx.rotate(0.2);
  fillRR(ctx, -9, -6, 18, 12, 2, G.cream);
  strokeRR(ctx, -9, -6, 18, 12, 2, rgba(G.ink, 0.2), 0.6);
  ctx.restore();
  // syrup drip
  ctx.beginPath();
  ctx.moveTo(-38, -22);
  ctx.quadraticCurveTo(-46, 0, -36, 10);
  ctx.quadraticCurveTo(-28, 0, -30, -22);
  ctx.closePath();
  ctx.fillStyle = rgba('#9B5A2C', 0.75);
  ctx.fill();
  sprig(ctx, 'rosemary', 46, 30, 0.6, 0.5, G, 1);
}

function frozenBowl(ctx, P) {
  const G = base(P);
  shadow(ctx, 0, 58, 64, 11, 0.15);
  // tray
  ctx.beginPath();
  ctx.moveTo(-62, -36);
  ctx.lineTo(62, -36);
  ctx.lineTo(54, 44);
  ctx.quadraticCurveTo(0, 54, -54, 44);
  ctx.closePath();
  ctx.fillStyle = G.cream;
  ctx.fill();
  out(ctx, rgba(G.ink, 0.35), 1);
  ctx.beginPath();
  ctx.ellipse(0, -36, 62, 12, 0, 0, TAU);
  ctx.fillStyle = shade(G.cream, 0.08);
  ctx.fill();
  out(ctx, rgba(G.ink, 0.3), 0.8);
  // rice
  ctx.beginPath();
  ctx.ellipse(-14, 4, 38, 20, 0, 0, TAU);
  ctx.fillStyle = tint(G.cream, 0.18);
  ctx.fill();
  for (let i = 0; i < 40; i++) {
    const a = (i * 2.4) % TAU;
    const rr2 = 32 * Math.sqrt((i % 20) / 20);
    ctx.beginPath();
    ctx.ellipse(-14 + Math.cos(a) * rr2, 4 + Math.sin(a) * rr2 * 0.4, 2.2, 1, a, 0, TAU);
    ctx.fillStyle = rgba(shade(G.cream, 0.25), 0.7);
    ctx.fill();
  }
  // chicken cubes
  for (const [x, y, r] of [[-30, -8, 0.2], [-4, -12, -0.5], [12, 6, 0.5], [-16, 18, 0.1]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r);
    fillRR(ctx, -9, -8, 18, 16, 3, tint(G.accent, 0.35));
    strokeRR(ctx, -9, -8, 18, 16, 3, rgba(G.ink, 0.2), 0.5);
    ctx.restore();
  }
  // broccoli
  for (const [x, y, s] of [[40, -2, 0.9], [30, 14, 0.7]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    fillRR(ctx, -3, 4, 6, 16, 2, G.leaf);
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-10 + i * 5, -4 + (i % 2) * 4, 7, 0, TAU);
      ctx.fillStyle = i % 2 ? G.leaf : G.leaf2;
      ctx.fill();
    }
    ctx.restore();
  }
  sprig(ctx, 'basil', -52, -24, 0.5, -0.4, G, 1);
}

/* ------------------------------------------------------------------ */
/* generic vessel (jar/bottle) for remaining products                   */
/* ------------------------------------------------------------------ */

function vesselScene(ctx, P, kind) {
  const G = base(P);
  if (kind === 'jar') {
    jar(ctx, 0, 0, 1, G, G.accent, G.accent2);
    sprig(ctx, 'basil', 48, 30, 0.6, 0.5, G, 1);
  } else if (kind === 'bottle') {
    sauceScene(ctx, G, 'oil');
  } else if (kind === 'can') {
    shadow(ctx, 0, 60, 46, 9, 0.15);
    // can
    fillRR(ctx, -36, -52, 72, 104, 8, G.cream);
    strokeRR(ctx, -36, -52, 72, 104, 8, rgba(G.ink, 0.35), 0.9);
    ctx.beginPath();
    ctx.ellipse(0, -52, 36, 8, 0, 0, TAU);
    ctx.fillStyle = tint(G.cream, 0.3);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.3), 0.7);
    ctx.beginPath();
    ctx.ellipse(0, 52, 36, 8, 0, 0, TAU);
    ctx.fillStyle = shade(G.cream, 0.12);
    ctx.fill();
    out(ctx, rgba(G.ink, 0.3), 0.7);
    // label
    fillRR(ctx, -36, -20, 72, 52, 2, G.accent);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, 6, 12 + i * 7, 0, TAU);
      ctx.strokeStyle = rgba(G.cream, 0.4);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 6, 5, 0, TAU);
    ctx.fillStyle = G.cream;
    ctx.fill();
  }
}

/* ------------------------------------------------------------------ */
/* registry                                                            */
/* ------------------------------------------------------------------ */

export function drawArt(ctx, spec, cx, cy, size, palette, rng) {
  const [family, kind] = String(spec).split(':');
  const P = base(palette);
  ctx.save();
  ctx.translate(cx, cy);
  const scale = size / 200;
  ctx.scale(scale, scale);
  switch (family) {
    case 'grain':
      grainScene(ctx, kind || 'wheat', P);
      break;
    case 'fruit':
      if (kind === 'apple') apple(ctx, P, 'apple');
      else if (kind === 'pear') pear(ctx, P);
      else if (kind === 'blueberry' || kind === 'berry') berries(ctx, P, 'blueberry');
      else if (kind === 'grapefruit') orange(ctx, P, '#d18a6c', 'grapefruit');
      else if (kind === 'lemon') orange(ctx, P, '#dcc55c', 'lemon');
      else if (kind === 'lime') orange(ctx, P, '#98af4f', 'lime');
      else if (kind === 'mango') mango(ctx, P);
      else if (kind === 'pineapple') pineapple(ctx, P);
      else if (kind === 'tomato') tomato(ctx, P);
      else if (kind === 'pepper') pepper(ctx, P);
      else if (kind === 'cucumber') cucumber(ctx, P);
      else if (kind === 'coconut') coconut(ctx, P);
      else if (kind === 'cherry') cherryScene(ctx, P);
      else if (kind === 'chickpea') chickpeaScene(ctx, P);
      else orange(ctx, P, '#df8b3f', kind || 'orange');
      break;
    case 'herb':
      sprig(ctx, kind || 'mint', 0, 4, 1.65, 0, P, 1);
      break;
    case 'flower':
      if (kind === 'chamomile') sprig(ctx, 'chamomile', 0, 4, 1.5, 0, P, 1);
      else {
        petalFlower(ctx, 0, -8, 44, P.cream, P.accent, rgba(P.ink, 0.45), 14, 0.2);
        sprig(ctx, 'mint', -44, 46, 0.65, -0.4, P, 1);
      }
      break;
    case 'pasta':
      pastaScene(ctx, P, kind || 'rigatoni');
      break;
    case 'coffee':
      coffee(ctx, P, kind || 'cup');
      break;
    case 'snack':
      if (kind === 'pretzel') pretzel(ctx, P);
      else if (kind === 'crackers') crackers(ctx, P);
      else if (kind === 'popcorn') popcorn(ctx, P);
      else if (kind === 'trail') trailMix(ctx, P);
      else chipsScene(ctx, P);
      break;
    case 'chocolate':
      if (kind === 'gummies') gummies(ctx, P);
      else if (kind === 'toffee') toffee(ctx, P);
      else chocolateBar(ctx, P);
      break;
    case 'fish':
      if (kind === 'sardines') sardineScene(ctx, P);
      else fishScene(ctx, P);
      break;
    case 'dairy':
      dairyScene(ctx, P, kind || 'milk');
      break;
    case 'sauce':
      sauceScene(ctx, P, kind || 'tomato');
      break;
    case 'home': {
      if (kind === 'spray') {
        sprayBottle(ctx, P);
      } else if (kind === 'dish') {
        pumpBottle(ctx, -4, 4, 0.9, P, '#d8e2d4', '#eef0e4', '#2f4d3d');
        // bubbles
        for (let i = 0; i < 7; i++) {
          const a = (i * 2.3) % TAU;
          ctx.beginPath();
          ctx.arc(44 + Math.cos(a) * 22, -16 + Math.sin(a) * 22, 5 + (i % 3) * 3, 0, TAU);
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.fill();
          ctx.strokeStyle = rgba(P.ink, 0.2);
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      } else if (kind === 'laundry') {
        jug(ctx, P, '#d9d6c4', '#e8e4d4');
      } else if (kind === 'pads') {
        pads(ctx, P);
      } else if (kind === 'bags') {
        binBags(ctx, P);
      } else if (kind === 'glass') {
        sprayBottle(ctx, P, '#c6d8df', '#b8d4dd');
      }
      break;
    }
    case 'care':
      if (kind === 'toothpaste') toothpaste(ctx, P);
      else if (kind === 'shampoo') pumpBottle(ctx, 0, 0, 0.95, P, '#cfc0a0', '#e6d7b8', '#27372d');
      else if (kind === 'bodywash') pumpBottle(ctx, 0, 0, 0.95, P, '#cbd3c1', '#e9e2ce', '#2c4034');
      else if (kind === 'soap') soapBar(ctx, P);
      else pumpBottle(ctx, 0, 0, 0.95, P, '#e2cfc2', '#f3e7d9', '#3a3d32');
      break;
    case 'pet':
      petScene(ctx, P, kind || 'dog');
      break;
    case 'frozen':
      frozenScene(ctx, P, kind || 'pizza');
      break;
    case 'baby':
      babyScene(ctx, P, kind || 'bowl');
      break;
    case 'paper':
      paperScene(ctx, P, kind || 'towels');
      break;
    case 'vessel':
      vesselScene(ctx, P, kind || 'jar');
      break;
    case 'pantry':
      if (kind === 'sugar') sugarScene(ctx, P);
      else if (kind === 'vanilla') vanillaScene(ctx, P);
      else if (kind === 'powder') powderScene(ctx, P);
      else if (kind === 'beans') beanScene(ctx, P);
      break;
    default:
      break;
  }
  ctx.restore();
}

export { leaf, sprig, citrusFace, coffeeBean, grainShape, petalFlower };
