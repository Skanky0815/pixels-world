import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = ['dish-cup', 'dish-plate', 'dish-shard'] as const;

export function preloadDishArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
