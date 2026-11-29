import { CHARM_ACTIONS, type CharmPose } from '../domain/charm-motion.ts';
import type { CharmPlayback } from './character-rendering.ts';

/** Production clips follow the same walking and release poses as the choreography. */
// eslint-disable-next-line max-lines-per-function, complexity -- Laufweg und aktionsabhängiger Rückweg werden gemeinsam in den Produktionsclip übersetzt.
export function charmClip(pose: CharmPose, playback: CharmPlayback) {
  const time = playback.elapsed;

  if (playback.phase === 'release') {
    if (pose.sheet === 'charm') return pose.frame >= 6 ? { action: 'rise', elapsed: time } : null;

    return { action: pose.frame >= 5 ? 'walk' : 'idle', elapsed: time };
  }

  if (pose.sheet === 'pixel' && pose.frame >= 5 && pose.frame <= 9)
    return { action: 'walk', elapsed: time };

  if (!playback.action) return { action: 'idle', elapsed: time };
  const action = playback.action as keyof typeof CHARM_ACTIONS;

  return {
    action,
    elapsed: Math.max(0, time - (action === 'roll' ? 700 : CHARM_ACTIONS[action].approach)),
  };
}
