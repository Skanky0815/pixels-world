import fs from 'node:fs';
import console from 'node:console';
import { fileURLToPath, URL } from 'node:url';
import { PNG } from 'pngjs';
import { atlasFootAnchor, clearAtlasCell } from './atlas-cell.mjs';

const root = fileURLToPath(new URL('../../assets/sara/unified-v1/', import.meta.url));
const geometry = {
  frameWidth: 320,
  frameHeight: 512,
  displayScale: 0.5,
  idleVisibleHeight: 480,
  soleRow: 495,
  origin: { x: 0.5, y: 496 / 512 },
};
const alphaThreshold = 192;
const definitions = [
  { name: 'base', columns: 4, rows: 4, count: 16, outputColumns: 4 },
  { name: 'reactions', columns: 6, rows: 3, count: 18, outputColumns: 6 },
  { name: 'contacts', columns: 4, rows: 4, count: 16, outputColumns: 4 },
  { name: 'actions', columns: 4, rows: 3, count: 12, outputColumns: 4 },
];

function bounds(source, definition, frame) {
  const cell = {
    left: Math.round(((frame % definition.columns) * source.width) / definition.columns),
    right: Math.round((((frame % definition.columns) + 1) * source.width) / definition.columns),
    top: Math.round((Math.floor(frame / definition.columns) * source.height) / definition.rows),
    bottom: Math.round(
      ((Math.floor(frame / definition.columns) + 1) * source.height) / definition.rows,
    ),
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
    throw new Error(`Missing/cropped ${definition.name} source frame ${frame}`);
  return box;
}

function torsoAnchor(source, box, scale, kneeling, hoodie = false) {
  // The standing thigh excludes moving arms. A kneel uses the complete supporting boots.
  const from = box.bottom - (kneeling ? 39 : 480 * (hoodie ? 0.55 : 0.38)) / scale;
  const to = box.bottom - (kneeling ? 0 : 480 * (hoodie ? 0.48 : 0.31)) / scale;
  let sum = 0,
    count = 0;
  for (let y = Math.round(from); y <= Math.floor(to); y++) {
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
  if (!count) throw new Error('Missing Sara body anchor');
  return sum / count;
}

function drawFrame(sheet, data, target, source, box, scale, anchorX) {
  clearAtlasCell(sheet, data, target);
  for (let y = 0; y < data.frameHeight; y++)
    for (let x = 0; x < data.frameWidth; x++) {
      const sx = Math.round(anchorX + (x - data.frameWidth / 2) / scale);
      const sy = Math.round(box.bottom + (y - data.soleRow) / scale);
      if (sx < box.left || sx > box.right || sy < box.top || sy > box.bottom) continue;
      const input = (sy * source.width + sx) * 4;
      if (source.data[input + 3] < alphaThreshold) continue;
      if (x < 2 || x >= data.frameWidth - 2 || y < 2)
        throw new Error(`Cropped export ${data.file}:${target}`);
      const output =
        ((Math.floor(target / data.columns) * data.frameHeight + y) * sheet.width +
          (target % data.columns) * data.frameWidth +
          x) *
        4;
      source.data.copy(sheet.data, output, input, input + 3);
      sheet.data[output + 3] = 255;
    }
}

function copyFrame(source, fromData, frame, target, toData, destination, fromY = 0) {
  for (let y = fromY; y < toData.frameHeight; y++) {
    const input =
      ((Math.floor(frame / fromData.columns) * fromData.frameHeight + y) * source.width +
        (frame % fromData.columns) * fromData.frameWidth) *
      4;
    const output =
      ((Math.floor(destination / toData.columns) * toData.frameHeight + y) * target.width +
        (destination % toData.columns) * toData.frameWidth) *
      4;
    source.data.copy(target.data, output, input, input + toData.frameWidth * 4);
  }
}

function exportSet(definition, master) {
  const sourceFile = `sources/sara-${definition.name}-source-v${definition.name === 'actions' ? 3 : 1}.png`;
  const source = PNG.sync.read(fs.readFileSync(root + sourceFile));
  const boxes = Array.from({ length: definition.count }, (_, frame) =>
    bounds(source, definition, frame),
  );
  const scale = 480 / (boxes[0].bottom - boxes[0].top + 1);
  const data = {
    ...geometry,
    file: `sara-${definition.name}-v1.png`,
    frames: definition.count,
    columns: definition.outputColumns,
    source: sourceFile,
    sourceColumns: definition.columns,
    sourceRows: definition.rows,
    sourceScale: scale,
    sourceBounds: boxes,
    sourceOriginsX: [],
    frameSources: [],
    frameScales: [],
    copies: [],
    clips: {},
  };
  const overrideFile =
    definition.name === 'contacts'
      ? 'sources/sara-contacts-source-v2.png'
      : definition.name === 'actions'
        ? 'sources/sara-actions-source-v4.png'
        : null;
  const override = overrideFile ? PNG.sync.read(fs.readFileSync(root + overrideFile)) : null;
  const overrideScale = override
    ? 480 /
      (bounds(override, definition, definition.name === 'contacts' ? 8 : 0).bottom -
        bounds(override, definition, definition.name === 'contacts' ? 8 : 0).top +
        1)
    : scale;
  data.standingAnchorX =
    master?.data.standingAnchorX ??
    160 +
      (torsoAnchor(source, boxes[0], scale, false) -
        torsoAnchor(source, boxes[0], scale, false, true)) *
        scale;
  const sheet = new PNG({
    width: data.columns * data.frameWidth,
    height: Math.ceil(data.frames / data.columns) * data.frameHeight,
  });
  for (let frame = 0; frame < data.frames; frame++) {
    const corrected = override && (definition.name === 'contacts' ? frame % 8 >= 4 : frame === 9);
    const input = corrected ? override : source;
    const inputBox = corrected ? bounds(override, definition, frame) : boxes[frame];
    const inputScale = corrected ? overrideScale : scale;
    data.sourceBounds[frame] = inputBox;
    data.frameSources.push(corrected ? overrideFile : sourceFile);
    data.frameScales.push(inputScale);
    const kneeling = definition.name === 'contacts' && frame % 8 >= 3;
    // Kneeling support lies right of the torso; do not center the whole silhouette or reaching hand.
    let anchor =
      torsoAnchor(input, inputBox, inputScale, kneeling, definition.name === 'base') -
      (kneeling
        ? 40 / inputScale
        : definition.name === 'base'
          ? 0
          : (data.standingAnchorX - 160) / inputScale);
    drawFrame(sheet, data, frame, input, inputBox, inputScale, anchor);
    if (kneeling) {
      anchor += (atlasFootAnchor(sheet, data, frame) - (data.standingAnchorX + 40)) / inputScale;
      drawFrame(sheet, data, frame, input, inputBox, inputScale, anchor);
    }
    data.sourceOriginsX.push(anchor);
  }
  if (definition.name === 'base') {
    for (let frame = 1; frame < 8; frame++) {
      copyFrame(sheet, data, 0, sheet, data, frame, 220);
      data.copies.push({ target: frame, sourceSet: 'base', sourceFrame: 0, fromY: 220 });
    }
  } else {
    const standing =
      definition.name === 'reactions'
        ? [0, 6, 12]
        : definition.name === 'contacts'
          ? [0, 8]
          : [6, 11];
    for (const frame of standing) {
      copyFrame(master.sheet, master.data, 0, sheet, data, frame);
      data.copies.push({ target: frame, sourceSet: 'base', sourceFrame: 0, fromY: 0 });
    }
    if (definition.name !== 'contacts') {
      for (let frame = 0; frame < data.frames; frame++) {
        if (standing.includes(frame)) continue;
        copyFrame(master.sheet, master.data, 0, sheet, data, frame, 360);
        data.copies.push({ target: frame, sourceSet: 'base', sourceFrame: 0, fromY: 360 });
      }
    }
  }
  fs.writeFileSync(root + data.file, PNG.sync.write(sheet));
  return { sheet, data };
}

const base = exportSet(definitions[0]);
const master = new PNG({ width: geometry.frameWidth, height: geometry.frameHeight });
copyFrame(base.sheet, base.data, 0, master, { ...geometry, columns: 1 }, 0);
fs.writeFileSync(root + 'sara-master-v1.png', PNG.sync.write(master));
// The first stage also exports the shared master before the remaining imagegen sources exist.
if (
  !definitions
    .slice(1)
    .every((entry) => fs.existsSync(root + `sources/sara-${entry.name}-source-v1.png`))
) {
  console.log('Sara unified: base and locked master exported; waiting for remaining sources.');
} else {
  const reactions = exportSet(definitions[1], base);
  const contacts = exportSet(definitions[2], base);
  const actions = exportSet(definitions[3], base);
  copyFrame(reactions.sheet, reactions.data, 17, actions.sheet, actions.data, 0);
  actions.data.copies.push({ target: 0, sourceSet: 'reactions', sourceFrame: 17, fromY: 0 });
  fs.writeFileSync(root + actions.data.file, PNG.sync.write(actions.sheet));
  base.data.clips = {
    idle: { label: 'Idle / Blinzeln', frames: [0, 0, 1, 2, 3, 4, 5, 6, 7, 0, 0, 0], frameRate: 4 },
    walk: { label: 'Laufen', frames: [8, 9, 10, 11, 12, 13, 14, 15], frameRate: 8 },
  };
  const sequence = (start, count) => Array.from({ length: count }, (_, index) => start + index);
  const metadata = {
    alphaThreshold,
    sampling:
      'nearest-neighbor; original RGB; one standing-calibrated scale per source; identical geometry and shared master',
    base: base.data,
    sets: { 'reactions-0': reactions.data, 'contacts-0': contacts.data, 'actions-0': actions.data },
    clips: {
      calm: { set: 'reactions-0', frames: sequence(0, 6), frameRate: 7, holdLast: true },
      annoyed: { set: 'reactions-0', frames: sequence(6, 6), frameRate: 7, holdLast: true },
      angry: { set: 'reactions-0', frames: sequence(12, 6), frameRate: 7, holdLast: true },
      head: {
        set: 'contacts-0',
        frames: [0, 1, 2, 3, 4, 5, 6, 5, 4, 5, 6, 5, 4, 5, 6, 5, 4, 7],
        frameRate: 6,
        holdLast: true,
      },
      belly: {
        set: 'contacts-0',
        frames: [8, 9, 10, 11, 12, 13, 14, 13, 12, 13, 14, 13, 12, 13, 14, 13, 12, 15],
        frameRate: 6,
        holdLast: true,
      },
      sulk: { set: 'actions-0', frames: [0, 1, 2, 3, 4, 5, 5, 5, 5], frameRate: 3, holdLast: true },
      switch: {
        set: 'actions-0',
        frames: [6, 7, 8, 9, 9, 10, 11, 6],
        frameRate: 10,
        holdLast: true,
      },
    },
    contacts: { head: { gap: 70, restingFrame: 7 }, belly: { gap: 53, restingFrame: 15 } },
    press: { frame: 9, handX: -70, handY: -169 },
  };
  fs.writeFileSync(root + 'metadata-v1.json', JSON.stringify(metadata, null, 2) + '\n');
  console.log(
    'Sara unified: 62 newly rendered poses, four atlases, one geometry and shared master.',
  );
}
