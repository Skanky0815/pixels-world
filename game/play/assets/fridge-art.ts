import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = ['fridge-upright', 'fridge-open', 'fridge-ajar'] as const;

export function preloadFridgeArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}

/** Scene restarts reuse the same already-loaded master textures. */
export function fridgeArtReady(scene: Phaser.Scene) {
  return KEYS.every((key) => scene.textures.exists(key));
}
