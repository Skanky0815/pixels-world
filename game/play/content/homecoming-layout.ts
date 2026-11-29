import type { CharmPose } from '../domain/charm-motion.ts';

export type HomecomingSide = 'left' | 'right';

/** Shared presentation positions for Sara and Pixel, independent of texture filenames. */
export function homecomingPositions(width: number, side: HomecomingSide = 'right') {
  const saraStartX = width + 32;
  const saraEndX = saraStartX - 146;
  const positions = { saraStartX, saraEndX, pixelSeatX: saraEndX - 64 };

  return side === 'left'
    ? { saraStartX: -32, saraEndX: width - saraEndX, pixelSeatX: width - positions.pixelSeatX }
    : positions;
}

/** Mirror presentation only; the choreography and game state retain their normal coordinates. */
export function homecomingCharmPose(pose: CharmPose, side: HomecomingSide = 'right'): CharmPose {
  return side === 'left'
    ? { ...pose, x: -pose.x, angle: -pose.angle, faceLeft: !pose.faceLeft }
    : pose;
}

/** Door-jamb plate and matching hand anchor share one mirrored position contract. */
// eslint-disable-next-line max-lines-per-function -- Plattenmaß, Fingertippunkt und gespiegelter Standplatz werden gemeinsam festgelegt.
export function homecomingSwitch(
  width: number,
  side: HomecomingSide = 'right',
  besideCurtain = false,
) {
  const positions = homecomingPositions(width, side);
  const inset = besideCurtain ? 152 : 176;
  const x = side === 'left' ? inset : width - inset;
  const stand = x + (side === 'left' ? -70 : 70);

  return {
    x,
    width: besideCurtain ? 12 : 16,
    progress: (stand - positions.saraStartX) / (positions.saraEndX - positions.saraStartX),
  };
}
