/** Ping-pong motion for a visual walk sample, independent of production physics. */
// eslint-disable-next-line max-lines-per-function -- Position und Blickrichtung werden für beide Bewegungsrichtungen gemeinsam an den Raumgrenzen gespiegelt.
export function pilotWalk(
  start: number,
  elapsedMs: number,
  speed: number,
  min: number,
  max: number,
) {
  const width = max - min;
  const phase =
    (((start - min + (elapsedMs * speed) / 1000) % (width * 2)) + width * 2) % (width * 2);

  return {
    x: min + (phase <= width ? phase : width * 2 - phase),
    right: speed >= 0 ? phase < width : phase === 0 || phase > width,
  };
}
