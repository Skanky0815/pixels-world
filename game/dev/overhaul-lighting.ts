import Phaser from 'phaser';
import type { RoomDefinition } from '../play/content/definitions';
import type { LampLight } from '../play/assets/character-rendering';
import './overhaul-lighting.css';
import {
  DAYLIGHT_STOPS,
  daylightAt,
  lightTime,
  colorCss,
  type LightMode,
} from './overhaul-daylight';
import { windowPanes } from './overhaul-window-panes';

interface Lighting {
  mode: LightMode;
  time: number;
  window: boolean;
  lamp: boolean;
  monitor: boolean;
}

function choice(label: string, control: HTMLElement) {
  const field = document.createElement('label');

  field.append(label, control);

  return field;
}

// eslint-disable-next-line max-lines-per-function -- Checkbox und szenengebundener Listener werden gemeinsam angelegt.
function toggle(
  label: string,
  root: HTMLElement,
  changed: (on: boolean) => void,
  abort: AbortController,
) {
  const input = document.createElement('input');

  input.type = 'checkbox';
  input.checked = true;
  input.addEventListener('change', () => changed(input.checked), { signal: abort.signal });
  root.append(choice(label, input));
}

// eslint-disable-next-line max-lines-per-function -- Die DEV-Leiste hält drei getrennte Lichtquellen und den expliziten Vergleichsmodus zusammen.
function controls(state: Lighting, abort: AbortController, scene: Phaser.Scene) {
  const root = document.createElement('details');
  const summary = document.createElement('summary');
  const panel = document.createElement('div');
  const title = document.createElement('p');
  const select = document.createElement('select');

  root.id = 'rendering-pilot';
  summary.textContent = 'Grafik & Licht';
  panel.className = 'rendering-pilot-controls';
  title.textContent =
    'Renderingpilot · neue Figuren · Saras Reaktionen/Streicheln: vorläufige Standpose';

  for (const [value, label] of [
    ['off', 'Ohne Lichtebene'],
    ...DAYLIGHT_STOPS.map(({ mode, label }) => [mode, label]),
  ])
    select.add(new Option(label, value));
  select.value = state.mode;
  select.setAttribute('aria-label', 'Lichtvergleich');
  const timeline = timeControl(state, select, abort);

  select.addEventListener(
    'change',
    () => {
      state.mode = select.value as LightMode;
      state.time = lightTime(select.value);
      timeline.value = String(state.time * 100);
    },
    { signal: abort.signal },
  );
  panel.append(
    title,
    choice('Lichtvergleich', select),
    choice('Tageszeit · Tag → Nacht', timeline),
  );
  toggle(
    'Fensterlicht',
    panel,
    (on) => {
      state.window = on;
    },
    abort,
  );
  toggle(
    'Lampenlicht',
    panel,
    (on) => {
      state.lamp = on;
    },
    abort,
  );
  toggle(
    'Monitorlicht',
    panel,
    (on) => {
      state.monitor = on;
    },
    abort,
  );
  toggle(
    'Fenstertiefe',
    panel,
    (on) => {
      scene.events.emit('window-parallax-toggle', on);
    },
    abort,
  );
  root.append(summary, panel);
  document.querySelector('.game-header')?.append(root);

  return root;
}

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);

  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// eslint-disable-next-line max-lines-per-function -- Der Strahl beginnt an jeder Glasöffnung; Rahmen und Fensterbank sind keine Lichtquellen.
