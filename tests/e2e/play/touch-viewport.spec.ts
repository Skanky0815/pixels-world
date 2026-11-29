/* eslint-disable max-lines-per-function -- Reale Touch-/Rotationspfade und zugehörige Layout-/Zeitprüfungen bilden jeweils einen vollständigen Ablauf. */
import { test, expect, loadIntro, state, until } from '../support/support';
import { TouchDriver } from '../support/touch-support';
import { useIdleFrames } from '../support/round-clock';
import { observe, until as untilRoom } from './kitchen-support';

test.use({ hasTouch: true, isMobile: true });

for (const viewport of [
  { width: 568, height: 320 },
  { width: 844, height: 390 },
  { width: 1024, height: 768 },
]) {
  test(`Touch-Querformat ${viewport.width}×${viewport.height}: volle Kamera, nur Menü und transparente Eingaben`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await loadIntro(page);
    await page.locator('[data-control="jump"]').tap();
    await until(page, (s) => s.started && s.pixel.grounded);
    const host = (await page.locator('#game').boundingBox())!;
    const canvas = (await page.locator('canvas').boundingBox())!;

    expect(host).toEqual({ x: 0, y: 0, ...viewport });
    expect(canvas.x).toBeCloseTo(0, 0);
    expect(canvas.y).toBeCloseTo(0, 0);
    expect(canvas.width).toBeCloseTo(viewport.width, 0);
    expect(canvas.height).toBeCloseTo(viewport.height, 0);
    await expect(page.locator('main > header h1')).toBeHidden();
    await expect(page.locator('main > footer')).toBeHidden();
    await expect(page.locator('.mobile-hud')).toBeHidden();
    await expect(page.locator('.pause-toggle')).toBeInViewport({ ratio: 1 });
    await fixedControls(page);
    await expect(page.locator('[data-control="jump"]')).toHaveCSS(
      'background-color',
      'rgba(64, 58, 53, 0.4)',
    );
    const touch = await TouchDriver.create(page);
    const before = await state(page);

    await touch.press('right');
    await until(page, (s) => s.pixel.x > before.pixel.x + 100);
    await touch.lift();
    expect((await state(page)).camera.x).toBeGreaterThan(before.camera.x);
    await page.screenshot({ path: test.info().outputPath('touch-landscape.png') });
    await page.locator('.pause-toggle').tap();
    await expect(page.locator('.game-menu')).toBeVisible();
    await page.locator('[data-menu-settings]').tap();
    await expect(page.locator('[data-menu-view="settings"]')).toBeVisible();
  });
}

for (const [width, height] of [
  [390, 844],
  [768, 1024],
]) {
  test(`Hochformat-Sperre ${width}×${height} pausiert und setzt dieselbe Runde ohne gehaltene Eingaben fort`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: height, height: width });
    await loadIntro(page);
    await page.locator('[data-control="jump"]').tap();
    await until(page, (s) => s.started && s.pixel.grounded);
    const touch = await TouchDriver.create(page);

    await touch.press('right');
    await until(page, (s) => s.pixel.x > 160);
    await page.setViewportSize({ width, height });
    const guard = page.getByRole('dialog', { name: 'Bitte drehe dein Gerät' });

    await expect(guard).toBeVisible();
    const before = await state(page);

    await page.keyboard.press('Space');
    await page.keyboard.press('Escape');
    await page.clock.runFor(5000);
    await expect(guard).toBeVisible();
    const blocked = await state(page);

    expect(blocked.round.elapsedMs).toBe(before.round.elapsedMs);
    expect(blocked.pixel.x).toBe(before.pixel.x);
    expect(blocked.generation).toBe(before.generation);
    await page.screenshot({ path: test.info().outputPath('rotate-device.png') });
    await touch.lift();
    await page.setViewportSize({ width: height, height: width });
    await expect(guard).toBeHidden();
    await page.clock.runFor(500);
    const resumed = await state(page);

    expect(resumed.generation).toBe(before.generation);
    expect(resumed.round.elapsedMs).toBeGreaterThan(before.round.elapsedMs);
    expect(resumed.pixel.velocityX).toBe(0);
    await page.clock.runFor(500);
    expect((await state(page)).pixel.x).toBe(resumed.pixel.x);
    await page.locator('.pause-toggle').tap();
    await page.setViewportSize({ width, height });
    await expect(guard).toBeHidden();
    await expect(page.locator('.game-menu')).toBeVisible();
    const paused = await state(page);

    await page.setViewportSize({ width: height, height: width });
    await page.clock.runFor(1000);
    expect((await state(page)).round.elapsedMs).toBe(paused.round.elapsedMs);
  });
}

test('Drehsperre vor dem Start lässt Hauptmenü und Sprachwahl im Hochformat erreichbar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loadIntro(page);
  const guard = page.locator('.orientation-guard');

  await expect(guard).toBeVisible();
  expect((await state(page)).started).toBe(false);
  await guard.getByRole('button', { name: 'Hauptmenü', exact: true }).click();
  await expect(guard).toBeHidden();
  await page.locator('[data-menu-settings]').click();
  await page.locator('[data-language="en"]').click();
  await page.locator('.pause-toggle').click();
  await page.locator('[data-pause-resume]').click();
  await expect(page.getByRole('dialog', { name: 'Please rotate your device' })).toBeVisible();
  expect((await state(page)).started).toBe(false);
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(guard).toBeHidden();
  await page.locator('[data-control="jump"]').tap();
  await until(page, (s) => s.started);
});

for (const viewport of [
  { width: 568, height: 320 },
  { width: 844, height: 390 },
]) {
  for (const room of ['living-room', 'kitchen']) {
    test(`Mobile Textbox ${room} ${viewport.width}×${viewport.height} bleibt groß, lesbar und frei vom Menü`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await loadIntro(page, `/play.html?room=${room}&round-profile=fast`);
      await page.locator('[data-control="jump"]').tap();
      await untilRoom(page, (s) => s.started);
      await useIdleFrames(page);
      await page.clock.runFor((await observe(page)).round.returnAtMs);
      await untilRoom(
        page,
        (s) => s.homecoming.stage === 'dialogue' && s.pixelReturn.stage === 'seated',
      );
      const panel = page.locator('.mobile-dialogue:not([hidden])');

      await expect(panel).toHaveCSS('font-size', '16px');
      await expect(panel).toBeInViewport({ ratio: 1 });
      const box = (await panel.boundingBox())!;
      const menu = (await page.locator('.pause-toggle').boundingBox())!;

      expect(box.width).toBeGreaterThan(viewport.width * 0.45);
      expect(box.height).toBeGreaterThanOrEqual(100);
      expect(box.x + box.width <= menu.x || box.y >= menu.y + menu.height).toBe(true);
      await fixedControls(page);
      await page.screenshot({ path: test.info().outputPath(`mobile-dialogue-${room}.png`) });
    });
  }
}

async function fixedControls(page: import('@playwright/test').Page) {
  const left = (await page.locator('.touch-directions').boundingBox())!;
  const right = (await page.locator('.touch-actions').boundingBox())!;
  const viewport = page.viewportSize()!;

  expect(left.x).toBeLessThanOrEqual(12);
  expect(right.x + right.width).toBeGreaterThanOrEqual(viewport.width - 12);
  expect(left.y + left.height).toBeGreaterThanOrEqual(viewport.height - 12);
  expect(right.y + right.height).toBeGreaterThanOrEqual(viewport.height - 12);
}
