import { recordAudio, expectActiveAudio } from './audio-support';
import {
  test,
  expect,
  state,
  start,
  until,
  holdUntil,
  reset,
  besidePlant,
} from './playground-object-support';

test('Katzengras: Wartezeit, Knabberanimation und Wackeln; Weglaufen verhindert Kippen', async ({
  page,
  // eslint-disable-next-line max-lines-per-function -- Arrange, Aktionen und Assertions dieses Szenarios bleiben gemeinsam lesbar; keine künstliche Aufteilung des Testablaufs.
}, testInfo) => {
  await recordAudio(page);
  await start(page, '/?room-seed=grass-5');
  expect((await state(page)).plant!.x).toBe(680);
  await besidePlant(page);
  await page.clock.runFor(1500);
  expect((await state(page)).plant!.damage).toBe(0);
  await until(page, (s) => s.plant!.state === 'nibbling');
  await expectActiveAudio(page, 0.9, true);
  const first = await state(page);

  expect(first.plant!).toMatchObject({ texture: 'catgrass-bitten', soilVisible: false });
  expect(first.pixel.animation).toBe('nibble');
  expect(first.pixel).toMatchObject({
    displayWidth: 80,
    displayHeight: 80,
    bodyWidth: 52,
    bodyHeight: 52,
  });
  const plantId = first.objects.find((o) => o.kind === 'plant')!.id;

  expect(first.plant!.lastDamage).toEqual({
    id: JSON.stringify([plantId, 'nibble', 1]),
    objectId: plantId,
    kind: 'nibble',
    stage: 1,
    value: 2,
  });
  expect(first.chaos).toEqual({ score: 2, damagedObjects: 1, anger: 'calm' });
  await until(page, (s) => s.pixel.animationFrame !== first.pixel.animationFrame);
  await until(page, (s) => s.plant!.state === 'wobbling' && Math.abs(s.plant!.angle) > 4);
  const screenshot = testInfo.outputPath('plant-warning.png');

  await page.screenshot({ path: screenshot, fullPage: true });
  await testInfo.attach('Knabbern mit sichtbarer Wackelwarnung', {
    path: screenshot,
    contentType: 'image/png',
  });
  await holdUntil(page, ['ArrowLeft'], (s) => s.pixel.x <= first.plant!.x - 160);
  expect((await state(page)).plant!.state).toBe('idle');
  await expectActiveAudio(page, 0.9, false);
  expect((await state(page)).plant!.angle).toBe(0);
  expect((await state(page)).pixel.animation).not.toMatch(/^(scratch|nibble)$/);
  await page.clock.runFor(1500);
  expect((await state(page)).plant!.damage).toBe(1);
  expect((await state(page)).chaos.score).toBe(2);
});

test('Katzengras: Topf kippt nach Warnung, zählt einmal und R stellt alles wieder her', async ({
  page,
  // eslint-disable-next-line max-lines-per-function -- Arrange, Aktionen und Assertions dieses Szenarios bleiben gemeinsam lesbar; keine künstliche Aufteilung des Testablaufs.
}, testInfo) => {
  await start(page);
  await besidePlant(page);
  await until(page, (s) => s.plant!.state === 'wobbling');
  await page.clock.runFor(600);
  expect((await state(page)).plant!.state).toBe('wobbling');
  expect((await state(page)).chaos.score).toBe(2);
  await until(page, (s) => s.plant!.state === 'tipped');
  const tipped = await state(page);

  const plantId = tipped.objects.find((o) => o.kind === 'plant')!.id;

  expect(tipped.plant!).toMatchObject({
    damage: 2,
    events: 2,
    angle: -80,
    texture: 'catgrass-bitten',
    soilVisible: true,
    lastDamage: {
      id: JSON.stringify([plantId, 'tip', 2]),
      objectId: plantId,
      kind: 'tip',
      stage: 2,
      value: 10,
    },
  });
  expect(tipped.chaos).toEqual({ score: 12, damagedObjects: 1, anger: 'calm' });
  expect(tipped.pixel.animation).toBe('idle');
  const screenshot = testInfo.outputPath('plant-tipped.png');

  await page.screenshot({ path: screenshot, fullPage: true });
  await testInfo.attach('Gekippter Katzengrastopf und Erde', {
    path: screenshot,
    contentType: 'image/png',
  });
  await page.clock.runFor(1500);
  expect((await state(page)).plant!.events).toBe(2);
  expect((await state(page)).chaos.score).toBe(12);
  await reset(page);
  expect((await state(page)).plant!).toEqual({
    x: tipped.plant!.x - 10,
    y: tipped.plant!.y + 17,
    visualY: tipped.plant!.y + 17,
    contactVisualY: tipped.plant!.y + 17,
    state: 'idle',
    texture: 'catgrass-intact',
    soilVisible: false,
    damage: 0,
    progress: 0,
    angle: 0,
    events: 0,
    lastDamage: null,
  });
  expect((await state(page)).chaos.score).toBe(0);
  expect(await page.evaluate(() => '__pixelTest' in window)).toBe(false);
  await besidePlant(page);
  await until(page, (s) => s.plant!.damage === 1);
  expect((await state(page)).chaos.score).toBe(2);
});

test('Katzengras: Springen bricht ab; erneutes Knabbern dupliziert keinen Schaden', async ({
  page,
  // eslint-disable-next-line max-lines-per-function -- Arrange, Aktionen und Assertions dieses Szenarios bleiben gemeinsam lesbar; keine künstliche Aufteilung des Testablaufs.
}) => {
  await start(page);
  await besidePlant(page);
  await until(page, (s) => s.plant!.state === 'nibbling');
  await holdUntil(page, ['Space'], (s) => !s.pixel.grounded);
  expect((await state(page)).plant!.state).toBe('idle');
  expect((await state(page)).pixel.animation).not.toMatch(/^(scratch|nibble)$/);
  await until(page, (s) => s.pixel.grounded && s.plant!.state === 'waiting');
  await page.clock.runFor(1500);
  expect((await state(page)).plant!.state).toBe('waiting');
  await until(page, (s) => s.plant!.state === 'nibbling');
  expect((await state(page)).plant!.events).toBe(1);
  expect((await state(page)).chaos.score).toBe(2);
  await reset(page);
  await page.clock.runFor(2500);
  expect((await state(page)).plant!.state).toBe('idle');
  expect((await state(page)).plant!.events).toBe(0);
});
