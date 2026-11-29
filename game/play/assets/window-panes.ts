import type { RoomDefinition } from '../content/definitions';

const WINDOWS: Record<
  string,
  { width: number; height: number; panes: readonly (readonly number[])[] }
> = {
  'room-window': {
    width: 224,
    height: 368,
    panes: [
      [38, 36, 148, 129],
      [38, 193, 148, 144],
    ],
  },
  'bedroom-window': {
    width: 224,
    height: 368,
    panes: [
      [38, 36, 148, 129],
      [38, 193, 148, 144],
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
