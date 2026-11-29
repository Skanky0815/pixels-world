/** Foreground walking plane; elevated furniture retains its exact contact anchor. */
export function floorActorY(bottom: number, floorY: number) {
  const depth = Math.max(0, Math.min(1, 1 - (floorY - bottom) / 64));

  return bottom + 18 * depth * depth * (3 - 2 * depth);
}

/** Falling feet keep descending while a furniture perspective offset runs out. */
export class FootProjection {
  private previous: { bottom: number; visible: number; grounded: boolean } | null = null;

  // eslint-disable-next-line max-lines-per-function -- Fallweg, Rundungstoleranz und tatsächliche neue Landung bestimmen gemeinsam den sichtbaren Fußanker.
  project(bottom: number, depth: number, grounded = false) {
    const target = bottom + depth;
    const previous = this.previous;
    const falling = previous && bottom >= previous.bottom - 0.01;
    const landing = grounded && !previous?.grounded;
    const visible =
      falling && !landing
        ? Math.max(target, previous.visible + Math.max(0, bottom - previous.bottom) * 0.5)
        : target;

    this.previous = { bottom, visible, grounded };

    return visible;
  }
}
