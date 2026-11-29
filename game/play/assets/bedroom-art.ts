import type Phaser from 'phaser';
import { preloadWorldImage } from './world-image';

export const LAMP_PROFILE = {
  width: 28,
  height: 38,
  mass: 1,
  breakSpeed: 180,
  breakPower: 260,
  texture: 'bedroom-lamp',
  shardTexture: 'vase-shard-gold',
} as const;

const KEYS = [
  'bedroom-curtain',
  'bedroom-curtain-tear',
  'sleep-pad',
  'bedroom-spiderplant-intact',
  'bedroom-spiderplant-bitten',
  'bedroom-lamp',
  'bedroom-runner',
  'bedroom-bed',
  'bedroom-nightstand',
  'bedroom-wardrobe',
  'bedroom-door',
  'bedroom-window',
  'bedroom-plaster',
  'bedroom-floor',
  'bedroom-laundry-folded',
  'bedroom-laundry-rumpled',
  'bedroom-laundry-spilled',
  'bedroom-basket-upright',
  'bedroom-basket-spilled',
] as const;

export function preloadBedroomArt(scene: Phaser.Scene) {
  for (const key of KEYS) preloadWorldImage(scene, key);
}
