import fs from 'node:fs';
import console from 'node:console';
import { fileURLToPath, URL } from 'node:url';
import { PNG } from 'pngjs';
import { PILOT_ACTION_SETS } from './overhaul-action-sets.mjs';
import { PILOT_CORRECTIONS } from './overhaul-corrections.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const alphaThreshold = 192;
const figures = [
  { name: 'pixel', width: 160, height: 160, sole: 151, visibleHeight: 120 },
  ...PILOT_ACTION_SETS,
];

function bounds(image, frame, columns = 3, rows = 3) {
  const cell = {
    left: Math.round(((frame % columns) * image.width) / columns),
    right: Math.round((((frame % columns) + 1) * image.width) / columns),
    top: Math.round((Math.floor(frame / columns) * image.height) / rows),
    bottom: Math.round(((Math.floor(frame / columns) + 1) * image.height) / rows),
  };
  const box = { left: cell.right, right: cell.left, top: cell.bottom, bottom: cell.top };
  let count = 0;
  for (let y = cell.top; y < cell.bottom; y++) {
    for (let x = cell.left; x < cell.right; x++) {
      if (image.data[(y * image.width + x) * 4 + 3] < alphaThreshold) continue;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
      count++;
    }
  }
  if (count < 1000) throw new Error(`Incomplete source frame ${frame}`);
  return { ...box, cellCenter: (cell.left + cell.right) / 2 };
}

for (const figure of figures) {
  const directory = `${root}assets/${figure.name}/overhaul-pilot-v1/`;
  const columns = figure.columns ?? 3;
  const rows = figure.rows ?? 3;
  const filename = figure.key
    ? `${figure.name}-${figure.key}-source-v${figure.sourceVersion ?? 1}`
    : `${figure.name}-idle-walk-source-v1`;
  const outputName = figure.key ?? `${figure.name}-idle-walk`;
  const source = PNG.sync.read(fs.readFileSync(`${directory}sources/${filename}.png`));
  const boxes = Array.from({ length: columns * rows }, (_, frame) =>
    bounds(source, frame, columns, rows),
  );
  // One scale per figure for idle AND walking. No independent frame resizing.
  const scale = figure.visibleHeight / (boxes[0].bottom - boxes[0].top + 1);
  const sheet = new PNG({ width: figure.width * columns, height: figure.height * rows });
  const horizontalShift = (boxes[0].left + boxes[0].right) / 2 - boxes[0].cellCenter;
  const sourceOriginsX = boxes.map((box) => box.cellCenter + horizontalShift);
  const anchorX = figure.anchorX ?? figure.width / 2;

  for (const [frame, box] of boxes.entries()) {
    const left = (frame % columns) * figure.width;
    const top = Math.floor(frame / columns) * figure.height;
    const actualWidth = (box.right - box.left + 1) * scale;
    if (actualWidth > figure.width - 4) throw new Error(`${figure.name} frame ${frame} too wide`);
    for (let y = 0; y < figure.height; y++) {
      for (let x = 0; x < figure.width; x++) {
        const sx = Math.round(sourceOriginsX[frame] + (x - anchorX) / scale);
        const sy = Math.round(box.bottom + (y - figure.sole) / scale);
        if (sx < box.left || sx > box.right || sy < box.top || sy > box.bottom) continue;
        const input = (sy * source.width + sx) * 4;
        if (source.data[input + 3] < alphaThreshold) continue;
        const output = ((top + y) * sheet.width + left + x) * 4;
        source.data.copy(sheet.data, output, input, input + 3);
        sheet.data[output + 3] = 255;
      }
    }
  }
  fs.writeFileSync(`${directory}${outputName}-v1.png`, PNG.sync.write(sheet));
  const metadata = {
    frameWidth: figure.width,
    frameHeight: figure.height,
    columns,
    frames: columns * rows,
    displayScale: 0.5,
    origin: { x: anchorX / figure.width, y: (figure.sole + 1) / figure.height },
    soleRow: figure.sole,
    idleVisibleHeight: figure.visibleHeight,
    sourceScale: scale,
    horizontalShift,
    sourceOriginsX,
    horizontalAnchor: 'shared cell offset',
    sourceBounds: boxes,
    alphaThreshold,
    alpha: [0, 255],
    sampling: 'nearest-neighbor; sampled RGB preserved; no palette quantization',
    clips: figure.clips ?? {
      idle: { frames: [0, 0, 0, 0, 1, 1, 0, 0, 0, 2, 0], frameRate: 4 },
      walk: { frames: [3, 4, 5, 6, 7, 8], frameRate: 9 },
    },
  };
  fs.writeFileSync(
    `${directory}${figure.key ? figure.key + '-metadata' : 'metadata'}-v1.json`,
    JSON.stringify(metadata, null, 2) + '\n',
  );
  console.log(
    `${figure.name} ${outputName}: ${columns * rows} frames, ${sheet.width}×${sheet.height}, scale ${scale.toFixed(4)}`,
  );
}

