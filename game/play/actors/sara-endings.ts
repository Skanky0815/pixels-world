export const SARA_ENDING_SPRITE = { frameWidth: 96, frameHeight: 96, columns: 6 } as const;
export const SARA_ENDINGS = {
  head: {
    key: 'sara-ending-head',
    label: 'Versöhnt · Kopf streicheln',
    frames: [6, 7, 8, 9, 16, 17, 18, 17, 16, 17, 18, 17, 16, 17, 18, 17, 16, 11],
    frameRate: 6,
    gap: 60,
  },
  belly: {
    key: 'sara-ending-belly',
    label: 'Versöhnt · Bauch kraulen',
    frames: [0, 1, 2, 3, 6, 7, 8, 7, 6, 7, 8, 7, 6, 7, 8, 7, 6, 5],
    frameRate: 6,
    gap: 53,
  },
  sulk: {
    key: 'sara-ending-sulk',
    label: 'Nicht versöhnt · Sauer bleiben',
    frames: [12, 16, 17, 18, 14, 15, 15, 15, 15],
    frameRate: 3,
    gap: 64,
  },
} as const;
export type EndingKind = keyof typeof SARA_ENDINGS;
export type EndingAnimation = (typeof SARA_ENDINGS)[EndingKind]['key'];
