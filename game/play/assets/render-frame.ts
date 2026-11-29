export interface FrameClip {
  readonly frames: readonly number[];
  readonly frameRate: number;
  readonly holdLast?: boolean;
  readonly loopFrom?: number;
}

/** Active game time only; callers retain ownership of pause, outcomes and choreography. */
export function renderFrame(clip: FrameClip, elapsed: number) {
  const cursor = Math.floor((Math.max(0, elapsed) * clip.frameRate) / 1000);
  const start = clip.loopFrom ?? 0;

  if (clip.holdLast) return clip.frames[Math.min(cursor, clip.frames.length - 1)];

  return clip.frames[
    cursor < clip.frames.length
      ? cursor
      : start + ((cursor - clip.frames.length) % (clip.frames.length - start))
  ];
}
