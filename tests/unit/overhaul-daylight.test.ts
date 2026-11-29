/* eslint-disable max-lines-per-function -- Zusammenhängende Farb- und Öffnungsverträge bleiben als gezielte Szenarien lesbar. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daylightAt, lightTime, roundDaylightTime } from '../../game/play/assets/daylight.ts';
import { RoundController } from '../../game/play/domain/round-controller.ts';
import { windowPanes } from '../../game/play/assets/window-panes.ts';

test('Tageslicht geht stetig über warme Zwischenstufen in kühles Mondlicht über', () => {
  assert.deepEqual(daylightAt(-1), daylightAt(0));
  assert.deepEqual(daylightAt(4), daylightAt(3));
  assert.equal(daylightAt(2).moon, 0);
  assert.equal(daylightAt(2.5).moon, 0.5);
  assert.equal(daylightAt(3).moon, 1);
  assert.equal(lightTime('night'), 3);
  assert.equal(lightTime('evening'), 2);
  assert.equal(lightTime('unknown'), 0);

  for (const boundary of [1, 2]) {
    const before = daylightAt(boundary - 0.001);
    const after = daylightAt(boundary + 0.001);

    assert.ok(Math.abs(before.strength - after.strength) < 0.001);

    for (const shift of [16, 8, 0])
      assert.ok(
        Math.abs(((before.ambient >> shift) & 255) - ((after.ambient >> shift) & 255)) <= 1,
      );
  }
});

test('Fensterlicht und Außenmaske treffen beide Gläser bei beiden Rahmenformaten', () => {
  for (const asset of ['room-window', 'bedroom-window'] as const) {
    const panes = windowPanes({
      kind: 'image',
      asset,
      bounds: { x: 100, y: 50, width: 112, height: 184 },
    });

    assert.equal(panes.length, 2);
    assert.ok(panes[0].x > 100);
    assert.ok(panes[0].y > 50);
    assert.ok(panes[0].y + panes[0].height < panes[1].y);
    assert.ok(panes[1].y + panes[1].height < 234);
    assert.ok(panes.every((pane) => pane.x + pane.width < 212));
  }

  assert.deepEqual(
    windowPanes({
      kind: 'image',
      asset: 'room-door',
      bounds: { x: 0, y: 0, width: 112, height: 216 },
    }),
    [],
  );
});

test('Rundenlicht startet mittags, hält bei Pause und erreicht am echten Timerende die Nacht', () => {
  const round = new RoundController({ minDurationMs: 1000, maxDurationMs: 1000 });

  assert.equal(roundDaylightTime(round.snapshot()), 0);
  round.advance(450, 0);
  assert.equal(roundDaylightTime(round.snapshot()), 1.35);
  round.advance(5000, 0, false);
  assert.equal(roundDaylightTime(round.snapshot()), 1.35);
  round.advance(550, 0);
  assert.equal(round.snapshot().endReason, 'timer');
  assert.equal(roundDaylightTime(round.snapshot()), 3);
  round.reset();
  assert.equal(roundDaylightTime(round.snapshot()), 0);
});

test('Frühes Ziel verteilt den restlichen Sonnenuntergang auf die ganze Zielaktion', () => {
  const round = new RoundController({ minDurationMs: 10000, maxDurationMs: 10000 });

  round.advance(1000, 0, true, true);
  assert.equal(round.snapshot().endReason, 'goal');
  assert.equal(roundDaylightTime(round.snapshot(), 0), 0.3);
  assert.ok(Math.abs(roundDaylightTime(round.snapshot(), 0.5) - 1.65) < 1e-10);
  assert.ok(roundDaylightTime(round.snapshot(), 0.99) < 3);
  assert.equal(roundDaylightTime(round.snapshot(), 1), 3);
  assert.equal(roundDaylightTime(round.snapshot(), 2), 3);
  assert.equal(roundDaylightTime(round.snapshot(), -1), 0.3);
});
