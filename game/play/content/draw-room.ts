import { worldTextureDensity } from '../assets/world-image';
import { translateExact, onLanguageChange } from '../../shared/i18n/locale';
import type Phaser from 'phaser';
import type { RoomDefinition } from './definitions';

import { backdropPadding } from '../follow-camera-preview';
import { drawRoomEnvironment } from './room-environment';
import { drawKitchenPreview } from './kitchen-preview-art';
import { characterRendering } from '../assets/character-rendering';
import { registerSurfaceProjection } from '../assets/object-projection';
import { drawDeskMonitor } from '../assets/monitor-view';
import { drawBedroomTrim, imageDecorationBounds } from '../assets/decoration-layout';

/** Data-driven art and legacy primitives share the same room and support coordinates. */
export function drawRoom(scene: Phaser.Scene, room: RoomDefinition) {
  registerSurfaceProjection(scene, room);
  drawBackground(scene, room);

  for (const decoration of room.decorations) {
    drawBedroomTrim(scene, room, decoration);

    if (drawDeskMonitor(scene, decoration, room)) continue;

    if (characterRendering()?.decoration?.(scene, decoration, room)) continue;
    drawDecoration(scene, decoration, room.width);
  }
}

function drawBackground(scene: Phaser.Scene, room: RoomDefinition) {
  if (room.environment === 'cozy-room')
    drawRoomEnvironment(scene, room, backdropPadding(room.width));
  else if (room.environment === 'kitchen-preview')
    drawKitchenPreview(scene, room, backdropPadding(room.width));
  else if (room.environment === 'bedroom') drawBedroomBackground(scene, room);
  else if (room.id === 'study') drawStudyBackground(scene, room);
  else drawLegacyBackground(scene, room);
}

// eslint-disable-next-line max-lines-per-function -- Der bisherige Wand-/Bodenrenderer bleibt für Räume ohne Grafikthema vollständig erhalten.
function drawLegacyBackground(scene: Phaser.Scene, room: RoomDefinition) {
  const g = scene.add.graphics();

  g.fillStyle(room.wallColor).fillRect(0, 0, room.width, room.floor.y);
  g.fillStyle(room.floor.color).fillRect(0, room.floor.y, room.width, room.height - room.floor.y);

  for (let y = room.floor.y + 16; y < room.height; y += room.floor.plankHeight)
    g.fillStyle(room.floor.plankColor).fillRect(0, y, room.width, Math.min(2, room.height - y));

  for (let x = 0; x < room.width; x += room.floor.plankWidth)
    g.fillStyle(room.floor.plankColor).fillRect(
      x,
      room.floor.y + 2,
      Math.min(2, room.width - x),
      Math.min(14, room.height - room.floor.y - 2),
    );
}

// eslint-disable-next-line max-lines-per-function -- Bild-, Rechteck- und Textdekoration teilen dieselbe validierte Platzierung und Szenenlebensdauer.
function drawDecoration(
  scene: Phaser.Scene,
  decoration: RoomDefinition['decorations'][number],
  roomWidth: number,
) {
  if (decoration.kind === 'image') {
    const b = imageDecorationBounds(decoration, roomWidth);

    scene.add.image(b.x, b.y, decoration.asset).setOrigin(0).setDisplaySize(b.width, b.height);
  } else if (decoration.kind === 'rect') {
    if (decoration.supportedBy) return;
    const b = decoration.bounds;

    scene.add.graphics().fillStyle(decoration.color).fillRect(b.x, b.y, b.width, b.height);
  } else {
    const text = scene.add.text(decoration.x, decoration.y, translateExact(decoration.text), {
      fontFamily: 'monospace',
      fontSize: `${decoration.size}px`,
      color: `#${decoration.color.toString(16).padStart(6, '0')}`,
    });
    const unsubscribe = onLanguageChange(() => text.setText(translateExact(decoration.text)));

    scene.events.once('shutdown', unsubscribe);
  }
}

/** The bedroom tiles follow world coordinates through the camera padding. */
// eslint-disable-next-line max-lines-per-function -- Wand und Boden teilen Raumgrenzen und weltfesten Musterursprung.
function drawBedroomBackground(scene: Phaser.Scene, room: RoomDefinition) {
  const padding = backdropPadding(room.width);
  const x = -padding;
  const width = room.width + padding * 2;

  scene.add
    .tileSprite(x, 0, width, room.floor.y, 'bedroom-plaster')
    .setOrigin(0)
    .setTileScale(1 / worldTextureDensity(scene, 'bedroom-plaster'))
    .setTilePosition(x * worldTextureDensity(scene, 'bedroom-plaster'), 0);
  scene.add
    .tileSprite(x, room.floor.y, width, room.height - room.floor.y + padding, 'bedroom-floor')
    .setOrigin(0)
    .setTileScale(1 / worldTextureDensity(scene, 'bedroom-floor'))
    .setTilePosition(x * worldTextureDensity(scene, 'bedroom-floor'), 0);
}

// eslint-disable-next-line max-lines-per-function -- Study keeps its authored geometry while sharing the newly drawn material density contract.
function drawStudyBackground(scene: Phaser.Scene, room: RoomDefinition) {
  const padding = backdropPadding(room.width);
  const x = -padding;
  const width = room.width + padding * 2;

  scene.add
    .tileSprite(x, 0, width, room.floor.y, 'study-plaster')
    .setOrigin(0)
    .setTileScale(1 / worldTextureDensity(scene, 'study-plaster'))
    .setTilePosition(x * worldTextureDensity(scene, 'study-plaster'), 0);
  scene.add
    .tileSprite(x, room.floor.y, width, room.height - room.floor.y + padding, 'bedroom-floor')
    .setOrigin(0)
    .setTileScale(1 / worldTextureDensity(scene, 'bedroom-floor'))
    .setTilePosition(x * worldTextureDensity(scene, 'bedroom-floor'), 0);
}
