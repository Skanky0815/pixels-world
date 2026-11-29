/* eslint-disable max-lines-per-function -- Reale Auswahl, Sprünge, Pause und Abschluss bilden den prüfbaren Schlafzimmerpfad. */
import { test, expect, waitForGame } from '../support/support';
import { observe, until, move, finishCharm } from './kitchen-support';
import type { Page } from '@playwright/test';
import { loadScenario } from './playground-object-support';
import { snapshot, untilPlayground, movePlayground } from './playground-support';
import { TouchDriver } from '../support/touch-support';

async function bedroom(page: Page, roomCamera = false) {
  await page.goto(roomCamera ? '/play.html?camera=room' : '/play.html');
  await waitForGame(page, false);
  await page.locator('[data-menu-play]').click();
  await page.locator('[data-room-choice="bedroom"]').click();
  await page.locator('[data-room-start]').click();
  await until(page, (s) => s.room.id === 'bedroom' && s.intro.visible);
  await page.locator('#game').focus();
  await move(page, ['Space'], (s) => s.started);
  await until(page, (s) => s.pixel.grounded);
}

async function bed(page: Page) {
  // Über der freien linken Nachttischhälfte abbremsen, ohne die Lampe rechts anzustoßen.
  await move(
    page,
    ['Space', 'ArrowRight'],
    (s) => s.pixel.x + Math.max(0, s.pixel.velocityX) ** 2 / 1400 >= 240,
  );
  await move(page, ['ArrowLeft'], (s) => s.pixel.velocityX <= 0);
  await until(page, (s) => s.pixel.grounded && Math.abs(s.pixel.bottom - 404) < 2);
  // Vorhang links und Lampe rechts frei lassen, bevor der nächste Sprung beginnt.
  await move(page, ['ArrowRight'], (s) => s.pixel.x >= 234);
  await until(page, (s) => s.pixel.grounded && s.pixel.velocityX === 0);
  await move(page, ['Space'], (s) => s.pixel.bottom <= 344);
  await move(page, ['ArrowRight'], (s) => s.pixel.x >= 393);
  await until(page, (s) => s.pixel.grounded && Math.abs(s.pixel.bottom - 386) < 2);
}

async function underBed(page: Page) {
  await move(page, ['ArrowRight'], (s) => s.pixel.x >= 480);
  await move(page, ['Space', 'ArrowRight'], (s) => s.pixel.x >= 660);
  await move(page, ['ArrowLeft'], (s) => s.pixel.velocityX <= 0);
  await until(page, (s) => s.pixel.grounded && Math.abs(s.pixel.bottom - 468) < 2);
}

async function catBed(page: Page) {
  await bed(page);
  await underBed(page);
  await move(page, ['ArrowLeft'], (s) => s.pixel.x <= 470);
}

test('Regal-Slots: belegte Regale, Bilder und erreichbare Grünlilie verwenden echte Spielobjekte', async ({
  page,
}) => {
  await bedroom(page);
  const initial = await observe(page);

  expect(initial.vases).toHaveLength(3);
  expect(initial.books).toHaveLength(1);
  expect(initial.pictures).toHaveLength(2);
  expect(initial.plants).toHaveLength(1);
  expect(initial.plants[0]).toMatchObject({
    appearance: 'spiderplant',
    texture: 'bedroom-spiderplant-intact',
    supportY: 190,
  });
  expect(initial.shelves.map((shelf) => shelf.id)).toEqual(
    expect.arrayContaining(['bedroom-lower-shelf', 'bedroom-upper-shelf', 'wardrobe']),
  );
  await bed(page);
  await move(page, ['ArrowRight'], (s) => s.pixel.x >= 600);
  await move(page, ['Space', 'ArrowRight'], (s) => s.pixel.x >= 735);
  await until(page, (s) => s.pixel.grounded && Math.abs(s.pixel.bottom - 286) < 2);
  await move(page, ['Space', 'ArrowRight'], (s) => s.pixel.x >= 840);
  await until(page, (s) => s.pixel.grounded && Math.abs(s.pixel.bottom - 190) < 2);
  await until(page, (s) => s.plants[0].state === 'tipped');
  const tipped = await observe(page);

  expect(tipped.plants[0]).toMatchObject({
    texture: 'bedroom-spiderplant-bitten',
    soilVisible: true,
    events: 2,
  });
  expect(tipped.album.pending).toContain('plant.spiderplant');
  await move(page, ['r'], (s) => s.generation > tipped.generation);
  expect((await observe(page)).plants[0]).toMatchObject({
    texture: 'bedroom-spiderplant-intact',
    soilVisible: false,
    events: 0,
  });
  expect((await observe(page)).chaos.score).toBe(0);
});

