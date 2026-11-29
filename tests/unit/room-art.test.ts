import assert from 'node:assert/strict';

import { test } from 'node:test';

import { LIVING_ROOM } from '../../game/play/content/rooms/living-room.ts';
import { COZY_REMIX } from '../../game/play/content/rooms/cozy-remix.ts';
import { OBJECTS } from '../../game/play/content/objects/catalog.ts';
import { resolveRoom } from '../../game/play/content/resolve-room.ts';
import { populateSpawnSlots } from '../../game/play/content/spawn-slots.ts';
import type { RoomDefinition } from '../../game/play/content/definitions.ts';

// eslint-disable-next-line max-lines-per-function -- Zusammengehöriger Asset-Aufbau bzw. vollständiger Geometrie- und Szenariotest bleibt als ein Ablauf lesbar.
test('Beide Räume verwenden getrennte Kulissenelemente ohne Bücher und gültige Bildgrenzen', () => {
  for (const room of [LIVING_ROOM, COZY_REMIX]) {
    assert.equal(room.environment, 'cozy-room');
    assert.deepEqual(
      room.decorations.map((d) => d.kind === 'image' && d.asset),
      ['room-window', 'room-door'],
    );
    assert.doesNotThrow(() => resolveRoom(room, OBJECTS));
    assert.throws(
      () => resolveRoom({ ...room, environment: 'missing' } as unknown as RoomDefinition, OBJECTS),
      /unknown environment/,
    );
    assert.throws(
      // eslint-disable-next-line max-lines-per-function -- Zusammengehöriger Asset-Aufbau bzw. vollständiger Geometrie- und Szenariotest bleibt als ein Ablauf lesbar.
      () =>
        resolveRoom(
          {
            ...room,
            decorations: [
              {
                kind: 'image',
                asset: 'vase-default',
                bounds: { x: 1, y: 1, width: 20, height: 20 },
              },
            ],
          } as unknown as RoomDefinition,
          OBJECTS,
        ),
      /incompatible asset/,
    );
  }
});

// eslint-disable-next-line max-lines-per-function -- Zusammengehöriger Asset-Aufbau bzw. vollständiger Geometrie- und Szenariotest bleibt als ein Ablauf lesbar.
test('Mittlere Slotvase folgt ihrem Regalanker statt einer separaten Weltposition', () => {
  // eslint-disable-next-line max-lines-per-function -- Zusammengehöriger Asset-Aufbau bzw. vollständiger Geometrie- und Szenariotest bleibt als ein Ablauf lesbar.
  const create = (delta: number) =>
    populateSpawnSlots(
      {
        ...LIVING_ROOM,
        platforms: LIVING_ROOM.platforms.map((p) =>
          p.id === 'middle-shelf' ? { ...p, bounds: { ...p.bounds, x: p.bounds.x + delta } } : p,
        ),
      },
      OBJECTS,
      'normal',
      () => 0.5,
    );
  const before = create(0).objects.find((o) => o.id === 'middle-shelf:middle-slot');
  const after = create(-24).objects.find((o) => o.id === 'middle-shelf:middle-slot');

  assert.ok(before && after);
  assert.equal(after.variant, before.variant);
  assert.equal(after.placement.x - before.placement.x, -24);
  assert.equal(before.placement.mode, 'surface');
});
