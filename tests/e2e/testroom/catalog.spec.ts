/* eslint-disable max-lines-per-function -- Öffentliche Variantenauswahl und Reset prüfen alle Katalogeinträge im isolierten Testzimmer. */
import { test, expect } from '../support/support';
import { OBJECTS } from '../../../game/play/content/objects/catalog';
import { snapshot, untilPlayground, waitForDevReady, movePlayground } from './playground-support';
import type { Page } from '@playwright/test';

async function loadObject(page: Page, variant: string) {
  await page.goto(`http://127.0.0.1:4176/interactable-playground.html?object=${variant}`);
  await waitForDevReady(page, 'data-playground-ready');
  await page.getByLabel('Objekt / Variante aus dem Spielkatalog').selectOption(variant);
  await untilPlayground(page, (s) => s.variant === variant && s.pixel.grounded);
  await page.locator('#game').focus();
}

test('Katalog: jede Variante lädt isoliert; Reset erhält genau eine Instanz', async ({ page }) => {
  test.setTimeout(120_000);
  await loadObject(page, 'cozy-couch');
  expect(
    await page
      .locator('#playground-object option')
      .evaluateAll((items) => items.map((item) => (item as HTMLOptionElement).value)),
  ).toEqual(Object.keys(OBJECTS));

  for (const variant of Object.keys(OBJECTS)) {
    await page.getByLabel('Objekt / Variante aus dem Spielkatalog').selectOption(variant);
    await untilPlayground(page, (s) => s.variant === variant && s.pixel.grounded);
    const initial = await snapshot(page);

    expect(initial.resources.objects).toBe(1);
    expect(initial.events).toEqual([]);
    await page.getByRole('button', { name: 'Szene zurücksetzen' }).click();
    await untilPlayground(page, (s) => s.generation > initial.generation && s.pixel.grounded);
    expect((await snapshot(page)).resources).toEqual(initial.resources);
    await expect(page.locator('#game canvas')).toHaveCount(1);
    await expect(page.locator('.touch-controls')).toHaveCount(1);
  }
});

test('Lampe: Schubsen, Fallbruch und Reset im Testzimmer', async ({ page }) => {
  await loadObject(page, 'bedside-lamp');
  await movePlayground(page, ['ArrowRight'], (s) => s.lamps[0].state !== 'resting');
  await untilPlayground(page, (s) => s.lamps[0].state === 'broken');
  const broken = await snapshot(page);

  expect(broken.lamps[0].shards).toBe(7);
  expect(broken.objects.find((object) => object.id === 'test-object')?.events).toBe(1);
  await page.clock.runFor(500);
  expect((await snapshot(page)).chaos.score).toBe(broken.chaos.score);
  await page.getByRole('button', { name: 'Szene zurücksetzen' }).click();
  await untilPlayground(page, (s) => s.generation > broken.generation && s.pixel.grounded);
  expect((await snapshot(page)).lamps[0]).toMatchObject({ state: 'resting', shards: 0 });
});

test('Wäsche: Zerwühlen und Verteilen im Testzimmer zählen einmal', async ({ page }) => {
  await loadObject(page, 'folded-laundry');

  for (const target of [410, 310, 410, 310, 410, 310]) {
    if ((await snapshot(page)).laundry[0].stage === 2) break;
    await movePlayground(
      page,
      [target > (await snapshot(page)).pixel.x ? 'ArrowRight' : 'ArrowLeft'],
      (s) => (target > 360 ? s.pixel.x >= target : s.pixel.x <= target),
    );
  }

  await untilPlayground(page, (s) => s.laundry[0].stage === 2);
  const scattered = await snapshot(page);

  expect(scattered.laundry[0].events).toBe(2);
  expect(scattered.laundry[0].imageVisualY).toBe(486);
  await page.clock.runFor(1000);
  expect((await snapshot(page)).chaos.score).toBe(scattered.chaos.score);
  await page.getByRole('button', { name: 'Szene zurücksetzen' }).click();
  await untilPlayground(page, (s) => s.generation > scattered.generation && s.pixel.grounded);
  expect((await snapshot(page)).laundry[0]).toMatchObject({ stage: 0, events: 0 });
});