test('Lampe und Läufer: echter Bruch, Teppichaktion, Versöhnung und gemeinsame Albumfunde', async ({
  page,
}) => {
  await bedroom(page);
  await bed(page);
  await move(page, ['ArrowLeft'], (s) => s.lamps[0].state === 'broken');
  const broken = await observe(page);

  expect(broken.lamps[0].shards).toBe(7);
  expect(broken.chaos.score).toBe(20);
  await move(page, ['ArrowLeft'], (s) => s.pixel.x <= 100);
  await bed(page);
  await underBed(page);
  await move(page, ['ArrowLeft'], (s) => s.pixel.x <= 350);
  await until(page, (s) => s.carpets[0].state === 'soiled');
  const soiled = await observe(page);

  await page.screenshot({ path: test.info().outputPath('bedroom-lamp-runner-damaged.png') });

  expect(soiled.carpets[0]).toMatchObject({
    events: 1,
    texture: 'bedroom-runner',
    hairballVisible: true,
  });
  expect(soiled.chaos.score).toBe(35);
  await page.clock.runFor(500);
  expect((await observe(page)).chaos.score).toBe(35);
  await move(page, ['ArrowRight'], (s) => s.pixel.x >= 470);
  await until(page, (s) => s.homecoming.stage === 'dialogue' && s.pixelReturn.stage === 'seated');
  expect((await observe(page)).homecoming.selection?.peaceful).toBe(false);
  await move(page, ['Space'], (s) => s.reconciliation.stage === 'reading');
  await finishCharm(page, true);
  await until(page, (s) => s.result !== null);
  const completed = await observe(page);

  expect(completed.album.confirmed).toEqual(
    expect.arrayContaining(['lamp.bedside', 'carpet.bedroom-runner', 'goal.sleep-pad']),
  );
  await move(page, ['r'], (s) => s.generation > completed.generation);
  expect((await observe(page)).lamps[0].state).toBe('resting');
  expect((await observe(page)).carpets[0]).toMatchObject({
    state: 'idle',
    hairballVisible: false,
    events: 0,
  });
});

test('Khaki-Vorhänge: beide erreichbar, acht getrennte Risse, Pause, Absprung und Reset', async ({
  page,
}) => {
  await bedroom(page);
  await bed(page);
  await move(page, ['Space', 'ArrowLeft'], (s) => s.pixel.climbing);

  for (let stage = 1; stage <= 8; stage++) {
    await move(page, ['ArrowUp'], (s) => s.pixel.top <= 104);
    await until(page, (s) => s.curtains[1].damage === stage);

    if (stage === 1) {
      const before = await observe(page);

      await page.locator('.pause-toggle').click();
      await page.clock.runFor(1500);
      expect((await observe(page)).curtains).toEqual(before.curtains);
      await page.locator('[data-pause-resume]').click();
      await page.locator('#game').focus();
    }
  }

  expect((await observe(page)).curtains[1]).toMatchObject({
    texture: 'bedroom-curtain',
    events: 8,
  });
  const tornCloth = (await observe(page)).curtains[1];

  expect(tornCloth.marks).toHaveLength(8);

  for (const mark of tornCloth.marks) {
    expect(mark.x - tornCloth.markSize.width / 2).toBeGreaterThanOrEqual(tornCloth.tearArea.x);
    expect(mark.x + tornCloth.markSize.width / 2).toBeLessThanOrEqual(
      tornCloth.tearArea.x + tornCloth.tearArea.width,
    );
    expect(mark.y + tornCloth.markSize.height).toBeLessThanOrEqual(
      tornCloth.tearArea.y + tornCloth.tearArea.height,
    );
  }

  await move(page, ['ArrowUp'], (s) => s.pixel.top <= 104);
  await move(page, ['Space', 'ArrowLeft'], (s) => s.pixel.x <= 206);
  await move(page, ['ArrowUp'], (s) => s.curtains[0].state === 'climbing' && s.pixel.top <= 104);
  await until(page, (s) => s.curtains[0].damage >= 1);
  expect((await observe(page)).album.pending.filter((id) => id === 'curtain.khaki')).toHaveLength(
    1,
  );
  await page
    .locator('#game')
    .screenshot({ path: test.info().outputPath('pixels-58-khaki-curtains-torn.png') });
  const initial = await observe(page);

  await move(page, ['r'], (s) => s.generation > initial.generation);
  expect((await observe(page)).curtains.every((c) => c.damage === 0 && c.marks.length === 0)).toBe(
    true,
  );
});

