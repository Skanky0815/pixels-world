import type { Page } from '@playwright/test';
import { test, expect } from '../support/support';
import base from '../../../assets/pixel/overhaul-pilot-v1/metadata-v1.json' with { type: 'json' };
import movement from '../../../assets/pixel/overhaul-pilot-v1/movement-metadata-v1.json' with { type: 'json' };
import interactions from '../../../assets/pixel/overhaul-pilot-v1/interactions-metadata-v1.json' with { type: 'json' };
import charm from '../../../assets/pixel/overhaul-pilot-v1/charm-metadata-v1.json' with { type: 'json' };
import saraData from '../../../assets/sara/unified-v1/metadata-v1.json' with { type: 'json' };
const sara = saraData.base;

async function openViewer(page: Page) {
  await page.goto('http://127.0.0.1:4176/animation-compare.html');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
  await page.clock.runFor(32);
}

test('DEV-Vorschau zeigt aktuelle Produktionsclips einschließlich Lichtschalter', async ({
  page,
  // eslint-disable-next-line max-lines-per-function -- Die Auswahl und Einzelbildsteuerung werden gemeinsam über die aktuellen Produktionsclips bedient.
}) => {
  await openViewer(page);
  await page.locator('#pause').click();
  const clips = { ...base.clips, ...movement.clips, ...interactions.clips, ...charm.clips };
  const select = page.getByLabel('Pixel-Animation', { exact: true });

  expect(
    await select
      .locator('option')
      .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value)),
  ).toEqual(Object.keys(clips));

  for (const [key, clip] of Object.entries(clips)) {
    await select.selectOption(key);
    await expect(page.locator('[data-character=pixel] canvas')).toHaveAttribute(
      'data-frame',
      String(clip.frames[0]),
    );
    await page.getByRole('button', { name: 'Pixel ein Frame weiter', exact: true }).click();
    await expect(page.locator('[data-character=pixel] canvas')).toHaveAttribute(
      'data-frame',
      String(clip.frames[1 % clip.frames.length]),
    );
  }

  await page.getByLabel('Sara-Animation', { exact: true }).selectOption('walk');
  await expect(page.locator('[data-character=sara] canvas')).toHaveAttribute(
    'data-frame',
    String(sara.clips.walk.frames[0]),
  );
  await page.getByLabel('Sara-Animation', { exact: true }).selectOption('switch');
  await expect(page.locator('[data-character=sara] canvas')).toHaveAttribute(
    'data-texture',
    'sara-switch-v1',
  );
  await page.getByRole('button', { name: 'Sara ein Frame weiter', exact: true }).click();
  await expect(page.locator('[data-character=sara] canvas')).toHaveAttribute('data-frame', '7');
  await expect(page.locator('.figures article')).toHaveCount(2);
});

// eslint-disable-next-line max-lines-per-function -- Pause, unabhängige Größen und schmale Darstellung bilden denselben Bedienablauf.
test('DEV-Vorschauen bleiben unabhängig und passen auf schmale Bildschirme', async ({ page }) => {
  await openViewer(page);
  await page.getByLabel('Pixel-Animation', { exact: true }).selectOption('walk');
  await page.getByLabel('Sara-Animation', { exact: true }).selectOption('walk');
  await page.getByRole('button', { name: 'Pixel pausieren', exact: true }).click();
  const pixel = page.locator('[data-character=pixel] output');
  const saraOutput = page.locator('[data-character=sara] output');
  const frozenPixel = await pixel.textContent();
  const runningSara = await saraOutput.textContent();

  await page.clock.runFor(300);
  await expect(pixel).toHaveText(frozenPixel ?? '');
  expect(await saraOutput.textContent()).not.toBe(runningSara);
  await page.getByRole('button', { name: 'Sara pausieren', exact: true }).click();
  const frozenSara = await saraOutput.textContent();

  await page.getByRole('button', { name: 'Pixel ein Frame weiter', exact: true }).click();
  await expect(pixel).not.toHaveText(frozenPixel ?? '');
  await expect(saraOutput).toHaveText(frozenSara ?? '');
  await page.getByLabel('Pixel-Vorschaugröße').selectOption('1.25');
  await expect(pixel).toContainText('1.25× Spielgröße');
  await expect(page.getByLabel('Sara-Vorschaugröße')).toHaveValue('1');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.figures article')).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

// eslint-disable-next-line max-lines-per-function -- Aktuelle DEV-Einstiege teilen Navigation und Seitengrenzen auf Desktop und Handy.
test('DEV-Seiten teilen Seitenrahmen und vollständige Navigation', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });

    for (const path of ['animation-compare', 'interactable-playground', 'portrait-preview']) {
      await page.goto(`http://127.0.0.1:4176/${path}.html`);
      const nav = page.getByRole('navigation', { name: 'DEV-Modus', exact: true });

      await expect(nav.getByRole('link')).toHaveCount(4);
      await expect(nav.locator('[aria-current=page]')).toHaveAttribute('href', `/${path}.html`);
      await expect(nav.getByRole('link', { name: 'Dialogporträts', exact: true })).toHaveAttribute(
        'href',
        '/portrait-preview.html',
      );
      await expect(page.locator('.eyebrow')).toHaveText('PIXEL’S WORLD · DEV-WERKZEUGE');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
  }
});

test('Gemeinsame Vorschau enthält Charme, Abschlussposen und vollständige Ballspielzeit', async ({
  page,
  // eslint-disable-next-line max-lines-per-function -- Die Auswahl und Einzelbildsteuerung werden gemeinsam über die aktuellen Produktionsclips bedient.
}) => {
  await openViewer(page);
  await page.locator('#pause').click();
  const scene = page.locator('#ending-comparisons');
  const select = page.getByLabel('Gemeinsamer Ablauf', { exact: true });

  for (const value of [
    'charm:rub',
    'charm:headbutt',
    'charm:roll',
    'ending:head',
    'ending:belly',
    'ending:sulk',
    'ball',
  ]) {
    await select.selectOption(value);
    await expect(scene.locator('output')).not.toBeEmpty();
  }

  await expect(scene.locator('output')).toContainText('/ 8400 ms');
  await scene.getByRole('checkbox').check();
  await expect(scene.getByRole('checkbox')).toBeChecked();
});
