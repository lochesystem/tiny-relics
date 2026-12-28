import { ordinary, threatened, clearCommon } from "./forcePush.ts";
import { Rescue } from "./rescue.ts";
import type { Run, Enemy, Point, Shot } from "./run.ts";
export const poses = [
  0, 50, 100, 160, 220, 290, 360, 440, 530, 580, 660, 760, 880,
] as const;
export const radius = 85,
  impact = poses[8] / 1000,
  duration = 1.2;
const cues = [
  "fechos",
  "folhas",
  "invocar",
  "iris",
  "ruptura",
  "cristais",
] as const;
const at = [2, 3, 4, 7, 8, 10];
type Ritual = { start: number; origin?: Point; cue: number; saved: boolean };
const eps = 1e-8;
export class Eclipse extends Rescue<Ritual> {
  lastClear = 0;
  constructor() {
    super(2, impact, duration);
  }
  request(r: Run) {
    if (!this.available(r, duration)) return false;
    if (!threatened(r)) {
      r.say("Sem ameaça próxima");
      return false;
    }
    this.lastClear = 0;
    this.cast = { start: r.time, cue: 0, saved: false };
    return true;
  }
  frame(t: number) {
    if (!this.cast) return -1;
    const ms = (t - this.cast.start) * 1000 + eps;
    return ms < 0 || ms >= poses[12] ? -1 : poses.findIndex((x) => x > ms) - 1;
  }
  contact(t: number, e: Enemy) {
    if (!this.cast || t - this.cast.start >= 0.88 - eps || !ordinary(e))
      return false;
    this.cast.saved = true;
    return true;
  }
  intercept(t: number, b: Shot) {
    return (
      b.k < 0 &&
      b.insignia === undefined &&
      !!b.source &&
      this.contact(t, b.source)
    );
  }
  protected resolve(r: Run) {
    const c = this.cast!,
      age = r.time - c.start;
    if (!c.origin && age >= impact - eps) {
      if (!c.saved && !threatened(r)) {
        this.cast = undefined;
        this.readyAt = c.start + duration;
        return;
      }
      c.origin = { x: r.p.x, y: r.p.y };
      const gone = new Set(
        r.enemies.filter(
          (e) =>
            e.hp > 0 &&
            ordinary(e) &&
            Math.hypot(e.x - r.p.x, e.y - r.p.y) <= radius + eps,
        ),
      );
      this.lastClear = gone.size;
      this.spend(r);
      this.readyAt = c.start + 30;
      clearCommon(r, gone);
    }
    while (c.cue < cues.length && age * 1000 + eps >= poses[at[c.cue]])
      r.sound(cues[c.cue++]);
  }
}
