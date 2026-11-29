/** Distant scenery travels less than the room; frame/glass masks stay in room coordinates. */
// eslint-disable-next-line max-lines-per-function -- Beide Achsen werden begrenzt und im halben Spielpixelraster ausgerichtet.
export function windowParallaxOffset(
  centerX: number,
  centerY: number,
  width: number,
  height: number,
  reduced: boolean,
) {
  if (reduced) return { x: 0, y: 0 };

  return {
    x: Math.round(Math.max(-12, Math.min(12, (centerX - width / 2) * 0.04)) * 2) / 2,
    y: Math.round(Math.max(-4, Math.min(4, (centerY - height / 2) * 0.025)) * 2) / 2,
  };
}
