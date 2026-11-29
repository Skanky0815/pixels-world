import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = [
  'study-paper',
  'study-paper-fallen',
  'study-pen-cup',
  'study-pen-cup-spilled',
  'picture-poster-space',
  'picture-poster-arcade',
  'study-desk',
  'study-chair',
  'study-bookcase',
  'study-bookcase-board',
  'study-monitor',
  'study-plaster',
] as const;

export function preloadStudyArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
