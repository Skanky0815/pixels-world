import fs from 'node:fs';
import console from 'node:console';
import { fileURLToPath, URL } from 'node:url';
import { PNG } from 'pngjs';

const directory = fileURLToPath(
  new URL('../../assets/sara/overhaul-proportions-v2/', import.meta.url),
);
const source = PNG.sync.read(fs.readFileSync(`${directory}sources/sara-idle-walk-source-v1.png`));
const alphaThreshold = 192;
const sourceColumns = 3;
const sourceRows = 4;
const columns = 4;
const rows = 3;
const frameWidth = 384;
const frameHeight = 576;
const soleRow = 539;
const boxes = Array.from({ length: columns * rows }, (_, frame) => {
  const cell = {
    left: Math.round(((frame % sourceColumns) * source.width) / sourceColumns),
    right: Math.round((((frame % sourceColumns) + 1) * source.width) / sourceColumns),
    top: Math.round((Math.floor(frame / sourceColumns) * source.height) / sourceRows),
    bottom: Math.round(((Math.floor(frame / sourceColumns) + 1) * source.height) / sourceRows),
  };
  const box = { left: cell.right, right: cell.left, top: cell.bottom, bottom: cell.top };
  for (let y = cell.top; y < cell.bottom; y++)
    for (let x = cell.left; x < cell.right; x++) {
      if (source.data[(y * source.width + x) * 4 + 3] < alphaThreshold) continue;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
  if (
    box.left <= cell.left ||
    box.right >= cell.right - 1 ||
    box.top <= cell.top ||
    box.bottom >= cell.bottom - 1
  )
    throw new Error(`Source frame ${frame} touches cell boundary`);
  return box;
});
const sourceScale = 480 / (boxes[0].bottom - boxes[0].top + 1);
// Hoodie torso (45–52% down from the idle top): excludes hair and moving legs.
// Translate frames only. All twelve retain the single idle-calibrated scale.
const torsoAnchors = boxes.map((box) => {
  let sum = 0;
  let count = 0;
  for (
    let y = box.bottom - Math.round((480 * 0.55) / sourceScale);
    y <= box.bottom - Math.round((480 * 0.48) / sourceScale);
    y++
  ) {
    let left = box.right;
    let right = box.left;
    for (let x = box.left; x <= box.right; x++) {
      if (source.data[(y * source.width + x) * 4 + 3] < alphaThreshold) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
    if (left > right) throw new Error('Missing torso row');
    sum += (left + right) / 2;
    count++;
  }
  return sum / count;
});
const sheet = new PNG({ width: frameWidth * columns, height: frameHeight * rows });
for (const [frame, box] of boxes.entries()) {
  for (let y = 0; y < frameHeight; y++)
    for (let x = 0; x < frameWidth; x++) {
      const sx = Math.round(torsoAnchors[frame] + (x - frameWidth / 2) / sourceScale);
      const sy = Math.round(box.bottom + (y - soleRow) / sourceScale);
      if (sx < box.left || sx > box.right || sy < box.top || sy > box.bottom) continue;
      const input = (sy * source.width + sx) * 4;
      if (source.data[input + 3] < alphaThreshold) continue;
      const output =
        ((Math.floor(frame / columns) * frameHeight + y) * sheet.width +
          (frame % columns) * frameWidth +
          x) *
        4;
      source.data.copy(sheet.data, output, input, input + 3);
      sheet.data[output + 3] = 255;
    }
}
const metadata = {
  frameWidth,
  frameHeight,
  columns,
  frames: 12,
  displayScale: 0.5,
  idleVisibleHeight: 480,
  soleRow,
  origin: { x: 0.5, y: 540 / 576 },
  sourceScale,
  sourceBounds: boxes,
  sourceOriginsX: torsoAnchors,
  horizontalAnchor: 'hoodie torso; translation only; one shared scale',
  alphaThreshold,
  alpha: [0, 255],
  clips: {
    idle: {
      label: 'Neue Proportionen · Idle / Blinzeln',
      frames: [0, 0, 0, 1, 1, 0, 0, 2, 0, 3, 3, 0],
      frameRate: 4,
    },
    walk: { label: 'Neue Proportionen · Laufen', frames: [4, 5, 6, 7, 8, 9, 10, 11], frameRate: 8 },
  },
};
fs.writeFileSync(`${directory}sara-idle-walk-v1.png`, PNG.sync.write(sheet));
fs.writeFileSync(
  `${directory}animation-metadata-v1.json`,
  JSON.stringify(metadata, null, 2) + '\n',
);
console.log(
  'Sara proportions animation: 12 frames, 480 source / 240 game pixels, fixed torso and sole',
);
