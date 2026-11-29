import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

export const FAVORITE_BALL_TEXTURE = 'favorite-ball';

const KEYS = ['favorite-ball'] as const;

export function preloadFavoriteBallArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
