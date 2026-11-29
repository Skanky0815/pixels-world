export interface FigureMetadata {
  frameWidth: number;
  frameHeight: number;
  columns: number;
  frames: number;
  displayScale: number;
  idleVisibleHeight: number;
  origin: { x: number; y: number };
  clips: Record<
    string,
    { label?: string; frames: number[]; frameRate: number; holdLast?: boolean; loopFrom?: number }
  >;
}
