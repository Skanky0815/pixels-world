import { PICTURE_ALBUM } from '../../game/play/content/album/pictures.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { OBJECTS } from '../../game/play/content/objects/catalog.ts';
import { LIVING_ROOM } from '../../game/play/content/rooms/living-room.ts';
import { resolveRoom } from '../../game/play/content/resolve-room.ts';
import type { ObjectCatalog } from '../../game/play/content/definitions.ts';

// eslint-disable-next-line max-lines-per-function -- Alle Bildvorlagen werden unabhängig von ihrer aktuellen Slotbelegung validiert.
test('Unbekannte Bildmotive und ungültige Regeln scheitern vor dem Szenenaufbau', () => {
  for (const change of [
    { appearance: 'unknown' },
    { rules: { points: 1, wobbleMs: 0, fallMs: 100 } },
    { spawn: { ...OBJECTS['pixel-portrait'].spawn, random: true, support: 'floor' } },
  ])
    assert.throws(() =>
      resolveRoom(LIVING_ROOM, {
        ...OBJECTS,
        'pixel-portrait': { ...OBJECTS['pixel-portrait'], ...change },
      } as unknown as ObjectCatalog),
    );
});

test('Bildkatalog und Album verwenden dieselben stabilen Motiv-IDs', () => {
  for (const [key, entry] of Object.entries(PICTURE_ALBUM)) {
    const variant = OBJECTS[key as keyof typeof OBJECTS];

    assert.equal(variant.kind, 'picture');

    if (variant.kind !== 'picture') throw new Error('wrong object kind');
    assert.equal(entry.asset, `picture-${variant.appearance}`);
  }
});
