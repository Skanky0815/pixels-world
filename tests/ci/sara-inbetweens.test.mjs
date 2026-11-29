import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { PNG } from 'pngjs';
import { clearAtlasCell, atlasFootAnchor } from '../../tools/assets/atlas-cell.mjs';

const directory = new URL('../../assets/sara/inbetweens-v1/', import.meta.url);
const metadata = JSON.parse(fs.readFileSync(new URL('metadata-v1.json', directory), 'utf8'));
const source = PNG.sync.read(fs.readFileSync(new URL(metadata.source, directory)));
const sets = [metadata.base, ...Object.values(metadata.sets)];
const corrections = new Map(
  sets.flatMap((data) =>
    (data.corrections ?? []).map((entry) => [
      entry.source,
      PNG.sync.read(fs.readFileSync(new URL(entry.source, directory))),
    ]),
  ),
);

test('Eine schmalere Ersatzpose hinterlässt weder die alte Hand noch Pixel in Nachbarzellen', () => {
  const sheet = new PNG({ width: 8, height: 4 });
  sheet.data.fill(255);
  const neighbor = Buffer.from(sheet.data.subarray(16));
  clearAtlasCell(sheet, { frameWidth: 4, frameHeight: 4, columns: 2 }, 0);
  sheet.data.set([100, 80, 70, 255], 4);
  for (let y = 0; y < 4; y++) {
    assert.deepEqual(
      sheet.data.subarray((y * 8 + 4) * 4, (y * 8 + 8) * 4),
      neighbor.subarray(y * 32, y * 32 + 16),
    );
    assert.equal(sheet.data[(y * 8 + 3) * 4 + 3], 0, 'Alte seitliche Hand muss verschwinden');
  }
});

test('Ausgelieferte Zusatzframes enthalten außerhalb ihrer neuen Silhouette keine alte Zeichnung', () => {
  for (const data of sets) {
    const sheet = PNG.sync.read(fs.readFileSync(new URL(data.file, directory)));
    for (const addition of data.additions) {
      const box = addition.bounds;
      for (let y = 0; y < data.frameHeight; y++)
        for (let x = 0; x < data.frameWidth; x++) {
          const sx = Math.round(addition.anchorX + (x - data.frameWidth / 2) / addition.scale);
          const sy = Math.round(box.bottom + (y - data.soleRow) / addition.scale);
          const expected =
            sx >= box.left &&
            sx <= box.right &&
            sy >= box.top &&
            sy <= box.bottom &&
            source.data[(sy * source.width + sx) * 4 + 3] >= metadata.alphaThreshold;
          const offset =
            ((Math.floor(addition.target / data.columns) * data.frameHeight + y) * sheet.width +
              (addition.target % data.columns) * data.frameWidth +
              x) *
            4;
          const correction = data.corrections?.find(
            (entry) =>
              entry.target === addition.target &&
              x >= entry.patch.left &&
              x <
                Math.max(
                  entry.patch.lowerRight,
                  entry.patch.right - Math.max(0, y - entry.patch.taperTop),
                ) &&
              y >= entry.patch.top &&
              y < entry.patch.bottom,
          );
          let expectedAlpha =
            addition.fixedRegion && y >= addition.fixedRegion.top
              ? sheet.data[(y * sheet.width + x) * 4 + 3]
              : expected
                ? 255
                : 0;
          if (correction) {
            const corrected = corrections.get(correction.source);
            const cx = Math.round(
              correction.anchorX + (x - data.frameWidth / 2) / correction.scale,
            );
            const cy = Math.round(correction.bounds.bottom + (y - data.soleRow) / correction.scale);
            const inside =
              cx >= correction.bounds.left &&
              cx <= correction.bounds.right &&
              cy >= correction.bounds.top &&
              cy <= correction.bounds.bottom;
            expectedAlpha =
              inside &&
              corrected.data[(cy * corrected.width + cx) * 4 + 3] >= metadata.alphaThreshold
                ? 255
                : 0;
          }
          assert.equal(
            sheet.data[offset + 3],
            expectedAlpha,
            `${data.file}:${addition.target}@${x},${y}`,
          );
        }
    }
  }
});

test('Zusatzposen halten denselben Sohlenanker wie ihre feste Referenzpose', () => {
  for (const data of sets) {
    const sheet = PNG.sync.read(fs.readFileSync(new URL(data.file, directory)));
    for (const addition of data.additions) {
      const reference = [0, 8, 4, 0, 10][Math.floor(addition.frame / 3)];
      assert.ok(
        Math.abs(
          atlasFootAnchor(sheet, data, addition.target) - atlasFootAnchor(sheet, data, reference),
        ) < 0.75,
        `${data.file}:${addition.target} wandert seitlich`,
      );
    }
  }
});
