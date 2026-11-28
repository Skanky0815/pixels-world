import './dev-shell.css';
import './overhaul-pilot.css';
import { PreviewPlayback, previewControls } from './preview-playback';
import { drawPilotSprite, loadPilotFigure, type PilotFigure } from './overhaul-library';
import { createRoomPilot } from './overhaul-room';

if (!import.meta.env.DEV) throw new Error('Der Grafikpilot ist nur im Dev-Betrieb verfügbar.');

const abort = new AbortController();

function select(label: string, options: readonly (readonly [string, string])[]) {
  const element = document.createElement('select');

  element.setAttribute('aria-label', label);

  for (const [value, text] of options) element.add(new Option(text, value));

  return element;
}

// eslint-disable-next-line max-lines-per-function -- Eine Vorschaukarte hält Wiedergabe, Maßstab, Spiegelung und ihre sichtbare Referenz zusammen.
function createFigure(host: Element, figure: PilotFigure) {
  const { name, master, clips } = figure;
  const card = document.createElement('article');

  card.dataset.character = name.toLowerCase();
  const heading = document.createElement('h2');

  heading.textContent = name;
  const animation = select(
    `${name}: Animation`,
    Object.entries(clips).map(([key, clip]) => [key, clip.label]),
  );

  animation.value = 'idle';
  const tall = master.data.idleVisibleHeight > 240;
  const scale = select(
    `${name}: Größe`,
    tall
      ? [
          ['0.5', 'Spielgröße'],
          ['0.625', '1,25× Spielgröße'],
          ['0.75', '1,5× Spielgröße'],
        ]
      : [
          ['0.5', 'Spielgröße'],
          ['1', '2× Spielgröße'],
          ['1.5', '3× Spielgröße'],
        ],
  );

  scale.value = tall ? '0.5' : '1';
  const direction = document.createElement('button');

  direction.type = 'button';
  direction.textContent = 'Richtung wechseln';
  direction.setAttribute('aria-pressed', 'false');
  const restart = document.createElement('button');

  restart.type = 'button';
  restart.textContent = 'Neu abspielen';
  restart.setAttribute('aria-label', `${name}: Neu abspielen`);
  const viewport = document.createElement('div');

  viewport.className = 'pilot-viewport';
  const canvas = document.createElement('canvas');

  canvas.width = 440;
  canvas.height = 420;
  canvas.setAttribute('aria-label', `${name}: ruhige Referenz und animierte Pose`);
  const context = canvas.getContext('2d');

  if (!context) throw new Error('Canvas-Vorschau fehlt');
  const info = document.createElement('output');
  const clock = new PreviewPlayback();
  let mirrored = false;
  // eslint-disable-next-line max-lines-per-function -- Referenz, bewegte Pose und Bodenlinie werden als ein gemeinsamer Größenvergleich gezeichnet.
  const draw = () => {
    const clip = clips[animation.value];
    const frame = clock.frame(clip, clip);
    const factor = Number(scale.value);

    context.imageSmoothingEnabled = false;
    context.fillStyle = '#aaa09a';
    context.fillRect(0, 0, 440, 420);
    context.fillStyle = '#59443f';
    context.fillRect(0, 390, 440, 30);
    context.strokeStyle = '#f5e9d8';
    context.setLineDash([4, 4]);
    context.beginPath();
    context.moveTo(0, 390);
    context.lineTo(440, 390);
    context.stroke();
    context.setLineDash([]);
    drawPilotSprite(context, master, 0, 110, 390, factor, mirrored);
    drawPilotSprite(context, clip.atlas, frame, 330, 390, factor, mirrored);
    context.fillStyle = '#302b32';
    context.font = '14px system-ui';
    context.textAlign = 'center';
    context.fillText('Neue Idle-Referenz', 110, 25);
    context.fillText(clip.label, 330, 25, 208);
    info.value = `Frame ${frame} · ${clip.frameRate} FPS · ${factor / master.data.displayScale}× Spielgröße`;
    canvas.dataset.frame = String(frame);
  };

  const redraw = () => {
    clock.reset();
    draw();
  };

  animation.addEventListener('change', redraw, { signal: abort.signal });
  restart.addEventListener('click', redraw, { signal: abort.signal });
  scale.addEventListener('change', draw, { signal: abort.signal });
  direction.addEventListener(
    'click',
    () => {
      mirrored = !mirrored;
      direction.setAttribute('aria-pressed', String(mirrored));
      draw();
    },
    { signal: abort.signal },
  );
  viewport.append(canvas);
  card.append(heading, animation, scale, direction, restart, viewport, info);
  host.append(card);

  return previewControls(card, name, clock, draw, new AbortController());
}

// eslint-disable-next-line max-lines-per-function -- Gemeinsame Wiedergabe, Laden und Aufräumen gehören zur Lebensdauer dieser isolierten Dev-Seite.
async function start() {
  const host = document.querySelector('#figures');
  const pause = document.querySelector<HTMLButtonElement>('#pause');
  const step = document.querySelector<HTMLButtonElement>('#step');

  if (!host || !pause || !step) throw new Error('Pilot-Vorschau unvollständig');
  const [pixel, sara] = await Promise.all([loadPilotFigure('pixel'), loadPilotFigure('sara')]);
  const roomHost = document.querySelector('#room-preview');

  if (!roomHost) throw new Error('Gemeinsame Raumvorschau fehlt');
  const roomPreview = await createRoomPilot(roomHost, pixel, sara);
  const figures = [roomPreview, createFigure(host, pixel), createFigure(host, sara)];
  let paused = false;

  pause.addEventListener(
    'click',
    () => {
      paused = !paused;
      pause.textContent = paused ? 'Alle weiterlaufen' : 'Alle anhalten';
      pause.setAttribute('aria-pressed', String(paused));
      step.disabled = !paused;
      figures.forEach((figure) => figure.setGlobalPaused(paused));
    },
    { signal: abort.signal },
  );
  step.addEventListener('click', () => figures.forEach((figure) => figure.step()), {
    signal: abort.signal,
  });
  let last = performance.now();
  let frame = 0;
  const tick = (time: number) => {
    // Hidden-tab time never catches up after returning to the preview.
    if (!document.hidden) figures.forEach((figure) => figure.draw(time - last));
    last = time;
    frame = requestAnimationFrame(tick);
  };

  figures.forEach((figure) => figure.draw());
  frame = requestAnimationFrame(tick);
  import.meta.hot?.dispose(() => {
    cancelAnimationFrame(frame);
    abort.abort();
    figures.forEach((figure) => figure.destroy());
  });
  document.documentElement.dataset.ready = 'true';
  const status = document.querySelector('#status');

  if (status)
    status.textContent = `${Object.keys(pixel.clips).length} Pixel-Abläufe · ${Object.keys(sara.clips).length} Sara-Abläufe.`;
}

start().catch((error: unknown) => {
  const status = document.querySelector('#status');

  if (status) status.textContent = `Vorschau konnte nicht geladen werden: ${String(error)}`;
});
