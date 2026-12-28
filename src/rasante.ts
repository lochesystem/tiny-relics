import { Rescue } from "./rescue.ts";
import {
  ordinary,
  clearCommon,
  clearLength,
  waveDuration,
  flight,
} from "./forcePush.ts";
import type { Run, Point, Shot, Enemy } from "./run.ts";
export const poses = [
  0, 50, 100, 150, 210, 275, 345, 420, 490, 575, 670, 780, 900,
] as const;
const launch = poses[3] / 1000,
  land = poses[7] / 1000,
  eps = 1e-8;
export const duration = land + waveDuration + flight;
type Dive = {
  start: number;
  origin?: Point;
  dx: number;
  dy: number;
  length: number;
  travelled: number;
  cue: number;
  committed: boolean;
  caught: boolean;
  stopped: boolean;
};
// Include the full body radius of a resisting enemy, even if it enters mid-flight.
function corridor(r: Run, dx: number, dy: number, limit = 112) {
  let length = clearLength(r, r.p, dx, dy, limit);
  for (const e of r.enemies) {
    if (e.hp <= 0 || ordinary(e)) continue;
    const x = e.x - r.p.x,
      y = e.y - r.p.y,
      along = x * dx + y * dy;
    if (along <= 0) continue;
    const q = (r.p.r + e.r) ** 2 - (x * dy - y * dx) ** 2;
    if (q > 0) length = Math.min(length, Math.max(0, along - Math.sqrt(q)));
  }
  return length;
}
const threat = (r: Run) =>
  r.enemies.some(
    (e) =>
      e.hp > 0 &&
      ordinary(e) &&
      Math.hypot(e.x - r.p.x, e.y - r.p.y) <= 56 + eps,
  );
export class Rasante extends Rescue<Dive> {
  lastClear = 0;
  constructor() {
    super(3, land, duration);
  }
  request(r: Run, x = 0, y = 0) {
    if (!this.available(r, duration)) return false;
    if (!threat(r)) {
      r.say("Sem ameaça próxima");
      return false;
    }
    if (Math.hypot(x, y) <= 0.025) {
      x = r.talent.dx;
      y = r.talent.dy;
    }
    const d = Math.hypot(x, y);
    if (!d) return false;
    const dx = x / d,
      dy = y / d,
      length = corridor(r, dx, dy);
    if (length < 40 - eps) {
      r.say("Sem espaço para o rasante");
      return false;
    }
    this.lastClear = 0;
    this.cast = {
      start: r.time,
      dx,
      dy,
      length,
      travelled: 0,
      cue: 0,
      committed: false,
      caught: false,
      stopped: false,
    };
    r.sound("assobio");
    r.talent.dx = dx;
    r.talent.dy = dy;
    r.dir = Math.abs(dx) > Math.abs(dy) ? 2 : dy < 0 ? 1 : 0;
    r.face = r.dir === 2 && dx < 0 ? -1 : 1;
    if (r.snow) r.snow.vx = r.snow.vy = 0;
    return true;
  }
  frame(t: number) {
    if (!this.cast) return -1;
    const ms = (t - this.cast.start) * 1000 + eps;
    return ms < 0 || ms >= poses[12]
      ? -1
      : poses.findIndex((at) => ms < at) - 1;
  }
  contact(t: number, e: Enemy) {
    if (!this.cast || t - this.cast.start >= 0.6 - eps || !ordinary(e))
      return false;
    this.cast.caught = true;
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
    if (c.origin) return;
    if (age >= 0.1 - eps && !c.cue) {
      r.sound("luva");
      c.cue++;
    }
    if (age < launch - eps) return;
    if (!c.committed) {
      c.length = corridor(r, c.dx, c.dy);
      if (c.length < 40 - eps || (!c.caught && !threat(r))) {
        r.say(
          c.length < 40 - eps
            ? "Sem espaço para o rasante"
            : "Sem ameaça próxima",
        );
        this.cast = undefined;
        this.readyAt = r.time + 0.5;
        return;
      }
      c.committed = true;
      r.sound("asas");
    }
    const u = Math.min(1, Math.max(0, (age - launch) / (land - launch)));
    const goal = c.length * u * (2 - u);
    if (!c.stopped) {
      const want = Math.max(0, goal - c.travelled),
        dist = corridor(r, c.dx, c.dy, want);
      const { x, y } = r.p;
      const gone = new Set<Enemy>();
      for (const e of r.enemies) {
        if (e.hp <= 0 || !ordinary(e)) continue;
        const a = e.x - x,
          b = e.y - y,
          s = a * c.dx + b * c.dy;
        // Sweep the span between consecutive wing positions, including the end plane.
        if (
          s < -eps ||
          s > dist + eps ||
          Math.abs(a * c.dy - b * c.dx) > 16 + eps
        )
          continue;
        const range = Math.hypot(a, b),
          norm = range || 1;
        if (
          clearLength(r, { x, y, r: 0 }, a / norm, b / norm, range) + eps >=
          range
        )
          gone.add(e);
      }
      this.lastClear += gone.size;
      clearCommon(r, gone);
      r.p.x += dist * c.dx;
      r.p.y += dist * c.dy;
      c.travelled += dist;
      if (dist + eps < want) c.stopped = true;
    }
    if (age >= land - eps) {
      c.origin = { x: r.p.x, y: r.p.y };
      this.spend(r);
      this.readyAt = c.start + 30;
    }
  }
}
