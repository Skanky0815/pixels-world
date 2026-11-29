import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pilotWalk } from '../../game/dev/overhaul-room-motion.ts';
import { PreviewPlayback } from '../../game/dev/preview-playback.ts';

test('Die Laufprobe blickt in die tatsächliche Bewegungsrichtung', () => {
  assert.deepEqual(pilotWalk(168, 1000, 100, 50, 900), { x: 268, right: true });
  assert.deepEqual(pilotWalk(270, 1000, -65, 110, 880), { x: 205, right: false });
});

test('Beide Raumgrenzen wenden die Laufprobe ohne Sprung zurück', () => {
  assert.deepEqual(pilotWalk(895, 100, 100, 50, 900), { x: 895, right: false });
  assert.deepEqual(pilotWalk(115, 200, -65, 110, 880), { x: 118, right: true });
});

// eslint-disable-next-line max-lines-per-function -- Pause, Einzelschritt und Neustart wirken auf dieselbe Positionszeit wie auf die Animation.
test('Raumbewegung bleibt bei Pause stehen und folgt Einzelschritt und Neustart', () => {
  const clock = new PreviewPlayback();

  clock.advance(100);
  clock.setGlobalPaused(true);
  clock.advance(1000);
  assert.equal(clock.elapsedMs(10), 100);
  clock.step();
  assert.equal(clock.elapsedMs(10), 200);
  clock.reset();
  assert.equal(clock.elapsedMs(10), 0);
});
