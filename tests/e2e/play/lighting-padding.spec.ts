/* eslint-disable max-lines-per-function -- Tatsächliche Canvaszeichnungen belegen Lichtfarbe und vollständige Randabdeckung ohne Engine-Zugriff. */
import { test, expect, loadIntro } from '../support/support';
import { until, observe } from './kitchen-support';
import { useIdleFrames } from '../support/round-clock';

for (const room of ['living-room', 'kitchen', 'bedroom', 'study']) {
  test(`Nachtlicht deckt den gezeichneten Kamerarand vollständig ab: ${room}`, async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 900 });
    await page.addInitScript(() => {
      function coversCanvas(context: CanvasRenderingContext2D, rectangle: readonly number[]) {
        const matrix = context.getTransform();
        const [x, y, width, height] = rectangle;
        const corners = [
          [x, y],
          [x + width, y],
          [x, y + height],
          [x + width, y + height],
        ].map(([px, py]) => ({
          x: matrix.a * px + matrix.c * py + matrix.e,
          y: matrix.b * px + matrix.d * py + matrix.f,
        }));

        return (
          Math.min(...corners.map((p) => p.x)) <= 1 &&
          Math.min(...corners.map((p) => p.y)) <= 1 &&
          Math.max(...corners.map((p) => p.x)) >= context.canvas.width - 1 &&
          Math.max(...corners.map((p) => p.y)) >= context.canvas.height - 1
        );
      }

      let observed: { colors: readonly number[][]; coversViewport: boolean } | undefined;

      Object.defineProperty(window, '__qaLightingPadding', { get: () => observed });
      CanvasRenderingContext2D.prototype.drawImage = new Proxy(
        CanvasRenderingContext2D.prototype.drawImage,
        {
          apply(draw, context, args) {
            const source = args[0];

            if (
              args.length === 9 &&
              source instanceof HTMLCanvasElement &&
              source.width === 1920 &&
              source.height === 1020
            ) {
              const pixels = source.getContext('2d');

              if (pixels) {
                const colors = Object.freeze(
                  [
                    [0, 0],
                    [1919, 0],
                    [0, 1019],
                    [1919, 1019],
                  ].map(([x, y]) => [...pixels.getImageData(x, y, 1, 1).data]),
                );

                observed = Object.freeze({
                  colors,
                  coversViewport: coversCanvas(context, args.slice(5) as number[]),
                });
              }
            }

            return Reflect.apply(draw, context, args);
          },
        },
      );
    });
    await loadIntro(page, `/play.html?room=${room}&round-profile=fast`);
    await page.keyboard.down('Space');
    await until(page, (s) => s.started);
    await page.keyboard.up('Space');
    await useIdleFrames(page);
    const before = await observe(page);

    await page.clock.runFor(before.round.returnAtMs - before.round.elapsedMs);
    await until(page, (s) => s.homecoming.stage === 'entering' && s.lighting?.time === 3);
    await expect
      .poll(() => page.evaluate(() => Reflect.get(window, '__qaLightingPadding')))
      .toEqual({
        colors: Array.from({ length: 4 }, () => [65, 78, 112, 255]),
        coversViewport: true,
      });
    await expect(page.locator('#game')).toHaveCSS('outline-style', 'none');
    await page.screenshot({ path: test.info().outputPath(`night-lit-padding-${room}.png`) });
  });
}
