import { Rescue } from "./rescue.ts";
import { ordinary, clearCommon, clearLength } from "./forcePush.ts";
import type { Run, Enemy, Point, Shot } from "./run.ts";
export const poses = [
  0, 55, 115, 175, 240, 310, 380, 465, 575, 710, 6380, 6570, 6740,
];
export const duration = poses[12] / 1000;
const eps = 1e-8;
export const formSeconds = 6,
  cry = poses[6] / 1000;
type Fist = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  born: number;
  range: number;
  impact?: number;
};
type Cast = {
  hand?: Fist;
  aiming?: { target: Enemy; start: number; face: number };
  next?: number;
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
function visibleFrom(r: Run, b: Fist, e: Enemy) {
  const x = e.x - b.x,
    y = e.y - b.y,
    d = Math.hypot(x, y);
  return (
    clearLength(r, { x: b.x, y: b.y, r: 3 }, x / (d || 1), y / (d || 1), d) +
      eps >=
    d
  );
}
export class Fera extends Rescue<Cast> {
  lastClear = 0;
  punches = 0;
  knocked = 0;
  remaining(t: number) {
    const c = this.cast;
    if (!c?.origin || t + eps >= c.start + cry + formSeconds) return 0;
    return Math.max(0, Math.min(formSeconds, c.start + cry + formSeconds - t));
  }
  private fists(r: Run, c: Cast) {
    const t = r.time;
    if (!this.remaining(t)) {
      c.hand = undefined;
      c.aiming = undefined;
      return;
    }
    const visible = (e: Enemy) => {
      const dx = e.x - r.p.x,
        dy = e.y - r.p.y,
        d = Math.hypot(dx, dy);
      return (
        d <= 172 &&
        e.hp > 0 &&
        ordinary(e) &&
        clearLength(r, r.p, dx / (d || 1), dy / (d || 1), d) + eps >= d
      );
    };
    if (
      !c.aiming &&
      t + eps >= (c.next ?? c.start + 1.07) &&
      this.remaining(t) > 0.53
    ) {
      let target: Enemy | undefined,
        dist = Infinity;
      for (const e of r.enemies) {
        const d = Math.hypot(e.x - r.p.x, e.y - r.p.y);
        if (d < dist && visible(e)) {
          target = e;
          dist = d;
        }
      }
      if (target)
        c.aiming = { target, start: t, face: target.x < r.p.x ? -1 : 1 };
      else c.next = t + 0.08;
    }
    if (c.aiming && t - c.aiming.start + eps >= 0.15) {
      const e = c.aiming.target;
      c.aiming = undefined;
      if (visible(e) && this.remaining(t) > 0.31) {
        const x = e.x - r.p.x,
          y = e.y - r.p.y,
          d = Math.hypot(x, y);
        c.hand = {
          x: r.p.x,
          y: r.p.y,
          dx: d ? x / d : r.face,
          dy: y / (d || 1),
          born: t,
          range: 0,
        };
        c.next = t + 0.61;
        this.punches++;
        r.sound("punho");
      }
    }
    const b = c.hand;
    if (!b) return;
    if (b.impact !== undefined) {
      if (t - b.impact >= 0.17) c.hand = undefined;
      return;
    }
    const from = b.range,
      to = Math.min(178, 16 + (t - b.born) * 540);
    const stop = clearLength(r, { x: b.x, y: b.y, r: 3 }, b.dx, b.dy, to);
    let hit: Enemy | undefined,
      end = stop;
    for (const e of r.enemies) {
      if (!ordinary(e) || e.hp <= 0) continue;
      const x = e.x - b.x,
        y = e.y - b.y,
        u = x * b.dx + y * b.dy,
        side = x * b.dy - y * b.dx;
      const rr = (e.r + 8) ** 2 - side ** 2;
      if (rr < 0 || u + Math.sqrt(rr) < from) continue;
      const d = Math.max(from, u - Math.sqrt(rr));
      if (d <= end && visibleFrom(r, b, e)) {
        end = d;
        hit = e;
      }
    }
    b.range = end;
    if (hit || stop < to || to >= 178) {
      b.impact = t;
      if (hit) {
        const gone = new Set(
          r.enemies.filter(
            (e) =>
              ordinary(e) &&
              e.hp > 0 &&
              Math.hypot(e.x - hit!.x, e.y - hit!.y) <= 21 &&
              visibleFrom(r, b, e),
          ),
        );
        this.knocked += gone.size;
        clearCommon(r, gone);
        r.sound("estalo");
      }
    }
  }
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
    this.lastClear = this.blocked = this.punches = this.knocked = 0;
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
      this.spend(r);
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
    if (c.origin) this.fists(r, c);
    if (ms >= poses[10] && c.cue === 2) {
      c.cue++;
      r.sound("fivela");
    }
  }
}
