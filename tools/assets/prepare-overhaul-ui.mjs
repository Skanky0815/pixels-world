import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { URL } from 'node:url';

const root = new URL('../../assets/ui/visual-overhaul-v1/', import.meta.url);
const read = (path) => PNG.sync.read(readFileSync(new URL(path, root)));
const write = (path, image) => writeFileSync(new URL(path, root), PNG.sync.write(image));
const alpha = 192;
const size = 256;

function bounds(image, cell) {
  let left = cell.width,
    right = -1,
    top = cell.height,
    bottom = -1;
  for (let y = 0; y < cell.height; y++)
    for (let x = 0; x < cell.width; x++) {
      if (image.data[((cell.y + y) * image.width + cell.x + x) * 4 + 3] < alpha) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  if (right < left) throw new Error('Empty portrait source');
  return { left, right, top, bottom, width: right - left + 1, height: bottom - top + 1 };
}

function portrait(image, cell, scale) {
  const output = new PNG({ width: size, height: size });
  const box = bounds(image, cell);
  const factor = scale ?? Math.min(232 / box.width, 232 / box.height);
  const width = Math.round(box.width * factor),
    height = Math.round(box.height * factor);
  const left = Math.floor((size - width) / 2),
    top = Math.floor((size - height) / 2);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const sx = cell.x + box.left + Math.min(box.width - 1, Math.floor((x + 0.5) / factor));
      const sy = cell.y + box.top + Math.min(box.height - 1, Math.floor((y + 0.5) / factor));
      const source = (sy * image.width + sx) * 4;
      if (image.data[source + 3] < alpha) continue;
      const target = ((top + y) * size + left + x) * 4;
      image.data.copy(output.data, target, source, source + 3);
      output.data[target + 3] = 255;
    }
  return output;
}

const sara = read('sources/sara-expressions-source-v1.png');
const cells = ['neutral', 'surprised', 'annoyed', 'friendly'].map((expression, index) => ({
  expression,
  x: ((index % 2) * sara.width) / 2,
  y: (Math.floor(index / 2) * sara.height) / 2,
  width: sara.width / 2,
  height: sara.height / 2,
}));
const scale =
  232 /
  Math.max(
    ...cells.flatMap((cell) => {
      const box = bounds(sara, cell);
      return [box.width, box.height];
    }),
  );
for (const cell of cells) write(`sara-${cell.expression}-v1.png`, portrait(sara, cell, scale));
for (const name of ['pixel', 'rico']) {
  const source = read(`sources/${name}-portrait-source-v1.png`);
  write(
    `${name}-neutral-v1.png`,
    portrait(source, { x: 0, y: 0, width: source.width, height: source.height }),
  );
}

// The six approved walk frames are exported without redrawing or changing their geometry.
const pixel = PNG.sync.read(
  readFileSync(
    new URL('../../assets/pixel/overhaul-pilot-v1/pixel-idle-walk-v1.png', import.meta.url),
  ),
);
const strip = new PNG({ width: 960, height: 160 });
for (let frame = 0; frame < 6; frame++)
  for (let row = 0; row < 160; row++) {
    const source =
      ((Math.floor((frame + 3) / 3) * 160 + row) * pixel.width + ((frame + 3) % 3) * 160) * 4;
    pixel.data.copy(strip.data, (row * strip.width + frame * 160) * 4, source, source + 160 * 4);
  }
write('pixel-walk-strip-v1.png', strip);
const idle = new PNG({ width: 160, height: 160 });
for (let row = 0; row < 160; row++)
  pixel.data.copy(idle.data, row * 160 * 4, row * pixel.width * 4, (row * pixel.width + 160) * 4);
write('pixel-idle-v1.png', idle);
writeFileSync(
  new URL('metadata-v1.json', root),
  JSON.stringify(
    {
      generator: 'OpenAI built-in image_gen',
      portraitSize: [256, 256],
      alphaThreshold: alpha,
      alpha: [0, 255],
      sampling: 'nearest-neighbour, sampled RGB preserved',
      saraSharedScale: scale,
      portraits: [
        'sara-neutral',
        'sara-surprised',
        'sara-annoyed',
        'sara-friendly',
        'pixel-neutral',
        'rico-neutral',
      ],
      idle: { frameWidth: 160, frameHeight: 160, sourceFrame: 0 },
      loading: {
        frames: 6,
        frameWidth: 160,
        frameHeight: 160,
        columns: 6,
        sourceFrames: [3, 4, 5, 6, 7, 8],
      },
    },
    null,
    2,
  ) + '\n',
);
