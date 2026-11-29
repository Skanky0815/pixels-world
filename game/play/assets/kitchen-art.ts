import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = [
  'kitchen-plaster',
  'kitchen-stool',
  'kitchen-table',
  'kitchen-counter',
  'kitchen-wall-cabinet',
  'kitchen-wall-tiles',
  'kitchen-floor-tiles',
] as const;

export function preloadKitchenArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}

/** Scene restarts reuse the same already-loaded master textures. */
export function kitchenArtReady(scene: Phaser.Scene) {
  return KEYS.every((key) => scene.textures.exists(key));
}
