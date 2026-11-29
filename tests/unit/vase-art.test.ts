import { VASE_APPEARANCES, VASE_SHARD_FAMILY } from '../../game/play/assets/vase-appearance.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { OBJECTS } from '../../game/play/content/objects/catalog.ts';
import { LIVING_ROOM } from '../../game/play/content/rooms/living-room.ts';
import { resolveRoom } from '../../game/play/content/resolve-room.ts';

// eslint-disable-next-line max-lines-per-function -- Optionale Grafik und alter Farbvertrag werden gemeinsam gegen die Content-Auflösung geprüft.
test('Grafikauswahl ist typisiert und alte farbbasierte Vasen bleiben kompatibel', () => {
  assert.throws(
    () =>
      resolveRoom(LIVING_ROOM, {
        ...OBJECTS,
        'small-vase': { ...OBJECTS['small-vase'], appearance: 'missing' },
      } as unknown as typeof OBJECTS),
    /appearance/,
  );
  const catalog = {
    ...OBJECTS,
    'heirloom-vase': { ...OBJECTS['heirloom-vase'], appearance: undefined },
  };
  const legacy = resolveRoom(LIVING_ROOM, catalog).objects.find((o) => o.id === 'heirloom-vase');

  assert.ok(legacy?.kind === 'vase');
  assert.equal(legacy.config.appearance, undefined);
  assert.equal(legacy.config.color, OBJECTS['heirloom-vase'].color);
  assert.equal(legacy.config.points, 40);
});

test('Jede Vase hat eine definierte Scherbenfamilie; Mellow verwendet Terrakotta', () => {
  for (const appearance of VASE_APPEARANCES)
    assert.ok(['blue', 'gold', 'terracotta'].includes(VASE_SHARD_FAMILY[appearance]));
  assert.equal(VASE_SHARD_FAMILY.mellow, 'terracotta');
});
