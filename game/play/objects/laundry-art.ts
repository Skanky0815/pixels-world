import type Phaser from 'phaser';
import { characterRendering } from '../assets/character-rendering';
import { spillContactInset } from '../assets/spill-contact';
import { laundryScale, type LaundryAppearance } from '../interactions/laundry';

/** State sprites share the physical bottom anchor, including spilled clothes. */
export class LaundryArt {
  readonly root: Phaser.GameObjects.Container;
  private readonly image: Phaser.GameObjects.Image;

  // eslint-disable-next-line max-lines-per-function -- Bild, Maßstab und Container teilen denselben physischen Bodenanker.
  constructor(
    scene: Phaser.Scene,
    private readonly appearance: LaundryAppearance,
  ) {
    this.image = scene.add
      .image(0, 0, 'bedroom-laundry-folded')
      .setOrigin(0.5, 1)
      .setScale(laundryScale(appearance));
    this.root = scene.add
      .container(0, 0, [this.image])
      .setDepth(appearance === 'basket' ? 0.75 : 2);
  }

  /** Only an actual occupant is occluded by the basket's front wall. */
  presentOccupant(inside: boolean) {
    if (this.appearance === 'basket') this.root.setDepth(inside ? 2 : 0.75);
  }

  get visualWidth() {
    return this.image.displayWidth;
  }

  get visualY() {
    return this.image.getWorldTransformMatrix().ty;
  }

  // eslint-disable-next-line max-lines-per-function -- Zustandsbild, Auflage und fahrtsynchrone Korbneigung werden gemeinsam aktualisiert.
  render(
    stage: number,
    wobble: number,
    reduced: boolean,
    movement?: { delta: number; velocityX: number },
  ) {
    const state =
      this.appearance === 'basket'
        ? `basket-${stage === 2 ? 'spilled' : 'upright'}`
        : `laundry-${['folded', 'rumpled', 'spilled'][stage]}`;

    this.image
      .setTexture(`bedroom-${state}`)
      .setY(characterRendering() ? spillContactInset(`bedroom-${state}`) : 0);

    if (this.appearance === 'basket') this.roll(stage, wobble, reduced, movement);
    else
      this.root.setAngle(stage === 2 || reduced ? 0 : stage === 1 ? 12 : Math.sin(wobble * 12) * 3);
  }

  // eslint-disable-next-line max-lines-per-function -- Tatsächliche Fahrt, Richtungswechsel und Neigung teilen dieselbe pausierbare Zeit statt sprunghafter Zustandswinkel.
  private roll(
    stage: number,
    progress: number,
    reduced: boolean,
    movement?: { delta: number; velocityX: number },
  ) {
    if (stage === 2 || reduced || !movement) return this.root.setAngle(0);
    const speed = Math.max(-1, Math.min(1, movement.velocityX / 110));
    const target = speed * (Math.sin(this.root.x / 12) * 2 + (stage === 1 ? progress * 8 : 0));
    const amount = 1 - Math.exp(-Math.max(0, movement.delta) / 80);

    this.root.setAngle(this.root.angle + (target - this.root.angle) * amount);
  }
}
