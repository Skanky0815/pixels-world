import type Phaser from 'phaser';
import type { CharmPose } from '../domain/charm-motion';
import type { EndingPose } from '../domain/ending-presentation';

export interface CharmPlayback {
  action: string | null;
  elapsed: number;
  phase: string;
}
import type { RoomDefinition } from '../content/definitions';

export interface RenderedFrame {
  texture: string;
  frame: number;
  scale: number;
  origin: { x: number; y: number };
}

export interface CharacterRendering {
  lighting?(
    scene: Phaser.Scene,
  ): Readonly<{ time: number; automatic: boolean; mode: string; ceiling?: number }> | null;
  windows?(scene: Phaser.Scene): readonly WindowRendering[];
  decoration?(
    scene: Phaser.Scene,
    decoration: RoomDefinition['decorations'][number],
    room: RoomDefinition,
  ): boolean;
  preload(scene: Phaser.Scene): void;
  install(scene: Phaser.Scene, room: RoomDefinition, lamps: () => readonly LampLight[]): void;
  motion(action: string, elapsed: number): RenderedFrame;
  pose(pose: CharmPose, playback?: CharmPlayback): RenderedFrame;
  goal(frame: number, action?: string, elapsed?: number): RenderedFrame;
  sara: {
    texture: string;
    frameHeight: number;
    visibleHeight: number;
    scale: number;
    origin: { x: number; y: number };
    clips: Record<
      string,
      {
        texture?: string;
        origin?: { x: number; y: number };
        scale?: number;
        frames: readonly number[];
        frameRate: number;
        repeat: number;
      }
    >;
    switch?(progress: number): RenderedFrame;
    ending(pose: EndingPose): RenderedFrame;
    contactGap(pose: EndingPose): number;
  };
}

export interface WindowRendering {
  readonly frameX: number;
  readonly frameY: number;
  readonly offsetX: number;
  readonly offsetY: number;
}

export interface LampLight {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly visualX?: number;
  readonly visualY?: number;
  readonly bodyHeight: number;
  readonly angle: number;
  readonly state: string;
}

let rendering: CharacterRendering | null = null;

/** Installed once before Phaser boots; physics and domain state never depend on this profile. */
export function installCharacterRendering(profile: CharacterRendering) {
  rendering = profile;
}

export function characterRendering() {
  return rendering;
}

/** World effects sit below dialogue/minigame UI but above every visible world actor. */
export function worldPresentationDepth(depth: number) {
  return rendering ? Math.min(depth, 13) : depth;
}

// eslint-disable-next-line max-lines-per-function -- Texturauflösung, Fußanker und sichtbare Transformation werden atomar angewendet, ohne den Physikkörper anzufassen.
export function applyRenderedFrame(
  sprite: Phaser.GameObjects.Sprite,
  frame: RenderedFrame,
  x: number,
  bottom: number,
  flipX: boolean,
  stretch = 1,
) {
  sprite
    .stop()
    .setTexture(frame.texture, frame.frame)
    .setOrigin(frame.origin.x, frame.origin.y)
    .setScale(frame.scale, frame.scale * stretch)
    .setPosition(x, bottom)
    .setFlipX(flipX);
}
