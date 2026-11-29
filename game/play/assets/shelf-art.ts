import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = ['shelf-left', 'shelf-center', 'shelf-right', 'shelf-break', 'shelf-bracket'] as const;

export function preloadShelfArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
