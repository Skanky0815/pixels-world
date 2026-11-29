import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = ['catgrass-intact', 'catgrass-bitten', 'catgrass-soil'] as const;

export function preloadCatgrassArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
