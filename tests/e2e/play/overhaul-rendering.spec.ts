/* eslint-disable max-lines-per-function -- Echte Eingaben und unveränderliche Beobachtungen bleiben pro Rendering-Szenario zusammen. */
import { test, expect, start, state, until, waitForGame, holdUntil } from '../support/support';
import { advanceRoundTo } from '../support/round-clock';
import type { Page } from '@playwright/test';
import { observe, move as moveAny } from './kitchen-support';

const dev = 'http://127.0.0.1:4179/play.html';

test.use({ viewport: { width: 1366, height: 900 } });

async function moveAndJump(page: Page, art: boolean) {
  await start(page, `${dev}?room=living-room&room-seed=404${art ? '&art=overhaul' : ''}`);
  await page.keyboard.down('ArrowRight');
  await page.clock.runFor(350);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.down('Space');
  await page.clock.runFor(200);
  await page.keyboard.up('Space');

  return (await state(page)).pixel;
}

test('Renderingpilot ändert Texturen, nicht Pixels Körper oder Sprungbahn', async ({ page }) => {
  const baseline = await moveAndJump(page, false);
  const oldImages: string[] = [];

  page.on('response', (response) => {
    if (!response.headers()['content-type']?.startsWith('image/')) return;
    const name = new URL(response.url()).pathname.split('/').at(-1);

    if (['charm-sheet-v1.png', 'sara-sheet-v1.png', 'ending-sheet-v1.png'].includes(name ?? ''))
      oldImages.push(name!);
  });
  const pilot = await moveAndJump(page, true);

  expect(oldImages).toEqual([]);
  expect(baseline.physicsTextureKind).toBe('image');
  expect(pilot.physicsTextureKind).toBe('canvas');

  expect(pilot.bodyWidth).toBe(52);
  expect(pilot.bodyHeight).toBe(52);
  expect(pilot.visualTexture).toBe('overhaul-pixel-movement');
  expect(pilot.grounded).toBe(false);
  expect(Math.abs(pilot.velocityY)).toBeGreaterThan(1);

  for (const key of [
    'x',
    'y',
    'bottom',
    'velocityX',
    'velocityY',
    'bodyWidth',
    'bodyHeight',
  ] as const)
    expect(pilot[key], key).toBeCloseTo(baseline[key], 3);
  await until(page, (s) => s.pixel.grounded);
  expect((await state(page)).pixel.visualFrame).toBe(4);
  await page.clock.runFor(250);
  expect((await state(page)).pixel.visualTexture).toBe('overhaul-pixel-base');
});

