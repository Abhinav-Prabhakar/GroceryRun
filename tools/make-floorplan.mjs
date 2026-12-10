/**
 * Draws the store plan for the README from the same coordinates as the scene.
 * `node tools/make-floorplan.mjs` → docs/floorplan.svg + docs/floorplan.png
 */
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const S = 29.0;
const OX = 70.0;
const OY = 70.0;
const W = 1300;
const H = 980;

const X = (x) => OX + (x + 20) * S;
const Y = (z) => OY + (z + 14) * S;
const esc = (s) => s.replace(/&/g, '&amp;');

const rect = (x0, z0, x1, z1, fill, stroke = 'none', sw = 1, rx = 2, op = 1.0) =>
  `<rect x="${X(x0).toFixed(1)}" y="${Y(z0).toFixed(1)}" width="${((x1 - x0) * S).toFixed(1)}" ` +
  `height="${((z1 - z0) * S).toFixed(1)}" rx="${rx}" fill="${fill}" stroke="${stroke}" ` +
  `stroke-width="${sw}" opacity="${op}"/>`;

const txt = (x, z, s, size = 13, fill = '#10382C', anchor = 'middle', weight = 600, spacing = 1.2, op = 0.9, rot = null) => {
  const transform = rot !== null ? ` transform="rotate(${rot} ${X(x).toFixed(1)} ${Y(z).toFixed(1)})"` : '';
  return `<text x="${X(x).toFixed(1)}" y="${Y(z).toFixed(1)}" font-family="Inter, Helvetica, Arial, sans-serif" ` +
    `font-size="${size}" font-weight="${weight}" letter-spacing="${spacing}" fill="${fill}" ` +
    `text-anchor="${anchor}" opacity="${op}"${transform}>${esc(s)}</text>`;
};

const out = [];
out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
out.push(`<rect width="${W}" height="${H}" fill="#FBF8F0"/>`);
out.push(`<rect x="${OX}" y="${OY}" width="${40 * S}" height="${28 * S}" rx="4" fill="#F6F1E6" stroke="#10382C" stroke-width="5"/>`);

// department zones
out.push(rect(-19.5, 7.35, -5.0, 13.4, '#DCE7D5', 'none', 0, 2, 0.66));
out.push(rect(5.0, 7.8, 12.5, 13.4, '#F1E3CB', 'none', 0, 2, 0.8));
out.push(rect(12.5, 8.0, 19.5, 13.6, '#EFE4D3', 'none', 0, 2, 0.8));

// produce tables
for (const [px, pz, w, d] of [
  [-17, 9, 3.6, 1.9], [-17, 12, 3.6, 1.9],
  [-12, 9, 3.4, 1.9], [-12, 12, 3.4, 1.9],
  [-7.6, 9.1, 2.8, 1.8], [-7.6, 12, 2.8, 1.8],
]) {
  out.push(rect(px - w / 2, pz - d / 2, px + w / 2, pz + d / 2, '#A9784C', '#7d5734', 0.8, 3));
  out.push(rect(px - w / 2 + 0.12, pz - d / 2 + 0.12, px + w / 2 - 0.12, pz + d / 2 - 0.12, '#C9A878', 'none', 0, 2, 0.55));
}
out.push(txt(-12.2, 10.5, 'PRODUCE', 14, '#10382C', 'middle', 600, 2.2));
out.push(txt(-12.2, 10.86, 'West market hall', 8.5, '#5e6d5c', 'middle', 400, 0.6, 0.9));

// bakery
out.push(rect(5.5, 10.15, 12.15, 11.1, '#A9784C', '#7d5734', 0.9, 3));
out.push(txt(8.9, 9.5, 'BAKERY', 14, '#10382C', 'middle', 600, 2.2));
out.push(txt(8.9, 9.88, 'Bread wall · pastry case', 8.5, '#6d5a42', 'middle', 400, 0.6));
out.push(rect(11.4, 8.1, 12.15, 9.9, '#8A5A3A', 'none', 0, 2, 0.75));

