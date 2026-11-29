import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = ['hairball'] as const;

export function preloadCarpetArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
