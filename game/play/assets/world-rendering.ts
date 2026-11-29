import type Phaser from 'phaser';
import { installContourSmoothing } from './contour-smoothing';
import { installCharacterRendering, type RenderedFrame } from './character-rendering';
import { renderFrame } from './render-frame';
import { CHARM_ACTIONS, type CharmPose } from '../domain/charm-motion';
import type { CharmPlayback } from './character-rendering';
import { motionPreferences } from '../settings/motion';
import type { FigureMetadata } from './figure-metadata';
import { installWorldLighting, observeWorldLighting } from './world-lighting';
import { PIXEL_ANIMATIONS } from '../actors/pixel-animations';
import { drawParallaxWindow, observeParallaxWindows } from './window-view';
import outsideUrl from '../../../assets/environment/window-parallax-v1/window-outside-v1.png?url';
import baseData from '../../../assets/pixel/overhaul-pilot-v1/metadata-v1.json';
import baseUrl from '../../../assets/pixel/overhaul-pilot-v1/pixel-idle-walk-v1.png?url';
import movementData from '../../../assets/pixel/overhaul-pilot-v1/movement-metadata-v1.json';
import movementUrl from '../../../assets/pixel/overhaul-pilot-v1/movement-v1.png?url';
import interactionData from '../../../assets/pixel/overhaul-pilot-v1/interactions-metadata-v1.json';
import interactionUrl from '../../../assets/pixel/overhaul-pilot-v1/interactions-v1.png?url';
import charmData from '../../../assets/pixel/overhaul-pilot-v1/charm-metadata-v1.json';
import charmUrl from '../../../assets/pixel/overhaul-pilot-v1/charm-v1.png?url';
import saraData from '../../../assets/sara/overhaul-proportions-v2/animation-metadata-v1.json';
import saraUrl from '../../../assets/sara/overhaul-proportions-v2/sara-idle-walk-v1.png?url';
import {
  saraEndingFrame,
  saraContactGap,
  preloadSaraProduction,
  reactionClips,
} from './sara-production';

interface Pack {
  texture: string;
  url: string;
  data: FigureMetadata;
}
const packs: Record<string, Pack> = {
  base: { texture: 'overhaul-pixel-base', url: baseUrl, data: baseData },
  movement: { texture: 'overhaul-pixel-movement', url: movementUrl, data: movementData },
  interaction: {
    texture: 'overhaul-pixel-interaction',
    url: interactionUrl,
    data: interactionData,
  },
  charm: { texture: 'overhaul-pixel-charm', url: charmUrl, data: charmData },
  sara: { texture: 'overhaul-sara', url: saraUrl, data: saraData },
};

function frame(pack: Pack, index: number): RenderedFrame {
  return {
    texture: pack.texture,
    frame: index,
    scale: pack.data.displayScale,
    origin: pack.data.origin,
  };
}

function motion(action: string, elapsed: number) {
  const pack =
    Object.values(packs).find((entry) => entry !== packs.sara && entry.data.clips[action]) ??
    packs.base;
  const clip = pack.data.clips[action] ?? pack.data.clips.idle;

  return frame(pack, renderFrame(clip, elapsed));
}

// eslint-disable-next-line complexity -- Alte semantische Posen werden ausschließlich an der Darstellungsgrenze in das neue Raster übersetzt.
function legacyPixelFrame(index: number) {
  if (index >= 23) return frame(packs.interaction, index === 23 ? 9 : 10);

  if (index >= 20) return frame(packs.charm, index === 21 ? 8 : 7);

  if (index >= 15) return frame(packs.movement, index === 19 ? 10 : 6 + ((index - 15) % 4));

  if (index >= 10) return frame(packs.movement, index - 9);

  if (index >= 5) return frame(packs.base, 3 + ((index - 5) % 6));

  return frame(packs.base, index === 2 ? 2 : 0);
}