// cafe
for (const [cx, cz] of [[14.1, 9.3], [17.0, 9.3], [14.1, 11.4], [17.0, 11.4], [15.4, 12.7], [18.2, 10.3]]) {
  out.push(`<circle cx="${X(cx).toFixed(1)}" cy="${Y(cz).toFixed(1)}" r="${(0.42 * S).toFixed(1)}" fill="#D9C7A4" stroke="#A9784C" stroke-width="1"/>`);
}
out.push(rect(17.8, 7.9, 19.7, 8.7, '#10382C', 'none', 0, 3, 0.9));
out.push(txt(18.75, 8.42, 'ESPRESSO', 6, '#F3EEE3', 'middle', 600, 0.5, 0.9));
out.push(rect(13.1, 13.1, 19.5, 13.8, '#CFC0A6', '#A9784C', 0.8, 3));
out.push(txt(15.55, 10.55, 'CAFÉ', 14, '#10382C', 'middle', 600, 2.2));

// checkout lanes
for (let i = 0; i < 6; i++) {
  const cx = -15.2 + i * 2.8;
  out.push(rect(cx - 0.42, 4.55, cx + 0.42, 7.05, '#FFF9EC', '#10382C', 1.1, 2));
  out.push(txt(cx, 6.0, `0${i + 1}`, 9, '#10382C', 'middle', 600, 0.4, 0.7));
}
out.push(txt(-8.4, 7.68, 'CHECKOUT', 14, '#10382C', 'middle', 600, 2.2));
for (let i = 0; i < 4; i++) {
  const sx = 2.1 + i * 2.3;
  out.push(rect(sx - 0.42, 5.3, sx + 0.42, 6.25, '#FFF9EC', '#10382C', 1, 2));
  out.push(txt(sx, 5.95, 'SC', 8, '#10382C', 'middle', 600, 0.3, 0.55));
}
out.push(txt(5.55, 4.5, 'SELF CHECKOUT', 9.5, '#10382C', 'middle', 600, 1.6));
out.push(rect(13.9, 5.3, 17.3, 6.3, '#E8D6BD', '#A9784C', 1, 2));
out.push(txt(15.6, 5.98, 'SERVICE', 8.5, '#4a3428', 'middle', 600, 0.8));

// entrance / vestibule
out.push(rect(-3.2, 12.4, 3.2, 14.0, '#E5DDCB', '#B9A98C', 1, 2));
out.push(rect(-3.2, 12.4, -2.9, 14.0, '#FFFFFF', '#A9784C', 0.7, 1));
out.push(rect(2.9, 12.4, 3.2, 14.0, '#FFFFFF', '#A9784C', 0.7, 1));
out.push(txt(0, 13.43, 'ENTRANCE', 10, '#10382C', 'middle', 600, 2.0));
out.push(rect(-6.5, 11.65, -4.0, 12.75, '#E9E4D7', '#8b8778', 0.9, 2));
out.push(txt(-5.25, 12.33, 'CARTS', 7, '#5e5a4c', 'middle', 600, 0.8));
out.push(rect(4.25, 11.85, 4.95, 12.35, '#E9E4D7', '#8b8778', 0.8, 1));
for (const [x0, z0, x1, z1] of [[-4.95, 8.5, -3.65, 9.8], [-4.95, 10.7, -3.65, 12.0]]) {
  out.push(`<circle cx="${X((x0 + x1) / 2).toFixed(1)}" cy="${Y((z0 + z1) / 2).toFixed(1)}" r="${(((x1 - x0) * S) / 2).toFixed(1)}" fill="#C0603C" opacity="0.78"/>`);
}
out.push(txt(-4.3, 13.05, 'promos', 7, '#8a4a34', 'middle', 500, 0.6, 0.8));
out.push(rect(3.7, 8.8, 6.3, 10.0, '#A9784C', 'none', 0, 2, 0.85));
out.push(txt(5.0, 9.55, 'MARKET TABLE', 7, '#FFF9EC', 'middle', 600, 0.7));

// gondolas
for (const gx of [-14, -10, -6, -2, 2, 6, 10, 14]) {
  out.push(rect(gx - 0.61, -7.5, gx + 0.61, 3.5, '#10382C', 'none', 0, 2, 0.92));
  out.push(rect(gx - 0.61, -7.5, gx + 0.61, 3.5, 'none', '#0b2a21', 0.7, 2));
  out.push(rect(gx - 0.61, 3.5, gx + 0.61, 3.95, '#E8D6BD', '#A9784C', 0.8, 2));
  out.push(rect(gx - 0.61, -7.95, gx + 0.61, -7.5, '#E8D6BD', '#A9784C', 0.8, 2));
  out.push(`<line x1="${X(gx).toFixed(1)}" y1="${Y(-7.1).toFixed(1)}" x2="${X(gx).toFixed(1)}" y2="${Y(3.1).toFixed(1)}" stroke="#F3EEE3" stroke-width="1" opacity="0.45"/>`);
}

