import type Phaser from 'phaser';
import type { EndingPose } from '../domain/ending-presentation';
import type { RenderedFrame } from './character-rendering';
import data from '../../../assets/sara/inbetweens-v1/metadata-v1.json';
import switchData from '../../../assets/sara/switch-v1/metadata-v1.json';
import switchUrl from '../../../assets/sara/switch-v1/sara-switch-v1.png?url';
import reactions from '../../../assets/sara/inbetweens-v1/sara-reactions-v2.png?url';
import ending0 from '../../../assets/sara/inbetweens-v1/sara-endings-0-v2.png?url';
import ending1 from '../../../assets/sara/inbetweens-v1/sara-endings-1-v2.png?url';

export function preloadSaraProduction(scene: Phaser.Scene) {
  scene.load.spritesheet('sara-switch-v1', switchUrl, switchData);
  scene.load.spritesheet('sara-reactions-v2', reactions, data.sets['reactions-0']);
  scene.load.spritesheet('sara-ending-0-v2', ending0, data.sets['endings-0']);
  scene.load.spritesheet('sara-ending-1-v2', ending1, data.sets['endings-1']);
}

const reactionGeometry = {
  texture: 'sara-reactions-v2',
  origin: data.sets['reactions-0'].origin,
  scale: data.sets['reactions-0'].displayScale,
  frameRate: 3,
  repeat: 0,
};

// eslint-disable-next-line max-lines-per-function -- Die vollständigen Reaktionsclips behalten ihre jeweils aktive Geschwindigkeit und gemeinsame Geometrie.
export function reactionClips() {
  return Object.fromEntries(
    ['calm', 'annoyed', 'angry'].map((name) => [
      `sara-react-${name}`,
      {
        ...reactionGeometry,
        frames: data.clips[name as 'calm'].frames,
        frameRate: data.clips[name as 'calm'].frameRate,
      },
    ]),
  );
}

function rendered(
  texture: string,
  frame: number,
  set: (typeof data.sets)['endings-0'],
): RenderedFrame {
  return { texture, frame, scale: set.displayScale, origin: set.origin };
}

type SetName = keyof typeof data.sets;
const endingTextures: Record<SetName, string> = {
  'reactions-0': 'sara-reactions-v2',
  'endings-0': 'sara-ending-0-v2',
  'endings-1': 'sara-ending-1-v2',
};
const endingSources: Record<EndingPose['kind'], Record<number, readonly [SetName, number]>> = {
  head: {
    6: ['endings-0', 0],
    7: ['endings-0', 1],
    8: ['endings-0', 2],
    9: ['endings-0', 4],
    10: ['endings-0', 5],
    11: ['endings-0', 6],
    16: ['endings-0', 3],
    17: ['endings-0', 6],
    18: ['endings-0', 7],
  },
  belly: {
    0: ['endings-0', 0],
    1: ['endings-0', 1],
    2: ['endings-0', 2],
    3: ['endings-1', 0],
    4: ['endings-1', 1],
    5: ['endings-1', 4],
    6: ['endings-1', 2],
    7: ['endings-1', 4],
    8: ['endings-1', 5],
  },
  sulk: {
    12: ['reactions-0', 10],
    13: ['reactions-0', 11],
    14: ['reactions-0', 10],
    15: ['reactions-0', 17],
    16: ['reactions-0', 15],
    17: ['reactions-0', 16],
    18: ['reactions-0', 17],
  },
};

/** Semantic choreography selects real drawings while preserving the existing contact anchors. */
export function saraEndingFrame(pose: EndingPose): RenderedFrame {
  const fallback = pose.kind === 'head' ? 11 : pose.kind === 'belly' ? 5 : 15;
  const [set, frame] = endingSources[pose.kind][pose.frame] ?? endingSources[pose.kind][fallback];

  return rendered(endingTextures[set], frame, data.sets[set]);
}

export function saraContactGap(pose: EndingPose) {
  return pose.kind === 'sulk' ? pose.gap : data.contacts[pose.kind].gap;
}

export function saraSwitchFrame(progress: number): RenderedFrame {
  const frames = switchData.clips.switch.frames;
  const index = Math.max(0, Math.min(frames.length - 1, Math.floor(progress * frames.length)));

  return {
    texture: 'sara-switch-v1',
    frame: frames[index],
    scale: switchData.displayScale,
    origin: switchData.origin,
  };
}
