import type Phaser from 'phaser';
import { WORLD_ART } from './world-art-data';

/** Fine physical pixels keep the previous intrinsic dimensions used by objects and physics. */
export function preloadWorldImage(scene: Phaser.Scene, key: string) {
  const art = WORLD_ART[key];

  if (!art) throw new Error(`Missing production world image: ${key}`);

  if (scene.textures.exists(key)) return;
  scene.load.once(`filecomplete-image-${key}`, () => logicalFrame(scene, key));
  scene.load.image(key, art.url);
}

function logicalFrame(scene: Phaser.Scene, key: string) {
  const art = WORLD_ART[key];
  const texture = scene.textures.get(key);

  texture.source[0].resolution = art.density;
  texture
    .get()
    .setTrim(art.logicalWidth, art.logicalHeight, 0, 0, art.logicalWidth, art.logicalHeight);
}

/** Canvas TileSprite repeats physical source pixels and needs the inverse density explicitly. */
export function worldTextureDensity(scene: Phaser.Scene, key: string) {
  return scene.textures.get(key).source[0].resolution;
}
