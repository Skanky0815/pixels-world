import roomUrl from '../../assets/environment/living-room/overhaul-pilot-v1/sources/room-empty-source-v1.png?url';
import { drawPilotSprite, type PilotFigure } from './overhaul-library';
import { PreviewPlayback, previewControls } from './preview-playback';
import { pilotWalk } from './overhaul-room-motion';
import { LIVING_ROOM } from '../play/content/rooms/living-room';
import { homecomingPositions } from '../play/content/homecoming-layout';
import { createPilotDialogue, pilotGameCamera } from './overhaul-camera';

const MODES = [
  ['redesign', 'Zusammen im Wohnzimmer'],
  ['redesign-walk', 'Laufprobe'],
  ['poses', 'Eigene Posen'],
] as const;

type Mode = (typeof MODES)[number][0];

function poseKey(mode: Mode, selected: string) {
  if (mode === 'poses') return selected;

  return mode === 'redesign-walk' ? 'walk' : 'idle';
}

// eslint-disable-next-line max-lines-per-function -- Die zwei Laufbahnen und festen Figurenabstände verwenden dieselben logischen Raumkoordinaten.
function roomPositions(mode: Mode, time: number, pixelX: number, saraX: number, pixelY: number) {
  if (mode === 'redesign-walk') {
    const pixel = pilotWalk(pixelX, time, 100, 50, 900);
    const sara = pilotWalk(saraX, time, -65, 110, 880);

    return {
      px: pixel.x,
      sx: sara.x,
      py: LIVING_ROOM.floor.y,
      pMirror: !pixel.right,
      sMirror: sara.right,
    };
  }

  return {
    px: mode === 'redesign' ? saraX - 60 : pixelX,
    sx: saraX,
    py: mode === 'poses' ? pixelY : LIVING_ROOM.floor.y,
    pMirror: false,
    sMirror: false,
  };
}

function menu(label: string, options: readonly (readonly [string, string])[]) {
  const select = document.createElement('select');

  select.setAttribute('aria-label', label);

  for (const [value, title] of options) select.add(new Option(title, value));

  return select;
}

function field(title: string, control: HTMLElement) {
  const label = document.createElement('label');

  label.append(title, control);

  return label;
}

function position(label: string, value: number, min: number, max: number) {
  const input = document.createElement('input');

  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.value = String(value);
  input.setAttribute('aria-label', label);

  return input;
}

async function background() {
  const image = new Image();

  image.src = roomUrl;
  await image.decode();

  return image;
}

