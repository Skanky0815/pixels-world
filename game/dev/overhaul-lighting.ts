import Phaser from 'phaser';
import type { RoomDefinition } from '../play/content/definitions';
import type { LampLight } from '../play/assets/character-rendering';
import './overhaul-lighting.css';
import { DAYLIGHT_STOPS, lightTime, type LightMode } from '../play/assets/daylight';
import { installWorldLighting, type Lighting } from '../play/assets/world-lighting';
import { installSoftEdges, saraLegComparison } from './soft-edges';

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
function controls(
  state: Lighting,
  abort: AbortController,
  scene: Phaser.Scene,
  softEdges: (enabled: boolean) => void,
) {
  const root = document.createElement('details');
  const summary = document.createElement('summary');
  const panel = document.createElement('div');
  const title = document.createElement('p');
  const select = document.createElement('select');

  root.id = 'rendering-pilot';
  summary.textContent = 'Grafik & Licht';
  panel.className = 'rendering-pilot-controls';
  title.textContent = 'Grafikprüfung · Produktionsgrafiken · unabhängige Lichtquellen';

  for (const [value, label] of [
    ['auto', 'Rundentimer · Mittag → Nacht'],
    ['off', 'Ohne Lichtebene'],
    ...DAYLIGHT_STOPS.map(({ mode, label }) => [mode, label]),
  ])
    select.add(new Option(label, value));
  select.value = state.automatic ? 'auto' : state.mode;
  select.setAttribute('aria-label', 'Lichtvergleich');
  const timeline = timeControl(state, select, abort);

  syncTimeline(scene, state, timeline);

  select.addEventListener(
    'change',
    () => {
      state.automatic = select.value === 'auto';

      if (state.automatic) return;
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
  toggle('Konturen glätten · Figuren & Objekte', panel, softEdges, abort);

  if (new URLSearchParams(location.search).get('edges') === 'sara-legs')
    panel.append(saraLegComparison(scene));

  root.append(summary, panel);
  document.querySelector('.game-header')?.append(root);

  return root;
}

// eslint-disable-next-line max-lines-per-function -- Nur das DEV-Modul liest Vergleichsparameter und erstellt Bedienfelder.
export function installOverhaulLighting(
  scene: Phaser.Scene,
  room: RoomDefinition,
  lamps: () => readonly LampLight[],
) {
  const abort = new AbortController();
  const requested = new URLSearchParams(location.search).get('light');
  const state: Lighting = {
    automatic: !requested || requested === 'auto',
    mode: requested === 'off' ? 'off' : DAYLIGHT_STOPS[lightTime(requested)].mode,
    time: lightTime(requested),
    window: true,
    lamp: true,
    monitor: true,
    ceiling: 0,
  };
  const root = controls(state, abort, scene, installSoftEdges(scene));

  installWorldLighting(scene, room, lamps, state);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    abort.abort();
    root.remove();
  });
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
      state.automatic = false;
      state.time = Number(range.value) / 100;
      state.mode = DAYLIGHT_STOPS[Math.round(state.time)].mode;
      select.value = state.automatic ? 'auto' : state.mode;
    },
    { signal: abort.signal },
  );

  return range;
}

function syncTimeline(scene: Phaser.Scene, state: Lighting, range: HTMLInputElement) {
  const sync = () => {
    if (state.automatic) range.value = String(Math.round(state.time * 100));
  };

  scene.events.on('window-daylight', sync);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off('window-daylight', sync));
}
