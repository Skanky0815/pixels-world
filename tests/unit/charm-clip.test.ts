/* eslint-disable max-lines-per-function -- Ganze Bewegungszyklen prüfen Laufschritte, sicheren Rückweg und Heimkehrgrenze. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { charmClip } from '../../game/play/assets/charm-clip.ts';
import { CharmMotion, CHARM_ACTIONS } from '../../game/play/domain/charm-motion.ts';
import { BallPlay } from '../../game/play/domain/ball-play.ts';
import { FoodEating } from '../../game/play/domain/food-eating.ts';
import { GoalRest } from '../../game/play/domain/goal-rest.ts';

test('Umstreifen verwendet vor und hinter Sara während der ganzen Schleife echte Laufschritte', () => {
  const model = new CharmMotion();

  model.trigger('rub');
  model.advance(CHARM_ACTIONS.rub.approach);
  const sides = new Set<boolean>();

  for (let elapsed = 0; elapsed < CHARM_ACTIONS.rub.cycle; elapsed += 100) {
    const pose = model.pose();

    sides.add(pose.behindSara);
    assert.equal(charmClip(pose, model.snapshot())?.action, 'walk');
    model.advance(100);
  }

  assert.equal(sides.size, 2);
});

test('Köpfchen löst sich ohne Rückenlage; Bauchzeigen behält sein Aufrichten', () => {
  for (const action of ['headbutt', 'roll'] as const) {
    const model = new CharmMotion();

    model.trigger(action);
    model.advance(CHARM_ACTIONS[action].approach + 400);
    model.release();

    for (let elapsed = 0; elapsed < 500; elapsed += 10) {
      const clip = charmClip(model.pose(), model.snapshot());

      if (action === 'headbutt') assert.notEqual(clip?.action, 'rise');
      else assert.equal(clip?.action, 'rise');
      model.advance(10);
    }
  }
});

test('Alle Hauptziele warten doppelt so lange vor der Heimkehr, nur aktive Zeit zählt', () => {
  for (const [model, previousDuration] of [
    [new BallPlay(), 4200],
    [new FoodEating(), 3600],
    [new GoalRest(), 2800],
  ] as const) {
    model.start();
    assert.equal(model.advance(previousDuration), false);
    assert.equal(model.snapshot().active, true);
    assert.equal(model.advance(0), false);
    assert.equal(model.advance(previousDuration - 1), false);
    assert.equal(model.advance(1), true);
    assert.equal(model.snapshot().active, false);
    assert.equal(model.advance(1), false);
  }
});
