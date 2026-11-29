import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = [
  'vase-terracotta',
  'vase-blue',
  'vase-gold',
  'vase-mellow',
  'vase-shard-terracotta',
  'vase-shard-blue',
  'vase-shard-gold',
] as const;

export function preloadVaseArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
