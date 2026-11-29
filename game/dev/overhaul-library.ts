import pixelBaseData from '../../assets/pixel/overhaul-pilot-v1/metadata-v1.json';
import pixelBaseUrl from '../../assets/pixel/overhaul-pilot-v1/pixel-idle-walk-v1.png?url';
import pixelMovementData from '../../assets/pixel/overhaul-pilot-v1/movement-metadata-v1.json';
import pixelMovementUrl from '../../assets/pixel/overhaul-pilot-v1/movement-v1.png?url';
import pixelInteractionsData from '../../assets/pixel/overhaul-pilot-v1/interactions-metadata-v1.json';
import pixelInteractionsUrl from '../../assets/pixel/overhaul-pilot-v1/interactions-v1.png?url';
import pixelCharmData from '../../assets/pixel/overhaul-pilot-v1/charm-metadata-v1.json';
import pixelCharmUrl from '../../assets/pixel/overhaul-pilot-v1/charm-v1.png?url';
import saraRedesignData from '../../assets/sara/overhaul-proportions-v2/metadata-v1.json';
import saraRedesignUrl from '../../assets/sara/overhaul-proportions-v2/sara-standing-v1.png?url';
import saraRedesignAnimationData from '../../assets/sara/overhaul-proportions-v2/animation-metadata-v1.json';
import saraRedesignAnimationUrl from '../../assets/sara/overhaul-proportions-v2/sara-idle-walk-v1.png?url';
import saraProduction from '../../assets/sara/production-v1/metadata-v1.json';
import saraReactionsUrl from '../../assets/sara/production-v1/sara-reactions-0-v1.png?url';
import saraEnding0Url from '../../assets/sara/production-v1/sara-endings-0-v1.png?url';
import saraEnding1Url from '../../assets/sara/production-v1/sara-endings-1-v1.png?url';

export interface PilotMetadata {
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

export interface PilotAtlas {
  image: HTMLImageElement;
  data: PilotMetadata;
}

export interface PilotClip {
  label: string;
  frames: number[];
  frameRate: number;
  holdLast?: boolean;
  loopFrom?: number;
  atlas: PilotAtlas;
}

export interface PilotFigure {
  name: string;
  master: PilotAtlas;
  clips: Record<string, PilotClip>;
}

const pixelSheets: { url: string; data: PilotMetadata }[] = [
  { url: pixelBaseUrl, data: pixelBaseData },
  { url: pixelMovementUrl, data: pixelMovementData },
  { url: pixelInteractionsUrl, data: pixelInteractionsData },
  { url: pixelCharmUrl, data: pixelCharmData },
];

async function loadAtlas({ url, data }: { url: string; data: PilotMetadata }) {
  const image = new Image();

  image.src = url;
  await image.decode();

  return { image, data };
}

export function loadSaraRedesign() {
  return loadAtlas({ url: saraRedesignAnimationUrl, data: saraRedesignAnimationData });
}

// eslint-disable-next-line max-lines-per-function -- Freigegebener Stand und neue Animationsclips werden als gemeinsame Vergleichsfigur geladen.
export async function loadSaraRedesignFigure(): Promise<PilotFigure> {
  const [master, atlas, additional] = await Promise.all([
    loadAtlas({ url: saraRedesignUrl, data: saraRedesignData }),
    loadSaraRedesign(),
    loadSaraProduction(),
  ]);

  return {
    name: 'Sara',
    master,
    clips: Object.fromEntries(
      Object.entries(atlas.data.clips)
        .map(([key, clip]) => [key, { ...clip, atlas, label: clip.label ?? key }])
        .concat(additional),
    ),
  };
}

// eslint-disable-next-line max-lines-per-function -- Die Bibliothek löst zusammengehörige Metadaten, Texturen und Clips einmal gemeinsam auf.
export async function loadPilotFigure(name: 'pixel' | 'sara'): Promise<PilotFigure> {
  if (name === 'sara') return loadSaraRedesignFigure();
  const entries = await Promise.all(pixelSheets.map(loadAtlas));
  const master = entries[0];

  if (!master) throw new Error(`Idle-Referenz fehlt: ${name}`);
  const clips = Object.fromEntries(
    entries.flatMap((atlas) =>
      Object.entries(atlas.data.clips).map(([key, clip]) => [
        key,
        { ...clip, atlas, label: clip.label ?? (key === 'idle' ? 'Idle / Blinzeln' : 'Laufen') },
      ]),
    ),
  );

  return { name: 'Pixel', master, clips };
}

// eslint-disable-next-line max-lines-per-function -- Der vollständige drawImage-Aufruf erhält Raster, Spiegelung und Fußanker.
export function drawPilotSprite(
  ctx: CanvasRenderingContext2D,
  atlas: PilotAtlas,
  frame: number,
  x: number,
  y: number,
  scale: number,
  mirrored = false,
) {
  const { frameWidth: width, frameHeight: height, columns, origin } = atlas.data;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(mirrored ? -1 : 1, 1);
  ctx.drawImage(
    atlas.image,
    (frame % columns) * width,
    Math.floor(frame / columns) * height,
    width,
    height,
    -width * scale * origin.x,
    -height * scale * origin.y,
    width * scale,
    height * scale,
  );
  ctx.restore();
}

// eslint-disable-next-line max-lines-per-function -- Die Produktionsatlanten erweitern dieselbe Figurenprüfung ohne doppelte Bilddateien.
async function loadSaraProduction(): Promise<[string, PilotClip][]> {
  const entries = await Promise.all(
    [
      ['reactions-0', saraReactionsUrl],
      ['endings-0', saraEnding0Url],
      ['endings-1', saraEnding1Url],
    ].map(async ([key, url]) =>
      loadAtlas({
        url,
        data: { ...saraProduction.sets[key as 'reactions-0'], idleVisibleHeight: 480, clips: {} },
      }),
    ),
  );
  const [reactions, head, belly] = entries;
  const clip = (
    atlas: PilotAtlas,
    frames: number[],
    label: string,
    holdLast = false,
  ): PilotClip => ({ atlas, frames, frameRate: 4, label, holdLast });

  return [
    ['calm', clip(reactions, saraProduction.clips.calm.frames, 'Ruhig · Reaktion', true)],
    ['annoyed', clip(reactions, saraProduction.clips.annoyed.frames, 'Genervt · Reaktion', true)],
    ['angry', clip(reactions, saraProduction.clips.angry.frames, 'Sauer · Reaktion', true)],
    ['head', clip(head, saraProduction.clips.head.sourceFrames, 'Kopf streicheln', true)],
    ['belly', clip(belly, [0, 1, 2, 1, 2, 3], 'Bauch kraulen · Kontaktloop')],
    ['rise', clip(belly, [3, 4, 5, 6], 'Wieder aufrichten', true)],
  ];
}
