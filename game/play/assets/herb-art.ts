import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = [
  'herb-basil-intact',
  'herb-basil-bitten',
  'herb-parsley-intact',
  'herb-parsley-bitten',
  'herb-mint-intact',
  'herb-mint-bitten',
] as const;

export function preloadHerbArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}

/** Scene restarts reuse the same already-loaded master textures. */
export function herbArtReady(scene: Phaser.Scene) {
  return KEYS.every((key) => scene.textures.exists(key));
}
