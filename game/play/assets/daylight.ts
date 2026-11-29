import type { RoundSnapshot } from '../domain/round-controller.ts';
export type LightMode = 'off' | 'day' | 'afternoon' | 'evening' | 'night';
export const DAYLIGHT_STOPS = [
  {
    mode: 'day',
    label: 'Fensterlicht · Tag',
    ambient: 0xd5d2c9,
    outside: 0xffffff,
    beam: 0xfff6d8,
    strength: 0.65,
    direction: -200,
  },
  {
    mode: 'afternoon',
    label: 'Später Nachmittag',
    ambient: 0xb8a49d,
    outside: 0xffc69a,
    beam: 0xffcb87,
    strength: 0.6,
    direction: -320,
  },
  {
    mode: 'evening',
    label: 'Abenddämmerung',
    ambient: 0x797b9b,
    outside: 0x9397ba,
    beam: 0xc6c4ef,
    strength: 0.22,
    direction: -240,
  },
  {
    mode: 'night',
    label: 'Nacht · Mondlicht',
    ambient: 0x414e70,
    outside: 0x40527c,
    beam: 0xb8d3ff,
    strength: 0.38,
    direction: -180,
  },
] as const;

function blend(from: number, to: number, amount: number) {
  return [16, 8, 0].reduce(
    (color, shift) =>
      color |
      (Math.round(((from >> shift) & 255) * (1 - amount) + ((to >> shift) & 255) * amount) <<
        shift),
    0,
  );
}

// eslint-disable-next-line max-lines-per-function -- Dieselbe begrenzte Tageszeit interpoliert Außenansicht, Raum und Fensterquelle ohne Sprünge.
export function daylightAt(value: number) {
  const time = Math.max(0, Math.min(3, value));
  const index = Math.min(2, Math.floor(time));
  const from = DAYLIGHT_STOPS[index];
  const to = DAYLIGHT_STOPS[index + 1];
  const amount = time - index;

  return {
    ambient: blend(from.ambient, to.ambient, amount),
    outside: blend(from.outside, to.outside, amount),
    beam: blend(from.beam, to.beam, amount),
    strength: from.strength + (to.strength - from.strength) * amount,
    direction: from.direction + (to.direction - from.direction) * amount,
    moon: Math.max(0, time - 2),
  };
}

export function lightTime(mode: string | null) {
  return Math.max(
    0,
    DAYLIGHT_STOPS.findIndex((stop) => stop.mode === mode),
  );
}

export function colorCss(color: number) {
  return `#${color.toString(16).padStart(6, '0')}`;
}

/** Timer-driven noon→night; an early goal fades through the remaining evening before homecoming. */
export function roundDaylightTime(round: RoundSnapshot, previous: number, activeDelta: number) {
  if (round.phase === 'chaos')
    return Math.max(0, Math.min(3, (3 * round.elapsedMs) / round.returnAtMs));

  return round.endReason === 'goal'
    ? Math.min(3, previous + (Math.max(0, activeDelta) * 3) / 1000)
    : 3;
}
