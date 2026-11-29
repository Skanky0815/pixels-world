import { smoothContourFrame } from '../play/assets/contour-pixels';
import type { FigureMetadata } from '../play/assets/figure-metadata';
import type { RenderedFrame } from '../play/assets/character-rendering';
import { SARA_ENDINGS } from '../play/actors/sara-endings';
import { saraEndingFrame, saraSwitchFrame, reactionClips } from '../play/assets/sara-production';
import pixelBase from '../../assets/pixel/overhaul-pilot-v1/metadata-v1.json';
import pixelBaseUrl from '../../assets/pixel/overhaul-pilot-v1/pixel-idle-walk-v1.png?url';
import movement from '../../assets/pixel/overhaul-pilot-v1/movement-metadata-v1.json';
import movementUrl from '../../assets/pixel/overhaul-pilot-v1/movement-v1.png?url';
import interactions from '../../assets/pixel/overhaul-pilot-v1/interactions-metadata-v1.json';
import interactionsUrl from '../../assets/pixel/overhaul-pilot-v1/interactions-v1.png?url';
import charm from '../../assets/pixel/overhaul-pilot-v1/charm-metadata-v1.json';
import charmUrl from '../../assets/pixel/overhaul-pilot-v1/charm-v1.png?url';
import saraBaseUrl from '../../assets/sara/inbetweens-v1/sara-idle-walk-v2.png?url';
import production from '../../assets/sara/inbetweens-v1/metadata-v1.json';
import reactionsUrl from '../../assets/sara/inbetweens-v1/sara-reactions-v2.png?url';
import ending0Url from '../../assets/sara/inbetweens-v1/sara-endings-0-v2.png?url';
import ending1Url from '../../assets/sara/inbetweens-v1/sara-endings-1-v2.png?url';
import switchData from '../../assets/sara/switch-v1/metadata-v1.json';
import switchUrl from '../../assets/sara/switch-v1/sara-switch-v1.png?url';

export interface AnimationClip {
  label: string;
  frames: readonly number[];
  frameRate: number;
  holdLast?: boolean;
  loopFrom?: number;
  sample(frame: number): RenderedFrame;
}
export interface AnimationFigure {
  name: 'Pixel' | 'Sara';
  clips: Record<string, AnimationClip>;
}
const pixelPacks = [
  { texture: 'overhaul-pixel-base', url: pixelBaseUrl, data: pixelBase },
  { texture: 'overhaul-pixel-movement', url: movementUrl, data: movement },
  { texture: 'overhaul-pixel-interaction', url: interactionsUrl, data: interactions },
  { texture: 'overhaul-pixel-charm', url: charmUrl, data: charm },
];
const saraBase = production.base;
const saraPack = { texture: 'overhaul-sara', url: saraBaseUrl, data: saraBase };
const sheets = [
  ...pixelPacks,
  saraPack,
  { texture: 'sara-reactions-v2', url: reactionsUrl, data: production.sets['reactions-0'] },
  { texture: 'sara-ending-0-v2', url: ending0Url, data: production.sets['endings-0'] },
  { texture: 'sara-ending-1-v2', url: ending1Url, data: production.sets['endings-1'] },
  { texture: 'sara-switch-v1', url: switchUrl, data: switchData },
];

type Sheet = (typeof sheets)[number];

function packedFrame(pack: { texture: string; data: FigureMetadata }, frame: number) {
  return { texture: pack.texture, frame, scale: pack.data.displayScale, origin: pack.data.origin };
}

// eslint-disable-next-line max-lines-per-function -- Metadaten und Texturanker werden ohne eigene Framefolge in Vorschauclips übernommen.
function packedClips(pack: { texture: string; data: FigureMetadata }) {
  return Object.fromEntries(
    Object.entries(pack.data.clips).map(([key, clip]) => [
      key,
      {
        ...clip,
        label: clip.label ?? key,
        sample: (frame: number) => packedFrame(pack, frame),
      },
    ]),
  );
}

