import type { CharmPose } from './charm-motion.ts';

export const GOAL_REST_DURATION = 5600;

/** A short, pausable rest after the shared main goal has already been reached. */
export class GoalRest {
  private elapsedMs = 0;
  private started = false;

  start() {
    this.started = true;
  }

  advance(delta: number) {
    if (!this.started || !Number.isFinite(delta) || delta <= 0) return false;

    if (!this.snapshot().active) return false;
    this.elapsedMs = Math.min(GOAL_REST_DURATION, this.elapsedMs + delta);

    return this.elapsedMs === GOAL_REST_DURATION;
  }

  // eslint-disable-next-line max-lines-per-function -- Die feste Schlafpose verändert ausschließlich ihren sichtbaren Atemmaßstab.
  pose(reduced = false): CharmPose {
    return {
      x: 0,
      y: 0,
      angle: 0,
      scale: 2,
      stretch: reduced ? 1 : 1 + Math.sin((this.elapsedMs * Math.PI) / 1200) * 0.012,
      sheet: 'pixel',
      cell: 32,
      frame: 0,
      faceLeft: false,
      behindSara: false,
    };
  }

  snapshot() {
    return Object.freeze({
      active: this.started && this.elapsedMs < GOAL_REST_DURATION,
      elapsedMs: this.elapsedMs,
    });
  }
}
