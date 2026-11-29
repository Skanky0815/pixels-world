import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = ['curtain-rust', 'curtain-tear'] as const;

export function preloadCurtainArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
