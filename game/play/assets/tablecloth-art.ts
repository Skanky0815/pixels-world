import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = ['tablecloth-pattern', 'tablecloth-pile'] as const;

export function preloadTableclothArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}

/** Scene restarts reuse the same already-loaded master textures. */
export function tableclothArtReady(scene: Phaser.Scene) {
  return KEYS.every((key) => scene.textures.exists(key));
}
