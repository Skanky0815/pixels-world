import fs from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import { PNG } from 'pngjs';

const directory = fileURLToPath(new URL('../../assets/sara/switch-v1/', import.meta.url));
const source = PNG.sync.read(fs.readFileSync(`${directory}sources/sara-switch-source-v1.png`));
const frameWidth = 320,
  frameHeight = 544,
  soleRow = 511;
const cellWidth = source.width / 4;
const boxes = Array.from({ length: 4 }, (_, frame) => {
  const box = { left: Infinity, right: -1, top: Infinity, bottom: -1 };
  for (let y = 0; y < source.height; y++)
    for (let x = Math.round(frame * cellWidth); x < Math.round((frame + 1) * cellWidth); x++) {
      if (source.data[(y * source.width + x) * 4 + 3] < 192) continue;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
  if (
    !Number.isFinite(box.left) ||
    box.left <= frame * cellWidth ||
    box.right >= (frame + 1) * cellWidth - 1
  )
    throw new Error(`Invalid source cell ${frame}`);
  return box;
});
const scale = 480 / (boxes[0].bottom - boxes[0].top + 1);
const anchors = boxes.map((box) => {
  let total = 0,
    rows = 0;
  for (
    let y = Math.round(box.bottom - (480 * 0.38) / scale);
    y < box.bottom - (480 * 0.31) / scale;
    y++
  ) {
    let left = box.right,
      right = box.left;
    for (let x = box.left; x <= box.right; x++) {
      if (source.data[(y * source.width + x) * 4 + 3] < 192) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
    if (left <= right) {
      total += (left + right) / 2;
      rows++;
    }
  }
  if (!rows) throw new Error('Missing thigh anchor');
  return total / rows;
});
const sheet = new PNG({ width: frameWidth * 4, height: frameHeight });
for (let frame = 0; frame < 4; frame++)
  for (let y = 0; y < frameHeight; y++)
    for (let x = 0; x < frameWidth; x++) {
      const sx = Math.round(anchors[frame] + (x - frameWidth / 2) / scale);
      const sy = Math.round(boxes[frame].bottom + (y - soleRow) / scale);
      if (
        sx < boxes[frame].left ||
        sx > boxes[frame].right ||
        sy < boxes[frame].top ||
        sy > boxes[frame].bottom
      )
        continue;
      const input = (sy * source.width + sx) * 4;
      if (source.data[input + 3] < 192) continue;
      if (x < 2 || x >= frameWidth - 2 || y < 2) throw new Error(`Cropped frame ${frame}`);
      const output = (y * sheet.width + frame * frameWidth + x) * 4;
      source.data.copy(sheet.data, output, input, input + 3);
      sheet.data[output + 3] = 255;
    }
fs.writeFileSync(`${directory}sara-switch-v1.png`, PNG.sync.write(sheet));
fs.writeFileSync(
  `${directory}metadata-v1.json`,
  JSON.stringify(
    {
      frameWidth,
      frameHeight,
      columns: 4,
      frames: 4,
      displayScale: 0.5,
      origin: { x: 0.5, y: 512 / 544 },
      soleRow,
      sourceScale: scale,
      sourceBounds: boxes,
      sourceOriginsX: anchors,
      alphaThreshold: 192,
      sampling: 'nearest-neighbor; original RGB; one standing-calibrated scale; thigh anchor',
      press: { frame: 2, handX: -70, handY: -169 },
      clips: { switch: { frames: [0, 1, 2, 2, 3, 0], frameRate: 7.5, holdLast: true } },
    },
    null,
    2,
  ) + '\n',
);
