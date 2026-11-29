const pixel = { name: 'pixel', width: 192, height: 192, sole: 183, visibleHeight: 120 };

const clip = (label, frames, frameRate, playback = {}) => ({
  label,
  frames,
  frameRate,
  ...playback,
});

export const PILOT_ACTION_SETS = [
  {
    ...pixel,
    key: 'movement',
    columns: 4,
    rows: 3,
    clips: {
      jump: clip('Sprung aufwärts', [1], 6),
      apex: clip('Sprung · Scheitelpunkt', [2], 6),
      fall: clip('Fallen', [3], 6),
      land: clip('Landen', [4, 5], 14, { holdLast: true }),
      leap: clip('Sprung · vollständiger Ablauf', [0, 1, 2, 3, 4, 5, 0, 0], 7),
      climb: clip('Klettern · Rückansicht', [6, 7, 8, 9], 7),
      slide: clip('Rutschen · Rückansicht', [10], 6),
      stand: clip('Stehen auf vier Pfoten', [11], 4),
    },
  },
  {
    ...pixel,
    key: 'interactions',
    columns: 4,
    rows: 3,
    clips: {
      scratch: clip('Kratzen', [1, 2, 3, 2], 8),
      nibble: clip('Knabbern', [4, 5, 6], 6),
      retch: clip('Würgen', [7, 8, 7, 8], 8),
      eat: clip('Fressen', [9, 10], 6),
      rest: clip('Ruhen / Schlafen', [11], 2),
    },
  },
  {
    ...pixel,
    key: 'charm',
    columns: 4,
    rows: 4,
    clips: {
      rub: clip('Anschmiegen', [1, 2, 3, 2], 4),
      headbutt: clip('Köpfchen geben', [4, 5, 6, 5], 4),
      paw: clip('Pfötchen geben', [7, 8, 7], 4),
      roll: clip('Bauch zeigen · Hinlegen und Atmen', [0, 16, 9, 17, 10, 11, 12, 11, 12], 5, {
        loopFrom: 4,
      }),
      purr: clip('Schnurren / langsames Blinzeln', [0, 13, 14, 13], 3),
      rise: clip('Aus Rückenlage aufrichten', [10, 17, 9, 15, 16, 0], 5, { holdLast: true }),
    },
  },
];
