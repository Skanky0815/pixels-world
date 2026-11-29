import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

const KEYS = [
  'room-plaster',
  'room-panel',
  'room-floor',
  'room-ceiling',
  'room-window',
  'room-picture',
  'room-door',
  'room-rug',
] as const;

export function preloadRoomArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