function windowLight(ctx: CanvasRenderingContext2D, room: RoomDefinition, time: number) {
  const daylight = daylightAt(time);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  for (const box of room.decorations.flatMap(windowPanes)) {
    const distance = room.height - box.y;
    const direction =
      Math.abs(daylight.direction) * (box.x + box.width / 2 < room.width / 2 ? 1 : -1);
    const gradient = ctx.createLinearGradient(box.x, box.y, box.x + direction, room.height);

    gradient.addColorStop(0, colorCss(daylight.beam));
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.globalAlpha = daylight.strength;
    ctx.beginPath();
    ctx.moveTo(box.x, box.y);
    ctx.lineTo(box.x + box.width, box.y);
    ctx.lineTo(box.x + box.width + direction + distance * 0.15, room.height);
    ctx.lineTo(box.x + direction - distance * 0.15, room.height);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function clearWindowTint(ctx: CanvasRenderingContext2D, room: RoomDefinition) {
  ctx.fillStyle = '#ffffff';

  for (const box of room.decorations.flatMap(windowPanes))
    ctx.fillRect(box.x, box.y, box.width, box.height);
}

// eslint-disable-next-line max-lines-per-function -- Gemeinsames Umgebungslicht und unabhängige lokale Quellen teilen eine einzige Canvas-Maske; UI bleibt außerhalb dieser Ebene.
function paint(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  lamps: readonly LampLight[],
  state: Lighting,
) {
  ctx.clearRect(0, 0, room.width, room.height);
  ctx.fillStyle = colorCss(daylightAt(state.time).ambient);
  ctx.fillRect(0, 0, room.width, room.height);

  if (state.window) windowLight(ctx, room, state.time);

  if (state.lamp) paintLamps(ctx, lamps);

  if (state.monitor) paintMonitor(ctx, room);
  clearWindowTint(ctx, room);
}

// eslint-disable-next-line max-lines-per-function -- Maske, Bedienung und echte Lampenbewegung werden mit derselben Szene aufgebaut und vollständig abgemeldet.
export function installOverhaulLighting(
  scene: Phaser.Scene,
  room: RoomDefinition,
  lamps: () => readonly LampLight[],
) {
  const abort = new AbortController();
  const requested = new URLSearchParams(location.search).get('light');
  const state: Lighting = {
    mode: requested === 'off' ? 'off' : DAYLIGHT_STOPS[lightTime(requested)].mode,
    time: lightTime(requested),
    window: true,
    lamp: true,
    monitor: true,
  };
  const root = controls(state, abort, scene);
  const key = `overhaul-light-${scene.sys.settings.key}`;

  if (scene.textures.exists(key)) scene.textures.remove(key);
  const texture = scene.textures.createCanvas(key, room.width, room.height);

  if (!texture) throw new Error('Lichtmaske konnte nicht erstellt werden');
  const overlay = scene.add
    .image(0, 0, key)
    .setOrigin(0)
    .setDepth(13.5)
    .setBlendMode(Phaser.BlendModes.MULTIPLY);
  let previous = '';
  // eslint-disable-next-line max-lines-per-function -- Nur geänderte Quellen oder Einstellungen zeichnen die gemeinsame Maske neu.
  const refresh = () => {
    const current = lamps();
    const signature = JSON.stringify([
      state,
      current.map(({ x, y, angle, state }) => [
        Math.round(x),
        Math.round(y),
        Math.round(angle),
        state,
      ]),
    ]);

    overlay.setVisible(state.mode !== 'off');

    if (signature === previous) return;
    previous = signature;
    scene.events.emit('window-daylight', daylightAt(state.mode === 'off' ? 0 : state.time));
    paint(texture.context, room, current, state);
    texture.refresh();
  };

  refresh();
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, refresh);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, refresh);
    abort.abort();
    root.remove();
  });
}

// eslint-disable-next-line max-lines-per-function -- Die Lampe folgt ihrer echten Position und Drehung und erlischt nach dem Bruch.
function paintLamps(ctx: CanvasRenderingContext2D, lamps: readonly LampLight[]) {
  for (const lamp of lamps) {
    if (lamp.state === 'broken') continue;
    const angle = (lamp.angle * Math.PI) / 180;
    const offset = lamp.bodyHeight * 0.35;

    glow(
      ctx,
      lamp.x + Math.sin(angle) * offset,
      lamp.y - Math.cos(angle) * offset,
      160,
      'rgba(255,223,160,0.95)',
    );
  }
}

function paintMonitor(ctx: CanvasRenderingContext2D, room: RoomDefinition) {
  for (const entry of room.decorations) {
    if (entry.kind !== 'image' || entry.asset !== 'study-monitor') continue;
    const box = entry.bounds;

    glow(ctx, box.x + box.width / 2, box.y + box.height / 3, 125, 'rgba(170,216,255,0.85)');
  }
}

// eslint-disable-next-line max-lines-per-function -- Der Regler liefert beliebige Zwischenstufen; Presets bleiben über dieselbe Auswahl erreichbar.
function timeControl(state: Lighting, select: HTMLSelectElement, abort: AbortController) {
  const range = document.createElement('input');

  range.type = 'range';
  range.min = '0';
  range.max = '300';
  range.step = '1';
  range.value = String(state.time * 100);
  range.setAttribute('aria-label', 'Tageszeit');
  range.addEventListener(
    'input',
    () => {
      state.time = Number(range.value) / 100;
      state.mode = DAYLIGHT_STOPS[Math.round(state.time)].mode;
      select.value = state.mode;
    },
    { signal: abort.signal },
  );

  return range;
}