// eslint-disable-next-line max-lines-per-function -- Reaktionen, Abschlüsse und Schalter verwenden dieselben Frameauflöser wie Sara im Spiel.
export function animationFigures(): AnimationFigure[] {
  const sara: Record<string, AnimationClip> = packedClips(saraPack);

  for (const [key, clip] of Object.entries(reactionClips()))
    sara[key] = {
      ...clip,
      label: key.replace('sara-react-', 'Reaktion · '),
      holdLast: true,
      sample: (frame) => ({ texture: clip.texture, frame, scale: clip.scale, origin: clip.origin }),
    };

  for (const [kind, clip] of Object.entries(SARA_ENDINGS))
    sara[kind] = {
      ...clip,
      holdLast: true,
      sample: (frame) =>
        saraEndingFrame({
          kind: kind as keyof typeof SARA_ENDINGS,
          frame,
          key: clip.key,
          gap: clip.gap,
          pixelX: 0,
          approach: 1,
        }),
    };

  sara.switch = {
    ...switchData.clips.switch,
    label: 'Licht einschalten',
    sample: (frame) => saraSwitchFrame(frame / switchData.clips.switch.frames.length),
  };
  // Indices preserve repeated contact frames in the actual switch choreography.
  sara.switch.frames = switchData.clips.switch.frames.map((_, index) => index);

  return [
    { name: 'Pixel', clips: Object.assign({}, ...pixelPacks.map(packedClips)) },
    { name: 'Sara', clips: sara },
  ];
}

// eslint-disable-next-line max-lines-per-function -- Die gleiche Konturbehandlung wie im Spiel wird einmalig pro Atlaszelle angewendet.
function softenAtlas(image: HTMLImageElement, data: Sheet['data']) {
  const canvas = document.createElement('canvas');

  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d', { willReadFrequently: true });

  if (!context) throw new Error('Konturvorschau fehlt');
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const original = new Uint8ClampedArray(pixels.data);

  for (let index = 0; index < data.frames; index++)
    smoothContourFrame(pixels, original, {
      cutX: (index % data.columns) * data.frameWidth,
      cutY: Math.floor(index / data.columns) * data.frameHeight,
      cutWidth: data.frameWidth,
      cutHeight: data.frameHeight,
    });
  context.putImageData(pixels, 0, 0);

  return canvas;
}

// eslint-disable-next-line max-lines-per-function -- Laden und Zeichnen teilen eine private Sammlung aktueller Produktionsatlanten.
export async function loadAnimationArt() {
  const atlases = new Map<string, { image: HTMLCanvasElement; data: Sheet['data'] }>();

  await Promise.all(
    sheets.map(async ({ texture, url, data }) => {
      const image = new Image();

      image.src = url;
      await image.decode();
      atlases.set(texture, { image: softenAtlas(image, data), data });
    }),
  );

  return (
    ctx: CanvasRenderingContext2D,
    frame: RenderedFrame,
    x: number,
    bottom: number,
    zoom = 1,
    mirrored = false,
    stretch = 1,
    // eslint-disable-next-line max-lines-per-function -- Raster, Anker und vollständiger Canvas-Aufruf bleiben zusammen.
  ) => {
    const atlas = atlases.get(frame.texture);

    if (!atlas) throw new Error(`Aktuelle Textur fehlt: ${frame.texture}`);
    const { frameWidth: width, frameHeight: height, columns } = atlas.data;

    ctx.save();
    ctx.translate(x, bottom);
    ctx.scale(mirrored ? -zoom : zoom, zoom * stretch);
    ctx.drawImage(
      atlas.image,
      (frame.frame % columns) * width,
      Math.floor(frame.frame / columns) * height,
      width,
      height,
      -width * frame.origin.x * frame.scale,
      -height * frame.origin.y * frame.scale,
      width * frame.scale,
      height * frame.scale,
    );
    ctx.restore();
  };
}

export type AnimationArt = Awaited<ReturnType<typeof loadAnimationArt>>;