// eslint-disable-next-line max-lines-per-function -- Die gemeinsame Raumkarte bindet Kulisse, Szenenauswahl, Anker und Wiedergabe an dieselbe Vorschauuhr.
export async function createRoomPilot(host: Element, pixel: PilotFigure, sara: PilotFigure) {
  const room = await background();
  const card = document.createElement('article');
  const clock = new PreviewPlayback();
  const abort = new AbortController();
  const scene = menu('Raum: Szene', MODES);

  const proportions = new URLSearchParams(location.search).get('proportions');

  if (proportions === 'redesign' || proportions === 'redesign-walk') scene.value = proportions;
  const view = menu('Raum: Ansicht', [
    ['fit', 'Raum einpassen'],
    ['game', 'Spielkamera + Textbox · Desktop'],
    ['1', 'Spielgröße · 1:1'],
    ['2', 'Spielgröße · 2×'],
  ]);
  const pixelPose = menu(
    'Raum: Pixel-Pose',
    Object.entries(pixel.clips).map(([key, clip]) => [key, clip.label]),
  );
  const saraPose = menu(
    'Raum: Sara-Pose',
    Object.entries(sara.clips).map(([key, clip]) => [key, clip.label]),
  );
  const pixelX = position('Raum: Pixel-Position', 168, 50, 900);
  const saraX = position('Raum: Sara-Position', 270, 110, 880);
  const pixelY = position('Raum: Pixel-Auflagehöhe', LIVING_ROOM.floor.y, 80, LIVING_ROOM.floor.y);
  const gameCamera = new URLSearchParams(location.search).get('camera') === 'game';

  if (gameCamera) {
    view.value = 'game';
    pixelX.value = String(homecomingPositions(LIVING_ROOM.width).pixelSeatX);
    saraX.value = String(homecomingPositions(LIVING_ROOM.width).saraEndX);
  }

  const grid = document.createElement('input');
  const restart = document.createElement('button');
  const toolbar = document.createElement('div');
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  const poseControls = document.createElement('div');
  const viewport = document.createElement('div');
  const canvas = document.createElement('canvas');
  const info = document.createElement('output');

  card.className = 'room-pilot-card';
  card.dataset.room = 'living-room';
  canvas.width = LIVING_ROOM.width * 2;
  canvas.height = LIVING_ROOM.height * 2;
  canvas.setAttribute('aria-label', 'Grafikpilot: Pixel und Sara im neuen Wohnzimmer');
  canvas.setAttribute('role', 'img');
  viewport.className = 'room-pilot-viewport';
  const stage = document.createElement('div');

  stage.className = 'room-pilot-stage';
  const dialogue = createPilotDialogue(stage, abort);

  toolbar.className = 'room-pilot-toolbar';
  poseControls.className = 'room-pilot-positions';
  summary.textContent = 'Posen, Positionen und Anker';
  grid.type = 'checkbox';
  grid.setAttribute('aria-label', 'Raum: Anker anzeigen');
  restart.type = 'button';
  restart.textContent = 'Szene neu abspielen';
  const ctx = canvas.getContext('2d');

  if (!ctx) throw new Error('Raumvorschau: Canvas fehlt');
  // eslint-disable-next-line max-lines-per-function -- Figuren, Figurengrößen und Bodenanker werden in einer gemeinsamen Raumprojektion dargestellt.
  const render = () => {
    const mode = scene.value as Mode;
    const p = pixel.clips[poseKey(mode, pixelPose.value)];
    const s = sara.clips[poseKey(mode, saraPose.value)];
    const time = clock.elapsedMs(p.frameRate);
    const { px, sx, py, pMirror, sMirror } = roomPositions(
      mode,
      time,
      Number(pixelX.value),
      Number(saraX.value),
      Number(pixelY.value),
    );
    const pf = clock.frame(p, p);
    const sf = clock.frame(s, s);

    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, LIVING_ROOM.width, LIVING_ROOM.height);
    applyRoomCamera(ctx, view.value, px);
    dialogue.hidden = view.value !== 'game';
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(room, 0, 0, LIVING_ROOM.width, LIVING_ROOM.height);
    drawShadows(ctx, px, py, sx);

    drawPilotSprite(ctx, s.atlas, sf, sx, LIVING_ROOM.floor.y, 0.5, sMirror);
    drawPilotSprite(ctx, p.atlas, pf, px, py, 0.5, pMirror);

    if (grid.checked) drawAnchors(ctx, px, py, sx);
    canvas.dataset.mode = mode;
    canvas.dataset.pixelX = px.toFixed(2);
    canvas.dataset.saraX = sx.toFixed(2);
    canvas.dataset.pixelFrame = String(pf);
    canvas.dataset.saraFrame = String(sf);
    canvas.dataset.saraScale = '0.5';
    info.value = `${MODES.find(([key]) => key === mode)?.[1]} · Figurengrößen: Pixel 60 / Sara ${s.atlas.data.idleVisibleHeight * 0.5} · Pixel ${Math.round(px)}/${Math.round(py)} · Sara ${Math.round(sx)}/${LIVING_ROOM.floor.y}`;
  };

  const reset = () => {
    clock.reset();
    render();
  };

  scene.addEventListener('change', reset, { signal: abort.signal });
  restart.addEventListener('click', reset, { signal: abort.signal });

  for (const control of [pixelPose, saraPose, pixelX, saraX, pixelY, grid])
    control.addEventListener('input', reset, { signal: abort.signal });
  view.addEventListener(
    'change',
    // eslint-disable-next-line max-lines-per-function -- Ansichtsgröße und Startpositionen wechseln gemeinsam mit dem Kamerapreset.
    () => {
      const fitted = view.value === 'fit' || view.value === 'game';

      viewport.dataset.view = view.value;
      stage.style.width = fitted ? '100%' : `${960 * Number(view.value)}px`;
      stage.style.maxWidth = fitted ? '960px' : 'none';

      if (view.value === 'game') {
        pixelX.value = String(homecomingPositions(LIVING_ROOM.width).pixelSeatX);
        saraX.value = String(homecomingPositions(LIVING_ROOM.width).saraEndX);
      }

      reset();
    },
    { signal: abort.signal },
  );
  toolbar.append(field('Szene', scene), field('Ansicht', view), restart);
  poseControls.append(
    field('Pixel · eigene Pose', pixelPose),
    field('Sara · eigene Pose', saraPose),
    field('Pixel · Position', pixelX),
    field('Sara · Position', saraX),
    field('Pixel · Auflagehöhe', pixelY),
    field('Anker anzeigen', grid),
  );
  details.append(summary, poseControls);
  stage.prepend(canvas);
  viewport.append(stage);
  card.append(toolbar, viewport, details, info);
  host.append(card);

  return previewControls(card, 'Raumprobe', clock, render, abort);
}

function applyRoomCamera(ctx: CanvasRenderingContext2D, view: string, pixelX: number) {
  if (view !== 'game') return;
  const camera = pilotGameCamera(pixelX, LIVING_ROOM.floor.y);

  ctx.transform(camera.zoom, 0, 0, camera.zoom, -camera.x * camera.zoom, -camera.y * camera.zoom);
}

function drawShadows(ctx: CanvasRenderingContext2D, px: number, py: number, sx: number) {
  ctx.fillStyle = '#241d2740';

  if (py === LIVING_ROOM.floor.y) ctx.fillRect(px - 13, py - 1, 26, 3);
  ctx.fillRect(sx - 12, LIVING_ROOM.floor.y - 1, 24, 3);
}

// eslint-disable-next-line max-lines-per-function -- Die Ankeranzeige zeichnet Boden und beide Bezugspunkte gemeinsam.
function drawAnchors(ctx: CanvasRenderingContext2D, px: number, py: number, sx: number) {
  ctx.strokeStyle = '#98f5df';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(0, LIVING_ROOM.floor.y);
  ctx.lineTo(LIVING_ROOM.width, LIVING_ROOM.floor.y);
  ctx.stroke();
  ctx.setLineDash([]);

  for (const [x, y] of [
    [px, py],
    [sx, LIVING_ROOM.floor.y],
  ]) {
    ctx.strokeRect(x - 4, y - 4, 8, 8);
  }
}
