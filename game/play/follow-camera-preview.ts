import Phaser from 'phaser';
import { followsPixel, DESKTOP_FOLLOW_ZOOM } from './camera-mode';
import { SARA_SPRITE } from './actors/sara-animations';
import { characterRendering } from './assets/character-rendering';
import { floorActorY } from './assets/floor-projection';

function actorFrameHeight() {
  const sara = characterRendering()?.sara ?? SARA_SPRITE;

  return sara.frameHeight * sara.scale;
}

// eslint-disable-next-line max-lines-per-function -- Figurenmitte, stabile Standposition und gemessene Overlayreserve bestimmen denselben Folgepunkt.
function actorFollowOffset(
  scene: Phaser.Scene,
  target: Phaser.Physics.Arcade.Sprite,
  floorY: number,
) {
  const sara = characterRendering()?.sara;
  const dialogue = document.querySelector('.mobile-dialogue:not([hidden])');

  const centered =
    sara && dialogue ? target.y - floorY + sara.visibleHeight / 2 : target.y - Math.round(target.y);

  if (!dialogue || !followsPixel() || !matchMedia('(max-aspect-ratio: 1/1)').matches)
    return centered;
  const camera = scene.cameras.main;
  const bottom = floorY + (sara ? actorFrameHeight() * (1 - sara.origin.y) : 0);

  return Math.min(
    centered,
    target.y - bottom + camera.height / camera.zoom / 2 - overlayReserve(scene),
  );
}

// eslint-disable-next-line max-lines-per-function -- Größen- und Overlaywechsel teilen denselben Kamera-Refresh und Shutdown.
export function installFollowCamera(
  scene: Phaser.Scene,
  target: Phaser.Physics.Arcade.Sprite,
  floorY: number,
) {
  const visibleFloor = characterRendering() ? floorActorY(floorY, floorY) : floorY;
  const refresh = () => refreshCamera(scene, target, visibleFloor);
  const frameActors = () => {
    scene.cameras.main.followOffset.y = actorFollowOffset(scene, target, visibleFloor);
  };

  refresh();

  if (characterRendering()) scene.events.on(Phaser.Scenes.Events.POST_UPDATE, frameActors);
  scene.scale.on(Phaser.Scale.Events.RESIZE, refresh);
  const host = scene.game.canvas.parentElement;

  host?.addEventListener('overlaylayoutchange', refresh);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, frameActors);
    scene.scale.off(Phaser.Scale.Events.RESIZE, refresh);
    host?.removeEventListener('overlaylayoutchange', refresh);
  });
}

export function backdropPadding(width: number) {
  return document.documentElement.classList.contains('follow-camera') ? width / 2 : 0;
}

// eslint-disable-next-line max-lines-per-function -- Beide Randflächen folgen den realen Touch-Flächen und demselben Pixelmaßstab.
function controlMargins(scene: Phaser.Scene, target: Phaser.Physics.Arcade.Sprite) {
  const canvas = scene.game.canvas.getBoundingClientRect();
  const scale = (canvas.width / scene.scale.width) * scene.cameras.main.zoom;
  const side = dialogueSide();
  const dialogue = side ? ', .mobile-dialogue:not([hidden])' : '';
  const controls = Array.from(
    document.querySelectorAll<HTMLElement>(`.touch-directions, .touch-actions${dialogue}`),
  )
    .filter((element) => element.offsetWidth)
    .map((element) => element.getBoundingClientRect());
  const middle = canvas.left + canvas.width / 2;
  const left = Math.max(
    canvas.left,
    ...controls.filter((box) => box.left + box.width / 2 < middle).map((box) => box.right),
  );
  const right = Math.min(
    canvas.right,
    ...controls.filter((box) => box.left + box.width / 2 >= middle).map((box) => box.left),
  );
  const spriteOverhang = Math.max(0, 32 - (target.body?.width ?? 52) / 2);

  return {
    left: (left - canvas.left + 4) / scale + spriteOverhang,
    right: (canvas.right - right + 4) / scale + spriteOverhang,
    offsetX: dialogueOffset(side, canvas, scale),
  };
}

function compactDialogueSide() {
  return matchMedia('(max-height: 380px)').matches ? dialogueSide() : null;
}

function dialogueSide() {
  const panel = document.querySelector<HTMLElement>('.mobile-dialogue:not([hidden])');

  return panel && matchMedia('(min-aspect-ratio: 1/1)').matches
    ? panel.dataset.dialogueSide === 'right'
      ? 'right'
      : 'left'
    : null;
}

