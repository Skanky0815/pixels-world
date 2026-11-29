import { readFileSync, writeFileSync, rmSync, renameSync, mkdirSync, utimesSync } from 'node:fs';
import { URL, fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { log } from 'node:console';
import process from 'node:process';
import { PNG } from 'pngjs';

const root = new URL('../../assets/community/slack-v1/', import.meta.url);
const previews = new URL('../../public/downloads/pixel-slack-emojis/', import.meta.url);
mkdirSync(previews, { recursive: true });
const names = [
  'pixel_approved',
  'pixel_nein',
  'pixel_question',
  'pixel_chaos',
  'pixel_war_nicht_ich',
  'pixel_love',
  'pixel_in_progress',
  'pixel_idee',
  'pixel_urlaub',
  'pixel_muede',
  'pixel_bitte',
  'pixel_essen',
  'pixel_afk',
  'pixel_danke',
  'pixel_lol',
];
const alphaThreshold = 192;

function bounds(image) {
  let left = image.width,
    right = -1,
    top = image.height,
    bottom = -1;
  for (let y = 0; y < image.height; y++)
    for (let x = 0; x < image.width; x++) {
      if (image.data[(y * image.width + x) * 4 + 3] < alphaThreshold) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  if (right < left) throw new Error('Emoji source is empty');
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

function exportEmoji(name) {
  const image = PNG.sync.read(readFileSync(new URL(`sources/${name}.png`, root)));
  const box = bounds(image);
  // One logical pixel becomes two export pixels of transparent safety margin.
  const scale = 62 / Math.max(box.width, box.height);
  const width = Math.round(box.width * scale),
    height = Math.round(box.height * scale);
  const left = Math.floor((64 - width) / 2),
    top = Math.floor((64 - height) / 2);
  const output = new PNG({ width: 128, height: 128 });
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const sx = box.left + Math.min(box.width - 1, Math.floor(((x + 0.5) * box.width) / width));
      const sy = box.top + Math.min(box.height - 1, Math.floor(((y + 0.5) * box.height) / height));
      const source = (sy * image.width + sx) * 4;
      if (image.data[source + 3] < alphaThreshold) continue;
      for (let dy = 0; dy < 2; dy++)
        for (let dx = 0; dx < 2; dx++) {
          const target = (((top + y) * 2 + dy) * 128 + (left + x) * 2 + dx) * 4;
          output.data.set([...image.data.subarray(source, source + 3), 255], target);
        }
    }
  const png = PNG.sync.write(output);
  if (png.length >= 128 * 1024)
    throw new Error(`Emoji ${name} exceeds Slack's size recommendation`);
  writeFileSync(new URL(`${name}.png`, previews), png);
  log(`${name}: 128×128, ${png.length} bytes, binary alpha`);
}

names.forEach(exportEmoji);
writeFileSync(
  new URL('Namen.txt', root),
  'Pixel Slack Emojis\n\n' +
    names.map((name) => `${name}.png  ->  :${name}:`).join('\n') +
    '\n\nZIP entpacken. In Slack im Emoji-Menü „Emoji hinzufügen“ öffnen, jeweils die PNG auswählen und den Namen vergeben.\n',
);
// Fixed ZIP input timestamps keep an unchanged export byte-reproducible.
const stamp = new Date('2000-01-01T00:00:00Z');
for (const file of [
  ...names.map((name) => new URL(`${name}.png`, previews)),
  new URL('Namen.txt', root),
])
  utimesSync(file, stamp, stamp);
const zip = fileURLToPath(new URL('../pixel-slack-emojis.zip', previews));
const pendingZip = fileURLToPath(new URL('../pixel-slack-emojis.tmp.zip', previews));
rmSync(pendingZip, { force: true });
execFileSync(
  'zip',
  [
    '-q',
    '-X',
    '-j',
    pendingZip,
    ...names.map((name) => fileURLToPath(new URL(`${name}.png`, previews))),
    fileURLToPath(new URL('Namen.txt', root)),
  ],
  {
    cwd: fileURLToPath(root),
    env: { ...process.env, TZ: 'UTC' },
  },
);

renameSync(pendingZip, zip);
