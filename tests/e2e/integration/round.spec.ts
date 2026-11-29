/* eslint-disable max-lines-per-function -- Genau ein zusammenhängender Spieldurchlauf prüft Start, Chaos, Heimkehr, Versöhnung und Ergebnis. */
import { test, expect, start, state, until, holdUntil, besideCouch } from '../support/support';
import { advanceRoundTo, seedRoundRandom, useIdleFrames } from '../support/round-clock';

const full = process.env.E2E_FULL_ROUND === '1';
const arrows = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };

test('Ein Spieldurchlauf: Einführung bis Versöhnung und Ergebnis', async ({ page }) => {
  await seedRoundRandom(page);
  await start(page, full ? '/?camera=room' : '/?camera=room&round-profile=fast');
  expect((await state(page)).started).toBe(true);
  await besideCouch(page);
  await until(page, (s) => s.couch.damage === 1);
  await holdUntil(page, ['ArrowLeft'], (s) => s.pixel.x <= 110);
  await until(page, (s) => s.pixel.velocityX === 0);
  const damaged = await state(page);

  expect(damaged.chaos.score).toBeGreaterThan(0);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  const paused = await state(page);

  await page.clock.runFor(2000);
  expect((await state(page)).round).toEqual(paused.round);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await useIdleFrames(page);
  await advanceRoundTo(page, damaged.round.returnAtMs);
  await until(
    page,
    (s) => s.homecoming.stage === 'dialogue' && s.pixelReturn.stage === 'seated',
    500,
  );
  const home = await state(page);

  expect(home.round.endReason).toBe('timer');
  expect(home.round.finalChaosScore).toBe(home.chaos.score);
  expect(home.sara.visible).toBe(true);
  expect(home.sara.soleY).toBe(486);
  expect(home.pixel.bottom).toBe(468);
  expect(home.homecoming.lightOn).toBe(true);
  expect(home.homecoming.selection?.peaceful).toBe(false);
  await holdUntil(page, ['Space'], (s) => s.reconciliation.stage === 'reading');

  for (let action = 0; action < 100; action++) {
    const input = (await state(page)).reconciliation;

    if (input.stage === 'complete') break;

    await charmAction(page, input);
  }

  expect((await state(page)).reconciliation.stage).toBe('complete');
  await until(page, (s) => s.result !== null, 100);
  const finished = await state(page);

  expect(finished.result?.outcome).toBe('success');
  expect(finished.chaos.score).toBe(home.chaos.score);
  expect(finished.album.confirmed).toContain('couch.cozy');
  expect(await page.evaluate(() => localStorage.getItem('pixels-world.album'))).toBeNull();
  await test
    .info()
    .attach('spielabschluss', { body: await page.screenshot(), contentType: 'image/png' });
});

async function charmAction(
  page: import('@playwright/test').Page,
  input: Awaited<ReturnType<typeof state>>['reconciliation'],
) {
  switch (input.stage) {
    case 'failed':
      throw new Error('Versöhnung unerwartet gescheitert');
    case 'reading':
    case 'feedback':
      return holdUntil(page, ['Space'], (s) => s.reconciliation.stage === 'cue');
    case 'cue':
      return until(page, (s) => s.reconciliation.stage === 'input', 100);
    case 'finale':
      return until(page, (s) => s.reconciliation.stage === 'complete', 100);
    case 'input':
      expect(input.expected).not.toBeNull();

      return holdUntil(
        page,
        [arrows[input.expected!]],
        (s) => s.reconciliation.step > input.step || s.reconciliation.stage !== 'input',
      );
    default:
      throw new Error('Unerwartete Versöhnungsphase');
  }
}
