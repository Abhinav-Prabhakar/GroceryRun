// Brand marks, line illustrations and pictograms.
import { P, rgba, drawRule } from './core.mjs';

// ---------------------------------------------------------------------------
// Monogram — an M drawn with two stems, a central valley and a meridian axis.
// Coordinates are a 512 square; drawn at any size.
// ---------------------------------------------------------------------------
export function drawMonogram(ctx, x, y, size, color = P.forest, {
  meridian = true, line = 1, alpha = 1, axisAlpha = 1,
} = {}) {
  const s = (size / 512) * line;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = rgba(color, alpha);
  ctx.fillStyle = rgba(color, alpha);
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  if (meridian) {
    ctx.strokeStyle = rgba(color, alpha * axisAlpha);
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(256, 52);
    ctx.lineTo(256, 460);
    ctx.stroke();
  }
  ctx.strokeStyle = rgba(color, alpha);
  ctx.lineWidth = 29;
  ctx.beginPath();
  ctx.moveTo(128, 390);
  ctx.lineTo(128, 122);
  ctx.lineTo(256, 330);
  ctx.lineTo(384, 122);
  ctx.lineTo(384, 390);
  ctx.stroke();
  ctx.restore();
}

export function drawMonogramCircle(ctx, cx, cy, diameter, {
  bg = P.forest, fg = P.cream, ring = null, meridian = false,
} = {}) {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, diameter / 2, 0, Math.PI * 2);
  ctx.fill();
  if (ring) {
    ctx.strokeStyle = rgba(ring, 0.55);
    ctx.lineWidth = diameter * 0.006;
    ctx.beginPath();
    ctx.arc(cx, cy, diameter * 0.455, 0, Math.PI * 2);
    ctx.stroke();
  }
  const markSize = diameter * 0.67;
  drawMonogram(ctx, cx - markSize / 2, cy - markSize / 2, markSize, fg, {
    meridian, axisAlpha: 0.75, line: 1,
  });
  ctx.restore();
}