// eslint-disable-next-line max-lines-per-function, complexity -- Semantische aktive Zeit wählt die echten Charmeclips; Anfahrt und Rückweg behalten ihre bestehende Choreografie.
function charmPose(pose: CharmPose, playback?: CharmPlayback) {
  if (!playback || motionPreferences.snapshot().reduced) return legacyCharmPose(pose);
  const time = playback.elapsed;

  if (playback.phase === 'release')
    return pose.sheet === 'charm'
      ? motion('rise', time)
      : motion(pose.frame >= 5 ? 'walk' : 'idle', time);

  if (!playback.action) return motion('idle', time);
  const action = playback.action as keyof typeof CHARM_ACTIONS;
  const approach = CHARM_ACTIONS[action].approach;

  if (playback.phase === 'approach' && pose.sheet === 'pixel' && pose.frame >= 5 && pose.frame <= 9)
    return motion('walk', time);

  return motion(action, action === 'roll' ? Math.max(0, time - 700) : Math.max(0, time - approach));
}

function legacyCharmPose(pose: CharmPose) {
  if (pose.sheet === 'pixel') return legacyPixelFrame(pose.frame);
  const indices = [4, 4, 5, 6, 5, 4, 9, 17, 10, 11, 12, 11];

  return frame(packs.charm, indices[pose.frame] ?? 0);
}

function goalFrame(index: number, action?: string, elapsed = 0) {
  if (action === 'ball') return ballFrame(index, elapsed);

  if (action === 'eat' && elapsed >= 800 && elapsed < 3200)
    return motion('eat', motionPreferences.snapshot().reduced ? 0 : elapsed - 800);

  return legacyPixelFrame(index);
}

function ballFrame(index: number, elapsed: number) {
  if (index >= 5 && index <= 9) return motion('walk', elapsed);

  if (index >= 20 && index <= 22) return motion('paw', elapsed);

  return motion(index === 2 ? 'purr' : 'idle', elapsed);
}

function preload(scene: Phaser.Scene) {
  physicsFrames(scene);
  preloadSaraProduction(scene);
  scene.load.image('overhaul-outside', outsideUrl);

  for (const pack of Object.values(packs))
    scene.load.spritesheet(pack.texture, pack.url, pack.data);
}

function physicsFrames(scene: Phaser.Scene) {
  if (scene.textures.exists('pixel')) return;
  const count =
    Math.max(...Object.values(PIXEL_ANIMATIONS).flatMap((clip) => [...clip.frames])) + 1;
  const texture = scene.textures.createCanvas('pixel', 160, Math.ceil(count / 5) * 32);

  if (!texture) throw new Error('Physik-Frames konnten nicht erstellt werden');

  for (let index = 0; index < count; index++)
    texture.add(index, 0, (index % 5) * 32, Math.floor(index / 5) * 32, 32, 32);
}

function saraClips() {
  const { idle, walk } = saraData.clips;

  return {
    'sara-idle': { ...idle, repeat: -1 },
    'sara-enter': { ...walk, repeat: -1 },
    ...reactionClips(),
  };
}

// eslint-disable-next-line max-lines-per-function -- Der Produktionsvertrag verbindet bestehende Spieladapter mit den freigegebenen Master-Assets.
export function installWorldRendering(install: typeof installWorldLighting = installWorldLighting) {
  installCharacterRendering({
    decoration: drawParallaxWindow,
    windows: observeParallaxWindows,
    lighting: observeWorldLighting,
    preload,
    install: (scene, room, lamps) => {
      installContourSmoothing(scene);
      install(scene, room, lamps);
    },
    motion,
    pose: charmPose,
    goal: goalFrame,
    sara: {
      texture: packs.sara.texture,
      frameHeight: saraData.frameHeight,
      visibleHeight: saraData.idleVisibleHeight * saraData.displayScale,
      scale: saraData.displayScale,
      origin: saraData.origin,
      clips: saraClips(),
      ending: saraEndingFrame,
      contactGap: saraContactGap,
    },
  });
}