test('Wäschekorb gegen Wäschekorb: gleiche Varianten, begrenzte Kette und Reset über den öffentlichen Editor', async ({
  page,
}) => {
  await loadScenario(page, 'empty');
  await page.getByText('Objekte platzieren / bearbeiten', { exact: true }).click();
  await page.getByLabel('Objekt zum Spawnen').selectOption('laundry-basket');

  for (const x of [360, 440]) {
    await page.getByLabel('X', { exact: true }).fill(String(x));
    await page.getByRole('button', { name: 'Spawnen', exact: true }).click();
    await untilPlayground(page, (s) => s.pixel.grounded);
  }

  await page.locator('#game').focus();
  await movePlayground(page, ['ArrowRight'], (s) => s.pixel.x >= 270);
  await movePlayground(
    page,
    ['Space', 'ArrowRight'],
    (s) => s.pixel.x + Math.max(0, s.pixel.velocityX) ** 2 / 1400 >= 360,
  );
  await movePlayground(page, ['ArrowLeft'], (s) => s.pixel.velocityX <= 0);
  await untilPlayground(page, (s) => s.laundry[0].occupied && s.pixel.grounded);

  // Im Korb abwechselnd auftreten, bevor er an den benachbarten Korb rollt.
  // Geradeaus weiterlaufen ist inzwischen absichtlich ein freier Ausstieg.
  for (const [key, progress] of [
    ['ArrowRight', 0.3],
    ['ArrowLeft', 0.6],
    ['ArrowRight', 0.9],
    ['ArrowLeft', 1],
  ] as const)
    await movePlayground(
      page,
      [key],
      (s) => s.laundry[0].stage >= 1 || s.laundry[0].progress >= progress,
    );
  await movePlayground(page, ['ArrowRight'], (s) => s.laundry[1].stage >= 1);
  await untilPlayground(page, (s) => s.laundry.every((item) => item.stage === 2));
  const ended = await snapshot(page);

  expect(ended.laundry[1]).toMatchObject({ occupied: false, events: 2, toppledBy: 'spawn-1' });
  expect(ended.chaos.score).toBe(40);
  await page.clock.runFor(1000);
  expect((await snapshot(page)).chaos.score).toBe(40);
  await page.getByRole('button', { name: 'Szene zurücksetzen' }).click();
  await untilPlayground(page, (s) =>
    s.laundry.every((item) => item.events === 0 && item.stage === 0),
  );
});

test('Schlafzimmer: öffentlicher friedlicher Schlafplatz, Pause und bestätigter Albumfund @smoke', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('pixels-world.difficulty', 'hard'));
  await bedroom(page, true);
  await catBed(page);
  await page.screenshot({ path: test.info().outputPath('pixels-58-bedroom.png') });
  await until(page, (s) => s.goalRest.active);
  const resting = await observe(page);

  expect(resting.round.endReason).toBe('goal');
  expect(resting.lighting?.automatic).toBe(true);
  expect(resting.lighting!.time).toBeLessThan(3);
  expect(resting.pixel.visualTexture).toBe('overhaul-pixel-interaction');
  expect(resting.pixel).toMatchObject({ bottom: 468, visualY: 486 });
  expect(resting.goalView.visualY).toBe(486);
  await page.screenshot({ path: test.info().outputPath('cat-bed-rest-contact.png') });
  expect(resting.pixel.visualFrame).toBe(11);
  expect(resting.goal.status).toBe('reached');
  expect(resting.goalView.texture).toBe('sleep-pad');
  expect(resting.chaos.damagedObjects).toBe(0);
  expect(resting.album.pending).toContain('goal.sleep-pad');
  await page.locator('.pause-toggle').click();
  await page.clock.runFor(3000);
  expect((await observe(page)).goalRest).toEqual(resting.goalRest);
  expect((await observe(page)).lighting).toEqual(resting.lighting);
  await page.locator('[data-pause-resume]').click();
  await until(page, (s) => s.homecoming.stage === 'entering');
  const entering = await observe(page);

  expect(entering.lighting).toMatchObject({ automatic: true, time: 3 });
  expect(entering.pixel.visualTexture).toBe('overhaul-pixel-interaction');
  expect(entering.pixel.bottom).toBe(468);
  expect(entering.pixel.visualY).toBe(486);
  expect(entering.pixel.visualFrame).toBe(11);
  await page.clock.runFor(500);
  expect((await observe(page)).pixel.x).toBeCloseTo(resting.pixel.x, 1);
  expect((await observe(page)).sara).toMatchObject({ visible: true, fallbackDoorVisible: false });
  await page
    .locator('#game')
    .screenshot({ path: test.info().outputPath('pixels-58-bedroom-white-door-homecoming.png') });
  await until(page, (s) => s.homecoming.stage === 'dialogue' && s.pixelReturn.stage === 'seated');
  await move(page, ['Space'], (s) => s.result !== null);
  const ended = await observe(page);

  expect(ended.result).toMatchObject({
    outcome: 'success',
    peaceful: true,
    goalReached: true,
    score: 0,
  });
  expect(ended.album.confirmed).toContain('goal.sleep-pad');
  expect(ended.result?.closingLine).toContain('Katzenbett');
  expect(ended.reconciliation.stage).toBe('waiting');
  await page.screenshot({ path: test.info().outputPath('pixels-58-bedroom-peaceful.png') });
  await move(page, ['r'], (s) => s.generation > ended.generation);
  expect((await observe(page)).goalRest).toMatchObject({ active: false, elapsedMs: 0 });
  expect((await observe(page)).goalView).toMatchObject({ texture: 'sleep-pad', visualY: 486 });
});

