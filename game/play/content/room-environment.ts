import { worldTextureDensity } from '../assets/world-image';
import type Phaser from 'phaser';
import type { RoomDefinition } from './definitions';

// eslint-disable-next-line max-lines-per-function -- Raumgrenzen, Mustermaßstab und weltfester Ursprung teilen denselben Quelldichtevertrag.
export function drawRoomEnvironment(scene: Phaser.Scene, room: RoomDefinition, padding = 0) {
  const x = -padding;
  const width = room.width + padding * 2;

  tile(scene, 'room-plaster', x, 0, width, room.floor.y);
  tile(scene, 'room-panel', x, room.floor.y - 128, width, 128);
  tile(scene, 'room-floor', x, room.floor.y, width, room.height - room.floor.y + padding)
    .setTileScale(
      room.floor.plankWidth / 48 / worldTextureDensity(scene, 'room-floor'),
      room.floor.plankHeight / 12 / worldTextureDensity(scene, 'room-floor'),
    )
    .setTilePosition(
      x / (room.floor.plankWidth / 48 / worldTextureDensity(scene, 'room-floor')),
      0,
    );
  tile(scene, 'room-ceiling', x, 0, width, 14);
}

// eslint-disable-next-line max-lines-per-function -- Die vollständige Kachelerzeugung hält Texturmaßstab und weltfesten Musterursprung zusammen.
function tile(
  scene: Phaser.Scene,
  key: string,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  return scene.add
    .tileSprite(x, y, width, height, key)
    .setOrigin(0)
    .setTileScale(2 / worldTextureDensity(scene, key))
    .setTilePosition((x * worldTextureDensity(scene, key)) / 2, 0);
}
