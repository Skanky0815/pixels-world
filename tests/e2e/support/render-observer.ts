import type { Page } from '@playwright/test';

export interface ImageDrawing {
  readonly width: number;
  readonly height: number;
  readonly sourceWidth: number;
  readonly sourceHeight: number;
  /** Canvas destination extent before the object/camera transform (includes Phaser pixel-rounding padding). */
  readonly displayWidth: number;
  readonly displayHeight: number;
}

// eslint-disable-next-line max-lines-per-function -- Ausschließlich tatsächliche Canvas-Zeichnungen werden gelesen, weder Argumente noch Spielzustand verändert.
export async function observeRenderedImages(page: Page) {
  // eslint-disable-next-line max-lines-per-function -- Der Testbeobachter bleibt vollständig im Browserkontext und besitzt keine Phaser-Referenz oder Setter.
  await page.addInitScript(() => {
    const drawings = new Map<string, ImageDrawing>();

    Object.defineProperty(window, '__qaRenderedImages', {
      get: () => Object.freeze([...drawings.values()]),
    });
    CanvasRenderingContext2D.prototype.drawImage = new Proxy(
      CanvasRenderingContext2D.prototype.drawImage,
      {
        // eslint-disable-next-line max-lines-per-function -- Physische Quellzelle und logisches Zielmaß werden ohne Veränderung der Zeichnung beobachtet.
        apply(draw, context, args) {
          const source = args[0];

          if (
            source &&
            typeof source.width === 'number' &&
            typeof source.height === 'number' &&
            args.length === 9
          ) {
            const observation = Object.freeze({
              width: source.width,
              height: source.height,
              sourceWidth: args[3],
              sourceHeight: args[4],
              displayWidth: args[7],
              displayHeight: args[8],
            });

            drawings.set(JSON.stringify(observation), observation);
          }

          return Reflect.apply(draw, context, args);
        },
      },
    );
  });
}

export function renderedImages(page: Page): Promise<readonly ImageDrawing[]> {
  return page.evaluate(() => Reflect.get(window, '__qaRenderedImages'));
}
