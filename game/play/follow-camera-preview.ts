import Phaser from 'phaser';
import { followsPixel, DESKTOP_FOLLOW_ZOOM } from './camera-mode';
import { SARA_SPRITE } from './actors/sara-animations';
import { characterRendering } from './assets/character-rendering';
import { floorActorY } from './assets/floor-projection';

function actorFrameHeight() {
  const sara = characterRendering()?.sara ?? SARA_SPRITE;

  return sara.frameHeight * sara.scale;
}

function actorFollowOffset(target: Phaser.Physics.Arcade.Sprite, floorY: number) {
  const sara = characterRendering()?.sara;
  const dialogue = document.querySelector('.mobile-dialogue:not([hidden])');

  return sara && dialogue ? target.y - floorY + sara.visibleHeight / 2 : 0;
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
    scene.cameras.main.followOffset.y = actorFollowOffset(target, visibleFloor);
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
function controlMargins(scene: Phaser.Scene) {
  const canvas = scene.game.canvas.getBoundingClientRect();
  const scale = (canvas.width / scene.scale.width) * scene.cameras.main.zoom;
  const side = compactDialogueSide();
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

  return {
    left: (left - canvas.left + 4) / scale + 6,
    right: (canvas.right - right + 4) / scale + 6,
    offsetX: dialogueOffset(side, left, right, middle, scale),
  };
}

function compactDialogueSide() {
  const panel = document.querySelector<HTMLElement>('.mobile-dialogue:not([hidden])');

  return panel && matchMedia('(orientation: landscape) and (max-height: 380px)').matches
    ? panel.dataset.dialogueSide === 'right'
      ? 'right'
      : 'left'
    : null;
}

// eslint-disable-next-line max-lines-per-function -- Gespiegelte Inhaltsränder und derselbe Figurenmaßstab bestimmen einen gemeinsamen Kameraoffset.
function dialogueOffset(
  side: 'left' | 'right' | null,
  left: number,
  right: number,
  middle: number,
  scale: number,
) {
  const actorReserve = actorFrameHeight() * 0.75;

  if (side === 'left') return Math.min(0, (right - middle - 8) / scale - actorReserve);

  if (side === 'right') return Math.max(0, (left - middle + 8) / scale + actorReserve);

  return 0;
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

  const padding = cameraMargins(scene);

  camera.setBounds(
    room.x - padding.left,
    room.y,
    room.width + padding.left + padding.right,
    room.height + portraitBottom(scene, floorY),
  );

  camera.setDeadzone();

  if (followsPixel()) {
    camera.startFollow(target, true, 1, 1, padding.offsetX, actorFollowOffset(target, floorY));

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

function cameraMargins(scene: Phaser.Scene) {
  return followsPixel() ? controlMargins(scene) : { left: 0, right: 0, offsetX: 0 };
}

/** Keep the floor actors above portrait announcements without reducing the viewport. */
// eslint-disable-next-line max-lines-per-function -- Overlayreserve und vorhandener Bodenabstand werden einmal in Weltkoordinaten umgerechnet.
function portraitBottom(scene: Phaser.Scene, floorY: number) {
  if (!followsPixel() || !matchMedia('(aspect-ratio < 1/1)').matches) return 0;
  const canvas = scene.game.canvas;
  const main = canvas.closest('main');
  const reserve = main
    ? parseFloat(getComputedStyle(main).getPropertyValue('--overlay-scene-bottom'))
    : 0;

  return Math.max(
    0,
    ((reserve || 0) * scene.scale.height) / canvas.clientHeight -
      (scene.physics.world.bounds.height - floorY),
  );
}