// aisle numbers sit in the clear runs
[-17, -12, -8, -4, 0, 4, 8, 12, 17].forEach((ax, i) => {
  out.push(txt(ax, 1.6, `AISLE ${String(i + 1).padStart(2, '0')}`, 7, '#6b6a5e', 'middle', 500, 0.8, 0.65));
});

// north wall cases
const band = (x0, x1, fill, label, depth = 0.9) => {
  out.push(rect(x0, -14.0, x1, -14.0 + depth, fill, '#10382C', 0.8, 2));
  out.push(txt((x0 + x1) / 2, -13.55, label, x1 - x0 > 7 ? 10 : 8.5, '#10382C', 'middle', 600, 1.2));
};
band(-19.4, -11.3, '#DCE8EC', 'FROZEN');
band(-10.1, 0.52, '#EDF0E4', 'DAIRY & EGGS');
band(2.16, 12.3, '#F0DFD6', 'MEAT & SEAFOOD');
band(12.3, 16.6, '#EFE7D2', 'DELI');
band(16.7, 19.5, '#E9DCC9', 'CHEESE');
out.push(rect(0.78, -13.99, 2.0, -13.2, '#10382C', '#0b2a21', 0.8, 1, 0.92));
out.push(txt(1.39, -13.55, 'STOCK', 6, '#F3EEE3', 'middle', 600, 0.5, 0.9));

// service cases
out.push(rect(7.5, -12.0, 11.5, -11.0, '#E8D6BD', '#A9784C', 0.9, 2));
out.push(txt(9.5, -11.48, 'BUTCHER', 7, '#4a3428', 'middle', 600, 0.8));
out.push(rect(12.3, -12.0, 16.6, -11.0, '#E8D6BD', '#A9784C', 0.9, 2));
out.push(txt(14.45, -11.48, 'DELI COUNTER', 7, '#4a3428', 'middle', 600, 0.8));
out.push(rect(16.7, -12.9, 19.5, -12.4, '#A9784C', '#7d5734', 0.8, 1));

// west wall
out.push(rect(-20.0, -11.2, -18.8, -3.2, '#DCE8EC', '#10382C', 0.8, 1));
out.push(txt(-19.55, -7.3, 'CHILLERS', 7.5, '#10382C', 'middle', 600, 1, 0.9, -90));
out.push(rect(-20.0, -3.2, -19.0, 3.0, '#E9DCC9', '#10382C', 0.8, 1));
out.push(txt(-19.5, 0.0, 'BEER & WINE', 7.5, '#10382C', 'middle', 600, 0.8, 0.9, -90));
out.push(rect(-20.0, 6.8, -18.7, 13.5, '#DCE7D5', '#10382C', 0.8, 1));
out.push(txt(-19.35, 10.2, 'PRODUCE WALL', 6.5, '#10382C', 'middle', 600, 0.6, 0.9, -90));

// east wall
out.push(rect(18.8, -11.6, 20.0, -2.2, '#DCE8EC', '#10382C', 0.8, 1));
out.push(txt(19.4, -6.9, 'CHILLED', 6.5, '#10382C', 'middle', 600, 0.6, 0.9, 90));
out.push(rect(18.8, -2.2, 20.0, 1.9, '#E9DCC9', '#10382C', 0.8, 1));
out.push(txt(19.4, -0.2, 'BEAUTY', 6.5, '#10382C', 'middle', 600, 0.6, 0.9, 90));
out.push(rect(18.8, 2.3, 20.0, 5.0, '#DCE8EC', '#10382C', 0.8, 1));
out.push(txt(19.4, 3.6, 'PHARMACY', 6, '#10382C', 'middle', 600, 0.4, 0.9, 90));

