import type { FurnitureAppearance, RoomDefinition } from '../content/definitions';
import type { Bounds } from '../interactions/contracts';

/** Perspective is measured from the fixed rear support, not from an Arcade body. */
// eslint-disable-next-line max-lines-per-function -- Auflage, Bildrechteck und Fußtiefe bilden einen zusammengehörigen Möbelvertrag.
export function furnitureProjection(appearance: FurnitureAppearance, b: Bounds, floorY: number) {
  if (appearance === 'study-chair') {
    const height = (floorY - b.y + 88) * 1.2;
    const top = floorY + 24 - height;

    return {
      x: -(b.width * 0.2) / 2,
      y: top - b.y,
      width: b.width * 1.2,
      height,
      surfaceDepth: top + height * (88 / 156) - b.y,
    };
  }

  const bed = appearance === 'bed';
  const table = ['study-desk', 'table', 'stool'].includes(appearance);
  const y = bed ? -52 : 0;

  return {
    x: 0,
    y,
    width: b.width,
    height: floorY - b.y - y + (table ? 30 : 18),
    surfaceDepth:
      appearance === 'fridge'
        ? 18
        : ['study-desk', 'table'].includes(appearance)
          ? 12
          : appearance === 'stool'
            ? 8
            : 0,
  };
}

// eslint-disable-next-line max-lines-per-function -- Jede explizite Möbelauflage erhält ihren gemeinsamen visuellen Deckanker.
export function projectedSurfaces(room: RoomDefinition) {
  return room.platforms.flatMap((platform) => {
    if (!platform.appearance) return [];
    const depth = furnitureProjection(
      platform.appearance,
      platform.bounds,
      room.floor.y,
    ).surfaceDepth;

    return depth ? [{ ...platform.bounds, depth }] : [];
  });
}
