import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderFrame } from '../../game/play/assets/render-frame.ts';

test('Neue Renderclips folgen aktiver Spielzeit und halten einmalige Endposen', () => {
  const clip = { frames: [4, 5, 6], frameRate: 10 };

  assert.equal(renderFrame(clip, -100), 4);
  assert.equal(renderFrame(clip, 100), 5);
  assert.equal(renderFrame(clip, 300), 4);
  assert.equal(renderFrame({ ...clip, holdLast: true }, 3000), 6);
});

test('Der Hinlege-Einstieg läuft einmal, nur die Atemphase wiederholt sich', () => {
  const clip = { frames: [0, 16, 9, 17, 10, 11, 12], frameRate: 5, loopFrom: 4 };

  assert.deepEqual(
    Array.from({ length: 11 }, (_, index) => renderFrame(clip, index * 200)),
    [0, 16, 9, 17, 10, 11, 12, 10, 11, 12, 10],
  );
});
