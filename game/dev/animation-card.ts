import { PreviewPlayback, previewControls } from './preview-playback';
import type { AnimationArt, AnimationFigure } from './animation-library';

export function previewSelect(label: string, choices: readonly (readonly [string, string])[]) {
  const select = document.createElement('select');

  select.setAttribute('aria-label', label);

  for (const [value, text] of choices) select.add(new Option(text, value));

  return select;
}

// eslint-disable-next-line max-lines-per-function -- Canvas und Kontext werden als gemeinsame Zeichenfläche angelegt.
export function previewCanvas(card: HTMLElement) {
  const canvas = document.createElement('canvas');

  canvas.width = 640;
  canvas.height = 400;
  const context = canvas.getContext('2d');

  if (!context) throw new Error('Canvas-Vorschau fehlt');
  card.append(canvas);

  return { canvas, context };
}

// eslint-disable-next-line max-lines-per-function -- Bodenfläche und Fußlinie werden in einem Zeichenablauf zurückgesetzt.
export function previewFloor(ctx: CanvasRenderingContext2D) {
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#aaa09a';
  ctx.fillRect(0, 0, 640, 400);
  ctx.fillStyle = '#59443f';
  ctx.fillRect(0, 340, 640, 60);
  ctx.strokeStyle = '#f5e9d8';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(0, 340);
  ctx.lineTo(640, 340);
  ctx.stroke();
  ctx.setLineDash([]);
}

// eslint-disable-next-line max-lines-per-function -- Auswahl und eigene Wiedergabe gehören zur Lebensdauer derselben Figurenkarte.
export function createAnimationCard(host: Element, figure: AnimationFigure, art: AnimationArt) {
  const card = document.createElement('article');
  const clock = new PreviewPlayback();
  const abort = new AbortController();
  const { name, clips } = figure;
  const animation = previewSelect(
    `${name}-Animation`,
    Object.entries(clips).map(([key, clip]) => [key, clip.label]),
  );
  const size = previewSelect(`${name}-Vorschaugröße`, [
    ['0.5', '½× Spielgröße'],
    ['1', 'Spielgröße'],
    ['1.25', '1,25× Spielgröße'],
  ]);
  const mirror = document.createElement('button');
  const restart = document.createElement('button');
  const info = document.createElement('output');

  card.dataset.character = name.toLowerCase();
  size.value = '1';
  mirror.textContent = 'Richtung wechseln';
  mirror.setAttribute('aria-pressed', 'false');
  restart.textContent = 'Neu abspielen';
  restart.setAttribute('aria-label', `${name}: Neu abspielen`);
  card.append(animation, size, mirror, restart);
  const { canvas, context } = previewCanvas(card);

  canvas.setAttribute('aria-label', `${name}: Idle-Referenz links, aktuelle Pose rechts`);
  card.append(info);
  let mirrored = false;
  // eslint-disable-next-line max-lines-per-function -- Referenz und gewählter Frame teilen denselben Maßstab und Fußanker.
  const draw = () => {
    const clip = clips[animation.value];
    const frame = clock.frame(clip, clip);
    const zoom = Number(size.value);
    const sample = clip.sample(frame);

    previewFloor(context);
    art(context, clips.idle.sample(clips.idle.frames[0]), 160, 340, zoom, mirrored);
    art(context, sample, 480, 340, zoom, mirrored);
    info.value = `Frame ${sample.frame} · ${clip.frameRate} FPS · ${zoom}× Spielgröße · ${sample.texture}`;
    canvas.dataset.frame = String(sample.frame);
    canvas.dataset.texture = sample.texture;
  };
  const reset = () => {
    clock.reset();
    draw();
  };

  animation.addEventListener('change', reset, { signal: abort.signal });
  restart.addEventListener('click', reset, { signal: abort.signal });
  size.addEventListener('change', draw, { signal: abort.signal });
  mirror.addEventListener(
    'click',
    () => {
      mirrored = !mirrored;
      mirror.setAttribute('aria-pressed', String(mirrored));
      draw();
    },
    { signal: abort.signal },
  );
  host.append(card);
  draw();

  return previewControls(card, name, clock, draw, abort);
}
