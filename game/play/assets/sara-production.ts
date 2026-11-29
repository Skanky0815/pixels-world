import type Phaser from 'phaser';
import type { EndingPose } from '../domain/ending-presentation';
import type { RenderedFrame } from './character-rendering';
import data from '../../../assets/sara/production-v1/metadata-v1.json';
import reactions from '../../../assets/sara/production-v1/sara-reactions-0-v1.png?url';
import ending0 from '../../../assets/sara/production-v1/sara-endings-0-v1.png?url';
import ending1 from '../../../assets/sara/production-v1/sara-endings-1-v1.png?url';

export function preloadSaraProduction(scene: Phaser.Scene) {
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

export function reactionClips() {
  return Object.fromEntries(
    ['calm', 'annoyed', 'angry'].map((name) => [
      `sara-react-${name}`,
      { ...reactionGeometry, frames: data.clips[name as 'calm'].frames },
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

// eslint-disable-next-line max-lines-per-function -- Vollständige Abschlussposen folgen denselben semantischen Kopf-/Bauch-/Misserfolgsframes wie der bestehende Ablauf.
export function saraEndingFrame(pose: EndingPose): RenderedFrame {
  if (pose.kind === 'sulk')
    return rendered('sara-reactions-v2', pose.frame < 14 ? 9 : 10, data.sets['reactions-0']);
  const source =
    pose.kind === 'head'
      ? [0, 1, 2, 4, 5, data.contacts.head.restingFrame][Math.max(0, Math.min(5, pose.frame - 6))]
      : [0, 1, 2, 8, 9, 11][Math.max(0, Math.min(5, pose.frame))];
  const second = source >= 8;

  return rendered(
    `sara-ending-${second ? 1 : 0}-v2`,
    source % 8,
    data.sets[second ? 'endings-1' : 'endings-0'],
  );
}

export function saraContactGap(pose: EndingPose) {
  return pose.kind === 'sulk' ? pose.gap : data.contacts[pose.kind].gap;
}
