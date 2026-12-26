import { rehearsal } from "./guide.ts";
import { slot, token } from "./progression.ts";
import type { Run } from "./run.ts";

// The whole exercise owns its run. No campaign rewards, timers or inventory are shared.
export class FieldLesson {
  r: Run;
  step = 0;
  age = 0;
  target?: { x: number; y: number };
  constructor(sound: (id: string) => void) {
    this.r = rehearsal(0);
    this.r.sound = sound;
    this.r.save.text = true;
    this.r.enemies = [];
    this.r.inv = 1e9;
    this.r.nextWave =
      this.r.nextElite =
      this.r.spawnIn =
      this.r.nextChest =
        1e9;
    this.enter(0);
  }
  get choice() {
    return [3, 5, 7, 10].includes(this.step);
  }
  get demo() {
    return this.step === 8 || this.step === 11;
  }
  // Both upgrades use the game's chest eligibility rules, from the same pre-upgrade pair.
  enter(step: number) {
    const r = this.r,
      p = r.p;
    this.step = step;
    this.age = 0;
    this.target = undefined;
    r.enemies = [];
    r.chests = [];
    r.drops = [];
    r.shots = [];
    r.mode = "play";
    r.offers = [];
    r.need = 1e7;
    r.xp = 0;
    const side = p.x > 540 ? -1 : 1;
    const at = (d: number) => ({ x: p.x + side * d, y: p.y });
    const enemy = (dx: number, dy: number, hp: number) =>
      Object.assign(r.spawn(0), {
        x: p.x + dx,
        y: p.y + dy,
        v: 0,
        cd: 1e9,
        hp,
        max: hp,
        face: dx > 0 ? -1 : 1,
      });
    if (step === 0) this.target = at(62);
    if (step === 1) this.target = enemy(side * 96, 0, 1);
    if (step === 2 || step === 4) {
      r.need = 1;
      const drop = { ...at(97), value: 1 };
      r.drops.push(drop);
      this.target = drop;
      if (step === 4) enemy(side * 84, -22, 50000);
    }
    if (step === 3 || step === 5) {
      r.mode = "level";
      r.offers = [step === 3 ? token("weapon", 1) : token("passive", 0, 1, 18)];
    }
    if (step >= 6 && step <= 10 && step !== 8) {
      // Fast-forward only inside the lesson. Rewind the evolution for the alternative route.
      r.build.slots = [0, 1].map((id) => ({ ...slot(id), level: 8 }));
      r.build.passives[0] = 1;
      r.stats[0] = 18;
      if (step === 6 || step === 9) {
        const chest = { ...at(76), legendary: step === 9 };
        r.chests = [chest];
        this.target = chest;
      } else if (step === 7 || step === 10) {
        r.build.legendary = step === 10;
        r.mode = "chest";
        r.offers = r.build.upgrades(step === 10);
      }
    }
    if (this.demo) {
      for (const [x, y] of [
        [-46, 3],
        [46, 4],
        [62, -25],
        [-59, 29],
        [34, 35],
      ])
        enemy(x, y, 50000);
    }
  }
  advance() {
    const r = this.r;
    if (this.choice) {
      const idx = r.offers.findIndex(
        (o) => this.step !== 10 || o.kind === "fusion",
      );
      r.choose(idx);
      if (r.mode !== "play") throw Error("Receita ausente no treino");
    }
    if (this.step < 11) this.enter(this.step + 1);
  }
  tick(dt: number, x: number, y: number, touchAssist = false) {
    this.age += dt;
    if (this.choice) return;
    const r = this.r,
      p = r.p;
    if (
      this.demo &&
      Math.hypot(p.x - r.enemies[0]?.x, p.y - r.enemies[0]?.y) > 170
    ) {
      for (const [i, e] of r.enemies.entries())
        Object.assign(e, {
          x: p.x + Math.cos(i * 1.26) * 52,
          y: p.y + Math.sin(i * 1.26) * 40,
        });
    }
    r.stepGame(dt, x, y, touchAssist);
    const point = this.target;
    if (point) {
      // Keep the marker on screen even when the player walks in the wrong direction.
      p.x = Math.max(point.x - 103, Math.min(point.x + 103, p.x));
      p.y = Math.max(point.y - 48, Math.min(point.y + 48, p.y));
    }
    if (
      (this.step === 0 &&
        point &&
        Math.hypot(point.x - p.x, point.y - p.y) < 14) ||
      (this.step === 1 && r.kills > 0) ||
      r.mode === "level" ||
      r.mode === "chest"
    ) {
      r.effect(p, "ring", "#74ffdf", 0.46, 30);
      this.advance();
    }
  }
}
