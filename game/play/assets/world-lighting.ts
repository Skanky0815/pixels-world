import Phaser from 'phaser';
import { drawCeilingLight, paintCeilingLight, drawWallSwitch } from './ceiling-light';
import type { RoomDefinition } from '../content/definitions';
import type { LampLight } from './character-rendering';
import type { RoundSnapshot } from '../domain/round-controller';
import {
  daylightAt,
  colorCss,
  roundDaylightTime,
  DAYLIGHT_STOPS,
  type LightMode,
} from './daylight';
import { windowPanes } from './window-panes';
import { monitorLightBounds } from './monitor-view';
import { backdropPadding } from '../follow-camera-preview';

export interface Lighting {
  mode: LightMode;
  automatic: boolean;
  time: number;
  window: boolean;
  lamp: boolean;
  monitor: boolean;
  ceiling: number;
}

// eslint-disable-next-line max-lines-per-function -- Alle Standardwerte des gemeinsamen Lichtzustands stehen in einer vollständigen Initialisierung.
export function defaultLighting(): Lighting {
  return {
    mode: 'day',
    automatic: true,
    time: 0,
    window: true,
    lamp: true,
    monitor: true,
    ceiling: 0,
  };
}

const lightingStates = new WeakMap<Phaser.Scene, Lighting>();

export function observeWorldLighting(scene: Phaser.Scene) {
  const state = lightingStates.get(scene);

  return state ? Object.freeze({ ...state }) : null;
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
    const direction = Math.abs(daylight.direction);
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
  padding: number,
) {
  const width = room.width + padding * 2;
  const height = room.height + padding;

  ctx.save();
  ctx.translate(padding, 0);
  ctx.clearRect(-padding, 0, width, height);
  ctx.fillStyle = colorCss(daylightAt(state.time).ambient);
  ctx.fillRect(-padding, 0, width, height);

  if (state.window) windowLight(ctx, room, state.time);

  if (state.lamp) paintLamps(ctx, lamps);

  if (state.monitor) paintMonitor(ctx, room);
  paintCeilingLight(ctx, room, state.ceiling, padding);
  clearWindowTint(ctx, room);
  ctx.restore();
}

// eslint-disable-next-line max-lines-per-function -- Maske, Bedienung und echte Lampenbewegung werden mit derselben Szene aufgebaut und vollständig abgemeldet.
export function installWorldLighting(
  scene: Phaser.Scene,
  room: RoomDefinition,
  lamps: () => readonly LampLight[],
  state: Lighting = defaultLighting(),
) {
  lightingStates.set(scene, state);
  drawCeilingLight(scene, room);
  const rocker = drawWallSwitch(scene, room);

  const advance = (round: RoundSnapshot, goalProgress: number, delta: number, lightOn: boolean) => {
    rocker.setRotation(lightOn ? 0.1 : -0.1);

    if (lightOn) state.ceiling = Math.min(1, state.ceiling + Math.max(0, delta) / 500);

    if (!state.automatic) return;
    state.time = roundDaylightTime(round, goalProgress);
    state.mode = DAYLIGHT_STOPS[Math.min(3, Math.floor(state.time))].mode;
  };

  scene.events.on('round-daylight', advance);
  const key = `overhaul-light-${scene.sys.settings.key}`;

  if (scene.textures.exists(key)) scene.textures.remove(key);
  const padding = backdropPadding(room.width);
  const texture = scene.textures.createCanvas(key, room.width + padding * 2, room.height + padding);

  if (!texture) throw new Error('Lichtmaske konnte nicht erstellt werden');
  const overlay = scene.add
    .image(-padding, 0, key)
    .setOrigin(0)
    .setDepth(13.5)
    .setBlendMode(Phaser.BlendModes.MULTIPLY);
  let previous = '';
  // eslint-disable-next-line max-lines-per-function -- Nur geänderte Quellen oder Einstellungen zeichnen die gemeinsame Maske neu.
  const refresh = () => {
    const current = lamps();
    const signature = JSON.stringify([
      { ...state, time: Math.round(state.time * 100) / 100 },
      current.map(({ x, y, visualX, visualY, angle, state }) => [
        Math.round(x),
        Math.round(y),
        Math.round(visualX ?? x),
        Math.round(visualY ?? y),
        Math.round(angle),
        state,
      ]),
    ]);

    overlay.setVisible(state.mode !== 'off');

    if (signature === previous) return;
    previous = signature;
    scene.events.emit('window-daylight', daylightAt(state.mode === 'off' ? 0 : state.time));
    paint(texture.context, room, current, state, padding);
    texture.refresh();
  };

  refresh();
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, refresh);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, refresh);
    scene.events.off('round-daylight', advance);
    lightingStates.delete(scene);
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
      (lamp.visualX ?? lamp.x) + Math.sin(angle) * offset,
      (lamp.visualY ?? lamp.y) - Math.cos(angle) * offset,
      160,
      'rgba(255,223,160,0.95)',
    );
  }
}

function paintMonitor(ctx: CanvasRenderingContext2D, room: RoomDefinition) {
  for (const entry of room.decorations) {
    const box = monitorLightBounds(room, entry);

    if (!box) continue;

    glow(ctx, box.x + box.width / 2, box.y + box.height / 2, 125, 'rgba(170,216,255,0.85)');
  }
}
