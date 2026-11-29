/* eslint-disable max-lines-per-function -- Acht echte Rutschkontakte prüfen die Darstellung, Pause und Reset gemeinsam. */
import { test, expect, start, state, until, curtain, holdUntil, reset } from '../support/support';

test('Rostroter Vorhang: acht reine Risse bleiben vollständig auf der sichtbaren Stofffläche', async ({
  page,
}) => {
  await start(page, '/play.html?camera=room');
  await curtain(page);

  for (let damage = 1; damage <= 8; damage++) {
    await holdUntil(page, ['ArrowUp'], (s) => s.pixel.top <= 116);
    await until(page, (s) => s.curtain.damage === damage);
    const view = (await state(page)).curtain;

    expect(view.marks).toHaveLength(damage);

    for (const mark of view.marks) {
      expect(mark.x - view.markSize.width / 2).toBeGreaterThanOrEqual(view.tearArea.x);
      expect(mark.x + view.markSize.width / 2).toBeLessThanOrEqual(
        view.tearArea.x + view.tearArea.width,
      );
      expect(mark.y).toBeGreaterThanOrEqual(view.tearArea.y);
      expect(mark.y + view.markSize.height).toBeLessThanOrEqual(
        view.tearArea.y + view.tearArea.height,
      );
    }
  }

  await page.screenshot({ path: test.info().outputPath('vorhang-nur-risse.png') });
  const torn = (await state(page)).curtain;

  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.clock.runFor(1000);
  expect((await state(page)).curtain).toEqual(torn);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await reset(page);
  expect((await state(page)).curtain.marks).toEqual([]);
});
