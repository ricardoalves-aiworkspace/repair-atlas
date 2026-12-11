// Tiny promise-based tween runner. Time is scaled by `speed`; `instant` completes everything immediately
// (used for non-animated syncs and automated tests).
export const smooth = (k) => k * k * (3 - 2 * k);
export const easeOut = (k) => 1 - (1 - k) ** 3;
export const linear = (k) => k;

export class Tweens {
  constructor() { this.active = new Set(); this.speed = 1; this.instant = false; }

  run(duration, step, ease = smooth) {
    if (this.instant || duration <= 0) { step(1); return Promise.resolve(); }
    return new Promise((resolve) => {
      this.active.add({ duration, step, ease, elapsed: 0, resolve });
      step(ease(0));
    });
  }

  wait(duration) { return this.run(duration, () => {}, linear); }

  update(dtMs) {
    for (const tw of [...this.active]) {
      tw.elapsed += dtMs * this.speed;
      const k = Math.min(1, tw.elapsed / tw.duration);
      tw.step(tw.ease(k));
      if (k >= 1) { this.active.delete(tw); tw.resolve(); }
    }
  }

  /** Finish every running tween right now. */
  flush() {
    let guard = 0;
    while (this.active.size && guard++ < 50) {
      for (const tw of [...this.active]) { tw.step(1); this.active.delete(tw); tw.resolve(); }
    }
  }

  get busy() { return this.active.size > 0; }
}
