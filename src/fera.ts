import { Rescue } from "./rescue.ts";
import { ordinary, clearCommon, clearLength } from "./forcePush.ts";
import type { Run, Enemy, Point, Shot } from "./run.ts";
export const poses = [
  0, 55, 115, 175, 240, 310, 380, 465, 575, 710, 870, 1060, 1280,
];
export const duration = poses[12] / 1000;
const eps = 1e-8;
type Cast = {
  start: number;
  face: number;
  dir: number;
  origin?: Point;
  saved: boolean;
  cue: number;
};
const danger = (r: Run) =>
  r.enemies.some(
    (e) =>
      ordinary(e) &&
      e.hp > 0 &&
      Math.hypot(e.x - r.p.x, e.y - r.p.y) <= 54 + eps,
  );
export class Fera extends Rescue<Cast> {
  lastClear = 0;
  blocked = 0;
  constructor() {
    super(5, poses[6] / 1000, duration);
  }
  request(r: Run) {
    if (!this.available(r, duration)) return false;
    if (!danger(r)) {
      r.say("Sem ameaça próxima");
      return false;
    }
    this.cast = {
      start: r.time,
      face: r.face,
      dir: r.dir,
      saved: false,
      cue: 0,
    };
    this.lastClear = this.blocked = 0;
    return true;
  }
  frame(t: number) {
    if (!this.cast) return -1;
    const age = (t - this.cast.start) * 1000 + eps;
    if (age < 0 || age >= poses[12]) return -1;
    for (let i = 1; i <= 12; i++) if (age < poses[i]) return i - 1;
    return -1;
  }
  shelter(t: number) {
    return !!this.cast && t + eps < this.cast.start + poses[9] / 1000;
  }
  contact(t: number, e: Enemy) {
    if (!this.cast || !this.shelter(t) || !ordinary(e)) return false;
    this.cast.saved = true;
    return true;
  }
  intercept(r: Run, b: Shot, from: Point) {
    if (
      !this.cast ||
      !this.shelter(r.time) ||
      (b.k !== -1 && b.k !== -2) ||
      !ordinary(b.source) ||
      b.insignia !== undefined
    )
      return false;
    const x = from.x - r.p.x,
      y = from.y - r.p.y,
      dx = b.x - from.x,
      dy = b.y - from.y;
    const u = Math.max(
      0,
      Math.min(1, -(x * dx + y * dy) / (dx * dx + dy * dy || 1)),
    );
    if (Math.hypot(x + dx * u, y + dy * u) >= 9) return false;
    this.cast.saved = true;
    this.blocked++;
    return true;
  }
  protected resolve(r: Run) {
    const c = this.cast!,
      ms = (r.time - c.start) * 1000 + eps;
    if (ms >= poses[1] && c.cue === 0) {
      c.cue++;
      r.sound("bainha");
    }
    if (ms >= poses[4] && c.cue === 1) {
      c.cue++;
      r.sound("folego");
    }
    if (!c.origin && ms >= poses[6]) {
      if (!danger(r) && !c.saved) {
        this.cast = undefined;
        this.readyAt = r.time + 0.4;
        return;
      }
      c.origin = { x: r.p.x, y: r.p.y };
      this.spent++;
      this.readyAt = c.start + 30;
      const gone = new Set(
        r.enemies.filter((e) => {
          if (!ordinary(e) || e.hp <= 0) return false;
          const dx = e.x - r.p.x,
            dy = e.y - r.p.y,
            d = Math.hypot(dx, dy);
          return (
            d <= 46 + eps &&
            clearLength(r, r.p, dx / (d || 1), dy / (d || 1), d) + eps >= d
          );
        }),
      );
      this.lastClear = gone.size;
      clearCommon(r, gone);
      r.sound("uivo");
    }
    if (ms >= poses[10] && c.cue === 2) {
      c.cue++;
      r.sound("fivela");
    }
  }
}
