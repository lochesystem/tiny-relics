import { Rescue } from "./rescue.ts";
import type { Run, Point, Enemy, Shot } from "./run.ts";

export const poses = [
  0, 40, 80, 120, 170, 230, 300, 380, 470, 570, 680, 800, 940,
] as const;
export const radius = 76;
const ordinary = (e?: Enemy) => !!e && e.k !== 8 && !e.elite;
const bullet = (b: Shot) =>
  b.k < 0 && b.insignia === undefined && ordinary(b.source);
const inside = (p: Point, e: Point) =>
  (p.x - e.x) ** 2 + (p.y - e.y) ** 2 <= radius * radius;
const epsilon = 1e-8;
type Cast = { start: number; origin?: Point; protectedHit: boolean };

// Lives exclusively on Run. Keep the same counters on revive and cycle change.
export class Tralha extends Rescue<Cast> {
  lastClear = 0;
  constructor() {
    super(0);
  }
  request(r: Run) {
    if (!this.available(r, 0.94)) return false;
    if (
      !r.enemies.some((e) => ordinary(e) && e.hp > 0 && inside(r.p, e)) &&
      !r.shots.some((b) => bullet(b) && b.life > 0 && inside(r.p, b))
    ) {
      r.say("Sem ameaça próxima");
      return false;
    }
    this.cast = { start: r.time, protectedHit: false };
    r.sound("trava");
    return true;
  }
  frame(time: number) {
    if (!this.cast) return -1;
    const ms = (time - this.cast.start) * 1000 + epsilon;
    if (ms < 0 || ms >= poses[12]) return -1;
    return poses.findIndex((t) => t > ms) - 1;
  }
  private saving(time: number, eligible: boolean) {
    const c = this.cast;
    if (!c || !eligible || time - c.start >= 0.65 - epsilon) return false;
    // A shot intercepted in the wind-up is already a successful rescue.
    c.protectedHit = true;
    return true;
  }
  contact(time: number, e: Enemy) {
    return this.saving(time, ordinary(e));
  }
  intercept(time: number, b: Shot) {
    return this.saving(time, bullet(b));
  }
  step(r: Run, recycle: (b: Shot) => void) {
    if (r.talent.id !== 0) return;
    this.grant(r);
    const c = this.cast;
    if (!c) return;
    const age = r.time - c.start;
    if (this.locked(r)) {
      this.cast = undefined;
      return;
    }
    if (!c.origin && age >= 0.12 - epsilon) {
      const p = { x: r.p.x, y: r.p.y };
      const gone = new Set(
        r.enemies.filter((e) => e.hp > 0 && ordinary(e) && inside(p, e)),
      );
      const n = r.shots.length;
      r.shots = r.shots.filter((b) => {
        if (bullet(b) && inside(p, b)) {
          recycle(b);
          return false;
        }
        if (b.home && gone.has(b.home)) b.home = undefined;
        return true;
      });
      this.lastClear = gone.size;
      if (!gone.size && n === r.shots.length && !c.protectedHit) {
        this.cast = undefined;
        this.readyAt = c.start + 0.94;
        return;
      }
      c.origin = p;
      this.spent++;
      this.readyAt = c.start + 30;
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
          !(
            (s.target && gone.has(s.target)) ||
            (s.source && gone.has(s.source))
          ),
      );
      r.sea.marks = r.sea.marks.filter((m) => !m.source || !gone.has(m.source));
      for (const ray of r.sea.rays)
        if (ray.target && gone.has(ray.target)) ray.target = undefined;
      r.sound("rugido");
    }
    if (age >= 0.94 - epsilon) this.cast = undefined;
  }
}
