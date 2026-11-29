import Phaser from 'phaser';
import type { RoomDefinition } from '../content/definitions';
import { motionPreferences } from '../settings/motion';
import { windowParallaxOffset } from './window-parallax';

import { windowPanes } from './window-panes';
import type { daylightAt } from './daylight';
import type { Bounds } from '../interactions/contracts';

interface WindowView {
  frame: Phaser.GameObjects.Image;
  outside: Phaser.GameObjects.Image;
  x: number;
  y: number;
}
const views = new WeakMap<Phaser.Scene, WindowView[]>();

// eslint-disable-next-line max-lines-per-function -- Alle Öffnungen blicken auf dieselbe Außenwelt und denselben Mond; ein einzelnes Fenster behält seine bisherigen Anker.
function panoramaBounds(room: RoomDefinition, fallback: Bounds) {
  const windows = room.decorations.flatMap((entry) =>
    entry.kind === 'image' && windowPanes(entry).length ? [entry.bounds] : [],
  );

  if (!windows.length) windows.push(fallback);
  const x = Math.min(...windows.map((box) => box.x));
  const y = Math.min(...windows.map((box) => box.y));
  const first = windows[0] ?? fallback;

  return {
    x,
    y,
    width: Math.max(...windows.map((box) => box.x + box.width)) - x,
    height: Math.max(...windows.map((box) => box.y + box.height)) - y,
    moonX: first.x + first.width * 0.32,
    moonY: first.y + first.height * 0.23,
  };
}

// eslint-disable-next-line max-lines-per-function -- Rahmen, Glasöffnungen und Außenansicht werden an derselben bestehenden Raumdekoration aufgebaut.
export function drawParallaxWindow(
  scene: Phaser.Scene,
  decoration: RoomDefinition['decorations'][number],
  room: RoomDefinition,
) {
  const openings = windowPanes(decoration);

  if (decoration.kind !== 'image' || !openings.length) return false;
  const box = decoration.bounds;
  const panorama = panoramaBounds(room, box);
  const frame = scene.add
    .image(box.x, box.y, decoration.asset)
    .setOrigin(0)
    .setDisplaySize(box.width, box.height);
  const panes = scene.make.graphics({ x: 0, y: 0 }, false);

  panes.fillStyle(0xffffff);

  for (const { x, y, width, height } of openings) panes.fillRect(x, y, width, height);
  const mask = panes.createGeometryMask();
  const outside = scene.add.image(
    panorama.x + panorama.width / 2,
    panorama.y + panorama.height / 2,
    'overhaul-outside',
  );
  const image = outside.texture.getSourceImage();
  const scale = Math.max(panorama.width / image.width, panorama.height / image.height) * 1.2;

  outside.setScale(scale).setMask(mask);
  const tint = scene.add
    .rectangle(
      box.x + box.width / 2,
      box.y + box.height / 2,
      box.width * 1.5,
      box.height * 1.5,
      0xffffff,
    )
    .setMask(mask)
    .setBlendMode(Phaser.BlendModes.MULTIPLY);
  const moon = drawMoon(scene, panorama.moonX, panorama.moonY);

  moon.setMask(mask).setAlpha(0);
  const light = (daylight: ReturnType<typeof daylightAt>) => {
    tint.setFillStyle(daylight.outside);
    moon.setAlpha(daylight.moon);
  };

  scene.events.on('window-daylight', light);
  const view: WindowView = { frame, outside, x: outside.x, y: outside.y };
  const collection = views.get(scene) ?? [];

  collection.push(view);
  views.set(scene, collection);
  let enabled = true;
  const toggle = (on: boolean) => {
    enabled = on;
  };

  // eslint-disable-next-line max-lines-per-function -- Weltkamera und reduzierte Bewegung bestimmen gemeinsam den begrenzten Versatz.
  const update = () => {
    const camera = scene.cameras.main.worldView;
    const offset = windowParallaxOffset(
      camera.centerX,
      camera.centerY,
      room.width,
      room.height,
      !enabled || motionPreferences.snapshot().reduced,
    );

    outside.setPosition(view.x + offset.x, view.y + offset.y);
    moon.setPosition(panorama.moonX + offset.x, panorama.moonY + offset.y);
  };

  update();
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, update);
  scene.events.on('window-parallax-toggle', toggle);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, update);
    scene.events.off('window-parallax-toggle', toggle);
    scene.events.off('window-daylight', light);

    for (const image of [tint, moon, outside]) image.clearMask();
    mask.destroy();
    panes.destroy();
    views.delete(scene);
  });

  return true;
}

// eslint-disable-next-line max-lines-per-function -- Der Beobachter kopiert ausschließlich die tatsächlich gezeichneten Positionen und keine Engine-Objekte.
export function observeParallaxWindows(scene: Phaser.Scene) {
  return Object.freeze(
    (views.get(scene) ?? []).map(({ frame, outside, x, y }) =>
      Object.freeze({
        frameX: frame.x,
        frameY: frame.y,
        offsetX: outside.x - x,
        offsetY: outside.y - y,
      }),
    ),
  );
}

// eslint-disable-next-line max-lines-per-function -- Kleiner nativer Himmelskörper mit festen Pixelstufen statt weiterer Rastervarianten.
function drawMoon(scene: Phaser.Scene, x: number, y: number) {
  const moon = scene.add.graphics({ x, y });

  moon.fillStyle(0xdde9ff);
  moon.fillPoints(
    [
      { x: -6, y: -12 },
      { x: 6, y: -12 },
      { x: 6, y: -10 },
      { x: 10, y: -10 },
      { x: 10, y: -6 },
      { x: 12, y: -6 },
      { x: 12, y: 6 },
      { x: 10, y: 6 },
      { x: 10, y: 10 },
      { x: 6, y: 10 },
      { x: 6, y: 12 },
      { x: -6, y: 12 },
      { x: -6, y: 10 },
      { x: -10, y: 10 },
      { x: -10, y: 6 },
      { x: -12, y: 6 },
      { x: -12, y: -6 },
      { x: -10, y: -6 },
      { x: -10, y: -10 },
      { x: -6, y: -10 },
    ],
    true,
  );
  moon.fillStyle(0xb3c9e8);
  moon.fillRect(-6, -5, 4, 4);
  moon.fillRect(3, 3, 4, 3);

  return moon;
}
