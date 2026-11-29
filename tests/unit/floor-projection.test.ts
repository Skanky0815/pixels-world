import assert from 'node:assert/strict';
import { test } from 'node:test';
import { floorActorY } from '../../game/play/assets/floor-projection.ts';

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
