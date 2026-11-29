import type Phaser from 'phaser';
import type { RoomDefinition } from '../content/definitions';

type Decoration = RoomDefinition['decorations'][number];
type ImageDecoration = Extract<Decoration, { kind: 'image' }>;

export function imageDecorationBounds(decoration: ImageDecoration, roomWidth: number) {
  const b = decoration.bounds;
  const scale = ['room-door', 'bedroom-door'].includes(decoration.asset) ? 1.25 : 1;

  return {
    x: b.x - (b.x > roomWidth / 2 ? b.width * (scale - 1) : 0),
    y: b.y - b.height * (scale - 1),
    width: b.width * scale,
    height: b.height * scale,
  };
}

// eslint-disable-next-line max-lines-per-function -- Weiße Außenleisten folgen genau denselben tatsächlichen Bildmaßen wie Tür bzw. Fenster.
export function drawBedroomTrim(scene: Phaser.Scene, room: RoomDefinition, decoration: Decoration) {
  if (room.id !== 'bedroom' || decoration.kind !== 'image') return;

  if (!['bedroom-door', 'bedroom-window'].includes(decoration.asset)) return;
  const b = imageDecorationBounds(decoration, room.width);
  const trim = scene.add.graphics().fillStyle(0xf4f1e7);

  trim.fillRect(b.x - 6, b.y - 6, b.width + 12, 6);
  trim.fillRect(b.x - 6, b.y, 6, b.height);
  trim.fillRect(b.x + b.width, b.y, 6, b.height);

  if (decoration.asset === 'bedroom-window')
    trim.fillRect(b.x - 10, b.y + b.height, b.width + 20, 6);
}
