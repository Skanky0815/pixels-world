import type Phaser from 'phaser';
import type { RoomDefinition } from '../content/definitions';
import { characterRendering } from './character-rendering';
import { floorActorY } from './floor-projection';
import { projectedSurfaces } from './furniture-projection';

const surfaces = new WeakMap<Phaser.Scene, ReturnType<typeof projectedSurfaces>>();

export function registerSurfaceProjection(scene: Phaser.Scene, room: RoomDefinition) {
  surfaces.set(scene, projectedSurfaces(room));
}

// eslint-disable-next-line max-lines-per-function -- Eine weiche Nachbarschaft hält Auflagenwechsel und echte Fallbewegung ohne Bildsprung zusammen.
export function surfaceDepth(scene: Phaser.Scene, x: number, bottom: number, floorY: number) {
  if (!characterRendering()) return 0;
  let depth = floorActorY(bottom, floorY) - bottom;

  for (const plane of surfaces.get(scene) ?? []) {
    const vertical = Math.max(0, 1 - Math.abs(bottom - plane.y) / 24);
    const horizontal = Math.max(
      0,
      Math.min(1, (x - plane.x + 24) / 24, (plane.x + plane.width + 24 - x) / 24),
    );
    const weight = vertical * vertical * (3 - 2 * vertical) * horizontal;

    depth = Math.max(depth, plane.depth * weight);
  }

  return depth;
}

/** Transform only the drawing layer; its logical parent retains model and impact coordinates. */
function placeLayer(
  layer: Phaser.GameObjects.Container,
  parent: Phaser.GameObjects.Container | null,
  depth: number,
) {
  if (!parent) return layer.setPosition(0, depth);
  const matrix = parent.getWorldTransformMatrix();
  const determinant = matrix.a * matrix.d - matrix.b * matrix.c;

  return layer.setPosition((-matrix.c * depth) / determinant, (matrix.a * depth) / determinant);
}

// eslint-disable-next-line max-lines-per-function -- Kinder werden einmal abgetrennt; Modellroot, Lebenszyklus und tatsächlicher Projektionsversatz bleiben gemeinsam erhalten.
export function projectChildren(root: Phaser.GameObjects.Container, offset: () => number) {
  if (!characterRendering()) return () => 0;
  const scene = root.scene;
  const children = [...root.list];
  const layer = scene.add.container();
  let applied = 0;

  root.removeAll(false);
  layer.add(children);
  root.add(layer);
  const update = () => {
    applied = offset();
    placeLayer(layer, root, applied);
  };

  update();
  scene.events.on('prerender', update);
  root.once('destroy', () => scene.events.off('prerender', update));

  return () => applied;
}

// eslint-disable-next-line max-lines-per-function -- Ein Bild behält seine logischen Koordinaten; nur eine körperlose Elternschicht erhält den Welt-Y-Versatz.
export function projectImage(
  image:
    | Phaser.GameObjects.Image
    | Phaser.GameObjects.Container
    | Phaser.GameObjects.TileSprite
    | Phaser.GameObjects.Text,
  offset: () => number,
) {
  if (!characterRendering()) return () => 0;
  const scene = image.scene;
  const parent = image.parentContainer;
  const index = parent?.getIndex(image) ?? 0;
  const layer = scene.add.container().setDepth(image.depth);
  let applied = 0;

  if (parent) {
    parent.remove(image);
    parent.addAt(layer, index);
  }

  layer.add(image);
  const update = () => {
    applied = offset();
    placeLayer(layer, parent, applied);
  };

  update();
  scene.events.on('prerender', update);
  image.once('destroy', () => {
    scene.events.off('prerender', update);
    scene.events.once('postupdate', () => {
      if (layer.scene) layer.destroy();
    });
  });

  return () => applied;
}

// eslint-disable-next-line max-lines-per-function -- Der echte Arcade-Körper bleibt unangetastet; ein reines Bild folgt allen sichtbaren Komponenten.
export function projectPhysicsImage(source: Phaser.Physics.Arcade.Image, offset: () => number) {
  if (!characterRendering()) return null;
  const scene = source.scene;
  const view = scene.add.image(source.x, source.y, source.texture.key, source.frame.name);

  view.setAlpha(source.alpha);
  source.setAlpha(0);
  // eslint-disable-next-line max-lines-per-function -- Alle sichtbaren Bildkomponenten wechseln atomar, ohne den Körper anzufassen.
  const update = () => {
    view
      .setTexture(source.texture.key, source.frame.name)
      .setOrigin(source.originX, source.originY)
      .setScale(source.scaleX, source.scaleY)
      .setPosition(source.x, source.y + offset())
      .setRotation(source.rotation)
      .setFlip(source.flipX, source.flipY)
      .setTint(
        source.tintTopLeft,
        source.tintTopRight,
        source.tintBottomLeft,
        source.tintBottomRight,
      )
      .setVisible(source.visible)
      .setDepth(source.depth);
    view.cameraFilter = source.cameraFilter;
  };

  update();
  scene.events.on('prerender', update);
  source.once('destroy', () => {
    scene.events.off('prerender', update);
    view.destroy();
  });

  return view;
}