// Textkarte und Figurengruppe teilen den freien Ausschnitt; Bodentasten überlagern den Raum.
function dialogueOffset(side: 'left' | 'right' | null, canvas: DOMRect, scale: number) {
  const panel = document.querySelector('.mobile-dialogue:not([hidden])')?.getBoundingClientRect();

  if (!side || !panel) return 0;
  const left = side === 'left' ? panel.right + 8 : canvas.left + 8;
  const right = side === 'right' ? panel.left - 8 : canvas.right - 8;
  const bias = (actorFrameHeight() * 0.375 - 48) * scale;
  const center = (left + right) / 2 + (side === 'left' ? -bias : bias);

  return (center - canvas.left - canvas.width / 2) / scale;
}

// eslint-disable-next-line max-lines-per-function -- Zoom, Bildränder und Folgepunkt werden gemeinsam anhand des aktuellen Layouts gesetzt.
function refreshCamera(scene: Phaser.Scene, target: Phaser.Physics.Arcade.Sprite, floorY: number) {
  const camera = scene.cameras.main;

  const room = scene.physics.world.bounds;
  const short = matchMedia('(min-aspect-ratio: 1/1) and (max-height: 550px)').matches;
  const zoom = cameraZoom(scene, room.width);

  camera.setSize(scene.scale.width, scene.scale.height).setZoom(followsPixel() ? zoom : 1);
  scene.game.canvas.parentElement?.style.setProperty(
    '--camera-pixel-half',
    `${(32 * camera.zoom * scene.game.canvas.clientWidth) / scene.scale.width}px`,
  );
  scene.game.canvas.parentElement?.style.setProperty(
    '--camera-actor-height',
    `${(actorFrameHeight() * camera.zoom * scene.game.canvas.clientWidth) / scene.scale.width}px`,
  );

  const padding = cameraMargins(scene, target);

  camera.setBounds(
    room.x - padding.left,
    room.y,
    room.width + padding.left + padding.right,
    room.height + portraitBottom(scene, floorY),
  );

  camera.setDeadzone();

  if (followsPixel()) {
    camera.startFollow(
      target,
      true,
      1,
      1,
      padding.offsetX,
      actorFollowOffset(scene, target, floorY),
    );

    // Small standing corrections must not drag the entire phone view along.
    if (short) camera.setDeadzone(4, 4);
  } else camera.stopFollow().setScroll(0, 0);
}

function cameraZoom(scene: Phaser.Scene, roomWidth: number) {
  if (matchMedia('(aspect-ratio < 1/1)').matches) return 1;

  if (matchMedia('(max-height: 300px)').matches || compactDialogueSide()) return 2;

  if (matchMedia('(min-aspect-ratio: 1/1) and (max-height: 550px)').matches)
    return Math.max(2, Math.ceil(scene.scale.width / roomWidth));

  return DESKTOP_FOLLOW_ZOOM;
}

function cameraMargins(scene: Phaser.Scene, target: Phaser.Physics.Arcade.Sprite) {
  return followsPixel() ? controlMargins(scene, target) : { left: 0, right: 0, offsetX: 0 };
}

/** Keep the floor actors above portrait announcements without reducing the viewport. */
function portraitBottom(scene: Phaser.Scene, floorY: number) {
  if (!followsPixel() || !matchMedia('(max-aspect-ratio: 1/1)').matches) return 0;
  const sara = characterRendering()?.sara;
  const padding = sara ? actorFrameHeight() * (1 - sara.origin.y) : 0;

  return Math.max(
    0,
    overlayReserve(scene) + padding - (scene.physics.world.bounds.height - floorY),
  );
}

function overlayReserve(scene: Phaser.Scene) {
  const canvas = scene.game.canvas;

  return (sceneBottom(canvas) * scene.scale.height) / canvas.clientHeight / scene.cameras.main.zoom;
}

// eslint-disable-next-line max-lines-per-function -- Das sichtbare Banner liefert die tatsächliche freie Fläche; ohne Banner gilt die gemeinsame vorsorgliche Reserve.
function sceneBottom(canvas: HTMLCanvasElement) {
  const main = canvas.closest('main');

  if (!main) return 0;
  const style = getComputedStyle(main);
  const banner = main.querySelector('.album-banner')?.getBoundingClientRect();

  return banner?.height
    ? canvas.getBoundingClientRect().bottom -
        banner.top +
        parseFloat(style.getPropertyValue('--overlay-gap'))
    : parseFloat(style.getPropertyValue('--overlay-scene-bottom')) || 0;
}
