import { ordinary, threatened, clearCommon, clearLength } from "./forcePush.ts";
import type { Run, Point, Enemy, Shot } from "./run.ts";
import { Rescue } from "./rescue.ts";
export const poses = [
  0, 50, 100, 150, 210, 290, 380, 480, 580, 680, 790, 880, 960,
] as const;
const eps = 1e-8,
  width = 24;
export const reach = 96;
export type Gate = {
  start: number;
  origin: Point;
  dx: number;
  dy: number;
  length: number;
  seen: Set<Enemy>;
  approach?: Map<Enemy, number>;

  cue: number;
  last: number;
};
const missile = (b: Shot) =>
  b.k < 0 && b.insignia === undefined && ordinary(b.source);
const ahead = (g: Gate, p: Point) =>
  (p.x - g.origin.x) * g.dx + (p.y - g.origin.y) * g.dy;
const across = (g: Gate, p: Point) =>
  (p.y - g.origin.y) * g.dx - (p.x - g.origin.x) * g.dy;
const within = (g: Gate, p: Point) =>
  ahead(g, p) >= -eps &&
  ahead(g, p) <= g.length + eps &&
  Math.abs(across(g, p)) <= width + eps;
export function distance(g: Gate, t: number) {
  return g.length * Math.max(0, Math.min(1, (t - 0.15) / 0.33));
}
export { clearLength } from "./forcePush.ts";
export class Aurora extends Rescue<Gate> {
  constructor() {
    super(1, 0.29, 0.96);
  }
  swept = 0;
  blocked = 0;
  request(r: Run, x = 0, y = 0) {
    if (!this.available(r, 0.96)) return false;
    if (Math.hypot(x, y) <= 0.025) {
      x = r.talent.dx;
      y = r.talent.dy;
    }
    const norm = Math.hypot(x, y) || 1,
      dx = x / norm,
      dy = y / norm;
    const length = clearLength(r, r.p, dx, dy);
    if (length < 48 - eps) {
      r.say("Sem passagem");
      return false;
    }
    const g: Gate = {
      start: r.time,
      origin: { x: r.p.x, y: r.p.y },
      dx,
      dy,
      length,
      seen: new Set(),

      cue: 0,
      last: 0,
    };
    const eligible =
      threatened(r) ||
      r.shots.some((b) => missile(b) && b.life > 0 && within(g, b));
    if (!eligible) {
      r.say("Sem ameaça próxima");
      return false;
    }
    if (["Sem passagem", "Sem ameaça próxima"].includes(r.toast))
      r.toastTime = 0;
    this.cast = g;
    this.spend(r);
    this.readyAt = r.time + 30;
    this.swept = this.blocked = 0;
    return true;
  }
  frame(time: number) {
    if (!this.cast) return -1;
    const idx = poses.findIndex(
      (ms) => ms > (time - this.cast!.start) * 1000 + eps,
    );
    return idx > 0 ? idx - 1 : -1;
  }
  protectedAt(time: number) {
    return !!this.cast && time - this.cast.start < 0.8 - eps;
  }
  contact(time: number, e: Enemy) {
    return this.protectedAt(time) && ordinary(e);
  }
  intercept(time: number, b: Shot, before: Point, dt: number, p: Point) {
    const g = this.cast;
    if (!g || !missile(b)) return false;
    const age = time - g.start,
      prev = age - dt;
    // Solve the moving projectile / moving wall intersection, even on a long tick.
    if (dt > 0 && age >= 0.15 - eps && prev <= 0.48 + eps) {
      const lo = Math.max(0, (0.15 - prev) / dt),
        hi = Math.min(1, (0.48 - prev) / dt);
      const a = ahead(g, before) - ((prev - 0.15) * g.length) / 0.33;
      const rate = ahead(g, b) - ahead(g, before) - (dt * g.length) / 0.33;
      const f =
        Math.abs(rate) > eps ? -a / rate : Math.abs(a) < eps ? lo : Infinity;
      if (
        f >= lo - eps &&
        f <= hi + eps &&
        Math.abs(across(g, before) * (1 - f) + across(g, b) * f) <= width + eps
      ) {
        this.blocked++;
        return true;
      }
    }
    // Block before the existing 13-unit guard check, preserving its independent cooldown.
    return this.protectedAt(time) && Math.hypot(b.x - p.x, b.y - p.y) < 13;
  }
  protected reserved(e: Enemy) {
    const c = this.cast;
    return (
      !!c &&
      c.last < 0.48 &&
      within(c, e) &&
      ahead(c, e) >= distance(c, c.last) - eps
    );
  }
  protected resolve(r: Run) {
    const g = this.cast!;
    const age = r.time - g.start;
    while (g.cue < 5 && age + eps >= [0.05, 0.15, 0.29, 0.48, 0.88][g.cue])
      r.sound(["ferrolho", "cravar", "encaixe", "frear", "fecho"][g.cue++]);
    if (age >= 0.15 - eps && g.last < 0.48) {
      const a = distance(g, g.last),
        b = distance(g, age);
      const previous = (g.approach ??= new Map<Enemy, number>());
      const gone = new Set<Enemy>();
      for (const e of r.enemies) {
        if (
          !ordinary(e) ||
          e.hp <= 0 ||
          g.seen.has(e) ||
          Math.abs(across(g, e)) > width + eps
        )
          continue;
        const x = ahead(g, e);
        const old = previous.get(e);
        previous.set(e, x);
        if (
          x > b + eps ||
          (x < a - eps && (old === undefined || old < a - eps))
        )
          continue;
        g.seen.add(e);
        gone.add(e);
        this.swept++;
      }
      clearCommon(r, gone);
    }
    g.last = age;
  }
}
