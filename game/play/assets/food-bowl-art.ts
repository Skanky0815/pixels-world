import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

export const FOOD_BOWL_TEXTURE = 'food-bowl';

const KEYS = ['food-bowl'] as const;

export function preloadFoodBowlArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
