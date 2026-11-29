import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { PNG } from 'pngjs';
import { PIXEL_ANIMATIONS } from '../../game/play/actors/pixel-animations.ts';
import { CHARM_ACTIONS } from '../../game/play/domain/charm-motion.ts';

test('Master-Figurentexturen bleiben im Pilotbudget und unter 2048 Pixeln je Achse', () => {
  const files = [
    'assets/pixel/overhaul-pilot-v1/pixel-idle-walk-v1.png',
    'assets/pixel/overhaul-pilot-v1/movement-v1.png',
    'assets/pixel/overhaul-pilot-v1/interactions-v1.png',
    'assets/pixel/overhaul-pilot-v1/charm-v1.png',
    'assets/sara/overhaul-proportions-v2/sara-idle-walk-v1.png',
  ];
  let decoded = 0;
  let download = 0;
  for (const file of files) {
    const raw = fs.readFileSync(file);
    const png = PNG.sync.read(raw);
    assert.ok(png.width <= 2048 && png.height <= 2048, file);
    decoded += png.width * png.height * 4;
    download += raw.length;
  }
  assert.ok(decoded <= 20 * 1024 * 1024, `Decoded sprite memory: ${decoded}`);
  assert.ok(download <= 2 * 1024 * 1024, `Compressed sprite bytes: ${download}`);
});

test('New Sara proportions retain complete silhouettes, fixed soles and a stable torso across idle and walk', () => {
  const directory = 'assets/sara/overhaul-proportions-v2/';
  const data = JSON.parse(fs.readFileSync(`${directory}animation-metadata-v1.json`, 'utf8'));
  const sheet = PNG.sync.read(fs.readFileSync(`${directory}sara-idle-walk-v1.png`));
  assert.equal(sheet.width, 1536);
  assert.equal(sheet.height, 1728);
  assert.equal(data.idleVisibleHeight * data.displayScale, 240);
  assert.equal(new Set(data.clips.walk.frames).size, 8);
  const torsoCenters = [];
  for (let frame = 0; frame < data.frames; frame++) {
    let left = 384,
      right = -1,
      top = 576,
      bottom = -1;
    const torsoRows = [];
    for (let y = 0; y < 576; y++) {
      let rowLeft = 384,
        rowRight = -1;
      for (let x = 0; x < 384; x++) {
        const alpha =
          sheet.data[
            ((Math.floor(frame / data.columns) * 576 + y) * sheet.width +
              (frame % data.columns) * 384 +
              x) *
              4 +
              3
          ];
        assert.ok(alpha === 0 || alpha === 255, `Nonbinary alpha in frame ${frame}`);
        if (!alpha) continue;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
        rowLeft = Math.min(rowLeft, x);
        rowRight = Math.max(rowRight, x);
      }
      if (y >= 275 && y <= 309 && rowRight >= rowLeft) torsoRows.push((rowLeft + rowRight) / 2);
    }
    assert.ok(left > 2 && right < 381 && top > 2, `Cropped silhouette ${frame}`);
    assert.equal(bottom, 539, `Floating supporting boot ${frame}`);
    if (frame === 0) assert.equal(bottom - top + 1, 480);
    assert.equal(torsoRows.length, 35, `Incomplete hoodie ${frame}`);
    torsoCenters.push(torsoRows.reduce((sum, value) => sum + value, 0) / torsoRows.length);
  }
  assert.ok(
    Math.max(...torsoCenters) - Math.min(...torsoCenters) < 1.5,
    `Torso slides: ${torsoCenters}`,
  );
});

function framePixels(sheet, frame, predicate) {
  const points = [];
  for (let y = 0; y < 192; y++)
    for (let x = 0; x < 192; x++) {
      const index = ((Math.floor(frame / 4) * 192 + y) * sheet.width + (frame % 4) * 192 + x) * 4;
      const [r, g, b, a] = sheet.data.subarray(index, index + 4);
      if (a && predicate(x, y, r, g, b)) points.push([x, y]);
    }
  return points;
}