test('Neue Sara bleibt bei Desktop, Tablet und Mobile mit Dialog im Bild', async ({ page }) => {
  await start(page, `${dev}?room=living-room&art=overhaul&round-profile=fast&room-seed=404`);
  await advanceRoundTo(page, (await state(page)).round.returnAtMs);
  await until(
    page,
    (s) => s.pixelReturn.stage === 'seated' && s.homecoming.stage === 'dialogue',
    100,
  );

  expect((await state(page)).sara.texture).toBe('overhaul-sara');
  expect((await state(page)).sara.displayHeight).toBe(288);

  for (const [width, height] of [
    [1366, 900],
    [1024, 768],
    [390, 844],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await page.clock.runFor(200);
    const box = page.locator('.mobile-dialogue:not([hidden])');

    await expect(box).toBeInViewport({ ratio: 1 });
    const observed = await state(page);
    const viewTop =
      observed.camera.y +
      (observed.camera.height - observed.camera.height / observed.camera.zoom) / 2;
    const top = (observed.sara.soleY - 240 - viewTop) * observed.camera.zoom;
    const bottom = (observed.sara.soleY - viewTop) * observed.camera.zoom;

    expect(top).toBeGreaterThanOrEqual(-1);
    expect(bottom).toBeLessThanOrEqual(observed.camera.height + 1);

    if (width < height) {
      const canvas = (await page.locator('canvas').boundingBox())!;
      const dialogue = (await box.boundingBox())!;

      expect(canvas.y + (top * canvas.height) / observed.camera.height).toBeGreaterThanOrEqual(
        dialogue.y + dialogue.height - 1,
      );
    }
  }
});

test('Fenster, Lampe und Monitor lassen sich unabhängig ohne Spielneustart vergleichen', async ({
  page,
}) => {
  await page.goto(`${dev}?room=study&art=overhaul&light=evening`);
  await waitForGame(page);
  await moveAny(page, ['Space'], (s) => s.started);
  const observed = await observe(page);
  const lamp = observed.lamps[0];

  expect(lamp).toBeDefined();

  for (const [label, x, y] of [
    ['Lampenlicht', lamp.x + 50, lamp.y],
    ['Monitorlicht', 610, 255],
  ] as const) {
    const before = await lightPatch(page, x, y);

    await page.locator('#rendering-pilot summary').click();
    await expect(page.getByLabel('Lichtvergleich', { exact: true })).toHaveValue('evening');
    await page.getByLabel(label, { exact: true }).uncheck();
    await page.locator('#rendering-pilot summary').click();
    await page.clock.runFor(32);
    const after = await lightPatch(page, x, y);

    expect(after.equals(before), `${label} ändert den sichtbaren Lichtschein`).toBe(false);
    expect((await observe(page)).started).toBe(true);
  }

  await page.locator('#rendering-pilot summary').click();
  await page.getByLabel('Fensterlicht', { exact: true }).uncheck();
  await page.getByLabel('Lichtvergleich', { exact: true }).selectOption('off');
  await page.clock.runFor(32);
  expect((await observe(page)).pixel.bodyWidth).toBe(52);
});

async function lightPatch(page: Page, x: number, y: number) {
  const { camera } = await observe(page);
  const canvas = (await page.locator('canvas').boundingBox())!;
  const left = camera.x + (camera.width - camera.width / camera.zoom) / 2;
  const top = camera.y + (camera.height - camera.height / camera.zoom) / 2;

  return page.screenshot({
    clip: {
      x: canvas.x + ((x - left) * camera.zoom * canvas.width) / camera.width,
      y: canvas.y + ((y - top) * camera.zoom * canvas.height) / camera.height,
      width: 12,
      height: 12,
    },
  });
}

test('Fensterrahmen bleibt fest, Außenansicht folgt der Kamera und bleibt in den Glasöffnungen', async ({
  page,
}) => {
  await start(page, `${dev}?room=living-room&art=overhaul&room-seed=404`);
  const before = await state(page);
  const first = before.windowParallax![0];

  await holdUntil(page, ['ArrowRight'], (s) => s.camera.x > before.camera.x + 55);
  await page.clock.runFor(150);
  const moved = (await state(page)).windowParallax![0];

  expect(moved.frameX).toBe(first.frameX);
  expect(moved.frameY).toBe(first.frameY);
  expect(moved.offsetX).toBeGreaterThan(first.offsetX);
  expect(Math.abs(moved.offsetX)).toBeLessThanOrEqual(12);
  await page.clock.runFor(500);
  expect((await state(page)).windowParallax![0]).toEqual(moved);
  const frameBefore = await lightPatch(page, moved.frameX + 40, moved.frameY + 2);
  const glassBefore = await lightPatch(page, moved.frameX + 36, moved.frameY + 152);

  await page.locator('#rendering-pilot summary').click();
  await page.getByLabel('Fenstertiefe', { exact: true }).uncheck();
  await page.locator('#rendering-pilot summary').click();
  await page.clock.runFor(32);
  const disabled = (await state(page)).windowParallax![0];

  expect(disabled.offsetX).toBe(0);
  expect(disabled.offsetY).toBe(0);
  expect((await lightPatch(page, moved.frameX + 40, moved.frameY + 2)).equals(frameBefore)).toBe(
    true,
  );
  expect((await lightPatch(page, moved.frameX + 36, moved.frameY + 152)).equals(glassBefore)).toBe(
    false,
  );
});

test('Reduzierte Bewegung lässt die Außenansicht trotz Kamerafahrt ruhig', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page, `${dev}?room=living-room&art=overhaul&room-seed=404`);
  const before = await state(page);

  await holdUntil(page, ['ArrowRight'], (s) => s.camera.x > before.camera.x + 55);
  const window = (await state(page)).windowParallax![0];

  expect(window.offsetX).toBe(0);
  expect(window.offsetY).toBe(0);
});

