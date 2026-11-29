// Only the requested cells are replaced; every other packed frame stays intact.
export const PILOT_CORRECTIONS = [
  {
    name: 'pixel',
    set: 'movement',
    version: 2,
    columns: 4,
    rows: 3,
    frames: [
      [6, 6],
      [7, 7],
      [8, 8],
      [9, 9],
    ],
  },
  {
    name: 'pixel',
    set: 'interactions',
    version: 2,
    columns: 4,
    rows: 3,
    frames: [
      [9, 9],
      [10, 10],
    ],
  },
];
