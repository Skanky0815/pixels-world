import type Phaser from 'phaser';
import type { Bounds } from '../interactions/contracts';
import type { FurnitureAppearance } from '../content/definitions';
import { furnitureProjection } from '../assets/furniture-projection';
import { drawBookcaseSlices } from '../assets/furniture-slices';

export function isStudyFurniture(appearance: FurnitureAppearance) {
  return ['study-desk', 'study-chair', 'study-bookcase', 'study-bookcase-board'].includes(
    appearance,
  );
}

/** Visual depth is projected from the unchanged seat and shelf collision anchors. */
// eslint-disable-next-line max-lines-per-function -- Spezialfall Regal erhält seine drei Auflagen; übrige Möbel teilen die Projektionsgeometrie.
export function drawStudyFurniture(
  scene: Phaser.Scene,
  b: Bounds,
  floorY: number,
  appearance: FurnitureAppearance,
) {
  const projection = furnitureProjection(appearance, b, floorY);

  if (appearance === 'study-bookcase')
    return drawBookcaseSlices(scene, b.width, projection.height).setX(-b.width / 2);
  const board = appearance === 'study-bookcase-board';

  return scene.add
    .image(-b.width / 2 + projection.x, board ? 0 : projection.y, appearance)
    .setOrigin(0)
    .setDisplaySize(projection.width, board ? b.height : projection.height);
}
