import { homecomingSwitch } from '../content/homecoming-layout';
import type Phaser from 'phaser';
import type { RoomDefinition } from '../content/definitions';

/** Decorative ceiling fixture; it has no body, damage stage or impact contacts. */
export function drawCeilingLight(scene: Phaser.Scene, room: RoomDefinition) {
  const x = room.width * 0.48;
  const fixture = scene.add.graphics().setDepth(5);

  drawShade(fixture, x);
  fixture.fillStyle(0xb5a088);
  fixture.fillEllipse(x, 48, 64, 10);
  fixture.fillStyle(0xe8d7b5);
  fixture.fillEllipse(x, 48, 48, 5);
}

// eslint-disable-next-line max-lines-per-function -- Kabel, gestufter Schirm und warme Unterkante bilden eine kleine feste Deckenleuchte.
function drawShade(graphics: Phaser.GameObjects.Graphics, x: number) {
  graphics.fillStyle(0x4a4141);
  graphics.fillRect(x - 2, 0, 4, 23);
  graphics.fillStyle(0x76665b);
  graphics.fillRoundedRect(x - 13, 0, 26, 6, 2);
  graphics.fillStyle(0x4c4140);
  graphics.fillPoints(
    [
      { x: x - 16, y: 21 },
      { x: x + 16, y: 21 },
      { x: x + 34, y: 48 },
      { x: x - 34, y: 48 },
    ],
    true,
  );
  graphics.fillStyle(0xc5b49b);
  graphics.fillPoints(
    [
      { x: x - 14, y: 23 },
      { x: x + 14, y: 23 },
      { x: x + 31, y: 45 },
      { x: x - 31, y: 45 },
    ],
    true,
  );
  graphics.fillStyle(0xe3d5bb, 0.65);
  graphics.fillPoints(
    [
      { x: x - 11, y: 25 },
      { x: x - 5, y: 25 },
      { x: x - 13, y: 43 },
      { x: x - 27, y: 43 },
    ],
    true,
  );
}

// eslint-disable-next-line max-lines-per-function -- Warmer Raumanteil und lokaler Lichtkegel werden in dieselbe erweiterte Weltmaske gemischt.
export function paintCeilingLight(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  amount: number,
  padding: number,
) {
  if (amount <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = `rgba(255,218,165,${amount * 0.28})`;
  ctx.fillRect(-padding, 0, room.width + padding * 2, room.height + padding);
  const x = room.width * 0.48;
  const gradient = ctx.createRadialGradient(x, 50, 15, x, 50, room.width * 0.7);

  gradient.addColorStop(0, `rgba(255,225,180,${amount * 0.65})`);
  gradient.addColorStop(1, 'rgba(255,225,180,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(-padding, 0, room.width + padding * 2, room.height + padding);
  ctx.restore();
}

/** The plate sits beside the door jamb at Sara's fingertip height, mirrored for left entry. */
// eslint-disable-next-line max-lines-per-function -- Schaltergeometrie und die gemeinsame Türplatzierung werden als eine Dekoration angelegt.
export function drawWallSwitch(scene: Phaser.Scene, room: RoomDefinition) {
  const { x, width } = homecomingSwitch(
    room.width,
    room.homecomingSide,
    room.environment === 'cozy-room',
  );
  const y = room.floor.y + 18 - 169;

  scene.add.rectangle(x + 1, y + 2, width + 1, 23, 0x30292c).setDepth(0.25);
  scene.add.rectangle(x, y, width, 22, 0xd9d3c6).setStrokeStyle(1, 0x958b7e).setDepth(0.25);

  return scene.add
    .rectangle(x, y, width - 7, 13, 0xf1eadb)
    .setStrokeStyle(1, 0xb5aa99)
    .setDepth(0.25);
}
