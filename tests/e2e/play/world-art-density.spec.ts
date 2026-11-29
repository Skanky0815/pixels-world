/* eslint-disable max-lines-per-function -- Vier reale Raumstarts vergleichen feste Körper und tatsächlich gezeichnete dichte Bilder ohne Engine-Zugriff. */
import { test, expect, waitForGame } from '../support/support';
import { observe, move, until } from './kitchen-support';
import { observeRenderedImages, renderedImages } from '../support/render-observer';
import metadata from '../../../assets/environment/overhaul-v1/metadata-v1.json' with { type: 'json' };
import type { GameTestState } from '../../../game/play/test-state';

function nativeTextureKeys(state: GameTestState) {
  return [
    ...new Set([
      ...state.vases.map((item) => item.texture),
      ...state.lamps.map((item) => item.texture),
      ...state.dishes.map((item) => item.texture),
      ...state.pantry.map((item) => item.texture),
      ...state.plants.map((item) => item.texture),
      ...state.books.map((item) => item.art.intactTexture),
      ...state.foodBags.map((item) => item.art.intactTexture),
      ...state.trashBins.map((item) => item.art.intactTexture),
      ...state.laundry.map((item) =>
        item.appearance === 'basket' ? 'bedroom-basket-upright' : 'bedroom-laundry-folded',
      ),
      state.goalView.texture,
    ]),
  ];
}

for (const room of ['living-room', 'kitchen', 'bedroom', 'study']) {
  for (const mobile of [false, true]) {
    test(`Dichte Raumkunst erhält Körper und native Bildmaße: ${room} ${mobile ? 'mobil' : 'Desktop'}`, async ({
      page,
    }) => {
      await page.setViewportSize(
        mobile ? { width: 390, height: 844 } : { width: 1366, height: 900 },
      );
      await observeRenderedImages(page);
      await page.goto(`/play.html?room=${room}&room-seed=409${mobile ? '' : '&camera=room'}`);
      await waitForGame(page);
      await move(page, ['Space'], (state) => state.started);
      await until(page, (state) => state.pixel.grounded);
      await page.clock.runFor(100);
      const state = await observe(page);

      expect(state.room.id).toBe(room);
      expect(state.room.artReady).toBe(true);
      expect(state.pixel.bodyWidth).toBe(24);
      expect(state.pixel.bodyHeight).toBe(52);

      for (const object of [...state.vases, ...state.lamps, ...state.dishes, ...state.pantry]) {
        const art = metadata.assets.find((entry) => entry.key === object.texture);

        expect(art, object.texture).toBeDefined();
        expect(object.bodyWidth, object.id).toBe(art!.logicalWidth);
        expect(object.bodyHeight, object.id).toBe(art!.logicalHeight);
      }

      await page.screenshot({
        path: test.info().outputPath(`world-${room}-${mobile ? 'mobile' : 'desktop'}.png`),
        fullPage: true,
      });

      if (!mobile) {
        const drawings = await renderedImages(page);

        for (const key of nativeTextureKeys(state)) {
          const art = metadata.assets.find((entry) => entry.key === key);

          expect(art, key).toBeDefined();
          expect(
            drawings.some(
              (image) =>
                image.width === art!.width &&
                image.height === art!.height &&
                image.sourceWidth === art!.width &&
                image.sourceHeight === art!.height &&
                image.displayWidth === art!.logicalWidth + 0.5 &&
                image.displayHeight === art!.logicalHeight + 0.5,
            ),
            `${key}: echte native Zeichnung behält altes logisches Maß`,
          ).toBe(true);
        }
      }

      await expect(page.locator('canvas')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    });
  }
}
