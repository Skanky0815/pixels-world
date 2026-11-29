/* eslint-disable max-lines-per-function -- Ein vollständiger Eintritt prüft Standpause, einmaligen Druck und Weiterlaufen. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { imageDecorationBounds } from '../../game/play/assets/decoration-layout.ts';
import {
  homecomingPositions,
  homecomingSwitch,
} from '../../game/play/content/homecoming-layout.ts';
import {
  homecomingEntry,
  SWITCH_START_MS,
  SWITCH_PRESS_MS,
  SWITCH_DURATION_MS,
  ENTRY_DURATION_MS,
} from '../../game/play/domain/homecoming-entry.ts';

test('Sara hält am Schalter, schaltet erst beim Drücken und setzt danach den Lauf fort', () => {
  assert.equal(homecomingEntry(0, false).lightOn, false);
  const reach = homecomingEntry(SWITCH_START_MS);
  const press = homecomingEntry(SWITCH_PRESS_MS);
  const release = homecomingEntry(SWITCH_START_MS + SWITCH_DURATION_MS - 1);

  assert.equal(reach.lightOn, false);
  assert.equal(press.lightOn, true);
  assert.equal(press.switchProgress, 0.5);
  assert.equal(reach.entryProgress, press.entryProgress);
  assert.equal(press.entryProgress, release.entryProgress);
  assert.deepEqual(homecomingEntry(ENTRY_DURATION_MS), {
    entryProgress: 1,
    switchProgress: null,
    lightOn: true,
  });
});

test('Schalter und Fingertippunkt bleiben auf freier Wand neben beiden Türrahmen', () => {
  for (const side of ['left', 'right'] as const) {
    const layout = homecomingSwitch(960, side);
    const positions = homecomingPositions(960, side);
    const stand =
      positions.saraStartX + layout.progress * (positions.saraEndX - positions.saraStartX);

    assert.equal(stand + (side === 'left' ? 70 : -70), layout.x);
    assert.ok(
      side === 'left' ? layout.x - layout.width / 2 > 158 : layout.x + layout.width / 2 < 820,
    );
  }

  const living = homecomingSwitch(960, 'right', true);

  assert.ok(living.x - living.width / 2 > 716 + 80);
  assert.ok(
    living.x + living.width / 2 <
      imageDecorationBounds(
        { kind: 'image', asset: 'room-door', bounds: { x: 848, y: 252, width: 112, height: 216 } },
        960,
      ).x,
  );
});
