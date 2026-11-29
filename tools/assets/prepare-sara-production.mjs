import fs from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import console from 'node:console';
import { PNG } from 'pngjs';

const directory = fileURLToPath(new URL('../../assets/sara/production-v1/', import.meta.url));
const frameWidth = 320;
const frameHeight = 544;
const soleRow = 511;
const alphaThreshold = 192;

function bounds(source, frame, columns, rows, cuts) {
  const cell = {
    x: Math.round(((frame % columns) * source.width) / columns),
    y:
      cuts?.[Math.floor(frame / columns)] ??
      Math.round((Math.floor(frame / columns) * source.height) / rows),
    width: Math.round(source.width / columns),
    height: cuts
      ? cuts[Math.floor(frame / columns) + 1] - cuts[Math.floor(frame / columns)]
      : Math.round(source.height / rows),
  };
  const box = {
    left: cell.x + cell.width,
    right: cell.x,
    top: cell.y + cell.height,
    bottom: cell.y,
  };
  for (let y = cell.y; y < cell.y + cell.height; y++)
    for (let x = cell.x; x < cell.x + cell.width; x++) {
      if (source.data[(y * source.width + x) * 4 + 3] < alphaThreshold) continue;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
  if (
    box.left <= cell.x ||
    box.right >= cell.x + cell.width - 1 ||
    box.top <= cell.y ||
    box.bottom >= cell.y + cell.height - 1
  )
    throw new Error(`Cropped source frame ${frame}`);
  return { ...box, cell };
}

function thighAnchor(source, box, scale) {
  let sum = 0,
    count = 0;
  for (
    let y = Math.round(box.bottom - (480 * 0.38) / scale);
    y < box.bottom - (480 * 0.31) / scale;
    y++
  ) {
    let left = box.right,
      right = box.left;
    for (let x = box.left; x <= box.right; x++) {
      if (source.data[(y * source.width + x) * 4 + 3] < alphaThreshold) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
    if (left <= right) {
      sum += (left + right) / 2;
      count++;
    }
  }
  if (!count) throw new Error('Missing stable thigh anchor');
  return sum / count;
}

function exportFrames(name, source, frames, boxes, scale, anchors) {
  const columns = 4;
  const sheet = new PNG({
    width: columns * frameWidth,
    height: Math.ceil(frames.length / columns) * frameHeight,
  });
  for (const [index, frame] of frames.entries()) {
    const box = boxes[frame];
    for (let y = 0; y < frameHeight; y++)
      for (let x = 0; x < frameWidth; x++) {
        const sx = Math.round(anchors[frame] + (x - frameWidth / 2) / scale);
        const sy = Math.round(box.bottom + (y - soleRow) / scale);
        if (sx < box.left || sx > box.right || sy < box.top || sy > box.bottom) continue;
        const input = (sy * source.width + sx) * 4;
        if (source.data[input + 3] < alphaThreshold) continue;
        if (x < 2 || x >= frameWidth - 2 || y < 2)
          throw new Error(`Cropped export ${name}:${frame}`);
        const output =
          ((Math.floor(index / columns) * frameHeight + y) * sheet.width +
            (index % columns) * frameWidth +
            x) *
          4;
        source.data.copy(sheet.data, output, input, input + 3);
        sheet.data[output + 3] = 255;
      }
  }
  fs.writeFileSync(`${directory}${name}.png`, PNG.sync.write(sheet));
  return {
    file: `${name}.png`,
    sourceFrames: frames,
    frameWidth,
    frameHeight,
    columns,
    frames: frames.length,
    displayScale: 0.5,
    soleRow,
    origin: { x: 0.5, y: (soleRow + 1) / frameHeight },
  };
}

const metadata = {
  alphaThreshold,
  sampling:
    'nearest-neighbor; original RGB; shared standing-calibrated scale per source; no pose rescaling',
  sets: {},
  clips: {},
};
for (const [name, columns, rows, frames] of [
  ['reactions', 3, 4, 12],
  ['endings', 4, 4, 16],
]) {
  const source = PNG.sync.read(
    fs.readFileSync(`${directory}sources/sara-${name}-source-v${name === 'endings' ? 2 : 1}.png`),
  );
  const boxes = Array.from({ length: frames }, (_, frame) =>
    bounds(
      source,
      frame,
      columns,
      rows,
      name === 'endings' ? [0, 384, 768, 1140, 1536] : undefined,
    ),
  );
  const scale = 480 / (boxes[0].bottom - boxes[0].top + 1);
  const fixedOffset =
    thighAnchor(source, boxes[0], scale) - boxes[0].cell.x - boxes[0].cell.width / 2;
  const anchors = boxes.map((box) =>
    name === 'reactions'
      ? thighAnchor(source, box, scale)
      : box.cell.x + box.cell.width / 2 + fixedOffset,
  );
  const packs =
    name === 'reactions'
      ? [Array.from({ length: 12 }, (_, index) => index)]
      : [
          Array.from({ length: 8 }, (_, index) => index),
          Array.from({ length: 8 }, (_, index) => index + 8),
        ];
  packs.forEach((indices, index) => {
    metadata.sets[`${name}-${index}`] = {
      ...exportFrames(`sara-${name}-${index}-v1`, source, indices, boxes, scale, anchors),
      sourceScale: scale,
      sourceBounds: indices.map((frame) => boxes[frame]),
      sourceOriginsX: indices.map((frame) => anchors[frame]),
    };
  });
}
metadata.clips = {
  calm: { set: 'reactions-0', frames: [0, 1, 2, 3], frameRate: 3, holdLast: true },
  annoyed: { set: 'reactions-0', frames: [4, 5, 6, 7], frameRate: 3, holdLast: true },
  angry: { set: 'reactions-0', frames: [8, 9, 10, 11], frameRate: 3, holdLast: true },
  head: { sourceFrames: [0, 1, 2, 4, 5, 4, 5, 4, 4, 4, 4, 4], frameRate: 4, holdLast: true },
  belly: { sourceFrames: [0, 1, 2, 8, 9, 8, 9, 11, 11, 11, 11, 11], frameRate: 4, holdLast: true },
  rise: { sourceFrames: [11, 12, 13, 14], frameRate: 4, holdLast: true },
  sulk: {
    set: 'reactions-0',
    frames: [9, 9, 10, 10, 10, 10, 10, 10, 10],
    frameRate: 3,
    holdLast: true,
  },
};
metadata.contacts = { head: { gap: 70, restingFrame: 4 }, belly: { gap: 53, restingFrame: 11 } };
fs.writeFileSync(`${directory}metadata-v1.json`, JSON.stringify(metadata, null, 2) + '\n');
console.log(
  'Sara production: 12 reactions + 16 ending poses; shared standing calibration; 3 atlases <= 2048px.',
);
