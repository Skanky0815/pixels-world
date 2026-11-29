import { drawStudyFurniture, isStudyFurniture } from './study-furniture-art';
import { drawBedroomFurniture, isBedroomFurniture } from './bedroom-furniture-art';
import type Phaser from 'phaser';
import type { Bounds } from '../interactions/contracts';
import type { FurnitureAppearance } from '../content/definitions';
import type { ShelfStability } from '../domain/shelf-stability';
import { furnitureProjection } from '../assets/furniture-projection';

/** The shared stable support anchors the matching exported furniture sprite. */
export class StaticFurnitureArt {
  readonly root: Phaser.GameObjects.Container;
  readonly boardHeight: number;
  readonly debrisBoardHeight: number;
  readonly debrisBottom: number;

  // eslint-disable-next-line max-lines-per-function -- Bildanker, volle Möbelhöhe und Kollisionsstärke stammen gemeinsam aus der Raumgeometrie.
  constructor(scene: Phaser.Scene, b: Bounds, floorY: number, appearance: FurnitureAppearance) {
    this.root = scene.add.container(b.x + b.width / 2, b.y);
    this.boardHeight = b.height;
    this.debrisBoardHeight = b.height;
    this.debrisBottom = floorY - b.y;

    if (isStudyFurniture(appearance)) {
      this.root.add(drawStudyFurniture(scene, b, floorY, appearance));

      return;
    }

    if (isBedroomFurniture(appearance)) {
      this.root.add(drawBedroomFurniture(scene, b, floorY, appearance));

      return;
    }

    const projection = furnitureProjection(appearance, b, floorY);

    this.root.add(
      scene.add
        .image(-b.width / 2 + projection.x, projection.y, `kitchen-${appearance}`)
        .setOrigin(0)
        .setDisplaySize(projection.width, projection.height),
    );
  }

  render(state: ReturnType<ShelfStability['snapshot']>) {
    this.root.setVisible(state.state !== 'collapsed');
  }
}
