/* eslint-disable max-lines-per-function -- Der echte Aufstieg und Abstieg prüfen Fußprojektion und Kantenkontakt gemeinsam. */
import { test, expect, waitForGame } from '../support/support';
import { observe, until, move, climbToTableLanding } from './kitchen-support';

test('Pixel fällt mit schmaler Auflage vom Tisch, ohne vorher sichtbar nach oben zu rutschen', async ({
  page,
}) => {
  await page.goto('/play.html?camera=room');
  await waitForGame(page, false);
  await page.locator('[data-menu-play]').click();
  await page.locator('[data-room-choice="kitchen"]').click();
  await page.locator('[data-room-start]').click();
  await until(page, (s) => s.room.id === 'kitchen' && s.intro.visible);
  await page.locator('#game').focus();
  await move(page, ['Space'], (s) => s.started);
  await until(page, (s) => s.pixel.grounded);
  await climbToTableLanding(page);
  expect((await observe(page)).pixel.bodyWidth).toBe(24);
  let previous = (await observe(page)).pixel;
  let leftTable = false;

  await page.keyboard.down('ArrowLeft');

  try {
    for (let step = 0; step < 45; step++) {
      await page.clock.runFor(16);
      const current = (await observe(page)).pixel;

      expect(current.visualY).toBeGreaterThanOrEqual(previous.visualY - 0.01);

      if (!current.grounded && current.bottom > 328) {
        leftTable = true;
        expect(current.x).toBeLessThanOrEqual(330);
      }

      previous = current;
    }
  } finally {
    await page.keyboard.up('ArrowLeft');
  }

  expect(leftTable).toBe(true);
});
