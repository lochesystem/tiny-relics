import type { Run, Enemy, Point, Body } from "./run.ts";
export const ordinary = (e?: Enemy) => !!e && e.k !== 8 && !e.elite;
export const waveRadius = 192,
  waveDuration = 0.46,
  flight = 0.2;
const eps = 1e-8;
export const waveReach = (t: number) =>
  waveRadius * Math.max(0, Math.min(1, t / waveDuration));
export const threatened = (r: Run) =>
  r.enemies.some(
    (e) =>
      ordinary(e) &&
      e.hp > 0 &&
      Math.hypot(e.x - r.p.x, e.y - r.p.y) <= waveRadius + eps,
  );
// Exact distance to a wall along a ray, expanding obstacles by the moving body's radius.
export function clearLength(r: Run, p: Body, x: number, y: number, limit = 96) {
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

// Removal itself grants no rewards. Requiem separately awards ordinary loot.
export function clearCommon(r: Run, gone: Set<Enemy>) {
  if (!gone.size) return;
  for (const b of r.shots) if (b.home && gone.has(b.home)) b.home = undefined;
  // Remove directly before sidekick, burn ticks, weapons and grid rebuild.
  r.enemies = r.enemies.filter((e) => !gone.has(e));
  for (const e of gone) {
    e.hp = 0;
    r.magic.marks.delete(e.id);
    for (const z of r.sea.clocks) z.targets.delete(e);
  }
  if (r.target && gone.has(r.target)) r.target = undefined;
  r.talent.volleys = r.talent.volleys.filter((v) => !gone.has(v.to));
  r.magic.spells = r.magic.spells.filter(
    (s) =>
      !((s.target && gone.has(s.target)) || (s.source && gone.has(s.source))),
  );
  r.sea.marks = r.sea.marks.filter((m) => !m.source || !gone.has(m.source));
  for (const ray of r.sea.rays)
    if (ray.target && gone.has(ray.target)) ray.target = undefined;
}
type Launch = {
  when: number;
  dx: number;
  dy: number;
  travel: number;
  progress: number;
};
export class ForcePush {
  readonly origin: Point;
  readonly start: number;
  readonly moving = new Map<Enemy, Launch>();
  private seen = new Set<Enemy>();
  private distances = new Map<Enemy, number>();
  private last = 0;
  get hits() {
    return this.seen.size;
  }
  constructor(p: Point, start: number) {
    this.origin = { x: p.x, y: p.y };
    this.start = start;
  }
  step(r: Run, priority: (e: Enemy) => boolean) {
    const age = r.time - this.start;
    if (this.last < waveDuration) {
      const front = waveReach(age),
        previous = waveReach(this.last);
      for (const e of r.enemies) {
        if (!ordinary(e) || e.hp <= 0 || this.seen.has(e) || priority(e))
          continue;
        const x = e.x - this.origin.x,
          y = e.y - this.origin.y,
          d = Math.hypot(x, y);
        const old = this.distances.get(e);
        this.distances.set(e, d);
        if (
          d > front + eps ||
          (d < previous - eps && (old === undefined || old < previous - eps))
        )
          continue;
        this.seen.add(e);
        const angle = e.id * 2.399963;
        const dx = d > eps ? x / d : Math.cos(angle),
          dy = d > eps ? y / d : Math.sin(angle);
        // Aim beyond the cleared circle even for enemies touching the player's back.
        const travel = Math.max(144, 222 - d);
        this.moving.set(e, {
          when: Math.max(this.last, (d / waveRadius) * waveDuration),
          dx,
          dy,
          travel,
          progress: 0,
        });
      }
    }
    this.last = age;
    for (const [e, m] of this.moving) {
      if (e.hp <= 0 || !ordinary(e)) {
        this.moving.delete(e);
        continue;
      }
      const u = Math.max(0, Math.min(1, (age - m.when) / flight)),
        progress = 1 - (1 - u) ** 3;
      const step = (progress - m.progress) * m.travel;
      if (step > eps) {
        const safe = clearLength(r, e, m.dx, m.dy, step);
        e.x += safe * m.dx;
        e.y += safe * m.dy;
        if (safe < step - eps) this.moving.delete(e);
      }
      m.progress = progress;
      if (u >= 1 - eps) this.moving.delete(e);
    }
  }
}
