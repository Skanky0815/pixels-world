import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PreviewPlayback } from '../../game/dev/preview-playback.ts';

const clip = { frames: [10, 11, 12], frameRate: 10 };

test('Einmalige Reaktionen halten ihre Endpose bis zum bewussten Neustart', () => {
  const clock = new PreviewPlayback();

  for (let i = 0; i < 8; i++) clock.step();
  assert.equal(clock.frame(clip, { holdLast: true }), 12);
  clock.reset();
  assert.equal(clock.frame(clip, { holdLast: true }), 10);
});

test('Bauchzeigen spielt den Einstieg einmal und wiederholt nur die Atemphase', () => {
  const clock = new PreviewPlayback();
  const roll = { frames: [0, 9, 10, 11, 12], frameRate: 4 };
  const shown: number[] = [];

  for (let i = 0; i < 9; i++) {
    shown.push(clock.frame(roll, { loopFrom: 2 }));
    clock.step();
  }

  assert.deepEqual(shown, [0, 9, 10, 11, 12, 10, 11, 12, 10]);
});

test('Vorschau begrenzt Zeitsprünge und ignoriert negative Deltas', () => {
  const clock = new PreviewPlayback();

  clock.advance(100);
  assert.equal(clock.frame(clip), 11);
  clock.advance(-100);
  assert.equal(clock.frame(clip), 11);
  clock.advance(5000);
  assert.equal(clock.frame(clip), 12);
});

// eslint-disable-next-line max-lines-per-function -- Zwei unabhängige Uhren werden über dieselben Zeitintervalle verglichen.
test('Einzelpause und globale Pause bleiben unabhängig', () => {
  const pixel = new PreviewPlayback();
  const sara = new PreviewPlayback();

  pixel.toggle();
  pixel.advance(100);
  sara.advance(100);
  assert.equal(pixel.frame(clip), 10);
  assert.equal(sara.frame(clip), 11);
  sara.setGlobalPaused(true);
  sara.advance(100);
  assert.equal(sara.frame(clip), 11);
  pixel.setGlobalPaused(true);
  pixel.setGlobalPaused(false);
  pixel.advance(100);
  assert.equal(pixel.frame(clip), 10);
});

// eslint-disable-next-line max-lines-per-function -- Einzelbild und Auswahlwechsel müssen die bestehende Pause erhalten.
test('Einzelschritt läuft um und Auswahlwechsel setzt nur den Frame zurück', () => {
  const clock = new PreviewPlayback();

  clock.toggle();
  clock.step();
  assert.equal(clock.frame(clip), 11);
  clock.step();
  clock.step();
  assert.equal(clock.frame(clip), 10);
  clock.step();
  clock.reset();
  clock.advance(100);
  assert.equal(clock.frame(clip), 10);
  assert.equal(clock.paused, true);
  clock.setGlobalPaused(true);
  clock.reset();
  assert.equal(clock.canStep, true);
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
