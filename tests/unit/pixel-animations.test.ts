import assert from 'node:assert/strict';
import { test } from 'node:test';

import { pixelAnimation } from '../../game/play/actors/pixel-animations.ts';

const still = {
  climbing: false,
  sliding: false,
  grounded: true,
  velocityX: 0,
  velocityY: 0,
  scratching: false,
  nibbling: false,
  landing: false,
};

test('Luft- und Kletterzustände haben Vorrang vor alten Interaktionszuständen', () => {
  assert.equal(
    pixelAnimation({ ...still, grounded: false, velocityY: -200, scratching: true }),
    'jump',
  );
  assert.equal(pixelAnimation({ ...still, grounded: false, velocityY: 0 }), 'apex');
  assert.equal(pixelAnimation({ ...still, grounded: false, velocityY: 200 }), 'fall');
  assert.equal(pixelAnimation({ ...still, climbing: true, nibbling: true }), 'climb');
  assert.equal(pixelAnimation({ ...still, climbing: true, sliding: true }), 'slide');
});

test('Neue Bewegung unterbricht Landepose; Bodeninteraktionen wechseln zurück zu Idle', () => {
  assert.equal(pixelAnimation({ ...still, landing: true, velocityX: 230 }), 'walk');
  assert.equal(pixelAnimation({ ...still, landing: true }), 'land');
  assert.equal(pixelAnimation({ ...still, scratching: true }), 'scratch');
  assert.equal(pixelAnimation({ ...still, nibbling: true }), 'nibble');
  assert.equal(pixelAnimation(still), 'idle');
});
