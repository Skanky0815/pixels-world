import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = ['food-bag-intact', 'food-bag-spilled'] as const;

export function preloadFoodBagArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
