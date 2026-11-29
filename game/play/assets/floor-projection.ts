/** Foreground walking plane; elevated furniture retains its exact contact anchor. */
export function floorActorY(bottom: number, floorY: number) {
  const depth = Math.max(0, Math.min(1, 1 - (floorY - bottom) / 64));

  return bottom + 18 * depth * depth * (3 - 2 * depth);
}
