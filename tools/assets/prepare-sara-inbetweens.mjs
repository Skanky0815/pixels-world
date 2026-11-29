import fs from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import { PNG } from 'pngjs';
import { clearAtlasCell, atlasFootAnchor } from './atlas-cell.mjs';
import { applySaraBellyContact } from './sara-belly-contact.mjs';

const root = fileURLToPath(new URL('../../assets/sara/', import.meta.url));
const output = `${root}inbetweens-v1/`;
const source = PNG.sync.read(fs.readFileSync(`${output}sources/sara-inbetweens-source-v1.png`));
const cuts = [0, 353, 693, 970, 1247, 1619];
const alphaThreshold = 192;
const read = (file) => JSON.parse(fs.readFileSync(`${root}${file}`, 'utf8'));
const boxes = Array.from({ length: 15 }, (_, frame) => {
  const row = Math.floor(frame / 3),
    column = frame % 3;
  const box = { left: Infinity, right: -1, top: Infinity, bottom: -1 };
  for (let y = cuts[row]; y < cuts[row + 1]; y++)
    for (
      let x = Math.round((column * source.width) / 3);
      x < Math.round(((column + 1) * source.width) / 3);
      x++
    ) {
      if (source.data[(y * source.width + x) * 4 + 3] < alphaThreshold) continue;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
  if (!Number.isFinite(box.left)) throw new Error(`Missing source pose ${frame}`);
  return box;
});

function anchor(box, scale, upper, lower) {
  let total = 0,
    count = 0;
  for (
    let y = Math.round(box.bottom - (480 * upper) / scale);
    y < box.bottom - (480 * lower) / scale;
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
      total += (left + right) / 2;
      count++;
    }
  }
  if (!count) throw new Error('Missing body anchor');
  return total / count;
}

function drawNew(sheet, data, target, frame, referenceFoot, correction = 0) {
  const row = Math.floor(frame / 3),
    column = frame % 3;
  const standing = boxes[(row === 2 || row === 3 ? 0 : row) * 3];
  const scale = 480 / (standing.bottom - standing.top + 1);
  const box = boxes[frame];
  const anchorX =
    correction +
    (row === 2 || row === 3
      ? anchor(boxes[column], scale, 0.38, 0.31)
      : anchor(box, scale, row === 0 ? 0.55 : 0.38, row === 0 ? 0.48 : 0.31));
  clearAtlasCell(sheet, data, target);
  for (let y = 0; y < data.frameHeight; y++)
    for (let x = 0; x < data.frameWidth; x++) {
      const sx = Math.round(anchorX + (x - data.frameWidth / 2) / scale);
      const sy = Math.round(box.bottom + (y - data.soleRow) / scale);
      if (sx < box.left || sx > box.right || sy < box.top || sy > box.bottom) continue;
      const input = (sy * source.width + sx) * 4;
      if (source.data[input + 3] < alphaThreshold) continue;
      if (x < 2 || x >= data.frameWidth - 2 || y < 2) throw new Error(`Cropped new pose ${frame}`);
      const offset =
        ((Math.floor(target / data.columns) * data.frameHeight + y) * sheet.width +
          (target % data.columns) * data.frameWidth +
          x) *
        4;
      source.data.copy(sheet.data, offset, input, input + 3);
      sheet.data[offset + 3] = 255;
    }
  if (row === 0) {
    // The sleeping/standing leg and hoodie hem are not part of an idle blink.
    // Retain the approved master below the waist instead of redrawing planted limbs.
    for (let y = 310; y < data.frameHeight; y++) {
      const input = y * sheet.width * 4;
      const offset =
        ((Math.floor(target / data.columns) * data.frameHeight + y) * sheet.width +
          (target % data.columns) * data.frameWidth) *
        4;
      sheet.data.copy(sheet.data, offset, input, input + data.frameWidth * 4);
    }
    return { frame, bounds: box, scale, anchorX, fixedRegion: { reference: 0, top: 310 } };
  }
  if (correction === 0) {
    const drift = atlasFootAnchor(sheet, data, target) - referenceFoot;
    if (Math.abs(drift) > 0.4)
      return drawNew(sheet, data, target, frame, referenceFoot, drift / scale);
  }
  return { frame, bounds: box, scale, anchorX };
}