test('Schlafzimmer: Wäsche zerwühlen, herunterschieben und Korb durch echte Kette kippen; Reset räumt auf', async ({
  page,
}) => {
  await bedroom(page);
  expect((await observe(page)).laundry[0].visualWidth).toBe(64);
  await page.screenshot({ path: test.info().outputPath('waesche-kleiner-gefaltet.png') });
  await bed(page);
  const beforeLaundry = await observe(page);

  for (const target of [600, 528, 590, 528, 590]) {
    const current = await observe(page);

    if (current.laundry[0].stage === 2) break;
    await move(page, [target > current.pixel.x ? 'ArrowRight' : 'ArrowLeft'], (state) =>
      target > current.pixel.x ? state.pixel.x >= target : state.pixel.x <= target,
    );
  }

  await until(page, (s) => s.laundry[0].stage === 2);
  await until(page, (s) => s.laundry[0].y === 468 && s.laundry[1].stage === 2);
  const damaged = await observe(page);

  await page.screenshot({ path: test.info().outputPath('bedroom-laundry-basket-spilled.png') });

  expect(damaged.laundry[0].visualWidth).toBeCloseTo((152 * 2) / 3, 5);
  expect(damaged.laundry[0].imageVisualY).toBeCloseTo(486, 2);
  expect(damaged.laundry[1].imageVisualY).toBeCloseTo(492, 2);
  expect(damaged.laundry[0].events).toBe(2);
  expect(damaged.laundry[1]).toMatchObject({
    events: 2,
    occupied: false,
    toppledBy: 'folded-laundry',
  });
  expect(damaged.chaos.score - beforeLaundry.chaos.score).toBe(40);
  await page.clock.runFor(1000);
  expect((await observe(page)).chaos.score).toBe(damaged.chaos.score);
  await move(page, ['r'], (s) => s.generation > damaged.generation);
  expect((await observe(page)).laundry.every((item) => item.stage === 0 && item.events === 0)).toBe(
    true,
  );
});

test('Schlafzimmer: in den Korb springen, bewegen und jederzeit wieder herausspringen', async ({
  page,
}) => {
  await bedroom(page);
  await bed(page);
  await underBed(page);
  await move(page, ['ArrowRight'], (s) => s.pixel.x >= 690);
  await move(
    page,
    ['Space', 'ArrowRight'],
    (s) => s.pixel.x + Math.max(0, s.pixel.velocityX) ** 2 / 1400 >= 752,
  );
  await move(page, ['ArrowLeft'], (s) => s.pixel.velocityX <= 0);
  await until(page, (s) => s.laundry[1].occupied && s.pixel.grounded);
  await move(page, ['ArrowRight'], (s) => s.laundry[1].stage >= 1);
  await move(page, ['Space'], (s) => !s.laundry[1].occupied && s.pixel.velocityY < 0);
  expect((await observe(page)).goal.status).toBe('active');
  await until(page, (s) => s.laundry[1].stage === 2);
  expect((await observe(page)).laundry[1].events).toBe(2);
});

