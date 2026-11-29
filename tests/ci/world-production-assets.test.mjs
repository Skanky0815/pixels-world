import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { URL } from 'node:url';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { PNG } from 'pngjs';
import { WORLD_ART } from '../../game/play/assets/world-art-data.ts';

const directory = 'assets/environment/overhaul-v1/';
const metadata = JSON.parse(fs.readFileSync(directory + 'metadata-v1.json', 'utf8'));
const baseline = JSON.parse(fs.readFileSync('docs/qa/visual-overhaul-inventory-v1.json', 'utf8'));

test('Alle bisherigen Raum-/Objektschlüssel besitzen neue Kunst mit unveränderten logischen Maßen', () => {
  const keys = new Set(metadata.assets.map((entry) => entry.key));
  assert.equal(keys.size, metadata.assets.length);
  for (const before of baseline.assets) {
    const after = metadata.assets.find((entry) => entry.key === before.key);
    assert.ok(after, `Fehlende Produktionsvariante: ${before.key}`);
    assert.equal(after.logicalWidth, before.baselinePng.width, before.key);
    assert.equal(after.logicalHeight, before.baselinePng.height, before.key);
    assert.ok(after.density >= 2 && after.density <= 4, before.key);
  }
});

test('Dichte Raumexports bleiben vollständig, binär transparent, budgetiert und auf echte Quellen zurückführbar', () => {
  const files = new Map();
  const sources = new Map();
  for (const entry of metadata.assets) {
    assert.ok(!entry.file.includes('..') && !entry.source.includes('..'));
    if (!files.has(entry.file)) {
      const raw = fs.readFileSync(directory + entry.file);
      const png = PNG.sync.read(raw);
      assert.ok(png.width <= 2048 && png.height <= 2048, entry.file);
      let visible = 0;
      for (let index = 3; index < png.data.length; index += 4) {
        assert.ok(png.data[index] === 0 || png.data[index] === 255, entry.file);
        if (png.data[index]) visible++;
      }
      assert.ok(visible > 4, `${entry.file}: leere Grafik`);
      files.set(entry.file, { raw, png });
    }
    const { png } = files.get(entry.file);
    assert.equal(png.width, entry.logicalWidth * entry.density, entry.key);
    assert.equal(png.height, entry.logicalHeight * entry.density, entry.key);
    assert.equal(png.width, entry.width, entry.key);
    assert.equal(png.height, entry.height, entry.key);
    if (!sources.has(entry.source)) {
      const raw = fs.readFileSync(directory + entry.source);
      const image = PNG.sync.read(raw);
      sources.set(entry.source, {
        digest: createHash('sha256').update(raw).digest('hex'),
        width: image.width,
        height: image.height,
      });
    }
    const source = sources.get(entry.source);
    assert.equal(source.digest, entry.sourceSha256, entry.key);
    const [x, y, width, height] = entry.sourceBounds;
    assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0, entry.key);
    assert.ok(x + width <= source.width && y + height <= source.height, entry.key);
  }
  const encoded = [...files.values()].reduce((sum, { raw }) => sum + raw.length, 0);
  const decoded = [...files.values()].reduce((sum, { png }) => sum + png.width * png.height * 4, 0);
  assert.ok(encoded <= 10 * 1024 * 1024, `Raum-PNG-Budget: ${encoded}`);
  assert.ok(decoded <= 32 * 1024 * 1024, `Raum-RGBA-Budget: ${decoded}`);
});

test('Weltbildregister ist ohne Bundler importierbar und verweist auf dieselben echten Export-PNGs', () => {
  assert.deepEqual(Object.keys(WORLD_ART).sort(), metadata.assets.map((asset) => asset.key).sort());
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  for (const asset of metadata.assets) {
    const entry = WORLD_ART[asset.key];
    const expected = new URL(`../../${directory}${asset.file}`, import.meta.url);

    assert.equal(entry.url, expected.href, asset.key);
    assert.equal(entry.logicalWidth, asset.logicalWidth, asset.key);
    assert.equal(entry.logicalHeight, asset.logicalHeight, asset.key);
    assert.equal(entry.density, asset.density, asset.key);
    assert.deepEqual(fs.readFileSync(new URL(entry.url)).subarray(0, 8), signature, asset.key);
  }
});
