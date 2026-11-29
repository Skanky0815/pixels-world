import assert from 'node:assert/strict';
import { test } from 'node:test';
import { floorActorY, FootProjection } from '../../game/play/assets/floor-projection.ts';

test('Vordere Laufebene versetzt Bodenfüße, bewahrt aber Sofa, Hocker und Regale', () => {
  assert.equal(floorActorY(468, 468), 486);

  for (const height of [388, 398, 304, 258, 170]) assert.equal(floorActorY(height, 468), height);
  assert.equal(floorActorY(600, 600), 618);
});

test('Absprung und Landung wechseln stetig ohne Richtungsumkehr zwischen beiden Ebenen', () => {
  let previous = floorActorY(340, 468);

  for (let bottom = 340.5; bottom <= 468; bottom += 0.5) {
    const visible = floorActorY(bottom, 468);

    assert.ok(visible >= bottom && visible <= bottom + 18);
    assert.ok(visible > previous && visible - previous < 1);
    previous = visible;
  }
});

test('Verschwindende Tischprojektion zieht Pixel beim Absteigen nicht nach oben', () => {
  const feet = new FootProjection();

  assert.equal(feet.project(300, 12), 312);
  assert.equal(feet.project(300, 6), 312);
  assert.equal(feet.project(303, 4), 313.5);
  assert.equal(feet.project(308, 0), 316);
  assert.equal(feet.project(314, 0), 319);
  assert.equal(feet.project(305, 0), 305);
  assert.equal(feet.project(468, 18), 486);
});

test('Eine neue Auflage beendet den Perspektivübergang am echten Fußanker', () => {
  const feet = new FootProjection();

  feet.project(300, 12, true);
  feet.project(303, 4, false);
  assert.equal(feet.project(308, 0, true), 308);
});