// Add the two approved in-between poses to the existing atlas. The first cell
// of each new source is calibration only, so no existing pose is regenerated.
for (const [name, key] of [['pixel', 'charm']]) {
  const directory = `${root}assets/${name}/overhaul-pilot-v1/`;
  const metadataPath = `${directory}${key}-metadata-v1.json`;
  const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
  const sourceName = `${name}-${key}-transitions-source-v1.png`;
  const source = PNG.sync.read(fs.readFileSync(`${directory}sources/${sourceName}`));
  const boxes = Array.from({ length: 3 }, (_, frame) => bounds(source, frame, 3, 1));
  const scale = metadata.idleVisibleHeight / (boxes[0].bottom - boxes[0].top + 1);
  const oldSheet = PNG.sync.read(fs.readFileSync(`${directory}${key}-v1.png`));
  const first = metadata.frames;
  const width = metadata.frameWidth;
  const height = metadata.frameHeight;
  const anchorX = metadata.origin.x * width;
  const sheet = new PNG({
    width: oldSheet.width,
    height: Math.ceil((first + 2) / metadata.columns) * height,
  });
  oldSheet.data.copy(sheet.data);
  const origin = (boxes[0].left + boxes[0].right) / 2;
  const sourceOrigins = boxes.map((box) => origin + box.cellCenter - boxes[0].cellCenter);

  for (let extra = 0; extra < 2; extra++) {
    const frame = first + extra;
    const box = boxes[extra + 1];
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const sx = Math.round(sourceOrigins[extra + 1] + (x - anchorX) / scale);
        const sy = Math.round(box.bottom + (y - metadata.soleRow) / scale);
        if (sx < box.left || sx > box.right || sy < box.top || sy > box.bottom) continue;
        const input = (sy * source.width + sx) * 4;
        if (source.data[input + 3] < alphaThreshold) continue;
        const output =
          ((Math.floor(frame / metadata.columns) * height + y) * sheet.width +
            (frame % metadata.columns) * width +
            x) *
          4;
        source.data.copy(sheet.data, output, input, input + 3);
        sheet.data[output + 3] = 255;
      }
  }
  metadata.frames += 2;
  metadata.sourceBounds.push(...boxes.slice(1));
  metadata.sourceOriginsX.push(...sourceOrigins.slice(1));
  metadata.additionalSources = [
    { file: `sources/${sourceName}`, sourceScale: scale, frames: [first, first + 1] },
  ];
  fs.writeFileSync(`${directory}${key}-v1.png`, PNG.sync.write(sheet));
  fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2) + '\n');
  console.log(`${name} ${key}: ${metadata.frames} frames including two new transitions`);
}

// Apply versioned art corrections after the unchanged base and transition export.
for (const correction of PILOT_CORRECTIONS) {
  const { name, set, columns, rows } = correction;
  const directory = `${root}assets/${name}/overhaul-pilot-v1/`;
  const metadataPath = `${directory}${set}-metadata-v1.json`;
  const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
  const sourceName = `${name}-${correction.sourceSet ?? set}-source-v${correction.version}.png`;
  const source = PNG.sync.read(fs.readFileSync(`${directory}sources/${sourceName}`));
  const boxes = Array.from({ length: columns * rows }, (_, frame) =>
    bounds(source, frame, columns, rows),
  );
  const scale = metadata.idleVisibleHeight / (boxes[0].bottom - boxes[0].top + 1);
  const sheet = PNG.sync.read(fs.readFileSync(`${directory}${set}-v1.png`));
  const width = metadata.frameWidth;
  const height = metadata.frameHeight;
  const anchorX = metadata.origin.x * width;
  const origin = (boxes[0].left + boxes[0].right) / 2;
  const origins = boxes.map((box) => origin + box.cellCenter - boxes[0].cellCenter);

  for (const [target, inputFrame] of correction.frames) {
    const box = boxes[inputFrame];
    const left = (target % metadata.columns) * width;
    const top = Math.floor(target / metadata.columns) * height;
    for (let y = 0; y < height; y++) {
      const start = ((top + y) * sheet.width + left) * 4;
      sheet.data.fill(0, start, start + width * 4);
      for (let x = 0; x < width; x++) {
        const sx = Math.round(origins[inputFrame] + (x - anchorX) / scale);
        const sy = Math.round(box.bottom + (y - metadata.soleRow) / scale);
        if (sx < box.left || sx > box.right || sy < box.top || sy > box.bottom) continue;
        const input = (sy * source.width + sx) * 4;
        if (source.data[input + 3] < alphaThreshold) continue;
        const output = start + x * 4;
        source.data.copy(sheet.data, output, input, input + 3);
        sheet.data[output + 3] = 255;
      }
    }
  }
  metadata.corrections ??= [];
  metadata.corrections.push({
    file: `sources/${sourceName}`,
    sourceScale: scale,
    frames: correction.frames.map(([target, input]) => ({
      target,
      input,
      sourceBounds: boxes[input],
      sourceOriginX: origins[input],
    })),
  });
  fs.writeFileSync(`${directory}${set}-v1.png`, PNG.sync.write(sheet));
  fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2) + '\n');
  console.log(
    `${name} ${set}: corrected frames ${correction.frames.map(([target]) => target).join(', ')}`,
  );
}