function combine(
  name,
  oldFile,
  previous,
  newFrames,
  columns,
  targets = newFrames.map((_, index) => previous.frames + index),
) {
  const old = PNG.sync.read(fs.readFileSync(`${root}${oldFile}`));
  const data = {
    ...previous,
    columns,
    frames: Math.max(previous.frames, ...targets.map((frame) => frame + 1)),
  };
  const sheet = new PNG({
    width: columns * data.frameWidth,
    height: Math.ceil(data.frames / columns) * data.frameHeight,
  });
  for (let frame = 0; frame < previous.frames; frame++)
    for (let y = 0; y < data.frameHeight; y++) {
      const input =
        ((Math.floor(frame / previous.columns) * data.frameHeight + y) * old.width +
          (frame % previous.columns) * data.frameWidth) *
        4;
      const offset =
        ((Math.floor(frame / columns) * data.frameHeight + y) * sheet.width +
          (frame % columns) * data.frameWidth) *
        4;
      old.data.copy(sheet.data, offset, input, input + data.frameWidth * 4);
    }
  data.additions = newFrames.map((frame, index) => ({
    target: targets[index],
    ...drawNew(
      sheet,
      data,
      targets[index],
      frame,
      atlasFootAnchor(old, previous, [0, 8, 4, 0, 10][Math.floor(frame / 3)]),
    ),
  }));
  data.file = `${name}.png`;
  fs.writeFileSync(`${output}${data.file}`, PNG.sync.write(sheet));
  return data;
}

const oldBase = read('overhaul-proportions-v2/animation-metadata-v1.json');
const oldProduction = read('production-v1/metadata-v1.json');
const base = combine(
  'sara-idle-walk-v2',
  'overhaul-proportions-v2/sara-idle-walk-v1.png',
  oldBase,
  [0, 1, 2],
  5,
);
base.clips.idle.frames = [0, 0, 1, 12, 13, 14, 13, 12, 3, 0, 0, 0];
const reactions = combine(
  'sara-reactions-v2',
  'production-v1/sara-reactions-0-v1.png',
  oldProduction.sets['reactions-0'],
  [3, 4, 5, 12, 13, 14],
  6,
);
const head = combine(
  'sara-endings-0-v2',
  'production-v1/sara-endings-0-v1.png',
  oldProduction.sets['endings-0'],
  [6, 7, 8],
  4,
  [3, 6, 7],
);
const belly = combine(
  'sara-endings-1-v2',
  'production-v1/sara-endings-1-v1.png',
  oldProduction.sets['endings-1'],
  [9, 10, 11],
  4,
  [2, 4, 5],
);
applySaraBellyContact(output, belly);

const metadata = {
  source: 'sources/sara-inbetweens-source-v1.png',
  sourceCuts: cuts,
  alphaThreshold,
  sampling:
    'nearest-neighbor; original RGB; standing-calibrated scale per action family; fixed soles and body anchors',
  base,
  sets: { 'reactions-0': reactions, 'endings-0': head, 'endings-1': belly },
  clips: {
    ...oldProduction.clips,
    angry: { ...oldProduction.clips.angry, frames: [8, 12, 13, 14, 10, 11], frameRate: 7 },
  },
  contacts: oldProduction.contacts,
};
fs.writeFileSync(`${output}metadata-v1.json`, JSON.stringify(metadata, null, 2) + '\n');
console.log(
  'Sara: 15 new drawings, original active poses retained; 4 atlases below 2048 pixels per axis.',
);
