import assert from 'node:assert/strict';
import fs from 'node:fs';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import { test } from 'node:test';
import { PNG } from 'pngjs';
import { clearAtlasCell, atlasFootAnchor } from '../../tools/assets/atlas-cell.mjs';

const root = new URL('../../assets/sara/unified-v1/', import.meta.url);
const metadata = JSON.parse(fs.readFileSync(new URL('metadata-v1.json', root), 'utf8'));
const sets = {
  base: metadata.base,
  reactions: metadata.sets['reactions-0'],
  contacts: metadata.sets['contacts-0'],
  actions: metadata.sets['actions-0'],
};
const sheets = Object.fromEntries(
  Object.entries(sets).map(([name, data]) => [
    name,
    PNG.sync.read(fs.readFileSync(new URL(data.file, root))),
  ]),
);
const sources = new Map(
  Object.values(sets).flatMap((data) =>
    data.frameSources.map((file) => [file, PNG.sync.read(fs.readFileSync(new URL(file, root)))]),
  ),
);

function offset(sheet, data, frame, x, y) {
  return (
    ((Math.floor(frame / data.columns) * data.frameHeight + y) * sheet.width +
      (frame % data.columns) * data.frameWidth +
      x) *
    4
  );
}

test('Ersetzte Atlaszellen löschen auch die alte transparente Silhouette und lassen Nachbarn unverändert', () => {
  const sheet = new PNG({ width: 8, height: 4 });
  sheet.data.fill(255);
  const neighbor = Buffer.from(sheet.data);
  clearAtlasCell(sheet, { frameWidth: 4, frameHeight: 4, columns: 2 }, 0);
  for (let y = 0; y < 4; y++) {
    assert.deepEqual(
      sheet.data.subarray((y * 8 + 4) * 4, (y * 8 + 8) * 4),
      neighbor.subarray((y * 8 + 4) * 4, (y * 8 + 8) * 4),
    );
    assert.equal(sheet.data[(y * 8 + 3) * 4 + 3], 0);
  }
});

test('Alle 62 Sara-Posen teilen Raster, Maßstab, Sohlen- und Bildanker', () => {
  let count = 0;
  for (const data of Object.values(sets)) {
    assert.deepEqual(
      [data.frameWidth, data.frameHeight, data.soleRow, data.displayScale],
      [320, 512, 495, 0.5],
    );
    assert.deepEqual(data.origin, { x: 0.5, y: 496 / 512 });
    count += data.frames;
  }
  assert.equal(count, 62);
});

test('Exportierte Frames enthalten ausschließlich ihre gewählte Quelle oder erklärte Masterkopien', () => {
  for (const [name, data] of Object.entries(sets)) {
    const sheet = sheets[name];
    for (let frame = 0; frame < data.frames; frame++)
      for (let y = 0; y < data.frameHeight; y++) {
        const copy = data.copies
          .filter((entry) => entry.target === frame && y >= entry.fromY)
          .at(-1);
        for (let x = 0; x < data.frameWidth; x++) {
          const actual = offset(sheet, data, frame, x, y);
          if (copy) {
            const expected = offset(
              sheets[copy.sourceSet],
              sets[copy.sourceSet],
              copy.sourceFrame,
              x,
              y,
            );
            assert.equal(
              sheet.data.readUInt32BE(actual),
              sheets[copy.sourceSet].data.readUInt32BE(expected),
              `${name}/${frame}: gemeinsamer Körperanker`,
            );
          } else {
            const source = sources.get(data.frameSources[frame]);
            const box = data.sourceBounds[frame];
            const scale = data.frameScales[frame];
            const sx = Math.round(data.sourceOriginsX[frame] + (x - data.frameWidth / 2) / scale);
            const sy = Math.round(box.bottom + (y - data.soleRow) / scale);
            const input = (sy * source.width + sx) * 4;
            const visible =
              sx >= box.left &&
              sx <= box.right &&
              sy >= box.top &&
              sy <= box.bottom &&
              source.data[input + 3] >= metadata.alphaThreshold;
            assert.equal(
              sheet.data[actual + 3],
              visible ? 255 : 0,
              `${name}/${frame}: keine Doppelzeichnung`,
            );
            if (visible)
              assert.deepEqual(
                sheet.data.subarray(actual, actual + 3),
                source.data.subarray(input, input + 3),
              );
          }
        }
      }
  }
});

test('Knieposen halten ihre Unterstützung ohne horizontales Wandern', () => {
  const data = sets.contacts,
    sheet = sheets.contacts;
  for (const frame of [3, 4, 5, 6, 7, 11, 12, 13, 14, 15])
    assert.ok(
      Math.abs(atlasFootAnchor(sheet, data, frame) - (data.standingAnchorX + 40)) < 0.75,
      `Kniepose ${frame} wandert`,
    );
});

test('Gemalte Fingerspitze trifft beim Lichtschalten die bestehende Schalterfläche', () => {
  const data = sets.actions,
    sheet = sheets.actions;
  const x = data.frameWidth * data.origin.x + metadata.press.handX / data.displayScale;
  const y = data.soleRow + metadata.press.handY / data.displayScale;
  let touches = false;
  for (let py = y - 12; py <= y + 12; py++)
    for (let px = x - 12; px <= x + 12; px++) {
      const at = offset(sheet, data, metadata.press.frame, px, py);
      const [r, g, b, a] = sheet.data.subarray(at, at + 4);
      if (a && r > 150 && g > 90 && r > g + 12 && g > b + 12) touches = true;
    }
  assert.ok(touches, 'Die drückende Hand darf nicht neben oder unter dem Schalter enden');
});
