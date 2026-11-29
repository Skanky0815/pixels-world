/* eslint-disable max-lines-per-function -- Zusammenhängende Farb- und Öffnungsverträge bleiben als gezielte Szenarien lesbar. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daylightAt, lightTime } from '../../game/dev/overhaul-daylight.ts';
import { windowPanes } from '../../game/dev/overhaul-window-panes.ts';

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
