/* eslint-disable max-lines-per-function -- Echte Editor- und Eingabefolgen prüfen die Korbkette im Testzimmer. */
import { test, expect } from '../support/support';
import { loadScenario } from './playground-object-support';
import { snapshot, untilPlayground, movePlayground } from './playground-support';

test('Wäschekorb gegen Wäschekorb: gleiche Varianten, begrenzte Kette und Reset über den öffentlichen Editor', async ({
  page,
}) => {
  await loadScenario(page, 'empty');
  await page.getByText('Objekte platzieren / bearbeiten', { exact: true }).click();
  await page.getByLabel('Objekt zum Spawnen').selectOption('laundry-basket');

  for (const x of [360, 440]) {
    await page.getByLabel('X', { exact: true }).fill(String(x));
    await page.getByRole('button', { name: 'Spawnen', exact: true }).click();
    await untilPlayground(page, (s) => s.pixel.grounded);
  }

  await page.locator('#game').focus();
  await movePlayground(page, ['ArrowRight'], (s) => s.pixel.x >= 270);
  await movePlayground(
    page,
    ['Space', 'ArrowRight'],
    (s) => s.pixel.x + Math.max(0, s.pixel.velocityX) ** 2 / 1400 >= 360,
  );
  await movePlayground(page, ['ArrowLeft'], (s) => s.pixel.velocityX <= 0);
  await untilPlayground(page, (s) => s.laundry[0].occupied && s.pixel.grounded);

  // Im Korb abwechselnd auftreten, bevor er an den benachbarten Korb rollt.
  // Geradeaus weiterlaufen ist inzwischen absichtlich ein freier Ausstieg.
  for (const [key, progress] of [
    ['ArrowRight', 0.3],
    ['ArrowLeft', 0.6],
    ['ArrowRight', 0.9],
    ['ArrowLeft', 1],
  ] as const)
    await movePlayground(
      page,
      [key],
      (s) => s.laundry[0].stage >= 1 || s.laundry[0].progress >= progress,
    );
  await movePlayground(page, ['ArrowRight'], (s) => s.laundry[1].stage >= 1);
  await untilPlayground(page, (s) => s.laundry.every((item) => item.stage === 2));
  const ended = await snapshot(page);

  expect(ended.laundry[1]).toMatchObject({ occupied: false, events: 2, toppledBy: 'spawn-1' });
  expect(ended.chaos.score).toBe(40);
  await page.clock.runFor(1000);
  expect((await snapshot(page)).chaos.score).toBe(40);
  await page.getByRole('button', { name: 'Szene zurücksetzen' }).click();
  await untilPlayground(page, (s) =>
    s.laundry.every((item) => item.events === 0 && item.stage === 0),
  );
});