test('Fenstertiefe bewegt sich auch im schmalen Handy-Ausschnitt weiter', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await start(page, `${dev}?room=living-room&art=overhaul&room-seed=404`);
  await holdUntil(page, ['ArrowRight'], (s) => s.pixel.x > 645);
  await page.clock.runFor(50);
  const before = await state(page);

  await holdUntil(page, ['ArrowRight'], (s) => s.pixel.x > 720);
  await page.clock.runFor(50);
  const after = await state(page);

  expect(after.camera.x).toBeGreaterThan(before.camera.x);
  expect(after.windowParallax![0].offsetX).toBeGreaterThan(before.windowParallax![0].offsetX);
});

test('Tageszeiten und Zwischenstufen ändern Außenansicht und echtes Fensterlicht ohne Neustart', async ({
  page,
}) => {
  await start(page, `${dev}?room=living-room&art=overhaul&light=night&room-seed=404`);
  const before = await state(page);

  await holdUntil(page, ['ArrowRight'], (s) => s.camera.x > before.camera.x + 55);
  await page.clock.runFor(150);
  const window = (await state(page)).windowParallax![0];
  const glassX = window.frameX + 26;
  const glassY = window.frameY + 42;
  const night = await lightPatch(page, glassX, glassY);
  const nightBeam = await lightPatch(page, window.frameX - 35, window.frameY + 205);

  await page.locator('#rendering-pilot summary').click();
  await expect(page.getByLabel('Lichtvergleich', { exact: true })).toHaveValue('night');
  await page.getByLabel('Fensterlicht', { exact: true }).uncheck();
  await page.locator('#rendering-pilot summary').click();
  await page.clock.runFor(32);
  expect((await lightPatch(page, window.frameX - 35, window.frameY + 205)).equals(nightBeam)).toBe(
    false,
  );
  expect((await lightPatch(page, glassX, glassY)).equals(night)).toBe(true);

  const skies: Buffer[] = [night];

  for (const mode of ['day', 'afternoon', 'evening']) {
    await page.locator('#rendering-pilot summary').click();
    await page.getByLabel('Lichtvergleich', { exact: true }).selectOption(mode);
    await page.locator('#rendering-pilot summary').click();
    await page.clock.runFor(32);
    const sky = await lightPatch(page, glassX, glassY);

    expect(skies.every((previous) => !previous.equals(sky))).toBe(true);
    skies.push(sky);
  }

  await page.locator('#rendering-pilot summary').click();
  await page.getByLabel('Tageszeit', { exact: true }).press('ArrowRight');
  await expect(page.getByLabel('Tageszeit', { exact: true })).toHaveValue('201');
  await page.locator('#rendering-pilot summary').click();
  await page.clock.runFor(32);
  expect((await lightPatch(page, glassX, glassY)).equals(skies.at(-1)!)).toBe(false);
  expect((await state(page)).started).toBe(true);
  expect((await state(page)).pixel.bodyWidth).toBe(52);
});

test('Fenster links im Arbeitszimmer wirft Mondlicht nach innen in den Raum', async ({ page }) => {
  await page.goto(`${dev}?room=study&art=overhaul&light=night&room-seed=404`);
  await waitForGame(page);
  await moveAny(page, ['Space'], (s) => s.started);
  await moveAny(page, ['ArrowLeft'], (s) => s.pixel.x < 450);
  await page.clock.runFor(150);
  const before = await lightPatch(page, 360, 278);

  await page.locator('#rendering-pilot summary').click();
  await page.getByLabel('Fensterlicht', { exact: true }).uncheck();
  await page.locator('#rendering-pilot summary').click();
  await page.clock.runFor(32);
  expect((await lightPatch(page, 360, 278)).equals(before)).toBe(false);
});
