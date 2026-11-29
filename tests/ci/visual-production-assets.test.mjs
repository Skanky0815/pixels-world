import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { PNG } from 'pngjs';

const saraDirectory = 'assets/sara/production-v1/';
const sara = JSON.parse(fs.readFileSync(`${saraDirectory}metadata-v1.json`, 'utf8'));

function frameSample(sheet, set, frame) {
  const bounds = { left: set.frameWidth, right: -1, top: set.frameHeight, bottom: -1 };
  const hash = createHash('sha256');
  let opaque = 0;
  for (let y = 0; y < set.frameHeight; y++) {
    const offset =
      ((Math.floor(frame / set.columns) * set.frameHeight + y) * sheet.width +
        (frame % set.columns) * set.frameWidth) *
      4;
    hash.update(sheet.data.subarray(offset, offset + set.frameWidth * 4));
    for (let x = 0; x < set.frameWidth; x++) {
      const alpha = sheet.data[offset + x * 4 + 3];
      assert.ok(alpha === 0 || alpha === 255, `Nichtbinäres Alpha: ${set.file}:${frame}`);
      if (!alpha) continue;
      opaque++;
      bounds.left = Math.min(bounds.left, x);
      bounds.right = Math.max(bounds.right, x);
      bounds.top = Math.min(bounds.top, y);
      bounds.bottom = Math.max(bounds.bottom, y);
    }
  }
  return { ...bounds, opaque, digest: hash.digest('hex') };
}

const samples = new Map();
for (const [name, set] of Object.entries(sara.sets)) {
  const sheet = PNG.sync.read(fs.readFileSync(saraDirectory + set.file));
  samples.set(
    name,
    Array.from({ length: set.frames }, (_, frame) => frameSample(sheet, set, frame)),
  );
}

test('Sara-Reaktionen und Abschlüsse besitzen vollständige verschiedene Posen mit stabilem Fußanker', () => {
  let poses = 0;
  for (const [name, set] of Object.entries(sara.sets)) {
    const frames = samples.get(name);
    assert.equal(set.origin.y * set.frameHeight, set.soleRow + 1, name);
    assert.equal(set.displayScale, 0.5, name);
    assert.equal(
      new Set(frames.map((frame) => frame.digest)).size,
      set.frames,
      `${name}: wiederholte Standplatzhalter`,
    );
    for (const frame of frames) {
      assert.ok(frame.opaque > 1000, `${name}: leere oder unvollständige Pose`);
      assert.ok(
        frame.left >= 2 && frame.right < set.frameWidth - 2 && frame.top >= 2,
        `${name}: abgeschnittene Silhouette`,
      );
      assert.equal(frame.bottom, set.soleRow, `${name}: schwebende Füße`);
    }
    poses += set.frames;
  }
  assert.equal(poses, 28);
  const standing = samples.get('reactions-0')[0];
  assert.equal((standing.bottom - standing.top + 1) * sara.sets['reactions-0'].displayScale, 240);
});

test('Alle neuen Reaktionen und Abschlussabläufe adressieren echte gezeichnete Posen', () => {
  for (const name of ['calm', 'annoyed', 'angry']) {
    const clip = sara.clips[name];
    const frames = samples.get(clip.set);
    assert.ok(clip.frames.length >= 4, name);
    assert.ok(
      clip.frames.every((index) => index >= 0 && index < frames.length),
      name,
    );
    assert.ok(new Set(clip.frames.map((index) => frames[index].digest)).size >= 4, name);
  }
  const sourceFrames = new Set(
    Object.values(sara.sets)
      .filter((set) => set.file.includes('endings'))
      .flatMap((set) => set.sourceFrames),
  );
  for (const name of ['head', 'belly', 'rise']) {
    const clip = sara.clips[name];
    assert.ok(clip.sourceFrames.length >= 4, name);
    assert.ok(
      clip.sourceFrames.every((frame) => sourceFrames.has(frame)),
      name,
    );
    assert.ok(clip.holdLast, `${name}: Abschluss muss auf seiner Endpose bleiben`);
  }
  const sulk = sara.clips.sulk;
  const angry = samples.get(sulk.set);
  assert.ok(sulk.frames.length >= 4);
  assert.ok(sulk.frames.every((frame) => frame >= 0 && frame < angry.length));
  assert.ok(new Set(sulk.frames.map((frame) => angry[frame].digest)).size >= 2);
  assert.ok(sulk.holdLast);
});

test('Vollständige Figurenproduktion bleibt in gemeinsamen Atlanten ohne übergroße Texturachsen', () => {
  const files = [
    'assets/pixel/overhaul-pilot-v1/pixel-idle-walk-v1.png',
    'assets/pixel/overhaul-pilot-v1/movement-v1.png',
    'assets/pixel/overhaul-pilot-v1/interactions-v1.png',
    'assets/pixel/overhaul-pilot-v1/charm-v1.png',
    'assets/sara/overhaul-proportions-v2/sara-idle-walk-v1.png',
    ...Object.values(sara.sets).map((set) => saraDirectory + set.file),
  ];
  let encoded = 0;
  let decoded = 0;
  for (const file of files) {
    const buffer = fs.readFileSync(file);
    const sheet = PNG.sync.read(buffer);
    assert.ok(sheet.width <= 2048 && sheet.height <= 2048, file);
    encoded += buffer.length;
    decoded += sheet.width * sheet.height * 4;
  }
  assert.ok(encoded <= 4 * 1024 * 1024, `PNG-Figurenbudget: ${encoded}`);
  assert.ok(decoded <= 40 * 1024 * 1024, `RGBA-Figurenbudget: ${decoded}`);
});
