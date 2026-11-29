import type Phaser from 'phaser';
import type { EndingPose } from '../domain/ending-presentation';
import type { RenderedFrame } from './character-rendering';
import data from '../../../assets/sara/unified-v1/metadata-v1.json';
import reactions from '../../../assets/sara/unified-v1/sara-reactions-v1.png?url';
import contacts from '../../../assets/sara/unified-v1/sara-contacts-v1.png?url';
import actions from '../../../assets/sara/unified-v1/sara-actions-v1.png?url';

export function preloadSaraProduction(scene: Phaser.Scene) {
  scene.load.spritesheet('sara-reactions-v2', reactions, data.sets['reactions-0']);
  scene.load.spritesheet('sara-ending-0-v2', contacts, data.sets['contacts-0']);
  scene.load.spritesheet('sara-switch-v1', actions, data.sets['actions-0']);
}

const reactionGeometry = {
  texture: 'sara-reactions-v2',
  origin: data.base.origin,
  scale: data.base.displayScale,
  repeat: 0,
};

// eslint-disable-next-line max-lines-per-function -- Alle Reaktionen teilen den neuen Master, dieselbe Geometrie und ihre echte aktive Zeit.
export function reactionClips() {
  return Object.fromEntries(
    ['calm', 'annoyed', 'angry'].map((name) => [
      `sara-react-${name}`,
      {
        ...reactionGeometry,
        frameRate: data.clips[name as 'calm'].frameRate,
        frames: data.clips[name as 'calm'].frames,
      },
    ]),
  );
}

const contactFrames: Record<'head' | 'belly', Record<number, number>> = {
  head: { 6: 0, 7: 1, 8: 2, 9: 3, 16: 4, 17: 5, 18: 6, 11: 7 },
  belly: { 0: 8, 1: 9, 2: 10, 3: 11, 6: 12, 7: 13, 8: 14, 5: 15 },
};
const sulkFrames: Record<number, number> = { 12: 0, 16: 1, 17: 2, 18: 3, 14: 4, 15: 5 };

function rendered(texture: string, frame: number): RenderedFrame {
  return { texture, frame, scale: data.base.displayScale, origin: data.base.origin };
}

export function saraEndingFrame(pose: EndingPose): RenderedFrame {
  if (pose.kind === 'sulk') return rendered('sara-switch-v1', sulkFrames[pose.frame] ?? 5);

  return rendered(
    'sara-ending-0-v2',
    contactFrames[pose.kind][pose.frame] ?? data.contacts[pose.kind].restingFrame,
  );
}

export function saraContactGap(pose: EndingPose) {
  return pose.kind === 'sulk' ? pose.gap : data.contacts[pose.kind].gap;
}

export function saraSwitchFrame(progress: number): RenderedFrame {
  const frames = data.clips.switch.frames;
  const index = Math.max(0, Math.min(frames.length - 1, Math.floor(progress * frames.length)));

  return rendered('sara-switch-v1', frames[index]);
}
