import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SARA_CLIPS, SARA_SPRITE } from '../../game/play/actors/sara-animations.ts';
import { SARA_ANIMATIONS } from '../../game/play/content/sara-reactions.ts';

// eslint-disable-next-line max-lines-per-function -- Alle semantischen Keys, Framegrenzen und Wiederholungsregeln werden als gemeinsamer Animationsvertrag geprüft.
test('Saras Animationsvertrag deckt Eintritt, Idle und alle drei Reaktionen ab', () => {
  assert.deepEqual(Object.keys(SARA_CLIPS).sort(), Object.values(SARA_ANIMATIONS).sort());
  assert.equal(SARA_SPRITE.scale, 2);
  assert.deepEqual(SARA_SPRITE.origin, { x: 0.5, y: 90 / 96 });

  for (const [key, clip] of Object.entries(SARA_CLIPS)) {
    assert.ok(clip.frames.length >= 2);
    assert.ok(clip.frameRate > 0);

    for (const frame of clip.frames) assert.ok(Number.isInteger(frame) && frame >= 0 && frame < 12);
    assert.equal(clip.repeat, key.startsWith('sara-react-') ? 0 : -1);
  }
});