test('Schlafzimmer: Pixel läuft ohne Sprung aus dem Korb, statt ihn mitzuziehen', async ({
  page,
}) => {
  await bedroom(page);
  await bed(page);
  await underBed(page);
  await move(page, ['ArrowRight'], (s) => s.pixel.x >= 690);
  await move(
    page,
    ['Space', 'ArrowRight'],
    (s) => s.pixel.x + Math.max(0, s.pixel.velocityX) ** 2 / 1400 >= 752,
  );
  await move(page, ['ArrowLeft'], (s) => s.pixel.velocityX <= 0);
  await until(page, (s) => s.laundry[1].occupied && s.pixel.grounded);
  await move(page, ['ArrowLeft'], (s) => !s.laundry[1].occupied);
  const released = await observe(page);

  expect(released.pixel.x).toBeLessThan(released.laundry[1].x - 40);
  expect(released.laundry[1].velocityX).toBe(0);
  await move(page, ['ArrowLeft'], (s) => s.pixel.x < released.pixel.x - 40);
  expect((await observe(page)).laundry[1]).toMatchObject({
    occupied: false,
    velocityX: 0,
    x: released.laundry[1].x,
  });
});

for (const viewport of [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
]) {
  test.describe(`Schlafzimmer mit Touch ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });
    test('Katzenbett unter dem Bett über echte Touchsprünge erreichen; Pause hält das Nickerchen an', async ({
      page,
    }) => {
      await page.goto('/play.html');
      await waitForGame(page, false);
      await page.locator('[data-menu-play]').tap();
      await page.locator('[data-room-choice="bedroom"]').tap();
      await page.locator('[data-room-start]').tap();
      await until(page, (s) => s.room.id === 'bedroom' && s.intro.visible);
      const touch = await TouchDriver.create(page);

      await touch.tap('jump');
      await until(page, (s) => s.started && s.pixel.grounded);
      await touch.press('right', 1);
      await touch.tap('jump');
      await until(page, (s) => s.pixel.x + Math.max(0, s.pixel.velocityX) ** 2 / 1400 >= 240);
      await touch.lift(1);
      await touch.press('left', 2);
      await until(page, (s) => s.pixel.velocityX <= 0);
      await touch.lift(2);
      await until(page, (s) => s.pixel.grounded && Math.abs(s.pixel.bottom - 404) < 2);
      await touch.press('right', 1);
      await until(page, (s) => s.pixel.x >= 234);
      await touch.lift(1);
      await until(page, (s) => s.pixel.grounded && s.pixel.velocityX === 0);
      await touch.tap('jump');
      await until(page, (s) => s.pixel.bottom <= 344);
      await touch.press('right', 1);
      await until(page, (s) => s.pixel.x >= 393);
      await touch.lift(1);
      await until(page, (s) => s.pixel.grounded && Math.abs(s.pixel.bottom - 386) < 2);
      await touch.press('right', 1);
      await until(page, (s) => s.pixel.x >= 480);
      await touch.lift(1);
      await touch.press('right', 1);
      await touch.tap('jump');
      await until(page, (s) => s.pixel.x >= 620);
      await touch.lift(1);
      await touch.press('left', 2);
      await until(page, (s) => s.pixel.velocityX <= 0);
      await touch.lift(2);
      await until(page, (s) => s.pixel.grounded && Math.abs(s.pixel.bottom - 468) < 2);
      await touch.press('left', 2);
      await until(page, (s) => s.pixel.x <= 470);
      await touch.lift(2);
      await until(page, (s) => s.goalRest.active);
      await page.locator('.pause-toggle').tap();
      const paused = await observe(page);

      await page.clock.runFor(3000);
      expect((await observe(page)).goalRest).toEqual(paused.goalRest);
      await page.locator('[data-pause-resume]').tap();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.screenshot({
        path: test.info().outputPath(`pixels-58-bedroom-mobile-${viewport.width}.png`),
      });
      expect((await observe(page)).chaos.score).toBe(0);
    });
  });
}

test('Schlafzimmer: Sara drückt den Lichtschalter links neben der Tür', async ({ page }) => {
  await bedroom(page, true);
  await catBed(page);
  await until(page, (s) => s.goalRest.active);
  expect((await observe(page)).lighting!.ceiling).toBe(0);
  await until(
    page,
    (s) => s.homecoming.switchProgress !== null && s.homecoming.switchProgress >= 0.5,
  );
  const pressed = await observe(page);

  expect(pressed.sara.texture).toBe('sara-switch-v1');
  expect(pressed.sara.frame).toBe(9);
  expect(pressed.sara.flipX).toBe(true);
  expect(pressed.sara.x + 70).toBeCloseTo(176, 0);
  await page.screenshot({ path: test.info().outputPath('lichtschalter-links.png') });
  await until(page, (s) => s.lighting!.ceiling === 1);
  const generation = (await observe(page)).generation;

  await move(page, ['r'], (s) => s.generation > generation);
  expect((await observe(page)).lighting!.ceiling).toBe(0);
});
