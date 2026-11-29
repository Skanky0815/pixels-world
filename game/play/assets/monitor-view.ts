import type Phaser from 'phaser';
import type { RoomDefinition } from '../content/definitions';
import { WORLD_ART } from './world-art-data';

type Decoration = RoomDefinition['decorations'][number];
type ImageDecoration = Extract<Decoration, { kind: 'image' }>;
const KEY = 'study-monitor';
const SCREEN = 'desk-monitor-screen-stand';
const KEYBOARD = 'desk-monitor-keyboard';

function monitorLayout(room: RoomDefinition, entry: ImageDecoration) {
  const desk = room.platforms.find((platform) => platform.id === 'study-desk');
  const deskY = desk?.bounds.y ?? entry.bounds.y + entry.bounds.height;
  const scale = entry.bounds.width / WORLD_ART[KEY].logicalWidth;

  return { x: entry.bounds.x, y: deskY + 12 - 80 * scale, scale, deskY };
}

function addFrame(texture: Phaser.Textures.Texture, name: string, y: number, height: number) {
  if (texture.has(name)) return;
  const { density, logicalWidth } = WORLD_ART[KEY];

  texture
    .add(name, 0, 0, y * density, logicalWidth * density, height * density)
    ?.setTrim(logicalWidth, height, 0, 0, logicalWidth, height);
}

function monitorFrames(scene: Phaser.Scene) {
  const texture = scene.textures.get(KEY);

  addFrame(texture, SCREEN, 0, 80);
  addFrame(texture, KEYBOARD, 80, 16);
}

function drawPart(scene: Phaser.Scene, frame: string, x: number, y: number, scale: number) {
  scene.add.image(x, y, KEY, frame).setOrigin(0).setScale(scale).setDepth(0.5);
}

/** One source texture, two logical frames: stand and keyboard rest on the visible desktop. */
export function drawDeskMonitor(scene: Phaser.Scene, decoration: Decoration, room: RoomDefinition) {
  if (decoration.kind !== 'image' || decoration.asset !== KEY) return false;
  const { x, y, scale, deskY } = monitorLayout(room, decoration);

  monitorFrames(scene);
  drawPart(scene, SCREEN, x, y, scale);
  drawPart(scene, KEYBOARD, x, deskY + 14 - 16 * scale, scale);

  return true;
}

/** Visible screen inside its bezel; shared with the light source to prevent positional drift. */
export function monitorLightBounds(room: RoomDefinition, entry: Decoration) {
  if (entry.kind !== 'image' || entry.asset !== KEY) return undefined;
  const { x, y, scale } = monitorLayout(room, entry);

  return { x: x + 3 * scale, y: y + 3 * scale, width: 104 * scale, height: 57 * scale };
}
