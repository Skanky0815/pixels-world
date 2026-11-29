import fs from 'node:fs';
import console from 'node:console';
import { fileURLToPath, URL } from 'node:url';
import { PNG } from 'pngjs';

const directory = fileURLToPath(
  new URL('../../assets/sara/overhaul-proportions-v2/', import.meta.url),
);
const source = PNG.sync.read(fs.readFileSync(`${directory}sources/sara-standing-source-v1.png`));
const alphaThreshold = 192;
let left = source.width,
  right = 0,
  top = source.height,
  bottom = 0;
for (let y = 0; y < source.height; y++)
  for (let x = 0; x < source.width; x++) {
    if (source.data[(y * source.width + x) * 4 + 3] < alphaThreshold) continue;
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
if (bottom <= top || right <= left) throw new Error('Standing source has no visible figure');
const sourceScale = 480 / (bottom - top + 1);
const footPixels = [];
for (let y = bottom - 60; y <= bottom; y++)
  for (let x = left; x <= right; x++) {
    if (source.data[(y * source.width + x) * 4 + 3] >= alphaThreshold) footPixels.push(x);
  }
const sourceOriginX = footPixels.reduce((sum, x) => sum + x, 0) / footPixels.length;
const sheet = new PNG({ width: 384, height: 576 });
for (let y = 0; y < sheet.height; y++)
  for (let x = 0; x < sheet.width; x++) {
    const sx = Math.round(sourceOriginX + (x - 192) / sourceScale);
    const sy = Math.round(bottom + (y - 539) / sourceScale);
    if (sx < left || sx > right || sy < top || sy > bottom) continue;
    const input = (sy * source.width + sx) * 4;
    if (source.data[input + 3] < alphaThreshold) continue;
    const output = (y * sheet.width + x) * 4;
    source.data.copy(sheet.data, output, input, input + 3);
    sheet.data[output + 3] = 255;
  }
const metadata = {
  frameWidth: 384,
  frameHeight: 576,
  columns: 1,
  frames: 1,
  displayScale: 0.5,
  idleVisibleHeight: 480,
  soleRow: 539,
  origin: { x: 0.5, y: 540 / 576 },
  sourceScale,
  sourceOriginX,
  sourceBounds: { left, right, top, bottom },
  alphaThreshold,
  alpha: [0, 255],
  clips: { idle: { label: 'Neuzeichnung · Standentwurf', frames: [0], frameRate: 1 } },
};
fs.writeFileSync(`${directory}sara-standing-v1.png`, PNG.sync.write(sheet));
fs.writeFileSync(`${directory}metadata-v1.json`, JSON.stringify(metadata, null, 2) + '\n');
console.log(
  'Sara proportions draft: 384×576, visible height 480, display height 240, sole row 539',
);
