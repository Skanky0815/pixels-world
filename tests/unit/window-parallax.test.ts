import assert from 'node:assert/strict';
import { test } from 'node:test';
import { windowParallaxOffset } from '../../game/play/assets/window-parallax.ts';

test('Außenansicht verschiebt sich langsamer als die Kamera; Auslenkung bleibt begrenzt', () => {
  assert.deepEqual(windowParallaxOffset(480, 270, 960, 540, false), { x: 0, y: 0 });
  assert.deepEqual(windowParallaxOffset(580, 310, 960, 540, false), { x: 4, y: 1 });
  assert.deepEqual(windowParallaxOffset(10000, -10000, 960, 540, false), { x: 12, y: -4 });
});

test('Reduzierte Bewegung und deaktivierte Fenstertiefe behalten die ruhige Referenz', () => {
  assert.deepEqual(windowParallaxOffset(900, 500, 960, 540, true), { x: 0, y: 0 });
});
