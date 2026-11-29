/* eslint-disable max-lines-per-function, complexity, max-depth -- Ein kleines zweifarbiges Atlasfixture prüft Quellen, Innenmaterial, Zellnachbarn und Deckung gemeinsam ohne den Filter nachzubauen. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { smoothContourFrame } from '../../game/play/assets/contour-pixels.ts';

test('Kontur erhält Materialfarben und Quellen, erzeugt begrenzte Deckung und liest keine Atlasnachbarn', () => {
  const pixels = { width: 16, height: 10, data: new Uint8ClampedArray(16 * 10 * 4) };

  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 16; x++) {
      const index = (y * 16 + x) * 4;

      if (x >= 8) pixels.data.set([0, 0, 255, 255], index);
      else if (x >= 2 && x <= 5 && y >= 2 && y <= 7) pixels.data.set([180, 70, 20, 255], index);
    }

  const original = new Uint8ClampedArray(pixels.data);
  const immutable = new Uint8ClampedArray(original);

  assert.equal(
    smoothContourFrame(pixels, original, { cutX: 0, cutY: 0, cutWidth: 8, cutHeight: 10 }),
    true,
  );
  assert.deepEqual(original, immutable);
  const alphas = new Set<number>();

  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 16; x++) {
      const index = (y * 16 + x) * 4;
      const value = [...pixels.data.slice(index, index + 4)];

      if (x >= 8) assert.deepEqual(value, [0, 0, 255, 255]);
      else {
        alphas.add(value[3]);

        if (value[3] > 0) assert.deepEqual(value.slice(0, 3), [180, 70, 20]);
      }
    }

  assert.ok([...alphas].some((alpha) => alpha > 0 && alpha < 255));
  assert.ok([...alphas].every((alpha) => [0, 64, 128, 192, 255].includes(alpha)));
  assert.deepEqual(
    [...pixels.data.slice((4 * 16 + 3) * 4, (4 * 16 + 3) * 4 + 4)],
    [180, 70, 20, 255],
  );
});

test('Deckende Kacheln behalten bis an jede Zellkante vollständige Deckung ohne Nähte', () => {
  const pixels = { width: 4, height: 4, data: new Uint8ClampedArray(4 * 4 * 4).fill(255) };
  const original = new Uint8ClampedArray(pixels.data);

  assert.equal(
    smoothContourFrame(pixels, original, { cutX: 0, cutY: 0, cutWidth: 4, cutHeight: 4 }),
    false,
  );
  assert.deepEqual(pixels.data, original);
});
