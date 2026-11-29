import type { RoomDefinition } from '../play/content/definitions';

const WINDOWS: Record<
  string,
  { width: number; height: number; panes: readonly (readonly number[])[] }
> = {
  'room-window': {
    width: 56,
    height: 92,
    panes: [
      [4, 8, 48, 35],
      [4, 50, 48, 34],
    ],
  },
  'bedroom-window': {
    width: 112,
    height: 184,
    panes: [
      [12, 14, 87, 72],
      [12, 96, 87, 73],
    ],
  },
};

// eslint-disable-next-line max-lines-per-function -- Lichtstrahl und Außenansicht teilen dieselben Glasöffnungen und unveränderten Bildanker.
export function windowPanes(decoration: RoomDefinition['decorations'][number]) {
  if (decoration.kind !== 'image' || !WINDOWS[decoration.asset]) return [];
  const source = WINDOWS[decoration.asset];
  const box = decoration.bounds;

  return source.panes.map(([x, y, width, height]) => ({
    x: box.x + (x * box.width) / source.width,
    y: box.y + (y * box.height) / source.height,
    width: (width * box.width) / source.width,
    height: (height * box.height) / source.height,
  }));
}
