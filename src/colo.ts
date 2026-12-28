import { Rescue } from "./rescue.ts";
import { ordinary, clearCommon, clearLength } from "./forcePush.ts";
import type { Run, Enemy, Point, Shot } from "./run.ts";
export const rideMs = 5000,
  startMs = 480,
  exitMs = startMs + rideMs;
export const poses = [
  0,
  55,
  110,
  175,
  240,
  320,
  390,
  startMs,
  exitMs,
  exitMs + 75,
  exitMs + 160,
  exitMs + 260,
  exitMs + 360,
];
export const duration = poses[12] / 1000;
const eps = 1e-8;
type Hug = {
  start: number;
  origin?: Point;
  from: Point;
  safe?: Point;
  side: number;
  cue: number;
  saved: boolean;
  released: boolean;
};
const danger = (r: Run) =>
  r.enemies.some(
    (e) =>
      ordinary(e) &&
      e.hp > 0 &&
      Math.hypot(e.x - r.p.x, e.y - r.p.y) <= 52 + eps,
  );
function path(r: Run, x: number, y: number) {
  const d = Math.hypot(x, y),
    len = d || 1;
  return clearLength(r, r.p, x / len, y / len, d) + eps >= d;
}
function free(r: Run, x: number, y: number) {
  return !r.enemies.some(
    (e) => e.hp > 0 && Math.hypot(e.x - x, e.y - y) < e.r + r.p.r + 1,
  );
}
function settle(r: Run, c: Hug) {
  const p = r.p;
  if (free(r, p.x, p.y)) return;
  const tryAt = (x: number, y: number) => {
    if (!free(r, x, y) || !path(r, x - p.x, y - p.y)) return false;
    p.x = x;
    p.y = y;
    return true;
  };
  if (
    c.safe &&
    Math.hypot(c.safe.x - p.x, c.safe.y - p.y) <= 12 &&
    tryAt(c.safe.x, c.safe.y)
  )
    return;
  for (let d = 3; d <= 12; d += 3)
    for (let j = 0; j < 16; j++) {
      const a = Math.atan2(r.talent.dy, r.talent.dx) + (Math.PI * j) / 8;
      if (tryAt(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d)) return;
    }
}
export class Colo extends Rescue<Hug> {
  lastClear = 0;
  blocked = 0;
  constructor() {
    super(4, poses[5] / 1000, duration);
  }
  request(r: Run) {
    if (!this.available(r, duration)) return false;
    if (!danger(r)) {
      r.say("Sem ameaça próxima");
      return false;
    }
    const h = r.talent,
      source = h.jump ?? r.slime;
    this.cast = {
      start: r.time,
      from: { x: source.x, y: source.y },
      side: source.x < r.p.x ? -1 : 1,
      cue: 0,
      saved: false,
      released: false,
    };
    // Catch the airborne pet. An unlanded talent strike remains owed, never dealt remotely.
    if (h.volleys.some((v) => !v.hit)) {
      h.charge = 5;
      h.count = Math.max(0, h.count - 1);
      h.ready = r.time;
    }
    h.volleys = [];
    h.jump = undefined;
    this.follow(r);
    this.lastClear = this.blocked = 0;
    r.sound("bolha");
    return true;
  }
  age(t: number) {
    return this.cast ? (t - this.cast.start) * 1000 + eps : -1;
  }
  remaining(t: number) {
    const ms = this.age(t);
    return ms < 0 ? 0 : Math.max(0, Math.min(rideMs, exitMs - ms)) / 1000;
  }
  frame(t: number, walking = true) {
    const ms = this.age(t);
    if (ms < 0 || ms >= poses[12]) return -1;
    if (ms >= startMs && ms < exitMs)
      return walking ? 12 + (Math.floor((ms - startMs) / 80) % 8) : 7;
    return poses.findIndex((v) => v > ms) - 1;
  }
  contact(t: number, e: Enemy) {
    if (!this.cast || !this.remaining(t) || !ordinary(e)) return false;
    this.cast.saved = true;
    return true;
  }
  intercept(r: Run, b: Shot, from: Point) {
    if (
      !this.cast ||
      !this.remaining(r.time) ||
      (b.k !== -1 && b.k !== -2) ||
      b.insignia !== undefined ||
      !ordinary(b.source)
    )
      return false;
    const age = this.age(r.time),
      rx =
        age < 175 ? 9 : age < 240 ? 17 : age < 320 ? 22 : age < 390 ? 32 : 27,
      ry = age < 175 ? 9 : age < 240 ? 7 : age < 320 ? 12 : 18;
    const x = (from.x - r.p.x) / rx,
      y = (from.y - r.p.y + ry - 1) / ry,
      dx = (b.x - from.x) / rx,
      dy = (b.y - from.y) / ry;
    const u = Math.min(
      1,
      Math.max(0, -(x * dx + y * dy) / (dx * dx + dy * dy || 1)),
    );
    // Also catch grazing shots that reach the hero's feet underneath the curved rim.
    const fx = from.x - r.p.x,
      fy = from.y - r.p.y,
      vx = b.x - from.x,
      vy = b.y - from.y;
    const f = Math.min(
      1,
      Math.max(0, -(fx * vx + fy * vy) / (vx * vx + vy * vy || 1)),
    );
    if (
      Math.hypot(x + dx * u, y + dy * u) > 1 &&
      Math.hypot(fx + vx * f, fy + vy * f) > 9
    )
      return false;
    this.cast.saved = true;
    this.blocked++;
    return true;
  }
  // One physical collection point. Follow the same path as the painted pet.
  follow(r: Run) {
    const c = this.cast;
    if (!c) return;
    const ms = this.age(r.time),
      p = r.p,
      s = r.slime;
    const u = Math.min(1, Math.max(0, (ms - 55) / 120));
    s.x = c.from.x + (p.x - c.from.x) * u;
    s.y = c.from.y + (p.y - c.from.y) * u;
    if (ms >= exitMs + 75) {
      const d = Math.min(1, (ms - exitMs - 75) / 185);
      s.x = p.x + c.side * 20 * d;
      s.y = p.y + 5 * d;
    }
  }
  protected resolve(r: Run) {
    const c = this.cast!,
      ms = this.age(r.time);
    if (!c.cue && ms >= 110) {
      c.cue++;
      r.sound("estica");
    }
    if (!c.origin && ms >= poses[5]) {
      if (!danger(r) && !c.saved) {
        this.cast = undefined;
        this.readyAt = r.time + 0.4;
        return;
      }
      c.origin = { x: r.p.x, y: r.p.y };
      this.spend(r);
      this.readyAt = c.start + 30;
      const gone = new Set(
        r.enemies.filter(
          (e) =>
            e.hp > 0 &&
            ordinary(e) &&
            Math.hypot(e.x - r.p.x, e.y - r.p.y) <= 38 + eps &&
            path(r, e.x - r.p.x, e.y - r.p.y),
        ),
      );
      this.lastClear = gone.size;
      clearCommon(r, gone);
      r.sound("palmas");
    }
    if (ms < exitMs && free(r, r.p.x, r.p.y)) c.safe = { x: r.p.x, y: r.p.y };
    if (ms >= exitMs && !c.released) {
      c.released = true;
      settle(r, c);
      r.sound("gotas");
    }
    this.follow(r);
  }
}
