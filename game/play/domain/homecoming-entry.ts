export const ENTRY_WALK_MS = 1200;
export const SWITCH_DURATION_MS = 800;
export const SWITCH_START_MS = ENTRY_WALK_MS * 0.86;
export const SWITCH_PRESS_MS = SWITCH_START_MS + SWITCH_DURATION_MS / 2;
export const ENTRY_DURATION_MS = ENTRY_WALK_MS + SWITCH_DURATION_MS;

/** Pause at the door jamb, reach, press once, then finish the remaining walk. */
// eslint-disable-next-line max-lines-per-function -- Standpause, Schaltpose und Druckzeit teilen denselben aktiven Zeitwert.
export function homecomingEntry(elapsed: number, started = true, stopProgress = 0.86) {
  const time = Math.max(0, elapsed);
  const start = ENTRY_WALK_MS * stopProgress;
  const switching = started && time >= start && time < start + SWITCH_DURATION_MS;
  const walking = time - Math.max(0, Math.min(SWITCH_DURATION_MS, time - start));

  return {
    entryProgress: Math.min(1, walking / ENTRY_WALK_MS),
    switchProgress: switching ? (time - start) / SWITCH_DURATION_MS : null,
    lightOn: started && time >= start + SWITCH_DURATION_MS / 2,
  };
}
