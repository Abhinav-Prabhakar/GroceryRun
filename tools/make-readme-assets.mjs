/**
 * Composes the README banner from a captured in-app screenshot.
 * Run after `npm run dev` and the screenshot workflow: `node tools/make-readme-assets.mjs`.
 */
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import { writeFile } from 'node:fs/promises';

GlobalFonts.registerFromPath('public/fonts/Fraunces-Variable.ttf', 'Fraunces');
GlobalFonts.registerFromPath('public/fonts/Inter-Variable.ttf', 'Inter');

const W = 1600;
const H = 900;
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');
const src = await loadImage('docs/screens/produce.jpg');
ctx.drawImage(src, 0, 0, W, H);

const top = ctx.createLinearGradient(0, 0, 0, 380);
top.addColorStop(0, 'rgba(6, 22, 17, 0.90)');
top.addColorStop(0.55, 'rgba(6, 22, 17, 0.42)');
top.addColorStop(1, 'rgba(6, 22, 17, 0)');
ctx.fillStyle = top;
ctx.fillRect(0, 0, W, 380);

const bottom = ctx.createLinearGradient(0, 610, 0, H);
bottom.addColorStop(0, 'rgba(6, 22, 17, 0)');
bottom.addColorStop(1, 'rgba(6, 22, 17, 0.84)');
ctx.fillStyle = bottom;
ctx.fillRect(0, 610, W, H - 610);

ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
ctx.lineWidth = 2;
ctx.strokeRect(22, 22, W - 44, H - 44);

const x = 86;
let y = 86;
ctx.textAlign = 'left';
ctx.textBaseline = 'alphabetic';

ctx.fillStyle = '#d9a441';
ctx.font = '600 14px Inter';
ctx.letterSpacing = '4px';
ctx.fillText('A WALKABLE SUPERMARKET', x, y);

y += 74;
ctx.fillStyle = '#f3eee3';
ctx.font = '600 68px Fraunces';
ctx.letterSpacing = '1px';
ctx.fillText('MERIDIAN MARKET', x, y);

y += 22;
ctx.fillStyle = 'rgba(217, 164, 65, 0.9)';
ctx.fillRect(x, y, 92, 3);

y += 38;
ctx.fillStyle = 'rgba(243, 238, 227, 0.9)';
ctx.font = '400 20px Inter';
ctx.letterSpacing = '0px';
ctx.fillText('A premium neighbourhood grocer, built for sixty frames a second.', x, y);

y = H - 92;
ctx.fillStyle = '#f3eee3';
ctx.font = 'italic 500 31px Fraunces';
ctx.fillText('Forty by twenty-eight metres of everyday light.', x, y);

y += 30;
ctx.fillStyle = 'rgba(243, 238, 227, 0.68)';
ctx.font = '600 12px Inter';
ctx.letterSpacing = '2.5px';
ctx.fillText('PRODUCE  ·  BAKERY  ·  DELI  ·  CAFÉ  ·  WINE  ·  CHECKOUT', x, y);

ctx.textAlign = 'right';
ctx.fillStyle = 'rgba(243, 238, 227, 0.55)';
ctx.font = '600 12px Inter';
ctx.letterSpacing = '2.5px';
ctx.fillText('THREE.JS  /  WEBGL2', W - 86, H - 92);

await writeFile('docs/screens/banner.jpg', await canvas.encode('jpeg', 90));
console.log('wrote docs/screens/banner.jpg');
