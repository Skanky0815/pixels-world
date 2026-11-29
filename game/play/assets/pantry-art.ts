import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = [
  'pantry-jar',
  'pantry-tin',
  'pantry-jar-broken',
  'pantry-tin-opened',
  'pantry-glass-shard',
] as const;

export function preloadPantryArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}

/** Scene restarts reuse the same already-loaded master textures. */
export function pantryArtReady(scene: Phaser.Scene) {
  return KEYS.every((key) => scene.textures.exists(key));
}
