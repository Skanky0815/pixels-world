import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = ['picture-pixel', 'picture-berlin', 'picture-cozy'] as const;

export function preloadPictureArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
