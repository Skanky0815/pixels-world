/* eslint-disable max-lines-per-function -- Echte Eingaben und unveränderliche Beobachtungen bleiben pro Rendering-Szenario zusammen. */
import { test, expect, start, state, until, waitForGame, holdUntil } from '../support/support';
import { advanceRoundTo, useIdleFrames } from '../support/round-clock';
import type { Page } from '@playwright/test';
import { observe, move as moveAny } from './kitchen-support';
import reference from '../../../docs/qa/visual-overhaul-physics-v1.json' with { type: 'json' };

const dev = 'http://127.0.0.1:4179/play.html';
// Bewusste Sofa-Ausnahme: 18 Pixel tiefer endet der Sprung an der Unterseite sofort.
// Die alte airborne-Messung bleibt im unveränderten Baselineinventar erhalten.
// Rico hat die schmalere 24-Pixel-Auflage für verlässliche sichtbare Kantenkontakte angefordert.
const blockedUnderCouch = {
  ...reference.airborne,
  y: reference.spawn.y,
  bottom: reference.spawn.bottom,
  velocityY: 0,
  grounded: true,
};

test.use({ viewport: { width: 1366, height: 900 } });

async function moveAndJump(page: Page, art: boolean) {
  await start(page, `${dev}?room=living-room&room-seed=404${art ? '&art=overhaul' : ''}`);
  expectPhysical((await state(page)).pixel, reference.spawn);
  await page.keyboard.down('ArrowRight');
  // Die RAF-Startphase kann 350 ms um einen Physikschritt verschieben; derselbe
  // beobachtete Messpunkt hält Position, Tempo und Körpervergleich exakt.
  await until(page, (s) => s.pixel.x >= reference.walking.x, 1);
  await page.keyboard.up('ArrowRight');
  expectPhysical((await state(page)).pixel, reference.walking);
  await page.keyboard.down('Space');
  await page.clock.runFor(200);
  await page.keyboard.up('Space');
  // Die kurze Landepose endet unabhängig von der RAF-Startphase vor dem Idlevergleich.
  await until(page, (s) => s.pixel.grounded && s.pixel.visualTexture === 'overhaul-pixel-base', 1);

  return (await state(page)).pixel;
}

function expectPhysical(
  actual: Awaited<ReturnType<typeof state>>['pixel'],
  expected: typeof reference.spawn,
) {
  for (const key of [
    'x',
    'y',
    'bottom',
    'velocityX',
    'velocityY',
    'bodyWidth',
    'bodyHeight',
  ] as const)
    expect(actual[key], key).toBeCloseTo(key === 'bodyWidth' ? 24 : expected[key], 3);
  expect(actual.grounded).toBe(expected.grounded);
  expect(actual.climbing).toBe(expected.climbing);
}

test('Neue Standardfiguren erhalten freie Physik und die bewusste tiefere Sofagrenze; DEV-Regler ändern keine Bewegung', async ({
  page,
}) => {
  const oldImages: string[] = [];

  page.on('response', (response) => {
    if (!response.headers()['content-type']?.startsWith('image/')) return;
    const name = new URL(response.url()).pathname.split('/').at(-1);

    if (
      [
        'pixel-sheet.png',
        'charm-sheet-v1.png',
        'sara-sheet-v1.png',
        'ending-sheet-v1.png',
      ].includes(name ?? '')
    )
      oldImages.push(name!);
  });
  const regular = await moveAndJump(page, false);

  expectPhysical(regular, blockedUnderCouch);
  expect(regular.visualY).toBe(486);
  expect(regular.physicsTextureKind).toBe('canvas');
  expect(regular.visualTexture).toBe('overhaul-pixel-base');
  await expect(page.locator('#rendering-pilot')).toHaveCount(0);
  await until(page, (s) => s.pixel.grounded);
  expect((await state(page)).pixel.visualFrame).toBe(0);
  await page.clock.runFor(250);
  expect((await state(page)).pixel.visualTexture).toBe('overhaul-pixel-base');

  const pilot = await moveAndJump(page, true);

  expectPhysical(pilot, blockedUnderCouch);
  expect(pilot.visualY).toBe(486);
  expect(pilot.physicsTextureKind).toBe('canvas');
  await expect(page.locator('#rendering-pilot')).toHaveCount(1);
  expect(oldImages).toEqual([]);
});

