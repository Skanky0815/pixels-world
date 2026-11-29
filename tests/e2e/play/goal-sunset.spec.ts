/* eslint-disable max-lines-per-function -- Der echte Zielweg prüft Sonnenuntergang, Pause und Saras Auftritt zusammen. */
import { test, expect, start, state, until } from '../support/support';
import { climbToBall } from './goal-support';
import { BALL_PLAY_DURATION } from '../../../game/play/domain/ball-play';

test('Sonnenuntergang dauert bis Saras Auftritt und hält mit der Zielaktion bei Pause an', async ({
  page,
}) => {
  await start(page);
  await climbToBall(page);
  await until(page, (s) => s.ballPlay.active);
  const found = await state(page);

  expect(found.lighting!.ceiling).toBe(0);
  const daytime = (3 * found.round.elapsedMs) / found.round.returnAtMs;

  await until(page, (s) => s.ballPlay.elapsedMs >= BALL_PLAY_DURATION / 2);
  const halfway = await state(page);

  expect(halfway.homecoming.stage).toBe('waiting');
  expect(halfway.lighting!.time).toBeCloseTo(
    daytime + (3 - daytime) * (halfway.ballPlay.elapsedMs / BALL_PLAY_DURATION),
    5,
  );
  expect(halfway.lighting!.time).toBeLessThan(3);
  await test.info().attach('sonnenuntergang', {
    body: await page.screenshot({ path: test.info().outputPath('sonnenuntergang.png') }),
    contentType: 'image/png',
  });
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  const paused = await state(page);

  await page.clock.runFor(2000);
  expect((await state(page)).lighting).toEqual(paused.lighting);
  expect((await state(page)).ballPlay).toEqual(paused.ballPlay);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await until(page, (s) => s.ballPlay.elapsedMs >= BALL_PLAY_DURATION * 0.8);
  expect((await state(page)).lighting!.time).toBeLessThan(3);
  await until(page, (s) => s.homecoming.stage === 'entering');
  expect((await state(page)).lighting!.time).toBe(3);
  expect((await state(page)).lighting!.ceiling).toBe(0);
  await until(
    page,
    (s) => s.homecoming.switchProgress !== null && s.homecoming.switchProgress >= 0.2,
  );
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  const switching = await state(page);

  await page.clock.runFor(1500);
  expect((await state(page)).homecoming).toEqual(switching.homecoming);
  expect((await state(page)).lighting!.ceiling).toBe(0);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await until(
    page,
    (s) => s.homecoming.switchProgress !== null && s.homecoming.switchProgress >= 0.5,
  );
  expect((await state(page)).sara.texture).toBe('sara-switch-v1');
  expect((await state(page)).sara.frame).toBe(2);
  await page.screenshot({ path: test.info().outputPath('sara-lichtschalter.png') });
  await page.clock.runFor(600);
  expect((await state(page)).lighting!.ceiling).toBe(1);
  await page.screenshot({ path: test.info().outputPath('deckenlicht-heimkehr.png') });
});
