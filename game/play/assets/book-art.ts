import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = ['books-stacked', 'books-upright', 'books-fallen'] as const;

export function preloadBookArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
