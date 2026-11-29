import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = ['couch-cozy', 'couch-worn', 'couch-scratch'] as const;

export function preloadCouchArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
