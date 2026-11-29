import type Phaser from 'phaser';
import { WORLD_ART } from './world-art-data';

const KEY = 'study-bookcase';

function bookcaseFrame(scene: Phaser.Scene, name: string, y: number, height: number) {
  const texture = scene.textures.get(KEY);
  const { logicalWidth, density } = WORLD_ART[KEY];

  if (!texture.has(name))
    texture
      .add(name, 0, 0, y * density, logicalWidth * density, height * density)
      ?.setTrim(logicalWidth, height, 0, 0, logicalWidth, height);

  return name;
}

/** Only the feet extend: the three existing shelf tops remain at their physical heights. */
// eslint-disable-next-line max-lines-per-function -- Zwei Quellbereiche bilden gemeinsam ein Regal; nur der untere Bereich erhält zusätzliche Fußtiefe.
export function drawBookcaseSlices(scene: Phaser.Scene, width: number, height: number) {
  const upper = bookcaseFrame(scene, 'bookcase-fixed-boards', 0, 224);
  const feet = bookcaseFrame(scene, 'bookcase-perspective-feet', 224, 94);

  return scene.add.container(0, 0, [
    scene.add.image(0, 0, KEY, upper).setOrigin(0).setDisplaySize(width, 224),
    scene.add
      .image(0, 224, KEY, feet)
      .setOrigin(0)
      .setDisplaySize(width, height - 224),
  ]);
}
