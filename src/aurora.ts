import type { Run, Point, Enemy, Shot, Body } from "./run.ts";
import { Rescue } from "./rescue.ts";
export const poses = [
  0, 50, 100, 150, 210, 290, 380, 480, 580, 680, 790, 880, 960,
] as const;
const eps = 1e-8,
  width = 24;
export const reach = 96;
type Push = { enemy: Enemy; from: Point; to: Point; when: number };
export type Gate = {
  start: number;
  origin: Point;
  dx: number;
  dy: number;
  length: number;
  seen: Set<Enemy>;
  approach?: Map<Enemy, number>;
  moving: Push[];
  cue: number;
  last: number;
};
const ordinary = (e?: Enemy) => !!e && !e.elite && e.k !== 8;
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
// Exact distance to a wall along a ray, expanding obstacles by the moving body's radius.
export function clearLength(
  r: Run,
  p: Body,
  x: number,
  y: number,
  limit = reach,
) {
  const space = (u: number, a: number, b: number) =>
    u > eps ? b / u : u < -eps ? -a / u : Infinity;
  let d = Math.min(
    limit,
    space(x, p.x - 30 - p.r, 1050 - p.r - p.x),
    space(y, p.y - 70 - p.r, 1410 - p.r - p.y),
  );
  for (const b of r.obstacles) {
    const ax = b.x - p.x,
      ay = b.y - p.y,
      along = ax * x + ay * y,
      rad = p.r + b.r;
    if (along <= 0 || along > d + rad) continue;
    const gap = rad ** 2 - (ax * y - ay * x) ** 2;
    if (gap > eps) d = Math.min(d, along - Math.sqrt(gap));
  }
  return Math.max(0, d);
}
// Search a small fan on the nearest flank before falling back to the far one.
// Test the entire segment, not only the landing point. Reserve landing slots.
function destination(r: Run, g: Gate, e: Enemy) {
  const z = across(g, e),
    prefer = z ? Math.sign(z) : e.id % 2 ? 1 : -1;
  for (const sign of [prefer, -prefer]) {
    const min = width + e.r - sign * z;
    for (const offset of [0, 6, -6, 12, -12]) {
      const shift = Math.min(min * 0.42, Math.abs(offset)) * Math.sign(offset);
      const dx = -g.dy * sign * min + g.dx * shift,
        dy = g.dx * sign * min + g.dy * shift;
      const length = Math.hypot(dx, dy),
        x = dx / length,
        y = dy / length;
      const limit = clearLength(r, e, x, y, length + 24);
      for (let d = length; d <= limit + eps; d += 3) {
        const to = { x: e.x + x * d, y: e.y + y * d };
        if (
          g.moving.some(
            (p) =>
              p.enemy !== e &&
              (p.to.x - to.x) ** 2 + (p.to.y - to.y) ** 2 <
                (e.r + p.enemy.r) ** 2,
          )
        )
          continue;
        if (
          r.enemies.some(
            (b) =>
              b !== e &&
              b.hp > 0 &&
              (b.x - to.x) ** 2 + (b.y - to.y) ** 2 < (e.r + b.r) ** 2,
          )
        )
          continue;
        return to;
      }
    }
  }
}
export class Aurora extends Rescue<Gate> {
  constructor() {
    super(1);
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
      moving: [],
      cue: 0,
      last: 0,
    };
    const eligible =
      r.enemies.some(
        (e) =>
          ordinary(e) &&
          e.hp > 0 &&
          (within(g, e) || Math.hypot(e.x - r.p.x, e.y - r.p.y) <= e.r + r.p.r),
      ) || r.shots.some((b) => missile(b) && b.life > 0 && within(g, b));
    if (!eligible) {
      r.say("Sem ameaça à frente");
      return false;
    }
    if (["Sem passagem", "Sem ameaça à frente"].includes(r.toast))
      r.toastTime = 0;
    this.cast = g;
    this.spent++;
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
  step(r: Run) {
    if (r.talent.id !== 1) return;
    this.grant(r);
    const g = this.cast;
    if (!g) return;
    if (this.locked(r)) {
      this.cast = undefined;
      return;
    }
    const age = r.time - g.start;
    while (g.cue < 5 && age + eps >= [0.05, 0.15, 0.29, 0.48, 0.88][g.cue])
      r.sound(["ferrolho", "cravar", "encaixe", "frear", "fecho"][g.cue++]);
    if (age >= 0.15 - eps && g.last < 0.48) {
      const a = distance(g, g.last),
        b = distance(g, age);
      const previous = (g.approach ??= new Map<Enemy, number>());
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
        const to = destination(r, g, e);
        if (!to) continue;
        this.swept++;
        g.moving.push({
          enemy: e,
          from: { x: e.x, y: e.y },
          to,
          when: Math.max(g.last, 0.15 + (x / g.length) * 0.33),
        });
      }
    }
    g.last = age;
    g.moving = g.moving.filter(({ enemy: e, from, to, when }) => {
      if (e.hp <= 0 || !ordinary(e)) return false;
      const u = Math.min(1, Math.max(0, (age - when) / 0.135)),
        t = u * (2 - u);
      const dx = from.x + (to.x - from.x) * t - e.x,
        dy = from.y + (to.y - from.y) * t - e.y;
      const len = Math.hypot(dx, dy);
      if (len > eps) {
        const d = clearLength(r, e, dx / len, dy / len, len);
        e.x += (dx * d) / len;
        e.y += (dy * d) / len;
      }
      return u < 1;
    });
    if (age >= 0.96 - eps) this.cast = undefined;
  }
}
