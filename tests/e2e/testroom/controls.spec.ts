/* eslint-disable max-lines-per-function -- Reale Tastatur- und Touchfolgen prüfen die gemeinsame Eingabegrenze im Testzimmer. */
import { test, expect } from '../support/support';
import {
  loadScenario,
  move,
  observe,
  until as untilObject,
  reset,
  togglePause,
  resume,
} from './playground-object-support';
import { TouchDriver } from '../support/touch-support';
import type { Page } from '@playwright/test';
test.use({ hasTouch: true });

async function restoredWasd(page: Page) {
  await page.addInitScript(() => localStorage.setItem('pixels-world.wasd', 'true'));
}

test('WASD, Pfeile und Touch mischen Bewegung ohne Verdopplung; Leertaste springt', async ({
  page,
}) => {
  await restoredWasd(page);
  await loadScenario(page, 'empty');
  await page.keyboard.down('d');
  await untilObject(page, (s) => s.pixel.velocityX > 100);
  const speed = (await observe(page)).pixel.velocityX;

  await page.keyboard.down('ArrowRight');
  await page.clock.runFor(64);
  expect((await observe(page)).pixel.velocityX).toBe(speed);
  await page.keyboard.up('d');
  await page.clock.runFor(64);
  expect((await observe(page)).pixel.velocityX).toBe(speed);
  await page.keyboard.down('a');
  await page.clock.runFor(64);
  expect((await observe(page)).pixel.velocityX).toBe(0);
  await page.keyboard.up('a');
  const touch = await TouchDriver.create(page);

  await touch.press('right');
  await page.keyboard.up('ArrowRight');
  await page.clock.runFor(64);
  expect((await observe(page)).pixel.velocityX).toBe(speed);
  await page.keyboard.down('Space');
  await untilObject(page, (s) => s.pixel.velocityY < 0);
  await page.keyboard.up('Space');
  await touch.lift();
  // Ohne Richtungsdruck bleibt der vorhandene Luftschwung bis zur Landung erhalten.
  await untilObject(page, (s) => s.pixel.grounded && s.pixel.velocityX === 0);
  const stopped = (await observe(page)).pixel.x;

  await page.clock.runFor(100);
  expect((await observe(page)).pixel.x).toBeCloseTo(stopped, 1);
  await page.getByText('Objekte platzieren / bearbeiten', { exact: true }).click();
  await page.getByText('Aufbau laden / kopieren', { exact: true }).click();
  const field = page.getByLabel('Aufbaudaten');

  await field.fill('');
  await page.keyboard.type('wasd WASD');
  await page.keyboard.press('ArrowLeft');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('wasd WASD');
  await page.clock.runFor(100);
  expect((await observe(page)).pixel.x).toBeCloseTo(stopped, 1);
});

for (const [kind, recipe, approach, target] of [
  ['Vorhang', 'living-room', 'd', 756],
  ['Tischdecke', 'cloth-chain', 'd', 550],
  ['Kühlschrank', 'fridge-right', 'a', 1201],
] as const) {
  test(`WASD klettert an ${kind}, rutscht ab und springt ab`, async ({ page }) => {
    await restoredWasd(page);
    await loadScenario(page, recipe);
    await move(page, [approach], (s) =>
      approach === 'd' ? s.pixel.x >= target : s.pixel.left <= target,
    );
    await untilObject(page, (s) => s.pixel.grounded);

    if (kind !== 'Vorhang') await move(page, ['Space'], (s) => s.pixel.top < 360);
    await move(page, ['w'], (s) => s.pixel.climbing && s.pixel.velocityY < 0);
    await move(page, ['s'], (s) => s.pixel.climbing && s.pixel.velocityY > 35);
    await move(page, ['Space', kind === 'Vorhang' ? 'a' : 'd'], (s) => !s.pixel.climbing);
    expect((await observe(page)).pixel.gravity).toBe(true);
  });
}

test('Pfeile: Boden, Luftsteuerung, Raumgrenze und Reset', async ({ page }) => {
  await loadScenario(page, 'empty');
  await move(page, ['ArrowRight'], (s) => s.pixel.x >= 300);
  await untilObject(page, (s) => s.pixel.velocityX === 0);
  expect((await observe(page)).pixel.bottom).toBe(468);
  await move(page, ['Space', 'ArrowRight'], (s) => !s.pixel.grounded && s.pixel.velocityY < 0);
  const airborne = await observe(page);

  await page.clock.runFor(96);
  expect((await observe(page)).pixel.x).toBeGreaterThan(airborne.pixel.x);
  await move(page, ['ArrowLeft'], (s) => s.pixel.velocityX < 0);
  await untilObject(page, (s) => s.pixel.grounded);
  await move(page, ['ArrowLeft'], (s) => s.pixel.left <= 0.1);
  expect((await observe(page)).pixel.bottom).toBe(468);
  await reset(page);
  expect((await observe(page)).pixel.velocityX).toBe(0);
});

test('Touch: zwei Finger, Abbruch und Reset lösen gehaltene Richtungen', async ({ page }) => {
  await loadScenario(page, 'empty');
  const touch = await TouchDriver.create(page);

  await touch.press('right', 1);
  await untilObject(page, (s) => s.pixel.velocityX > 0);
  await touch.press('jump', 2);
  await untilObject(page, (s) => s.pixel.velocityY < 0);
  await touch.lift(2);
  await touch.lift(1);
  await untilObject(page, (s) => s.pixel.grounded && s.pixel.velocityX === 0);
  await touch.press('left');
  await untilObject(page, (s) => s.pixel.velocityX < 0);
  await touch.cancel();
  await untilObject(page, (s) => s.pixel.velocityX === 0);
  await touch.press('right');
  await untilObject(page, (s) => s.pixel.velocityX > 0);
  await reset(page);
  await touch.lift();
  expect((await observe(page)).pixel.velocityX).toBe(0);
  await expect(page.locator('[data-control=right]')).toHaveAttribute('aria-pressed', 'false');
});

test('Fokusverlust pausiert den Testzimmer-Ablauf und verwirft alte Tasten', async ({ page }) => {
  await loadScenario(page, 'empty');
  await page.keyboard.down('ArrowRight');
  await untilObject(page, (s) => s.pixel.velocityX > 0);
  await togglePause(page);
  const paused = await observe(page);

  await page.clock.runFor(2000);
  expect((await observe(page)).pixel).toEqual(paused.pixel);
  await resume(page);
  await page.clock.runFor(96);
  expect((await observe(page)).pixel.velocityX).toBe(0);
  await page.keyboard.up('ArrowRight');
  await move(page, ['ArrowRight'], (s) => s.pixel.x > paused.pixel.x + 10);
});