// glazing
out.push(`<line x1="${X(-19.8).toFixed(1)}" y1="${Y(13.94).toFixed(1)}" x2="${X(-3.2).toFixed(1)}" y2="${Y(13.94).toFixed(1)}" stroke="#A9C3BE" stroke-width="4"/>`);
out.push(`<line x1="${X(3.2).toFixed(1)}" y1="${Y(13.94).toFixed(1)}" x2="${X(19.8).toFixed(1)}" y2="${Y(13.94).toFixed(1)}" stroke="#A9C3BE" stroke-width="4"/>`);

// mezzanine above: dashed deck over the rear-east quadrant, with both
// vertical routes marked so the two levels read on one sheet
out.push(rect(2.2, -13.9, 18.0, -8.0, '#D9A441', 'none', 0, 3, 0.10));
out.push(`<rect x="${X(2.2).toFixed(1)}" y="${Y(-13.9).toFixed(1)}" width="${(15.8 * S).toFixed(1)}" height="${(5.9 * S).toFixed(1)}" rx="3" fill="none" stroke="#C0603C" stroke-width="2.2" stroke-dasharray="8 6" opacity="0.9"/>`);
out.push(txt(10.6, -9.62, 'MEZZANINE ABOVE ↑', 10.5, '#8a4a34', 'middle', 700, 1.8));
out.push(txt(10.6, -9.26, 'Household · Paper · Pet · bulk', 7.5, '#8a4a34', 'middle', 500, 0.8, 0.85));
out.push(rect(2.62, -12.18, 5.12, -8.58, 'none', '#10382C', 1.2, 2, 0.85));
out.push(txt(3.87, -8.24, 'STAIR ↑', 6.5, '#10382C', 'middle', 700, 0.6));
out.push(rect(5.55, -12.18, 7.25, -10.28, 'none', '#10382C', 1.2, 2, 0.85));
out.push(txt(6.4, -9.9, 'LIFT ↑', 6.5, '#10382C', 'middle', 700, 0.6));

// scale bar
const sx = 84;
const sy = 922;
out.push(`<line x1="${sx}" y1="${sy}" x2="${sx + 5 * S}" y2="${sy}" stroke="#10382C" stroke-width="2"/>`);
for (let i = 0; i < 6; i++) {
  out.push(`<line x1="${sx + i * S}" y1="${sy - 4}" x2="${sx + i * S}" y2="${sy + 4}" stroke="#10382C" stroke-width="1.4"/>`);
}
out.push(`<text x="${sx}" y="${sy + 21}" font-family="Inter, Helvetica, sans-serif" font-size="9" letter-spacing="1.4" fill="#5e5a4c">0</text>`);
out.push(`<text x="${sx + 5 * S}" y="${sy + 21}" text-anchor="middle" font-family="Inter, Helvetica, sans-serif" font-size="9" letter-spacing="1.4" fill="#5e5a4c">5 M</text>`);

// north arrow, outside the shell
out.push(`<g transform="translate(1252 918)"><line x1="0" y1="26" x2="0" y2="0" stroke="#10382C" stroke-width="1.6"/><path d="M0,-6 L-5,6 L0,3 L5,6 Z" fill="#10382C"/><text x="0" y="42" text-anchor="middle" font-family="Inter, Helvetica, sans-serif" font-size="9" font-weight="600" letter-spacing="2" fill="#10382C">N</text></g>`);

// captions
out.push(`<text x="${OX}" y="41" font-family="Inter, Helvetica, sans-serif" font-size="11" font-weight="600" letter-spacing="3" fill="#10382C">MERIDIAN MARKET</text>`);
out.push(`<text x="${OX}" y="58" font-family="Fraunces, Georgia, serif" font-size="17" fill="#5e5a4c" font-style="italic">Floor plan · two levels · 1,213 m² of sales floor</text>`);
out.push(`<text x="${OX + 40 * S}" y="52" text-anchor="end" font-family="Inter, Helvetica, sans-serif" font-size="9.5" font-weight="600" letter-spacing="2" fill="#8a8676">40 × 28 M · 2 LEVELS · 9 AISLES · 6 LANES</text>`);

out.push('</svg>');

const svg = out.join('\n');
await writeFile('docs/floorplan.svg', svg);
await sharp(Buffer.from(svg)).resize(2600).png({ compressionLevel: 9 }).toFile('docs/floorplan.png');
console.log('wrote docs/floorplan.svg and docs/floorplan.png');