export function drawMonogramSeal(ctx, cx, cy, diameter, {
  color = P.forest, ink = P.cream, weight = 1,
} = {}) {
  // A line-drawn roundel: hairline ring + M.
  ctx.save();
  ctx.strokeStyle = rgba(color, 0.55 * weight);
  ctx.lineWidth = diameter * 0.004;
  ctx.beginPath();
  ctx.arc(cx, cy, diameter * 0.49, 0, Math.PI * 2);
  ctx.stroke();
  const markSize = diameter * 0.54;
  drawMonogram(ctx, cx - markSize / 2, cy - markSize / 2, markSize, color, { meridian: false, alpha: weight });
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Line illustrations for department signs. 100 x 100 local units.
// ---------------------------------------------------------------------------
const IL = {
  produce: (c, color, accent) => {
    c.stroke(constant(1.5, color));
    // apple
    c.beginPath();
    c.moveTo(50, 31);
    c.bezierCurveTo(46, 25, 39, 25, 35, 29);
    c.bezierCurveTo(22, 37, 20, 58, 27, 74);
    c.bezierCurveTo(32, 85, 43, 89, 50, 83);
    c.bezierCurveTo(57, 89, 68, 85, 73, 74);
    c.bezierCurveTo(80, 58, 78, 37, 65, 29);
    c.bezierCurveTo(61, 25, 54, 25, 50, 31);
    c.stroke();
    // stem
    c.beginPath();
    c.moveTo(50, 30);
    c.bezierCurveTo(49, 23, 51, 19, 53, 15);
    c.stroke();
    // leaf
    c.stroke(constant(1.3, accent));
    c.beginPath();
    c.moveTo(53, 19);
    c.bezierCurveTo(60, 12, 71, 12, 74, 14);
    c.bezierCurveTo(73, 23, 63, 27, 53, 22);
    c.stroke();
    c.beginPath();
    c.moveTo(54, 21);
    c.bezierCurveTo(61, 20, 68, 17, 72, 15);
    c.stroke();
    // highlight
    c.stroke(constant(0.9, color, 0.5));
    c.beginPath();
    c.arc(50, 57, 24, Math.PI * 1.12, Math.PI * 1.5);
    c.stroke();
  },

  bakery: (c, color, accent) => {
    c.stroke(constant(1.4, color));
    c.beginPath();
    c.moveTo(50, 90);
    c.bezierCurveTo(49, 70, 50, 48, 50, 26);
    c.stroke();
    const grain = (side, y, len = 15) => {
      const dir = side === 'l' ? -1 : 1;
      c.beginPath();
      c.moveTo(50, y + 7);
      c.bezierCurveTo(50 + dir * 9, y + 4, 50 + dir * len, y - 4, 50 + dir * (len + 2), y - 11);
      c.bezierCurveTo(50 + dir * (len - 4), y + 1, 50 + dir * 6, y + 6, 50, y + 7);
      c.stroke();
      c.beginPath();
      c.moveTo(50 + dir * (len + 2), y - 11);
      c.lineTo(50 + dir * (len + 9), y - 17);
      c.moveTo(50 + dir * (len + 1), y - 8);
      c.lineTo(50 + dir * (len + 10), y - 12);
      c.stroke();
    };
    for (const y of [32, 44, 56, 68]) { grain('l', y); grain('r', y); }
    c.stroke(constant(1.2, accent));
    c.beginPath();
    c.moveTo(44, 74);
    c.bezierCurveTo(47, 71, 53, 71, 56, 74);
    c.stroke();
    c.beginPath();
    c.arc(50, 72, 2.2, 0, Math.PI * 2);
    c.fillStyle = rgba(accent, 0.8);
    c.fill();
  },

  cafe: (c, color, accent) => {
    c.stroke(constant(1.4, color));
    c.beginPath();
    c.ellipse(50, 80, 30, 4.5, 0, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(30, 46);
    c.lineTo(33, 69);
    c.bezierCurveTo(34, 77, 42, 79, 50, 79);
    c.bezierCurveTo(58, 79, 66, 77, 67, 69);
    c.lineTo(70, 46);
    c.stroke();
    c.beginPath();
    c.ellipse(50, 46, 20, 4, 0, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(39, 48.5);
    c.bezierCurveTo(45, 50, 55, 50, 61, 48.5);
    c.stroke();
    // handle
    c.beginPath();
    c.moveTo(69, 51);
    c.bezierCurveTo(82, 50, 83, 64, 69, 65);
    c.stroke();
    // steam
    c.stroke(constant(1.1, accent));
    c.beginPath();
    c.moveTo(42, 35);
    c.bezierCurveTo(37, 29, 46, 25, 41, 18);
    c.stroke();
    c.beginPath();
    c.moveTo(58, 35);
    c.bezierCurveTo(53, 29, 62, 25, 57, 18);
    c.stroke();
  },

  deli: (c, color, accent) => {
    c.stroke(constant(1.4, color));
    c.beginPath();
    c.moveTo(18, 84);
    c.bezierCurveTo(32, 62, 58, 44, 84, 26);
    c.stroke();
    const leaf = (x, y, ang, len = 12, w = 4.6, fill = false) => {
      c.save();
      c.translate(x, y);
      c.rotate(ang);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(w, -w, len * 0.7, -w, len, 0);
      c.bezierCurveTo(len * 0.7, w, w, w, 0, 0);
      c.stroke();
      c.beginPath();
      c.moveTo(1, 0);
      c.lineTo(len - 1, 0);
      c.stroke();
      c.restore();
    };
    leaf(28, 74, -0.85);
    leaf(39, 65, 0.62);
    leaf(49, 54, -0.85);
    leaf(61, 46, 0.6);
    leaf(72, 36, -0.85);
    c.fillStyle = rgba(accent, 0.9);
    c.beginPath(); c.arc(58, 58, 4.4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(68, 48, 3.4, 0, Math.PI * 2); c.fill();
    c.fillStyle = rgba(color, 0.85);
    c.beginPath(); c.arc(84, 30, 2.1, 0, Math.PI * 2); c.fill();
  },

  'meat-seafood': (c, color, accent) => {
    c.stroke(constant(1.4, color));
    c.beginPath();
    c.moveTo(16, 52);
    c.bezierCurveTo(26, 34, 51, 29, 68, 37);
    c.bezierCurveTo(77, 41, 82, 47, 85, 52);
    c.bezierCurveTo(82, 57, 77, 63, 68, 67);
    c.bezierCurveTo(51, 75, 26, 70, 16, 52);
    c.stroke();
    c.beginPath();
    c.moveTo(85, 52);
    c.lineTo(95, 38);
    c.bezierCurveTo(93, 46, 93, 58, 95, 66);
    c.closePath();
    c.stroke();
    c.beginPath();
    c.moveTo(35, 37);
    c.bezierCurveTo(43, 42, 43, 62, 35, 67);
    c.stroke();
    c.beginPath();
    c.arc(28, 51, 1.7, 0, Math.PI * 2);
    c.fillStyle = rgba(color, 1);
    c.fill();
    c.beginPath();
    c.moveTo(48, 32);
    c.bezierCurveTo(53, 25, 60, 25, 64, 31);
    c.stroke();
    c.stroke(constant(1.1, accent, 0.8));
    c.beginPath();
    c.moveTo(24, 82);
    c.bezierCurveTo(30, 78, 36, 86, 42, 82);
    c.bezierCurveTo(48, 78, 54, 86, 60, 82);
    c.stroke();
  },

  dairy: (c, color, accent) => {
    c.stroke(constant(1.4, color));
    c.beginPath();
    c.roundRect(43, 17, 14, 9, 1.5);
    c.stroke();
    c.beginPath();
    c.moveTo(45, 26);
    c.lineTo(45, 38);
    c.bezierCurveTo(45, 43, 35, 44, 35, 53);
    c.lineTo(35, 78);
    c.bezierCurveTo(35, 84, 41, 86, 50, 86);
    c.bezierCurveTo(59, 86, 65, 84, 65, 78);
    c.lineTo(65, 53);
    c.bezierCurveTo(65, 44, 55, 43, 55, 38);
    c.lineTo(55, 26);
    c.stroke();
    c.stroke(constant(1.0, color, 0.55));
    c.beginPath(); c.moveTo(37, 58); c.lineTo(63, 58); c.stroke();
    c.beginPath(); c.moveTo(37, 66); c.lineTo(63, 66); c.stroke();
    c.fillStyle = rgba(accent, 0.9);
    c.beginPath();
    c.moveTo(50, 62);
    c.bezierCurveTo(46, 68, 46, 73, 50, 74);
    c.bezierCurveTo(54, 73, 54, 68, 50, 62);
    c.fill();
    c.strokeStyle = rgba(accent, 0.85);
    c.beginPath();
    c.roundRect(43, 17, 14, 9, 1.5);
    c.stroke();
  },

  frozen: (c, color, accent) => {
    c.stroke(constant(1.4, color));
    for (let i = 0; i < 6; i++) {
      c.save();
      c.translate(50, 50);
      c.rotate((i * Math.PI) / 3);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -34); c.stroke();
      c.beginPath(); c.moveTo(0, -19); c.lineTo(-8, -27); c.stroke();
      c.beginPath(); c.moveTo(0, -19); c.lineTo(8, -27); c.stroke();
      c.beginPath(); c.moveTo(0, -30); c.lineTo(-5, -36); c.stroke();
      c.beginPath(); c.moveTo(0, -30); c.lineTo(5, -36); c.stroke();
      c.restore();
    }
    c.fillStyle = rgba(accent, 0.9);
    c.beginPath(); c.arc(50, 50, 3.2, 0, Math.PI * 2); c.fill();
  },

  pantry: (c, color, accent) => {
    c.stroke(constant(1.4, color));
    c.beginPath();
    c.roundRect(34, 20, 32, 10, 2);
    c.stroke();
    for (let x = 39; x <= 61; x += 5.5) {
      c.beginPath(); c.moveTo(x, 22); c.lineTo(x, 28); c.stroke();
    }
    c.beginPath();
    c.moveTo(33, 31);
    c.lineTo(33, 78);
    c.bezierCurveTo(33, 85, 40, 87, 50, 87);
    c.bezierCurveTo(60, 87, 67, 85, 67, 78);
    c.lineTo(67, 31);
    c.closePath();
    c.stroke();
    c.stroke(constant(1.0, color, 0.5));
    c.beginPath(); c.roundRect(38, 52, 24, 19, 1); c.stroke();
    c.beginPath(); c.moveTo(42, 58); c.lineTo(58, 58); c.stroke();
    c.beginPath(); c.moveTo(42, 64); c.lineTo(54, 64); c.stroke();
    c.strokeStyle = rgba(accent, 0.9);
    c.beginPath();
    c.moveTo(66, 27);
    c.bezierCurveTo(73, 18, 80, 20, 82, 23);
    c.bezierCurveTo(78, 31, 70, 32, 66, 27);
    c.stroke();
  },

  'beer-wine': (c, color, accent) => {
    c.stroke(constant(1.4, color));
    // bottle
    c.beginPath();
    c.moveTo(37, 18);
    c.lineTo(45, 18);
    c.lineTo(45, 32);
    c.bezierCurveTo(45, 39, 33, 42, 33, 52);
    c.lineTo(33, 83);
    c.bezierCurveTo(33, 88, 39, 89, 47, 89);
    c.bezierCurveTo(55, 89, 59, 88, 59, 83);
    c.lineTo(59, 52);
    c.bezierCurveTo(59, 42, 49, 39, 49, 32);
    c.lineTo(49, 18);
    c.closePath();
    c.stroke();
    c.stroke(constant(1.0, color, 0.55));
    c.beginPath(); c.moveTo(35, 62); c.lineTo(57, 62); c.stroke();
    c.beginPath(); c.moveTo(35, 68); c.lineTo(57, 68); c.stroke();
    // glass
    c.stroke(constant(1.4, color));
    c.beginPath();
    c.moveTo(63, 40);
    c.bezierCurveTo(63, 58, 66, 66, 70, 68);
    c.bezierCurveTo(74, 66, 77, 58, 77, 40);
    c.stroke();
    c.beginPath();
    c.moveTo(63, 46);
    c.bezierCurveTo(66, 48, 74, 48, 77, 46);
    c.stroke();
    c.beginPath();
    c.moveTo(70, 68);
    c.lineTo(70, 82);
    c.moveTo(61, 84);
    c.lineTo(79, 84);
    c.stroke();
    c.fillStyle = rgba(accent, 0.9);
    c.beginPath();
    c.moveTo(64, 48);
    c.bezierCurveTo(66, 56, 69, 61, 70, 62);
    c.bezierCurveTo(72, 59, 75, 53, 76, 48);
    c.closePath();
    c.fill();
  },

  'health-beauty': (c, color, accent) => {
    c.stroke(constant(1.4, color));
    c.beginPath();
    c.roundRect(36, 42, 28, 42, 4);
    c.stroke();
    c.beginPath();
    c.moveTo(44, 42); c.lineTo(44, 33);
    c.lineTo(56, 33); c.lineTo(56, 42);
    c.stroke();
    c.beginPath();
    c.roundRect(45, 20, 10, 13, 2);
    c.stroke();
    c.beginPath();
    c.ellipse(50, 17, 5, 3.6, 0, 0, Math.PI * 2);
    c.stroke();
    c.stroke(constant(1.0, color, 0.5));
    c.beginPath(); c.moveTo(39, 58); c.lineTo(61, 58); c.stroke();
    c.beginPath(); c.moveTo(39, 64); c.lineTo(55, 64); c.stroke();
    c.strokeStyle = rgba(accent, 0.9);
    c.beginPath();
    c.moveTo(72, 52);
    c.bezierCurveTo(80, 44, 87, 47, 88, 50);
    c.bezierCurveTo(83, 58, 76, 59, 72, 54);
    c.stroke();
    c.beginPath(); c.moveTo(73, 54); c.bezierCurveTo(78, 52, 83, 50, 86, 50); c.stroke();
  },

  'home-pet': (c, color, accent) => {
    c.stroke(constant(1.4, color));
    c.beginPath();
    c.moveTo(22, 50);
    c.lineTo(48, 24);
    c.lineTo(74, 50);
    c.stroke();
    c.beginPath();
    c.moveTo(28, 46);
    c.lineTo(28, 84);
    c.lineTo(68, 84);
    c.lineTo(68, 46);
    c.stroke();
    c.beginPath();
    c.moveTo(43, 84);
    c.lineTo(43, 66);
    c.lineTo(53, 66);
    c.lineTo(53, 84);
    c.stroke();
    c.beginPath();
    c.arc(48, 42, 4.2, 0, Math.PI * 2);
    c.stroke();
    // paw
    c.strokeStyle = rgba(accent, 0.9);
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(76, 68, 5.2, 0, Math.PI * 2);
    c.fillStyle = rgba(accent, 0.92);
    c.fill();
    for (const [x, y] of [[69, 59], [74, 56], [80, 58], [84, 64]]) {
      c.beginPath(); c.arc(x, y, 2.1, 0, Math.PI * 2); c.fill();
    }
  },

  checkout: (c, color, accent) => {
    c.stroke(constant(1.4, color));
    // basket
    c.beginPath();
    c.moveTo(24, 48);
    c.lineTo(76, 48);
    c.lineTo(69, 84);
    c.lineTo(31, 84);
    c.closePath();
    c.stroke();
    c.beginPath();
    c.moveTo(30, 48);
    c.bezierCurveTo(30, 30, 70, 30, 70, 48);
    c.stroke();
    c.stroke(constant(0.9, color, 0.5));
    for (let x = 37; x <= 63; x += 6.5) {
      c.beginPath(); c.moveTo(x, 52); c.lineTo(x - 2, 81); c.stroke();
    }
    // contents
    c.strokeStyle = rgba(accent, 0.95);
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(39, 46);
    c.bezierCurveTo(33, 32, 33, 25, 39, 18);
    c.stroke();
    c.beginPath();
    c.moveTo(58, 46);
    c.lineTo(58, 27);
    c.lineTo(64, 27);
    c.lineTo(64, 46);
    c.stroke();
    c.beginPath();
    c.moveTo(58, 27);
    c.lineTo(61, 21);
    c.stroke();
    c.beginPath();
    c.moveTo(49, 44);
    c.bezierCurveTo(45, 36, 48, 31, 53, 34);
    c.bezierCurveTo(54, 39, 53, 42, 49, 44);
    c.stroke();
  },

  service: (c, color, accent) => {
    c.stroke(constant(1.4, color));
    c.beginPath();
    c.moveTo(28, 26);
    c.bezierCurveTo(20, 26, 20, 36, 27, 37);
    c.stroke();
    c.beginPath();
    c.moveTo(72, 26);
    c.bezierCurveTo(80, 26, 80, 36, 73, 37);
    c.stroke();
    c.beginPath();
    c.moveTo(29, 69);
    c.bezierCurveTo(29, 44, 38, 32, 50, 30);
    c.bezierCurveTo(62, 32, 71, 44, 71, 69);
    c.stroke();
    c.beginPath(); c.moveTo(26, 71); c.lineTo(74, 71); c.stroke();
    c.beginPath(); c.moveTo(23, 77); c.lineTo(77, 77); c.stroke();
    c.beginPath(); c.arc(50, 24, 2.6, 0, Math.PI * 2); c.stroke();
    c.fillStyle = rgba(accent, 0.9);
    c.beginPath(); c.arc(50, 77, 2.2, 0, Math.PI * 2); c.fill();
  },

  pharmacy: (c, color, accent) => {
    c.stroke(constant(1.4, color));
    c.beginPath();
    c.moveTo(23, 49);
    c.lineTo(77, 49);
    c.bezierCurveTo(74, 70, 64, 83, 50, 83);
    c.bezierCurveTo(36, 83, 26, 70, 23, 49);
    c.closePath();
    c.stroke();
    c.beginPath(); c.ellipse(50, 49, 27, 5.2, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = rgba(accent, 0.95);
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(67, 26);
    c.lineTo(52, 46);
    c.stroke();
    c.beginPath();
    c.arc(49, 49, 4.3, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = rgba(color, 0.65);
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(31, 60);
    c.bezierCurveTo(37, 67, 43, 70, 50, 70);
    c.stroke();
  },

  restrooms: (c, color, accent) => {
    c.stroke(constant(2.0, color));
    c.fillStyle = rgba(color, 1);
    c.beginPath(); c.arc(35, 25, 5.4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(35, 32); c.lineTo(35, 57); c.stroke();
    c.beginPath(); c.moveTo(35, 38); c.lineTo(26, 50); c.stroke();
    c.beginPath(); c.moveTo(35, 38); c.lineTo(44, 50); c.stroke();
    c.beginPath(); c.moveTo(35, 57); c.lineTo(28, 82); c.stroke();
    c.beginPath(); c.moveTo(35, 57); c.lineTo(42, 82); c.stroke();
    c.beginPath(); c.arc(65, 25, 5.4, 0, Math.PI * 2); c.fill();
    c.beginPath();
    c.moveTo(56, 38); c.lineTo(74, 38); c.lineTo(76, 68); c.lineTo(54, 68); c.closePath();
    c.stroke();
    c.beginPath(); c.moveTo(60, 68); c.lineTo(58, 84); c.stroke();
    c.beginPath(); c.moveTo(70, 68); c.lineTo(72, 84); c.stroke();
    c.fillStyle = rgba(accent, 0.9);
    c.beginPath(); c.arc(35, 25, 1.6, 0, Math.PI * 2); c.fill();
  },

  floral: (c, color, accent) => {
    c.stroke(constant(1.4, color));
    c.beginPath();
    c.moveTo(50, 90);
    c.bezierCurveTo(48, 74, 50, 58, 50, 44);
    c.stroke();
    c.beginPath();
    c.moveTo(49, 70);
    c.bezierCurveTo(40, 64, 34, 66, 31, 71);
    c.bezierCurveTo(38, 78, 45, 77, 49, 70);
    c.stroke();
    c.beginPath();
    c.moveTo(50, 82);
    c.bezierCurveTo(58, 77, 64, 79, 66, 84);
    c.bezierCurveTo(59, 89, 53, 88, 50, 82);
    c.stroke();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const x = 50 + Math.cos(a) * 12.5;
      const y = 34 + Math.sin(a) * 12.5;
      c.beginPath();
      c.ellipse(x, y, 8.2, 6.0, a, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = rgba(accent, 0.92);
    c.beginPath(); c.arc(50, 34, 4.2, 0, Math.PI * 2); c.fill();
    c.strokeStyle = rgba(accent, 0.9);
    c.beginPath();
    c.moveTo(64, 58);
    c.bezierCurveTo(68, 50, 74, 48, 79, 50);
    c.bezierCurveTo(76, 58, 71, 61, 64, 58);
    c.stroke();
  },
};

function constant(width, color, alpha = 1) {
  return { width, color: rgba(color, alpha) };
}

export function drawIllustration(ctx, name, cx, cy, size, {
  color = P.cream, accent = P.ochre, alpha = 1, ring = 0.15, rotate = 0,
} = {}) {
  const fn = IL[name];
  if (!fn) throw new Error(`Unknown illustration "${name}"`);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotate);
  ctx.scale(size / 100, size / 100);
  if (ring) {
    ctx.strokeStyle = rgba(color, ring * alpha);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(0, 0, 47, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.translate(-50, -50);
  const c = {
    stroke: (s) => { ctx.strokeStyle = s.color; ctx.lineWidth = s.width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); },
    fillStyle: null,
    beginPath: () => ctx.beginPath(),
    moveTo: (x, y) => ctx.moveTo(x, y),
    lineTo: (x, y) => ctx.lineTo(x, y),
    bezierCurveTo: (a, b, c2, d, e, f) => ctx.bezierCurveTo(a, b, c2, d, e, f),
    quadraticCurveTo: (a, b, c2, d) => ctx.quadraticCurveTo(a, b, c2, d),
    arc: (x, y, r, a0, a1) => ctx.arc(x, y, r, a0, a1),
    ellipse: (x, y, rx, ry, rot, a0, a1) => ctx.ellipse(x, y, rx, ry, rot, a0, a1),
    roundRect: (x, y, w, h, r) => ctx.roundRect(x, y, w, h, r),
    closePath: () => ctx.closePath(),
    stroke: (s) => {
      if (s) { ctx.strokeStyle = s.color; ctx.lineWidth = s.width; }
      else ctx.stroke();
    },
    fill: () => ctx.fill(),
    save: () => ctx.save(),
    restore: () => ctx.restore(),
    translate: (x, y) => ctx.translate(x, y),
    rotate: (a) => ctx.rotate(a),
    set fillStyle(v) { ctx.fillStyle = v; },
    get fillStyle() { return ctx.fillStyle; },
    set strokeStyle(v) { ctx.strokeStyle = v; },
    get strokeStyle() { return ctx.strokeStyle; },
    set lineWidth(v) { ctx.lineWidth = v; },
    get lineWidth() { return ctx.lineWidth; },
  };
  fn(c, color, accent);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Wayfinding pictograms. 100 x 100, heavier stroke.
// ---------------------------------------------------------------------------
export function drawPictogram(ctx, name, cx, cy, size, color = P.forest, accent = P.terracotta) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(size / 100, size / 100);
  ctx.translate(-50, -50);
  ctx.strokeStyle = rgba(color, 1);
  ctx.fillStyle = rgba(color, 1);
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const circle = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
  const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  const path = (fn) => { ctx.beginPath(); fn(); ctx.stroke(); };

  if (name === 'restrooms') {
    circle(34, 22, 6);
    line(34, 30, 34, 58);
    line(34, 37, 24, 49);
    line(34, 37, 44, 49);
    line(34, 58, 26, 84);
    line(34, 58, 42, 84);
    circle(66, 22, 6);
    path(() => { ctx.moveTo(56, 35); ctx.lineTo(76, 35); ctx.lineTo(78, 68); ctx.lineTo(54, 68); ctx.closePath(); });
    line(61, 68, 59, 86);
    line(71, 68, 73, 86);
  } else if (name === 'service') {
    path(() => { ctx.moveTo(28, 23); ctx.bezierCurveTo(19, 24, 20, 36, 28, 37); });
    path(() => { ctx.moveTo(72, 23); ctx.bezierCurveTo(81, 24, 80, 36, 72, 37); });
    path(() => { ctx.moveTo(27, 70); ctx.bezierCurveTo(27, 42, 37, 28, 50, 27); ctx.bezierCurveTo(63, 28, 73, 42, 73, 70); });
    line(23, 72, 77, 72);
    line(19, 79, 81, 79);
    circle(50, 21, 3);
    ctx.fillStyle = rgba(accent, 1);
    circle(50, 76, 2.8);
  } else if (name === 'exit') {
    ctx.lineWidth = 3.2;
    path(() => {
      ctx.moveTo(24, 20); ctx.lineTo(54, 20); ctx.lineTo(54, 30);
      ctx.moveTo(24, 20); ctx.lineTo(24, 80); ctx.lineTo(54, 80); ctx.lineTo(54, 70);
    });
    line(47, 50, 85, 50);
    path(() => { ctx.moveTo(71, 36); ctx.lineTo(85, 50); ctx.lineTo(71, 64); ctx.closePath(); });
    ctx.fillStyle = rgba(accent, 1);
    circle(38, 50, 2.2);
  } else if (name === 'team' || name === 'team-members') {
    path(() => { ctx.moveTo(25, 22); ctx.lineTo(25, 80); ctx.lineTo(55, 80); ctx.lineTo(55, 70); ctx.moveTo(25, 22); ctx.lineTo(55, 22); ctx.lineTo(55, 33); });
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(68, 34, 11, 0, Math.PI * 2); ctx.stroke();
    line(68, 45, 68, 78);
    line(68, 60, 79, 60);
    line(68, 69, 77, 69);
    ctx.fillStyle = rgba(accent, 1);
    circle(68, 34, 2.6);
  } else if (name === 'cart') {
    path(() => {
      ctx.moveTo(15, 22); ctx.lineTo(26, 22); ctx.lineTo(35, 66); ctx.lineTo(78, 66);
      ctx.lineTo(86, 34); ctx.lineTo(29, 34);
    });
    ctx.beginPath(); ctx.arc(41, 80, 5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(72, 80, 5, 0, Math.PI * 2); ctx.stroke();
    line(38, 48, 80, 48);
    ctx.fillStyle = rgba(accent, 1);
    circle(35, 34, 2);
  } else if (name === 'scan') {
    ctx.lineWidth = 3.1;
    path(() => { ctx.roundRect(34, 14, 32, 72, 5); });
    line(45, 20, 55, 20);
    path(() => {
      ctx.moveTo(42, 36); ctx.lineTo(42, 30); ctx.lineTo(48, 30);
      ctx.moveTo(58, 30); ctx.lineTo(64, 30); ctx.lineTo(64, 36);
      ctx.moveTo(64, 64); ctx.lineTo(64, 70); ctx.lineTo(58, 70);
      ctx.moveTo(48, 70); ctx.lineTo(42, 70); ctx.lineTo(42, 64);
    });
    ctx.lineWidth = 2.4;
    line(46, 53, 55, 62);
    line(55, 62, 66, 44);
    ctx.fillStyle = rgba(accent, 1);
    circle(50, 80, 2.2);
  } else if (name === 'cart-corral') {
    path(() => {
      ctx.moveTo(15, 22); ctx.lineTo(26, 22); ctx.lineTo(35, 66); ctx.lineTo(78, 66);
      ctx.lineTo(86, 34); ctx.lineTo(29, 34);
    });
    ctx.beginPath(); ctx.arc(41, 80, 5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(72, 80, 5, 0, Math.PI * 2); ctx.stroke();
    line(38, 48, 80, 48);
  } else {
    throw new Error(`Unknown pictogram "${name}"`);
  }
  ctx.restore();
}

export const ILLUSTRATION_NAMES = Object.keys(IL);