test('Freier Sprung bleibt zur Vorhermessung unverändert und trennt Figur vom Körper', async ({
  page,
}) => {
  await start(page, `${dev}?room=living-room&room-seed=404`);
  await page.keyboard.down('Space');
  await page.clock.runFor(200);
  await page.keyboard.up('Space');
  const pixel = (await state(page)).pixel;

  expectPhysical(pixel, reference.freeFlight);
  expect(pixel.visualY).toBeCloseTo(reference.freeFlight.bottom, 3);
  expect(pixel.visualTexture).toBe('overhaul-pixel-movement');
  expect(pixel.displayHeight).toBe(96);
});

test('Neue Sara bleibt bei Desktop, Tablet und Mobile mit Dialog im Bild', async ({ page }) => {
  await start(page, `${dev}?room=living-room&art=overhaul&round-profile=fast&room-seed=404`);
  await advanceRoundTo(page, (await state(page)).round.returnAtMs);
  await until(
    page,
    (s) => s.pixelReturn.stage === 'seated' && s.homecoming.stage === 'dialogue',
    100,
  );

  expect((await state(page)).sara.texture).toBe('sara-reactions-v2');
  expect((await state(page)).sara.displayHeight).toBe(256);
  expect((await state(page)).sara.soleY).toBe(486);
  expect((await state(page)).pixel.visualY).toBe(486);
  await page.screenshot({ path: test.info().outputPath('foreground-sara-dialogue.png') });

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
  await page.screenshot({ path: test.info().outputPath('study-monitor-evening.png') });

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
  await page.getByLabel('Lichtvergleich', { exact: true }).selectOption('night');
  await page.locator('#rendering-pilot summary').click();
  await page.clock.runFor(32);
  await page.screenshot({ path: test.info().outputPath('study-lights-disabled-night.png') });
  await page.locator('#rendering-pilot summary').click();
  await page.getByLabel('Lichtvergleich', { exact: true }).selectOption('off');
  await page.clock.runFor(32);
  expect((await observe(page)).pixel.bodyWidth).toBe(24);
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
  await start(page, `${dev}?room=living-room&art=overhaul&light=night&room-seed=404&camera=room`);
  await page.clock.runFor(150);
  const window = (await state(page)).windowParallax![0];
  const glassX = window.frameX + 26;
  const glassY = window.frameY + 42;
  const night = await lightPatch(page, glassX, glassY);
  const nightBeam = await lightPatch(page, window.frameX + 135, window.frameY + 205);

  await page.locator('#rendering-pilot summary').click();
  await expect(page.getByLabel('Lichtvergleich', { exact: true })).toHaveValue('night');
  await page.getByLabel('Fensterlicht', { exact: true }).uncheck();
  await page.locator('#rendering-pilot summary').click();
  await page.clock.runFor(32);
  expect((await lightPatch(page, window.frameX + 135, window.frameY + 205)).equals(nightBeam)).toBe(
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
  expect((await state(page)).pixel.bodyWidth).toBe(24);
});

test('Beide Studyfenster beleuchten in derselben Richtung und behalten Mondlicht, Parallax und reduzierte Bewegung', async ({
  page,
}) => {
  await page.goto(`${dev}?room=study&art=overhaul&light=night&room-seed=404`);
  await waitForGame(page);
  await moveAny(page, ['Space'], (s) => s.started);
  const initial = (await observe(page)).windowParallax!;

  expect(initial.map((window) => [window.frameX, window.frameY])).toEqual([
    [210, 38],
    [690, 38],
  ]);
  await moveAny(page, ['ArrowLeft'], (s) => s.pixel.x < 450);
  await page.clock.runFor(150);
  const moved = (await observe(page)).windowParallax!;

  for (let index = 0; index < 2; index++) {
    expect(moved[index].frameX).toBe(initial[index].frameX);
    expect(moved[index].offsetX).not.toBe(initial[index].offsetX);
    expect(moved[index].offsetX).toBe(moved[0].offsetX);
  }

  await page.goto(`${dev}?room=study&camera=room&art=overhaul&light=night&room-seed=404`);
  await waitForGame(page);
  await moveAny(page, ['Space'], (s) => s.started);
  await page.clock.runFor(100);
  await page.screenshot({ path: test.info().outputPath('study-two-windows-night.png') });
  const before = [await lightPatch(page, 360, 278), await lightPatch(page, 840, 278)];
  const opposite = await lightPatch(page, 660, 278);

  await page.locator('#rendering-pilot summary').click();
  await page.getByLabel('Fensterlicht', { exact: true }).uncheck();
  await page.locator('#rendering-pilot summary').click();
  await page.clock.runFor(32);
  expect((await lightPatch(page, 360, 278)).equals(before[0])).toBe(false);
  expect((await lightPatch(page, 840, 278)).equals(before[1])).toBe(false);
  expect((await lightPatch(page, 660, 278)).equals(opposite)).toBe(true);
  expect((await observe(page)).lighting).toMatchObject({ automatic: false, time: 3 });
  await page.locator('#rendering-pilot summary').click();
  await page.getByLabel('Fensterlicht', { exact: true }).check();
  await page.getByLabel('Lichtvergleich', { exact: true }).selectOption('day');
  await page.locator('#rendering-pilot summary').click();
  await page.clock.runFor(32);
  await page.screenshot({ path: test.info().outputPath('study-two-windows-day.png') });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#game').focus();
  await moveAny(page, ['ArrowLeft'], (s) => s.pixel.x < 330);
  await page.clock.runFor(150);

  for (const window of (await observe(page)).windowParallax!) {
    expect(window.offsetX).toBe(0);
    expect(window.offsetY).toBe(0);
  }

  await page.goto(`${dev}?room=study&camera=room&art=overhaul&light=night&room-seed=404`);
  await waitForGame(page);
  await moveAny(page, ['Space'], (s) => s.started);
  await page.clock.runFor(100);
  await page.screenshot({ path: test.info().outputPath('study-two-windows-full-night.png') });
});

test('Automatischer Tageslauf folgt dem echten Rundentimer, hält in Pause und startet nach Reset mittags', async ({
  page,
}) => {
  await start(page, '/?camera=room&room-seed=404');
  const initial = await state(page);

  expect(initial.lighting?.automatic).toBe(true);
  expect(initial.lighting!.time).toBeLessThan(0.01);
  await page.screenshot({ path: test.info().outputPath('round-noon.png') });
  await useIdleFrames(page);
  await advanceRoundTo(page, initial.round.returnAtMs * 0.45);
  const afternoon = await state(page);

  expect(afternoon.lighting!.time).toBeCloseTo(
    (3 * afternoon.round.elapsedMs) / afternoon.round.returnAtMs,
    3,
  );
  expect(afternoon.lighting!.time).toBeGreaterThanOrEqual(1.35);
  await page.screenshot({ path: test.info().outputPath('round-afternoon.png') });
  await page.locator('.pause-toggle').click();
  const paused = await state(page);

  await page.clock.runFor(5000);
  expect((await state(page)).round).toEqual(paused.round);
  expect((await state(page)).lighting).toEqual(paused.lighting);
  await page.locator('[data-pause-resume]').click();
  await page.locator('#game').focus();
  await advanceRoundTo(page, initial.round.returnAtMs);
  await until(page, (s) => s.homecoming.stage === 'dialogue' && s.pixelReturn.stage === 'seated');
  expect((await state(page)).lighting).toMatchObject({ automatic: true, time: 3 });
  expect((await state(page)).round.endReason).toBe('timer');
  await page.screenshot({ path: test.info().outputPath('round-homecoming-night.png') });
  const generation = (await state(page)).generation;

  await holdUntil(page, ['r'], (s) => s.generation > generation);
  expect((await state(page)).lighting).toMatchObject({ automatic: true, time: 0 });
});
