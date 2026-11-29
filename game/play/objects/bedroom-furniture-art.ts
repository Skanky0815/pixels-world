import type Phaser from 'phaser';
import type { Bounds } from '../interactions/contracts';
import type { FurnitureAppearance } from '../content/definitions';
import { furnitureProjection } from '../assets/furniture-projection';

export function isBedroomFurniture(appearance: FurnitureAppearance) {
  return ['bed', 'nightstand', 'wardrobe'].includes(appearance);
}

/** Artwork keeps the approved physical support and floor anchors. */
// eslint-disable-next-line max-lines-per-function -- Bildanker und Ausgabemaße bleiben zusammen an die reale Auflage gebunden.
export function drawBedroomFurniture(
  scene: Phaser.Scene,
  b: Bounds,
  floorY: number,
  appearance: FurnitureAppearance,
) {
  const projection = furnitureProjection(appearance, b, floorY);

  return scene.add
    .image(-b.width / 2 + projection.x, projection.y, `bedroom-${appearance}`)
    .setOrigin(0)
    .setDisplaySize(projection.width, projection.height);
}
