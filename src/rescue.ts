import type { Run, Point } from "./run.ts";
const epsilon = 1e-8;
export class Rescue<C extends { origin?: Point }> {
  private readonly hero: number;
  constructor(hero: number) {
    this.hero = hero;
  }
  granted = 0;
  spent = 0;
  firstAt = Infinity;
  secondAt = 240;
  readyAt = 0;
  cast?: C;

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
