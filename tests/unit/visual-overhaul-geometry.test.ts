/* eslint-disable max-lines-per-function -- Die eingefrorenen Spielverträge werden pro Raum bzw. Katalog als zusammenhängende Gegenprobe geprüft. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { OBJECTS } from '../../game/play/content/objects/catalog.ts';
import { LIVING_ROOM } from '../../game/play/content/rooms/living-room.ts';
import { KITCHEN } from '../../game/play/content/rooms/kitchen.ts';
import { BEDROOM } from '../../game/play/content/rooms/bedroom.ts';
import { STUDY } from '../../game/play/content/rooms/study.ts';
import type { RoomDefinition } from '../../game/play/content/definitions.ts';

const baseline = JSON.parse(fs.readFileSync('docs/qa/visual-overhaul-inventory-v1.json', 'utf8'));
const rooms: readonly RoomDefinition[] = [LIVING_ROOM, KITCHEN, BEDROOM, STUDY];

for (const room of rooms)
  test(`Neue Raumkunst erhält feste Spielauflagen und Anker: ${room.id}`, () => {
    const before = baseline.rooms.find((entry: { id: string }) => entry.id === room.id);

    assert.ok(before, `Fehlende Baseline für ${room.id}`);
    assert.deepEqual(
      { width: room.width, height: room.height, floorY: room.floor.y },
      before.world,
    );
    assert.deepEqual(room.spawn, before.spawn);
    assert.deepEqual(
      room.platforms.map(({ id, bounds }) => ({ id, bounds })),
      // eslint-disable-next-line complexity -- Die freigegebenen einzelnen Geometrieausnahmen werden gegen die unveränderliche Baseline eingeordnet.
      before.platforms.map(({ id, bounds }: { id: string; bounds: { y: number } }) => ({
        id,
        // Freigegebene Türkorrektur: nur dieses Regal samt Inhalt steigt um 32 Pixel.
        bounds:
          room.id === 'kitchen' && id === 'kitchen-fridge'
            ? { x: 608, y: 180, width: 144, height: 288 }
            : room.id === 'kitchen' && id === 'kitchen-door-shelf'
              ? { ...bounds, y: 170 }
              : room.id === 'bedroom' && id === 'bedroom-lower-shelf'
                ? { ...bounds, y: 286 }
                : room.id === 'bedroom' && id === 'bed'
                  ? { x: 344, y: 386, width: 300, height: 22 }
                  : bounds,
      })),
    );
    assert.deepEqual(
      room.objects,
      before.objects.map((object: { id: string; placement: object }) =>
        room.id === 'living-room' && object.id === 'curtain'
          ? { ...object, placement: { ...object.placement, x: 716 } }
          : object,
      ),
    );
    assert.equal(room.goal.x, before.goal.x);
    assert.equal(room.goal.surfaceId, before.goal.surfaceId);
    assert.equal(room.goal.kind, before.goal.kind);
    assert.equal(room.goal.dwellMs, before.goal.dwellMs);

    if (room.id === 'kitchen')
      assert.equal(
        room.platforms
          .find((p) => p.id === 'kitchen-fridge')
          ?.slots?.entries.find((s) => s.id === 'fridge-tin')?.x,
        120,
      );
  });

test('Neue Objektkunst erhält veröffentlichte Varianten, Objektarten und Kollisionsgeometrie', () => {
  for (const before of baseline.objectVariants) {
    assert.ok(before.id in OBJECTS, `Verlorene Variante: ${before.id}`);
    const current = OBJECTS[before.id as keyof typeof OBJECTS];

    assert.equal(current.kind, before.kind, before.id);
    const expected = ['cozy-couch', 'worn-couch'].includes(before.id)
      ? { ...before.geometry, seatRise: 80 }
      : before.id === 'warm-curtain'
        ? { ...before.geometry, width: 80 }
        : before.id === 'short-khaki-curtain'
          ? { ...before.geometry, height: 216 }
          : before.geometry;

    // Gewünschte Bodenkorrektur und freier Wandstreifen am Lichtschalter; übrige Maße bleiben fest.
    assert.deepEqual('geometry' in current ? current.geometry : null, expected, before.id);
  }
});
