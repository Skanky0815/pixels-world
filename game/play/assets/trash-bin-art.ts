import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = ['trash-bin-intact', 'trash-bin-spilled'] as const;

export function preloadTrashBinArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}

/** Scene restarts reuse the same already-loaded master textures. */
export function trashBinArtReady(scene: Phaser.Scene) {
  return KEYS.every((key) => scene.textures.exists(key));
}