test('The right climbing forepaw visibly changes height over the cycle', () => {
  const sheet = PNG.sync.read(fs.readFileSync('assets/pixel/overhaul-pilot-v1/movement-v1.png'));
  const heights = [6, 7, 8, 9].map((frame) => {
    // Cream paw on the screen-right side of the rear-view body; excludes hind legs.
    const points = framePixels(
      sheet,
      frame,
      (x, y, r, g, b) =>
        x >= 114 &&
        x <= 135 &&
        y >= 65 &&
        y <= 145 &&
        r >= 170 &&
        g >= 140 &&
        b >= 115 &&
        r > g &&
        g > b,
    );
    assert.ok(points.length > 20, `Right forepaw missing in ${frame}`);
    return points.reduce((sum, point) => sum + point[1], 0) / points.length;
  });
  assert.ok(Math.max(...heights) - Math.min(...heights) >= 12, `Frozen climbing paw: ${heights}`);
});

test('Eating alternates an open mouth with visible tongue and a closed mouth', () => {
  const sheet = PNG.sync.read(
    fs.readFileSync('assets/pixel/overhaul-pilot-v1/interactions-v1.png'),
  );
  // Below the nose: pink tongue pixels must occur only in the open-mouth pose.
  const tongue = (frame) =>
    framePixels(
      sheet,
      frame,
      (x, y, r, g, b) =>
        x >= 118 &&
        x <= 145 &&
        y >= 160 &&
        y <= 172 &&
        r > 140 &&
        r > g * 1.4 &&
        g < 130 &&
        b < 160,
    );
  assert.ok(tongue(9).length >= 6);
  assert.equal(tongue(10).length, 0);
});

function allSets(name) {
  const directory = `assets/${name}/overhaul-pilot-v1/`;
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith('metadata-v1.json'))
    .map((file) => ({ directory, file, data: JSON.parse(fs.readFileSync(directory + file)) }));
}

test('New Pixel set covers every existing movement and charm action', () => {
  const pixel = Object.assign({}, ...allSets('pixel').map((set) => set.data.clips));
  for (const key of [...Object.keys(PIXEL_ANIMATIONS), ...Object.keys(CHARM_ACTIONS)])
    assert.ok(pixel[key], key);
});

test('All generated clips address complete cells with transparent margins and fixed ground contact', () => {
  for (const name of ['pixel'])
    for (const { directory, file, data } of allSets(name)) {
      const sheetFile =
        file === 'metadata-v1.json'
          ? `${name}-idle-walk-v1.png`
          : file.replace('-metadata-v1.json', '-v1.png');
      const sheet = PNG.sync.read(fs.readFileSync(directory + sheetFile));
      assert.equal(sheet.width, data.columns * data.frameWidth);
      for (const clip of Object.values(data.clips)) {
        for (const frame of clip.frames)
          assert.ok(frame >= 0 && frame < data.frames, `${file}: frame ${frame}`);
        if (clip.loopFrom !== undefined)
          assert.ok(clip.loopFrom >= 0 && clip.loopFrom < clip.frames.length);
      }
      for (let frame = 0; frame < data.frames; frame++) {
        let count = 0,
          bottom = -1;
        for (let y = 0; y < data.frameHeight; y++)
          for (let x = 0; x < data.frameWidth; x++) {
            const index =
              ((Math.floor(frame / data.columns) * data.frameHeight + y) * sheet.width +
                (frame % data.columns) * data.frameWidth +
                x) *
              4;
            const alpha = sheet.data[index + 3];
            assert.ok(alpha === 0 || alpha === 255);
            if (!alpha) continue;
            assert.ok(
              x > 0 && x < data.frameWidth - 1 && y > 0 && y < data.frameHeight - 1,
              `${file}: cropped frame ${frame}`,
            );
            count++;
            bottom = Math.max(bottom, y);
          }
        assert.ok(count > 100);
        assert.equal(bottom, data.soleRow, `${file}: foot anchor ${frame}`);
      }
    }
});
