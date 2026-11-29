import { URL } from 'node:url';
import process from 'node:process';
import console from 'node:console';
import { format, resolveConfig } from 'prettier';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { PNG } from 'pngjs';

const root = new URL('../../assets/environment/overhaul-v1/', import.meta.url);
const catalog = JSON.parse(readFileSync(new URL('catalog-v1.json', root), 'utf8'));
const threshold = catalog.alphaThreshold;
const cache = new Map();
const manifest = [];
const output = new URL('exports/', root);

mkdirSync(output, { recursive: true });

function image(path) {
  if (!cache.has(path)) cache.set(path, PNG.sync.read(readFileSync(new URL(path, root))));
  return cache.get(path);
}

function opaque(source, x, y) {
  return source.data[(y * source.width + x) * 4 + 3] >= threshold;
}

/** Atlas separators may deviate slightly from the nominal equal-cell grid. */
function separators(source, count, horizontal, exact) {
  const length = horizontal ? source.width : source.height;
  const cross = horizontal ? source.height : source.width;
  const points = [0];
  for (let index = 1; index < count; index++) {
    const center = Math.round((index * length) / count);
    let selected = center;
    if (!exact) {
      const radius = Math.floor((length / count) * 0.22);
      outer: for (let distance = 0; distance <= radius; distance++)
        for (const position of [center - distance, center + distance]) {
          let clear = true;
          for (let across = 0; across < cross; across++)
            if (opaque(source, horizontal ? position : across, horizontal ? across : position)) {
              clear = false;
              break;
            }
          if (!clear) continue;
          selected = position;
          break outer;
        }
    }
    points.push(selected);
  }
  points.push(length);
  return points;
}

function region(source, entry) {
  if (entry.sourceRegion) return entry.sourceRegion;
  const xs = separators(source, entry.columns, true, entry.opaque);
  const ys = separators(source, entry.rows, false, entry.opaque);
  const column = entry.cell % entry.columns;
  const row = Math.floor(entry.cell / entry.columns);
  if (row >= entry.rows) throw new Error(`Invalid source cell: ${entry.key}`);
  return [xs[column], ys[row], xs[column + 1] - xs[column], ys[row + 1] - ys[row]];
}

function bounds(source, box, fill) {
  if (fill) return box;
  let left = source.width,
    top = source.height,
    right = -1,
    bottom = -1;
  const [x, y, width, height] = box;
  for (let row = y; row < y + height; row++)
    for (let column = x; column < x + width; column++)
      if (opaque(source, column, row)) {
        left = Math.min(left, column);
        top = Math.min(top, row);
        right = Math.max(right, column);
        bottom = Math.max(bottom, row);
      }
  if (right < left) throw new Error('Empty source rectangle');
  return [left, top, right - left + 1, bottom - top + 1];
}

function fraction(box, part) {
  if (!part) return box;
  return [
    box[0] + Math.round(box[2] * part[0]),
    box[1] + Math.round(box[3] * part[1]),
    Math.max(1, Math.round(box[2] * part[2])),
    Math.max(1, Math.round(box[3] * part[3])),
  ];
}

function anchored(value, anchors) {
  if (!anchors) return value;
  const index = anchors.findIndex((pair) => pair[1] >= value);
  const to = anchors[Math.max(1, index)];
  const from = anchors[Math.max(0, index - 1)];
  return from[0] + ((to[0] - from[0]) * (value - from[1])) / (to[1] - from[1]);
}

function resample(source, box, entry) {
  const width = entry.logicalWidth * entry.density;
  const height = entry.logicalHeight * entry.density;
  const out = new PNG({ width, height });
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const sx = box[0] + Math.min(box[2] - 1, Math.floor(((x + 0.5) * box[2]) / width));
      const sy =
        box[1] +
        Math.min(
          box[3] - 1,
          Math.floor(anchored((y + 0.5) / height, entry.verticalAnchors) * box[3]),
        );
      const from = (sy * source.width + sx) * 4;
      const to = (y * width + x) * 4;
      source.data.copy(out.data, to, from, from + 4);
      out.data[to + 3] = out.data[to + 3] >= threshold ? 255 : 0;
    }
  return out;
}

for (const entry of catalog.assets) {
  const path = new URL(entry.source, root);
  if (!existsSync(path)) {
    if (process.argv.includes('--complete')) throw new Error(`Missing master: ${entry.source}`);
    continue;
  }
  const source = image(entry.source);
  const sourceBounds = fraction(
    bounds(source, region(source, entry), entry.opaque),
    entry.sourceFraction,
  );
  const file = `exports/${entry.shared ?? entry.key}.png`;
  const selected = entry.shared && manifest.find((item) => item.key === entry.shared);
  if (!selected)
    writeFileSync(new URL(file, root), PNG.sync.write(resample(source, sourceBounds, entry)));
  manifest.push({
    key: entry.key,
    file,
    logicalWidth: entry.logicalWidth,
    logicalHeight: entry.logicalHeight,
    density: entry.density,
    width: entry.logicalWidth * entry.density,
    height: entry.logicalHeight * entry.density,
    source: entry.source,
    sourceBounds,
    sourceSha256: createHash('sha256').update(readFileSync(path)).digest('hex'),
  });
}

const metadataPath = new URL('metadata-v1.json', root);
writeFileSync(
  metadataPath,
  await format(
    JSON.stringify({
      schemaVersion: 1,
      alphaThreshold: threshold,
      interpolation: 'nearest-neighbour',
      assets: manifest,
    }),
    { ...(await resolveConfig(metadataPath.pathname)), parser: 'json' },
  ),
);
const files = [...new Set(manifest.map((entry) => entry.file))];
const imports = files
  .map(
    (file, index) =>
      `import art${index} from '../../../assets/environment/overhaul-v1/${file}?url';`,
  )
  .join('\n');
const entries = manifest
  .map(
    (entry) =>
      `  ${JSON.stringify(entry.key)}: { url: art${files.indexOf(entry.file)}, logicalWidth: ${entry.logicalWidth}, logicalHeight: ${entry.logicalHeight}, density: ${entry.density} },`,
  )
  .join('\n');
const modulePath = new URL('../../../game/play/assets/world-art-data.ts', root);
writeFileSync(
  modulePath,
  await format(
    `// Generated by tools/assets/prepare-world-overhaul.mjs; edit the source catalog.\n${imports}\n\nexport const WORLD_ART: Record<string, { url: string; logicalWidth: number; logicalHeight: number; density: number }> = {\n${entries}\n};\n`,
    { ...(await resolveConfig(modulePath.pathname)), parser: 'typescript' },
  ),
);
console.log(
  `Exported ${manifest.length}/${catalog.assets.length} world texture contracts from ${cache.size} new masters.`,
);
