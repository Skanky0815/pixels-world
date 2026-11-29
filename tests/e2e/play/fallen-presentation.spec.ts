/* eslint-disable max-lines-per-function -- Echte öffentliche Wege prüfen Zustand, logischen Boden und sichtbaren Kontakt ohne Zustandssteuerung zusammen. */
import {
  test,
  expect,
  start,
  state,
  until,
  holdUntil,
  couch,
  lowerShelf,
  reset,
} from '../support/support';

test('Gekippter Bodentopf hält den Materialkontakt auf der vorderen Bodenebene und lässt sich zurücksetzen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await start(page, '/?camera=room&room-seed=grass-5');
  const plant = (await state(page)).plants.find((item) => item.supportY === item.floorY)!;

  expect(plant).toBeDefined();
  await holdUntil(page, [plant.x < 110 ? 'ArrowLeft' : 'ArrowRight'], (s) =>
    plant.x < 110 ? s.pixel.x <= plant.x + 18 : s.pixel.x >= plant.x,
  );
  await until(page, (s) => s.plants.find((item) => item.id === plant.id)?.state === 'tipped');
  const tipped = (await state(page)).plants.find((item) => item.id === plant.id)!;

  expect(tipped.y).toBe(451);
  expect(tipped.contactVisualY).toBeCloseTo(486, 2);
  expect(tipped.soilVisualY - tipped.soilY).toBeCloseTo(18, 2);
  await page.screenshot({ path: test.info().outputPath('public-pot-floor-contact.png') });
  await reset(page);
  expect((await state(page)).plants.find((item) => item.id === plant.id)).toMatchObject({
    state: 'idle',
    events: 0,
    soilVisible: false,
    visualY: 486,
  });
});

test('Gefallenes Wandbild behält den logischen Boden und steht sichtbar auf der vorderen Ebene', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await start(page, '/?camera=room&room-seed=pictures-4');
  const id = (await state(page)).pictures[0].id;

  await couch(page);
  await holdUntil(page, ['ArrowRight'], (s) => s.pixel.x >= 335);

  for (const stage of ['crooked', 'fallen']) {
    await page.keyboard.down('Space');
    await until(page, (s) => !s.pixel.grounded);
    await page.keyboard.up('Space');
    await until(page, (s) => s.pictures.find((item) => item.id === id)?.state === stage);
    await until(page, (s) => s.pixel.grounded);
    await page.clock.runFor(200);
  }

  const picture = (await state(page)).pictures.find((item) => item.id === id)!;
  const angle = (picture.angle * Math.PI) / 180;
  const bottomExtent =
    (Math.abs(Math.sin(angle) * picture.displayWidth) +
      Math.abs(Math.cos(angle) * picture.displayHeight)) /
    2;

  expect(picture.y + bottomExtent).toBeCloseTo(468, 2);
  expect(picture.visualY + bottomExtent).toBeCloseTo(486, 2);
  await page.screenshot({ path: test.info().outputPath('public-picture-floor-contact.png') });
  await reset(page);
  expect((await state(page)).pictures.find((item) => item.id === id)?.state).toBe('straight');
});

test('Eingestürzte Regaltrümmer erreichen die vordere Ebene ohne Verschieben ihrer Physik', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await start(page, '/?camera=room&room-seed=books-5');
  await lowerShelf(page);
  const id = (await state(page)).shelves.find((item) => item.y === 304)!.id;

  for (
    let count = 0;
    count < 6 && (await state(page)).shelves.find((item) => item.id === id)!.enabled;
    count++
  ) {
    await page.keyboard.down('Space');
    await until(page, (s) => !s.pixel.grounded);
    await page.keyboard.up('Space');
    await until(
      page,
      (s) => s.pixel.grounded || !s.shelves.find((item) => item.id === id)!.enabled,
    );
  }

  await page.clock.runFor(800);
  const shelf = (await state(page)).shelves.find((item) => item.id === id)!;

  expect(shelf.state).toBe('collapsed');
  expect(shelf.debrisVisualBottom).toBeCloseTo(486, 2);
  await page.screenshot({ path: test.info().outputPath('public-shelf-floor-contact.png') });
  await reset(page);
  expect((await state(page)).shelves.find((item) => item.id === id)?.enabled).toBe(true);
});
