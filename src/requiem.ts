import { Rescue } from "./rescue.ts";
import { clearCommon, ordinary, threatened } from "./forcePush.ts";
import type { Run, Point, Enemy, Shot } from "./run.ts";
export const interval = 5,
  total = 6,
  duration = interval * total,
  silence = 5;
const eps = 1e-8;
type Rite = { start: number; origin?: Point; count: number };
export class Requiem extends Rescue<Rite> {
  until = 0;
  center: Point = { x: 0, y: 0 };
  tollAt = -Infinity;
  toll = 0;
  souls: Point[] = [];
  cleared = 0;
  constructor() {
    super(6, 0.12, duration);
  }
  request(r: Run) {
    if (!this.available(r, duration)) return false;
    if (!threatened(r)) {
      r.say("Sem ameaça próxima");
      return false;
    }
    this.cast = { start: r.time, count: 0 };
    this.toll = 0;
    this.tollAt = -Infinity;
    this.cleared = 0;
    this.souls = [];
    // Protection starts on input, so the charge is committed immediately.
    this.spend(r);
    this.cast.origin = { ...r.p };
    this.readyAt = r.time + duration + silence;
    r.sound("invocar");
    return true;
  }
  immortal(t: number) {
    return !!this.cast && t + eps < this.cast.start + duration;
  }
  exhausted(t: number) {
    return t + eps < this.until;
  }
  contact(t: number, _e: Enemy) {
    return this.immortal(t);
  }
  protected resolve(r: Run, recycle: (b: Shot) => void) {
    const c = this.cast!;
    while (
      c.count < total &&
      r.time + eps >= c.start + (c.count + 1) * interval
    ) {
      r.sound("sino" + c.count);
      this.center = { x: r.p.x, y: r.p.y };
      this.toll = ++c.count;
      this.tollAt = c.start + c.count * interval;
      const gone = new Set(r.enemies.filter((e) => ordinary(e) && e.hp > 0));
      this.souls = Array.from(gone, (e) => ({ x: e.x, y: e.y }));
      this.cleared += gone.size;
      r.rewardToll(gone);
      clearCommon(r, gone);
      r.shots = r.shots.filter((b) => {
        if (b.k >= 0 || !ordinary(b.source) || b.insignia !== undefined)
          return true;
        recycle(b);
        return false;
      });
      if (c.count === total) {
        this.until = this.tollAt + silence;
        r.talent.echo = undefined;
        r.say("Sem ataques por 5 s");
      }
    }
    if (r.time - this.tollAt > 0.7) this.souls = [];
  }
}
