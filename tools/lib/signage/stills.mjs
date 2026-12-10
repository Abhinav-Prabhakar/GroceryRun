// Photographic-style vector still lifes for produce posters.
import { P, rgba } from './core.mjs';

function disc(ctx, cx, cy, r, colors) {
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.15, cx, cy, r * 1.1);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.62, colors[1]);
  g.addColorStop(1, colors[2]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

function shadow(ctx, cx, cy, rx, ry, alpha = 0.3) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry));
  g.addColorStop(0, rgba(P.walnut, alpha));
  g.addColorStop(0.6, rgba(P.walnut, alpha * 0.6));
  g.addColorStop(1, rgba(P.walnut, 0));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function spec(ctx, x, y, rx, ry, a = 0.4) {
  ctx.save();
  ctx.shadowColor = `rgba(255,255,255,${a})`;
  ctx.shadowBlur = 16;
  ctx.fillStyle = `rgba(255,255,255,${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function tomato(ctx, cx, cy, rx, ry, hue = 0) {
  const g = ctx.createRadialGradient(cx - rx * 0.35, cy - ry * 0.42, rx * 0.08, cx, cy, rx * 1.08);
  g.addColorStop(0, hue ? '#F58B5F' : '#F07A50');
  g.addColorStop(0.38, '#DC5C35');
  g.addColorStop(0.78, '#B34026');
  g.addColorStop(1, '#862A19');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // soft bottom shade
  const sh = ctx.createLinearGradient(cx, cy + ry * 0.1, cx, cy + ry);
  sh.addColorStop(0, 'rgba(70,20,10,0)');
  sh.addColorStop(1, 'rgba(70,20,10,0.22)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  spec(ctx, cx - rx * 0.38, cy - ry * 0.45, rx * 0.17, ry * 0.1, 0.32);
  spec(ctx, cx - rx * 0.12, cy - ry * 0.62, rx * 0.06, ry * 0.035, 0.5);

  // calyx
  const top = cy - ry * 0.88;
  ctx.save();
  ctx.translate(cx, top);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5 + 0.22);
    const lg = ctx.createLinearGradient(0, 0, 0, 34);
    lg.addColorStop(0, '#3F6B42');
    lg.addColorStop(1, '#234729');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.bezierCurveTo(10, 6, 16, 20, 4, 34);
    ctx.bezierCurveTo(0, 24, -2, 12, 0, 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#2C5231';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3A5E36';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.bezierCurveTo(3, -14, 0, -24, -6, -28);
  ctx.stroke();
  ctx.restore();
}

function lemon(ctx, cx, cy, rx, ry, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const g = ctx.createRadialGradient(-rx * 0.35, -ry * 0.4, rx * 0.1, 0, 0, rx * 1.05);
  g.addColorStop(0, '#F7DD7E');
  g.addColorStop(0.5, '#E7BE4F');
  g.addColorStop(0.85, '#CFA033');
  g.addColorStop(1, '#B98522');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  // nubs
  ctx.fillStyle = '#C99A2E';
  ctx.beginPath(); ctx.ellipse(-rx * 0.98, 0, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(rx * 0.98, 0, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  // pores
  ctx.fillStyle = 'rgba(120,85,20,0.18)';
  const dots = [[-30, -20], [24, -30], [50, 12], [-52, 18], [12, 30], [-12, -38], [40, -8], [-40, -2]];
  for (const [x, y] of dots) {
    ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  spec(ctx, -rx * 0.35, -ry * 0.45, rx * 0.18, ry * 0.09, 0.32);
  ctx.restore();
}

function radish(ctx, cx, cy) {
  // leaves
  ctx.save();
  ctx.translate(cx, cy - 6);
  ctx.strokeStyle = '#3F6B42';
  ctx.lineWidth = 4;
  for (const [dx, dy, a] of [[-16, -80, -0.5], [4, -92, 0.05], [22, -78, 0.5]]) {
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-4, -30, -6, -52, 0, -74);
    ctx.stroke();
    const lg = ctx.createLinearGradient(0, -30, 0, -90);
    lg.addColorStop(0, '#4C7A4E');
    lg.addColorStop(1, '#2A4F31');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.bezierCurveTo(-18, -44, -18, -66, 0, -84);
    ctx.bezierCurveTo(18, -66, 18, -44, 0, -30);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // root
  const g = ctx.createRadialGradient(cx - 22, cy - 30, 5, cx, cy, 85);
  g.addColorStop(0, '#E68383');
  g.addColorStop(0.45, '#C34D5C');
  g.addColorStop(1, '#8E2E44');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - 44, cy - 22);
  ctx.bezierCurveTo(cx - 58, cy + 30, cx - 34, cy + 66, cx, cy + 78);
  ctx.bezierCurveTo(cx + 34, cy + 66, cx + 58, cy + 30, cx + 44, cy - 22);
  ctx.bezierCurveTo(cx + 32, cy - 44, cx - 32, cy - 44, cx - 44, cy - 22);
  ctx.fill();
  // pale tip
  const t = ctx.createLinearGradient(cx, cy + 38, cx, cy + 80);
  t.addColorStop(0, 'rgba(246,232,214,0)');
  t.addColorStop(1, 'rgba(246,232,214,0.78)');
  ctx.fillStyle = t;
  ctx.beginPath();
  ctx.moveTo(cx - 26, cy + 44);
  ctx.bezierCurveTo(cx - 18, cy + 66, cx - 6, cy + 76, cx, cy + 78);
  ctx.bezierCurveTo(cx + 6, cy + 76, cx + 18, cy + 66, cx + 26, cy + 44);
  ctx.bezierCurveTo(cx + 10, cy + 52, cx - 10, cy + 52, cx - 26, cy + 44);
  ctx.fill();
  spec(ctx, cx - 18, cy - 18, 7, 15, 0.4);
}

function leaf(ctx, x, y, len, wid, rot, colors = ['#4C7A4E', '#294E31']) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const g = ctx.createLinearGradient(0, -wid, len, wid);
  g.addColorStop(0, colors[0]);
  g.addColorStop(1, colors[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.28, -wid * 1.4, len * 0.8, -wid * 1.15, len, 0);
  ctx.bezierCurveTo(len * 0.78, wid * 1.1, len * 0.26, wid * 1.35, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(235,245,225,0.28)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.bezierCurveTo(len * 0.35, -wid * 0.3, len * 0.7, -wid * 0.2, len - 3, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawProduceStill(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 1000, h / 700);

  disc(ctx, 512, 312, 318, ['#E3B562', '#D9A441', '#C48D32']);
  // a thin light rim
  ctx.strokeStyle = 'rgba(251,250,246,0.18)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(512, 312, 318, 0, Math.PI * 2);
  ctx.stroke();

  // shadows on the table / disc
  shadow(ctx, 390, 620, 190, 34, 0.34);
  shadow(ctx, 620, 640, 150, 28, 0.3);
  shadow(ctx, 790, 630, 120, 24, 0.3);
  shadow(ctx, 275, 640, 80, 18, 0.28);

  // back tomato
  tomato(ctx, 690, 468, 96, 90);
  // mid tomato
  tomato(ctx, 585, 520, 118, 110, 1);
  // front tomato
  tomato(ctx, 400, 505, 152, 142);

  // lemon
  lemon(ctx, 800, 584, 108, 74, -0.22);

  // radish
  radish(ctx, 280, 570);

  // loose leaves
  leaf(ctx, 870, 650, 96, 30, -0.55);
  leaf(ctx, 905, 628, 78, 24, -1.05, ['#557F52', '#2C5033']);
  leaf(ctx, 172, 650, 92, 28, -2.55, ['#587F55', '#2B4F32']);
  leaf(ctx, 206, 632, 68, 22, -2.05);

  // fine table line
  ctx.strokeStyle = 'rgba(74,52,40,0.24)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(110, 674);
  ctx.lineTo(900, 674);
  ctx.stroke();

  ctx.restore();
}

function orangeHalf(ctx, cx, cy, r) {
  shadow(ctx, cx, cy + r * 0.9, r * 0.95, r * 0.2, 0.3);
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
  g.addColorStop(0, '#F7C05A');
  g.addColorStop(0.6, '#EE9A35');
  g.addColorStop(1, '#D67920');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // pith
  ctx.fillStyle = '#F7E9CE';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
  ctx.fill();
  const fg = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.05, cx, cy, r * 0.82);
  fg.addColorStop(0, '#FFB24C');
  fg.addColorStop(0.7, '#F08D2B');
  fg.addColorStop(1, '#D8731C');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2);
  ctx.fill();
  // segments
  ctx.strokeStyle = 'rgba(255,240,215,0.65)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6);
    ctx.lineTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,244,225,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,248,232,0.85)';
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  spec(ctx, cx - r * 0.35, cy - r * 0.42, r * 0.2, r * 0.1, 0.45);
}

function watermelonSlice(ctx, cx, cy, r) {
  // flat top at cy, radius r
  shadow(ctx, cx, cy + r * 0.75, r * 0.95, r * 0.18, 0.3);
  const drawBand = (radius, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy);
    ctx.arc(cx, cy, radius, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();
  };
  drawBand(r, '#2E5E3A');
  drawBand(r * 0.92, '#E9E3C8');
  const g = ctx.createRadialGradient(cx - r * 0.3, cy + r * 0.3, r * 0.1, cx, cy + r * 0.15, r * 0.9);
  g.addColorStop(0, '#F06A63');
  g.addColorStop(0.6, '#DD4748');
  g.addColorStop(1, '#B72F38');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.84, cy);
  ctx.arc(cx, cy, r * 0.84, Math.PI, 0, true);
  ctx.closePath();
  ctx.fill();
  // seeds
  ctx.fillStyle = '#2A1A18';
  const seeds = [
    [-0.5, 0.38], [-0.18, 0.56], [0.16, 0.6], [0.48, 0.42], [-0.32, 0.24],
    [0.02, 0.28], [0.33, 0.2],
  ];
  for (const [sx, sy] of seeds) {
    ctx.save();
    ctx.translate(cx + sx * r, cy + sy * r);
    ctx.rotate(-0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.022, r * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  spec(ctx, cx - r * 0.34, cy + r * 0.4, r * 0.16, r * 0.06, 0.35);
}

function kiwiHalf(ctx, cx, cy, r) {
  shadow(ctx, cx, cy + r * 0.9, r * 0.9, r * 0.18, 0.26);
  const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.05, cx, cy, r);
  g.addColorStop(0, '#B7C96A');
  g.addColorStop(0.7, '#8FAF4D');
  g.addColorStop(1, '#6B8B39');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // flesh
  ctx.fillStyle = '#A8C062';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
  ctx.fill();
  // rays
  ctx.strokeStyle = 'rgba(226,234,176,0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const a = (i * Math.PI * 2) / 26;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.18, cy + Math.sin(a) * r * 0.18);
    ctx.lineTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82);
    ctx.stroke();
  }
  // seeds
  ctx.fillStyle = '#241C17';
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI * 2) / 18 + 0.08;
    const rr = r * (0.32 + (i % 3) * 0.08);
    ctx.save();
    ctx.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, 2.4, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#F1E9C9';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,235,200,0.7)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawCutFruitStill(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / 1000, h / 700);

  disc(ctx, 585, 300, 320, ['#D97755', '#C0603C', '#A84C2D']);
  ctx.strokeStyle = 'rgba(251,250,246,0.18)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(585, 300, 320, 0, Math.PI * 2);
  ctx.stroke();

  // mint leaves behind
  leaf(ctx, 250, 330, 100, 34, -0.9, ['#5D8A56', '#2E5433']);
  leaf(ctx, 820, 600, 88, 30, -0.2, ['#5D8A56', '#2E5433']);
  leaf(ctx, 860, 575, 64, 23, 0.55);

  watermelonSlice(ctx, 340, 430, 200);
  kiwiHalf(ctx, 560, 600, 92);
  orangeHalf(ctx, 730, 390, 150);

  // juice droplets
  const drop = (cx, cy, r, color) => {
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 1, cx, cy, r);
    g.addColorStop(0, color[0]);
    g.addColorStop(1, color[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    spec(ctx, cx - r * 0.3, cy - r * 0.3, r * 0.28, r * 0.17, 0.4);
  };
  drop(470, 645, 12, ['#F58F50', '#DD6A2C']);
  drop(500, 625, 7, ['#F7A266', '#E07A36']);
  drop(890, 440, 9, ['#F06A63', '#C23B3D']);
  drop(860, 460, 5, ['#F58F80', '#CE4C4B']);

  ctx.restore();
}

export function drawGift(ctx, cx, cy, size, {
  box = P.cream, ribbon = P.terracotta, shade = P.creamDeep,
} = {}) {
  const s = size / 100;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(s, s);

  // ground shadow
  ctx.fillStyle = 'rgba(21,21,21,0.14)';
  ctx.beginPath();
  ctx.ellipse(50, 92, 34, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // box body with a right-side shade
  ctx.fillStyle = box;
  ctx.fillRect(20, 48, 60, 40);
  ctx.fillStyle = shade;
  ctx.fillRect(66, 48, 14, 40);
  // lid
  ctx.fillStyle = box;
  ctx.fillRect(14, 36, 72, 13);
  ctx.fillStyle = shade;
  ctx.fillRect(72, 36, 14, 13);
  ctx.fillStyle = 'rgba(21,21,21,0.08)';
  ctx.fillRect(14, 48, 72, 2);

  // vertical ribbon
  ctx.fillStyle = ribbon;
  ctx.fillRect(44, 48, 12, 40);
  // lid ribbon band
  ctx.fillRect(14, 38, 72, 9);

  // bow loops — filled crescents
  ctx.fillStyle = ribbon;
  ctx.beginPath();
  ctx.moveTo(50, 39);
  ctx.bezierCurveTo(34, 36, 24, 24, 30, 18);
  ctx.bezierCurveTo(38, 12, 49, 22, 50, 34);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(50, 39);
  ctx.bezierCurveTo(66, 36, 76, 24, 70, 18);
  ctx.bezierCurveTo(62, 12, 51, 22, 50, 34);
  ctx.closePath();
  ctx.fill();
  // inner loop cut-outs
  ctx.fillStyle = box;
  ctx.beginPath();
  ctx.moveTo(46, 35);
  ctx.bezierCurveTo(35, 32, 30, 24, 33, 21);
  ctx.bezierCurveTo(38, 18, 45, 26, 46, 34);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(54, 35);
  ctx.bezierCurveTo(65, 32, 70, 24, 67, 21);
  ctx.bezierCurveTo(62, 18, 55, 26, 54, 34);
  ctx.closePath();
  ctx.fill();
  // tails
  ctx.fillStyle = ribbon;
  ctx.beginPath();
  ctx.moveTo(49, 40);
  ctx.bezierCurveTo(44, 48, 38, 52, 33, 52);
  ctx.lineTo(36, 44);
  ctx.bezierCurveTo(40, 42, 44, 40, 48, 37);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(51, 40);
  ctx.bezierCurveTo(56, 48, 62, 52, 67, 52);
  ctx.lineTo(64, 44);
  ctx.bezierCurveTo(60, 42, 56, 40, 52, 37);
  ctx.closePath();
  ctx.fill();
  // knot
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.ellipse(50, 38, 6.2, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ribbon;
  ctx.beginPath();
  ctx.ellipse(50, 37.4, 5.2, 4.3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
