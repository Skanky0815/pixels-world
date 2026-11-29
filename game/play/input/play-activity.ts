/** Browser lifecycle boundary. No background time is carried into a resumed frame. */
export class PlayActivity {
  private readonly portrait?: MediaQueryList;
  private focused = document.hasFocus();
  private discardDelta = true;
  private paused = false;
  private readonly blur = () => this.setFocus(false);
  private readonly focus = () => this.setFocus(true);
  private readonly visibility = () => this.notify();

  private readonly changed: () => void;

  constructor(changed: () => void, landscapeOnly = false) {
    this.changed = changed;
    this.portrait = landscapeOnly
      ? window.matchMedia('(any-pointer: coarse) and (aspect-ratio < 1/1)')
      : undefined;
    this.portrait?.addEventListener('change', this.visibility);
    window.addEventListener('blur', this.blur);
    window.addEventListener('focus', this.focus);
    document.addEventListener('visibilitychange', this.visibility);
  }

  get active() {
    return this.focused && !document.hidden && !this.paused && !this.portrait?.matches;
  }

  setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;
    this.notify();
  }

  delta(deltaMs: number) {
    if (!this.active) return 0;

    if (this.discardDelta) {
      this.discardDelta = false;

      return 0;
    }

    return Number.isFinite(deltaMs) ? Math.min(100, Math.max(0, deltaMs)) : 0;
  }

  private setFocus(focused: boolean) {
    this.focused = focused;
    this.notify();
  }

  private notify() {
    this.discardDelta = true;
    this.changed();
  }

  destroy() {
    this.portrait?.removeEventListener('change', this.visibility);
    window.removeEventListener('blur', this.blur);
    window.removeEventListener('focus', this.focus);
    document.removeEventListener('visibilitychange', this.visibility);
  }
}
