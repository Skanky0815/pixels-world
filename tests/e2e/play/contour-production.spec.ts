/* eslint-disable max-lines-per-function, max-depth -- Eine echte Heimkehrrunde und passive Canvas-Beobachtung sichern Figuren, Welt und Neustart ohne Enginezugriff ab. */
import { test, expect, start, state, until, reset } from '../support/support';
import { advanceRoundTo, useIdleFrames } from '../support/round-clock';

test('Produktionskonturen glätten Pixel, Sara und Möbel bei unveränderten Körpern und überstehen Reset', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const samples = new Map<string, Readonly<{ width: number; height: number; partial: number }>>();
    const seen = new WeakSet<HTMLCanvasElement>();

    Object.defineProperty(window, '__qaContourSources', {
      get: () => Object.freeze([...samples.values()]),
    });
    CanvasRenderingContext2D.prototype.drawImage = new Proxy(
      CanvasRenderingContext2D.prototype.drawImage,
      {
        apply(draw, context, args) {
          const source = args[0];

          if (args.length === 9 && source instanceof HTMLCanvasElement && !seen.has(source)) {
            seen.add(source);

            if (
              [
                [480, 480],
                [1536, 1728],
                [1280, 1632],
                [544, 320],
              ].some(([width, height]) => source.width === width && source.height === height)
            ) {
              const data = source
                .getContext('2d')!
                .getImageData(0, 0, source.width, source.height).data;
              let partial = 0;

              for (let index = 3; index < data.length; index += 4)
                if (data[index] > 0 && data[index] < 255) partial++;
              samples.set(
                `${source.width}:${source.height}`,
                Object.freeze({ width: source.width, height: source.height, partial }),
              );
            }
          }

          return Reflect.apply(draw, context, args);
        },
      },
    );
  });
  await start(page, '/?camera=room&round-profile=fast');
  const initial = await state(page);

  expect(initial.pixel).toMatchObject({ bodyWidth: 24, bodyHeight: 52, bottom: 468, visualY: 486 });
  await useIdleFrames(page);
  await advanceRoundTo(page, initial.round.returnAtMs);
  await until(page, (s) => s.homecoming.stage === 'dialogue' && s.pixelReturn.stage === 'seated');
  const samples = await page.evaluate(
    () =>
      Reflect.get(window, '__qaContourSources') as readonly {
        width: number;
        height: number;
        partial: number;
      }[],
  );

  for (const [width, height] of [
    [480, 480],
    [1536, 1728],
    [1280, 1632],
    [544, 320],
  ])
    expect(
      samples.find((sample) => sample.width === width && sample.height === height)?.partial,
    ).toBeGreaterThan(0);
  expect((await state(page)).sara.soleY).toBe(486);
  await reset(page);
  expect((await state(page)).pixel).toMatchObject({
    bodyWidth: 24,
    bodyHeight: 52,
    bottom: 468,
    visualY: 486,
  });
  expect(await page.evaluate(() => Reflect.get(window, '__qaContourSources'))).toEqual(samples);
});
