import { TRASH_BIN_PROFILE } from '../../game/play/assets/trash-bin-profile.ts';
/* eslint-disable max-lines-per-function -- Echte PNGs, Bodenanker und eingefrorene Fortschrittsfassungen bleiben als vollständige Verträge prüfbar. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { OBJECTS } from '../../game/play/content/objects/catalog.ts';
import { KITCHEN } from '../../game/play/content/rooms/kitchen.ts';
import { resolveRoom } from '../../game/play/content/resolve-room.ts';
import { discoverAlbum } from '../../game/play/content/album/index.ts';
import {
  ACHIEVEMENTS,
  DESTRUCTION_TARGETS_V3,
  destructionTarget,
} from '../../game/play/content/achievements.ts';
import { AchievementProgress } from '../../game/play/album/achievements.ts';
import { AlbumCollection } from '../../game/play/album/collection.ts';
import { RoundAlbum } from '../../game/play/album/round.ts';
import { chaosEvent } from '../../game/play/domain/chaos-event.ts';
import type { RoundResult } from '../../game/play/domain/round-result.ts';
const result: RoundResult = {
  score: 22,
  goalReached: true,
  reaction: 'Entspannt',
  dialogue: '',
  difficulty: 'normal',
  closingLine: '',
  outcome: 'success',
  hearts: 1,
  required: 1,
  peaceful: false,
};

test('Mülleimer braucht Boden und vollständigen Raum für beide Kipprichtungen; nur Ausleeren zählt als Fund', () => {
  const definition = OBJECTS['cream-trash-bin'];
  const room = (x: number, surfaceId = 'floor') => ({
    ...KITCHEN,
    objects: [
      {
        id: 'bin',
        variant: 'cream-trash-bin',
        placement: { mode: 'surface' as const, x, surfaceId },
      },
    ],
  });
  const item = resolveRoom(room(560), OBJECTS).objects[0];

  assert.equal(item.kind, 'trash-bin');

  if (item.kind !== 'trash-bin') throw new Error('Mülleimer fehlt');
  assert.equal(item.config.floorY, 468);
  assert.equal(item.config.supportY, 468);
  assert.throws(() => resolveRoom(room(544, 'kitchen-table'), OBJECTS), /floor support/);
  assert.throws(() => resolveRoom(room(40), OBJECTS), /geometry/);
  const spill = chaosEvent('bin', 'spill', 1, 22);

  assert.equal(discoverAlbum(spill, 'cream-trash-bin')?.entryId, definition.album.id);
  assert.equal(destructionTarget(spill, 'trash-bin'), 'trash-bin');
  assert.equal(discoverAlbum(chaosEvent('bin', 'nibble', 1, 1), 'cream-trash-bin'), null);
});

test('Mülleimer-Erfolge bestätigen nur erfolgreiche Runden und lassen alte Zehnerziele und Meisterwerke erhalten', () => {
  const objective = (id: string) => ACHIEVEMENTS.find((entry) => entry.id === id)!;

  assert.equal(DESTRUCTION_TARGETS_V3.length, 10);
  assert.equal(objective('achievement.destruction-v4').threshold, 10);
  assert.equal(objective('achievement.masterpiece-v4').threshold, 29);
  assert.equal(objective('achievement.destruction-v5').threshold, 11);
  assert.equal(objective('achievement.masterpiece-v5').threshold, 32);
  const collection = new AlbumCollection(new Set(['trash-bin.cream']), undefined, false);

  for (const outcome of ['failed', 'success'] as const) {
    const round = new RoundAlbum(collection);

    round.record('trash-bin.cream');
    round.recordDamage(chaosEvent('bin', 'spill', 1, 22), 'trash-bin', 'trash-bin.cream');
    round.confirm({ ...result, outcome }, 'kitchen');
    assert.equal(round.confirmedBanners().includes('trash-bin.cream'), outcome === 'success');
    assert.equal(
      collection.achievementSnapshot().unlocked.includes('achievement.category-trash-bins-v5'),
      outcome === 'success',
    );
  }

  const progress = new AchievementProgress();

  progress.restore({ reconciliations: 0, ruined: [], unlocked: ['achievement.masterpiece-v4'] });
  assert.ok(progress.snapshot().unlocked.includes('achievement.masterpiece-v4'));
  assert.ok(!progress.snapshot().unlocked.includes('achievement.masterpiece-v5'));
  const earlier = new AchievementProgress();

  earlier.confirm(
    true,
    DESTRUCTION_TARGETS_V3.map((t) => t.id),
  );
  assert.ok(earlier.snapshot().unlocked.includes('achievement.destruction-v4'));
  assert.ok(!earlier.snapshot().unlocked.includes('achievement.destruction-v5'));
  earlier.confirm(true, ['trash-bin']);
  assert.ok(earlier.snapshot().unlocked.includes('achievement.destruction-v5'));
});

test('Mülleimer behält seinen Widerstand gegen Fremdkontakte', () => {
  assert.equal(TRASH_BIN_PROFILE.mass, 3);
});
