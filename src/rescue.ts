import { clock } from "./data.ts";
import { ForcePush } from "./forcePush.ts";
import type { Run, Point, Enemy, Shot } from "./run.ts";
const epsilon = 1e-8;
export abstract class Rescue<C extends { start: number; origin?: Point }> {
  private readonly hero: number;
  private delay: number;
  private duration: number;
  lastPush = 0;
  constructor(hero: number, delay = 0.12, duration = 0.94) {
    this.delay = delay;
    this.duration = duration;
    this.hero = hero;
  }
  granted = 0;
  spent = 0;
  firstAt = Infinity;
  secondAt = 240;
  readyAt = 0;
  private refillAt?: number;
  protected spend(r: Run) {
    this.spent++;
    this.beginRefill(r);
  }
  // Only confirmed casts consume a charge. Keep the deadline across cycles.
  beginRefill(r: Run) {
    if (
      r.infinite &&
      this.spent >= 2 &&
      this.spent === this.granted &&
      this.refillAt === undefined
    )
      this.refillAt = r.time + (r.endlessTier ? 480 : 300);
  }
  refillLabel(r: Run) {
    if (!r.infinite || this.refillAt === undefined) return "";
    return clock(Math.max(0, Math.ceil(this.refillAt - r.time - epsilon)));
  }
  private active?: C;
  wave?: ForcePush;
  get cast() {
    return this.active;
  }
  set cast(value: C | undefined) {
    if (value) this.lastPush = 0;
    this.active = value;
    this.wave = undefined;
  }
  protected abstract resolve(r: Run, recycle: (b: Shot) => void): void;
  protected reserved(_e: Enemy) {
    return false;
  }
  // Every hero shares this step. A cancelled wind-up must never produce a pulse.
  step(r: Run, recycle: (b: Shot) => void = () => {}) {
    if (r.talent.id !== this.hero || r.mode !== "play") return;
    this.grant(r);
    const c = this.cast;
    if (!c) return;
    if (this.locked(r) || r.hp <= 0) {
      this.cast = undefined;
      return;
    }
    this.resolve(r, recycle);
    if (!this.cast || !c.origin || r.time + epsilon < c.start + this.delay)
      return;
    if (!this.wave) {
      this.wave = new ForcePush(r.p, c.start + this.delay);
      r.sound("impulso");
    }
    this.wave.step(r, (e) => this.reserved(e));
    this.lastPush = this.wave.hits;
    if (r.time - c.start >= this.duration - epsilon) this.cast = undefined;
  }

  get charges() {
    return this.granted - this.spent - Number(!!this.cast && !this.cast.origin);
  }
  locked(r: Run, lead = 0) {
    if (r.boss || r.reaper || r.ritual || (r.encounter && !r.cleared))
      return true;
    const loop = r.infinite;
    if (loop) return !loop.boss && r.time - loop.cycle + lead >= 240 - epsilon;
    return r.time + lead >= (r.cleared ? 900 : 540) - epsilon;
  }
  grant(r: Run) {
    if (r.talent.id !== this.hero || r.mode !== "play" || r.lv < 5) return;
    if (
      r.infinite &&
      this.refillAt !== undefined &&
      r.time + epsilon >= this.refillAt
    ) {
      this.granted++;
      this.refillAt = undefined;
    }
    if (!Number.isFinite(this.firstAt)) {
      this.firstAt = r.time;
      if (r.time >= 240) this.secondAt = r.time + 30;
    }
    if (this.locked(r)) return;
    if (!this.granted) this.granted = 1;
    if (this.granted === 1 && (r.lv >= 18 || r.time + epsilon >= this.secondAt))
      this.granted = 2;
  }
  protected available(r: Run, duration: number) {
    if (
      r.mode !== "play" ||
      r.talent.id !== this.hero ||
      r.hp <= 0 ||
      this.cast
    )
      return false;
    const reject = (msg: string) => {
      r.say(msg);
      return false;
    };
    if (this.locked(r, duration)) return reject("Chefe em combate");
    if (!this.charges && this.refillAt !== undefined)
      return reject("Recarga • " + this.refillLabel(r));
    if (!this.charges)
      return reject(
        this.granted === 0
          ? "Libera no nível 5"
          : this.granted === 1
            ? "Aguarde a segunda carga"
            : "Sem cargas",
      );
    if (r.time + epsilon < this.readyAt)
      return reject("Aguarde " + Math.ceil(this.readyAt - r.time) + " s");
    return true;
  }
}
