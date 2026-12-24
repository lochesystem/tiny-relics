import {
  realms,
  forestMobs,
  monsterHealth,
  weapons,
  monsters,
  units,
  type Save,
} from "./data.ts";
export type Point = { x: number; y: number };
export type Body = Point & { r: number };
export type Enemy = Body & {
  id: number;
  k: number;
  hp: number;
  max: number;
  v: number;
  power: number;
  cd: number;
  flash: number;
  stun: number;
  burn: number;
  tick: number;
  elite: boolean;
  angle: number;
  charge: number;
  face: number;
  immune: number;
};
export type Shot = Point & {
  a: number;
  v: number;
  life: number;
  k: number;
  hits: Set<number>;
  home?: Enemy;
  back: boolean;
};
type Effect = Point & {
  kind: string;
  color: string;
  age: number;
  ttl: number;
  a: number;
  r: number;
  label: string;
};
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const angle = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x);
const tau = Math.PI * 2,
  rand = Math.random,
  clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const move = (p: Point, a: number, d: number) => {
  p.x += Math.cos(a) * d;
  p.y += Math.sin(a) * d;
};
export class Run {
  p = { x: 540, y: 240, r: 6 };
  time = 0;
  lv = 1;
  xp = 0;
  need = 12;
  hp = 100;
  max = 100;
  kills = 0;
  elites = 0;
  coins = 0;
  damage = 0;
  frame = 0;
  dir = 0;
  face = 1;
  walking = false;
  mode: "play" | "level" | "chest" | "win" | "loss" = "play";
  enemies: Enemy[] = [];
  shots: Shot[] = [];
  drops: (Point & { value: number })[] = [];
  fx: Effect[] = [];
  chests: Point[] = [];
  zones: (Point & { r: number; duration: number; ttl: number })[] = [];
  stats = units.map(() => 0);
  offers: { idx: number; tier: number; bonus: number }[] = [];
  cooldown = 0;
  inv = 0;
  shake = 0;
  private readonly spareEffects: Effect[] = [];
  private readonly spareShots: Shot[] = [];
  private recycle(b: Shot) {
    b.home = undefined;
    b.hits.clear();
    this.spareShots.push(b);
    return false;
  }
  warned = false;
  bossBuffer = 0;
  spawnIn = 2;
  nextElite = 65;
  nextChest = 55;
  nextWave = 30;
  serial = 0;
  boss?: Enemy;
  cleared = false;
  forest: boolean;
  reaper?: Point;
  reaped = false;
  lastWarning = false;
  get realm() {
    return realms[Number(this.forest)];
  }
  continueRun() {
    if (this.mode !== "win") return;
    this.mode = "play";
    this.boss = undefined;
    this.enemies = this.enemies.filter((e) => e.hp > 0 && e.k !== 8);
    this.target = undefined;
    this.shots.length = this.zones.length = 0;
    this.inv = 2;
    this.nextElite = this.time + 25;
    this.nextWave = this.time + 15;
    this.nextChest = this.time + 45;
    this.say("O Ceifador chega aos 15:00");
  }
  private hunt(dt: number) {
    if (!this.reaper) {
      // Arrive from the side with room to see the pursuit, even in a corner.
      this.reaper = {
        x: this.p.x + (this.p.x < 540 ? 92 : -92),
        y: this.p.y + (this.p.y < 720 ? 145 : -145),
      };
      this.boss = undefined;
      this.target = undefined;
      this.shots.length = this.enemies.length = this.zones.length = 0;
      this.shake = 0.25;
      this.sound("magic");
      this.say("O Ceifador chegou!");
    }
    const d = dist(this.reaper, this.p);
    const step = Math.max(230, 84 * (1 + this.stats[4] / 100) * 1.9) * dt;
    if (d <= step + 14) {
      this.reaped = true;
      this.hp = 0;
      this.mode = "loss";
      this.sound("hurt");
      this.shake = 0.2;
      return;
    }
    move(this.reaper, angle(this.reaper, this.p), step);
  }
  target?: Enemy;
  phase = 0;
  bossAttack = 0;
  hitStop = 0;
  step = 0;
  toast = "";
  toastTime = 0;
  weapon: number;
  save: Save;
  obstacles: Body[];
  sound: (id: string) => void;
  constructor(
    weapon: number,
    save: Save,
    obstacles: Body[],
    sound: (id: string) => void = () => {},
    forest = false,
  ) {
    this.forest = forest;
    this.weapon = weapon;
    this.save = save;
    this.obstacles = obstacles;
    this.sound = sound;
    this.max = this.hp = 100 + save.perks[0] * 5;
    this.stats[0] = save.perks[1] * 4;
    this.stats[3] = save.perks[2] * 6;
    for (let i = 0; i < 6; i++) this.spawn(i % 3, false, 88 + i * 10);
  }
  get w() {
    return weapons[this.weapon];
  }
  camera?: { left: number; top: number; width: number; height: number };
  get ranged() {
    return this.weapon === 1 || this.weapon === 2 || this.weapon === 5;
  }
  visible(e: Enemy) {
    const c = this.camera;
    if (!c) return true;
    const margin = e.r + 8;
    return (
      e.x >= c.left + margin &&
      e.x <= c.left + c.width - margin &&
      e.y >= c.top + Math.min(65, c.height * 0.1) + 2 * e.r + 10 &&
      e.y <= c.top + c.height - 12
    );
  }
  canAim(e: Enemy) {
    return e.hp > 0 && dist(e, this.p) <= this.range && this.visible(e);
  }
  get range() {
    return this.w.range * (1 + this.stats[8] / 100);
  }
  get delay() {
    return this.w.delay / (1 + this.stats[1] / 100);
  }
  get power() {
    return this.w.power * (1 + this.stats[0] / 100);
  }
  get moons() {
    return Array.from({ length: 3 + this.stats[13] }, (_, i) => {
      const a =
        this.time * 2.65 * (1 + this.stats[1] / 150) +
        (i * tau) / (3 + this.stats[13]);
      return {
        x: this.p.x + Math.cos(a) * this.range,
        y: this.p.y + Math.sin(a) * this.range,
      };
    });
  }
  say(msg: string) {
    this.toast = msg;
    this.toastTime = 2.5;
  }
  effect(
    p: Point,
    kind: string,
    color: string,
    ttl = 0.35,
    r = 10,
    a = 0,
    label = "",
  ) {
    if (this.fx.length >= 200) return;
    const f = this.spareEffects.pop();
    if (f) {
      f.x = p.x;
      f.y = p.y;
      f.kind = kind;
      f.color = color;
      f.age = 0;
      f.ttl = ttl;
      f.r = r;
      f.a = a;
      f.label = label;
      this.fx.push(f);
    } else
      this.fx.push({ x: p.x, y: p.y, kind, color, age: 0, ttl, r, a, label });
  }
  solid(p: Body) {
    p.x = clamp(p.x, 30 + p.r, 1050 - p.r);
    p.y = clamp(p.y, 70 + p.r, 1410 - p.r);
    for (const b of this.obstacles) {
      if (Math.abs(b.x - p.x) > p.r + b.r || Math.abs(b.y - p.y) > p.r + b.r)
        continue;
      const d = dist(p, b);
      if (d < p.r + b.r) move(p, angle(b, p), p.r + b.r - d);
    }
  }
  spawn(k: number, elite = false, d = 260) {
    const [hp, v, power, r] = (this.forest ? forestMobs : monsters)[k],
      boss = k === 8;
    let p = { ...this.p };
    for (let i = 0; i < 20; i++) {
      p = { ...this.p };
      move(p, rand() * tau, d);
      this.solid(p);
      if (dist(this.p, p) > d * 0.82) break;
    }
    const max = boss ? hp : monsterHealth(hp, this.time, this.lv, elite);
    const e: Enemy = {
      ...p,
      id: ++this.serial,
      r: r * (elite ? 1.28 : 1),
      k,
      hp: max,
      max,
      v: v * (1 + 0.06 + this.time / 940),
      power,
      cd: 1 + rand() * 2,
      flash: 0,
      stun: 0,
      burn: 0,
      tick: 0,
      elite,
      angle: 0,
      charge: 0,
      face: 1,
      immune: 0,
    };
    this.enemies.push(e);
    return e;
  }
  hurt(power: number) {
    if (this.inv > 0 || this.hp <= 0 || this.mode !== "play") return;
    const hit = Math.max(
      Math.ceil(power * 0.4),
      Math.ceil(power * (1 + Math.min(this.time, 540) / 2100)) - this.stats[6],
    );
    this.hp = Math.max(0, this.hp - hit);
    this.inv = this.boss ? 0.96 : 0.76;
    this.shake = 0.16;
    this.sound("hurt");
    this.effect(this.p, "number", "#ff8581", 0.6, 0, 0, "−" + hit);
    if (!this.hp) this.mode = "loss";
  }
  hit(e: Enemy, factor = 1, proc = true) {
    if (e.hp <= 0 || this.mode !== "play" || this.reaper) return;
    const s = this.stats,
      crit = proc && rand() < (s[5] + (this.weapon === 2 ? 20 : 6)) / 100;
    const raw = this.power * factor * (crit ? 2 : 1);
    let damage =
      e.k === 8
        ? Math.max(
            1,
            Math.round(
              ((this.weapon === 0 || this.weapon === 3 || this.weapon === 4
                ? 49
                : 34) *
                raw) /
                (raw + 65),
            ),
          )
        : Math.round(raw);
    // Limit simultaneous burst damage, especially from multiple spirits.
    if (e.k === 8) {
      damage = Math.min(damage, Math.floor(145 - this.bossBuffer));
      if (damage <= 0) return;
      this.bossBuffer += damage;
    }
    this.damage += Math.min(e.hp, damage);
    e.hp -= damage;
    e.flash = 0.1;
    this.effect(
      e,
      "number",
      crit ? "#ffd04d" : "#fff3d3",
      0.52,
      0,
      0,
      String(damage) + (crit ? "!" : ""),
    );
    this.effect(e, "burst", this.w.color, 0.24, crit ? 17 : 10);
    if (proc) {
      this.sound("hit");
      if (crit) {
        this.shake = 0.07;
        this.hitStop = 0.018;
      }
      if (e.k !== 8) {
        move(
          e,
          angle(this.p, e),
          (this.weapon === 0 ? 11 : 4) * (1 + s[12] / 100),
        );
        this.solid(e);
        if (this.weapon === 4) e.stun = 0.5 + s[13] * 0.15;
        if (rand() < s[9] / 100) e.stun = 1.3;
      }
      if (rand() < s[11] / 100) e.burn = 2;
      if (rand() < s[10] / 100) {
        let at = e;
        for (let j = 0; j < 3; j++) {
          const next = this.enemies.find(
            (o) =>
              o !== e &&
              o !== at &&
              this.visible(o) &&
              o.hp > 0 &&
              !o.flash &&
              dist(o, at) < 96,
          );
          if (!next) break;
          this.effect(
            at,
            "bolt",
            "#9ceaff",
            0.18,
            dist(at, next),
            angle(at, next),
          );
          this.hit(next, 0.72, false);
          at = next;
        }
      }
    }
    if (e.hp <= 0) {
      this.kills++;
      this.coins += e.elite ? 15 : 1;
      this.effect(e, "burst", "#ffbc92", 0.45, 22);
      if (e.elite) {
        this.elites++;
        this.chests.push({ x: e.x, y: e.y });
        this.say("Elite vencida • Baú liberado");
      }
      if (e.k === 8) {
        this.coins += this.forest ? 300 : 200;
        this.cleared = true;
        this.save.wins++;
        if (this.forest) this.save.forestWins++;
        this.mode = "win";
        return;
      }
      this.drops.push({
        x: e.x,
        y: e.y,
        value: e.elite ? 12 : e.k === 7 ? 3 : 1,
      });
      if (this.drops.length > 450) {
        const a = this.drops.shift()!;
        this.drops[0].value += a.value;
      }
    }
  }
  shoot(p: Point, k: number, a: number, v: number, life: number, home?: Enemy) {
    const b = this.spareShots.pop();
    if (b) {
      b.x = p.x;
      b.y = p.y;
      b.a = a;
      b.k = k;
      b.v = v;
      b.life = life;
      b.back = false;
      b.home = home;
      this.shots.push(b);
      return;
    }
    this.shots.push({
      x: p.x,
      y: p.y,
      a,
      k,
      v,
      life,
      home,
      hits: new Set(),
      back: false,
    });
  }
  attack() {
    const k = this.weapon,
      n = this.stats[13],
      p = this.p;
    if (k === 3) {
      for (const e of this.enemies)
        if (e.immune <= 0 && dist(e, p) < 22) {
          this.hit(e, 0.8);
          e.immune = this.delay * 1.2;
          this.effect(p, "ring", this.w.color, 0.25, 18);
        }
      for (const m of this.moons)
        for (const e of this.enemies)
          if (e.immune <= 0 && dist(e, m) < e.r + 11) {
            this.hit(e);
            e.immune = this.delay;
          }
      return;
    }
    if (this.cooldown > 0) return;
    let d = this.range + 6;
    this.target = undefined;
    for (const e of this.enemies) {
      if (this.ranged && !this.canAim(e)) continue;
      const l = dist(e, p) - e.r;
      if (e.hp > 0 && l < d) {
        d = l;
        this.target = e;
      }
    }
    if (!this.target) return;
    const a = angle(p, this.target);
    this.cooldown = this.delay;
    if (k === 0 || k === 4) {
      const arc = k === 4 ? Math.PI : 1.5 + 0.31 * n;
      this.effect(
        p,
        k === 4 ? "ring" : "slash",
        this.w.color,
        0.24,
        this.range,
        a,
        String(arc),
      );
      if (k === 4) this.shake = 0.12;
      for (const e of this.enemies)
        if (
          dist(e, p) < this.range + e.r + 7 &&
          Math.cos(angle(p, e) - a) >= Math.cos(arc)
        )
          this.hit(e);
    } else {
      this.sound(k === 2 ? "shot" : "magic");
      const count = k === 2 ? 1 : k === 5 ? 2 + n : 1 + n;
      const speed = k === 2 ? 190 : k === 1 ? 146 : 140;
      const others =
        count > 1
          ? this.enemies.filter((e) => e !== this.target && this.canAim(e))
          : [];
      for (let i = 0; i < count; i++) {
        const target = (i === 0 ? this.target : others[i - 1]) || this.target;
        this.shoot(
          p,
          k,
          angle(p, target) + 0.11 * (i - (count - 1) / 2),
          speed,
          this.range / speed,
          target,
        );
      }
    }
  }
  choose(idx: number) {
    const o = this.offers[idx];
    if (!o || !["level", "chest"].includes(this.mode)) return;
    this.stats[o.idx] += o.bonus;
    if (o.idx === 2) {
      this.max += o.bonus;
      this.hp += o.bonus;
    }
    this.mode = "play";
    this.offers = [];
    this.effect(this.p, "ring", "#ffde95", 0.5, 43);
  }
  offer(chest = false) {
    this.sound(chest ? "chest" : "level");
    this.mode = chest ? "chest" : "level";
    this.offers = [];
    const pool = this.stats
      .map((_, i) => i)
      .filter(
        (i) =>
          this.stats[i] <
            [
              999,
              200,
              999,
              175,
              64,
              77,
              9,
              20,
              this.weapon === 3 ? 36 : 80,
              90,
              95,
              95,
              150,
              5,
            ][i] && !(this.weapon === 3 && i === 8 && this.stats[i] >= 28),
      );
    for (let i = 0; i < 3; i++) {
      let idx = pool.splice(Math.floor(rand() * pool.length), 1)[0],
        roll = rand();
      const tier = Math.max(
        chest ? 2 : 0,
        roll < 0.03 ? 4 : roll < 0.12 ? 3 : roll < 0.3 ? 2 : roll < 0.6 ? 1 : 0,
      );
      this.offers.push({
        idx,
        tier,
        bonus: idx === 13 ? 1 : Math.round(units[idx] * (1 + tier * 0.38)),
      });
    }
  }
  waves(dt: number) {
    if (this.time >= 885 && !this.lastWarning) {
      this.lastWarning = true;
      this.say("Ceifador em 15 s • Toque fatal");
    }
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      this.spawnIn = this.boss
        ? 1.65
        : 1 / (1.08 + this.time / 220 + (this.time > 420 ? 0.65 : 0));
      if (this.enemies.length < 175)
        this.spawn(
          Math.floor(rand() * Math.min(8, 3 + Math.floor(this.time / 34))),
        );
    }
    if (this.time >= this.nextWave && !this.boss) {
      this.nextWave += 40;
      this.say("Uma horda se aproxima!");
      for (let i = 0; this.enemies.length < 210 && i < 10 + this.time / 26; i++)
        this.spawn(i % 5 === 4 && this.time >= 90 ? 2 : i % 2, false, 196);
    }
    if (this.time >= this.nextElite && !this.boss) {
      this.nextElite += 95;
      this.spawn(7, true, 154);
      this.say(this.forest ? "Javali de elite!" : "Cavaleiro de elite!");
    }
    if (this.time >= this.nextChest && !this.boss) {
      this.nextChest += 125;
      let box = { ...this.p };
      move(box, rand() * tau, 75);
      this.solid(box);
      this.chests.push(box);
      this.say("Um baú apareceu!");
    }
    if (this.time >= 525 && !this.warned) {
      this.warned = true;
      this.say(
        this.forest ? "Cervo em 15 segundos!" : "Guardião em 15 segundos!",
      );
    }
    if (this.time >= 540 && !this.boss && !this.cleared) {
      this.boss = this.spawn(8, false, 123);
      this.boss.hp = this.boss.max = this.realm.hp;
      this.boss.cd = 0.45;
      this.effect(this.boss, "ring", "#ff965a", 1, 65);
      this.effect(this.boss, "burst", "#ffdb7a", 1, 55);
      this.phase = 1;
      this.shake = 0.3;
      this.say(this.realm.boss + " despertou!");
    }
    if (
      this.boss &&
      this.boss.hp > 0 &&
      this.boss.hp <= this.boss.max / 2 &&
      this.phase === 1
    ) {
      this.effect(this.boss, "ring", "#ff796a", 0.65, 88);
      this.phase = 2;
      this.boss.v *= 1.5;
      this.say(
        this.forest ? "Fase II • Eclipse lunar" : "Fase II • Fúria da Brasa",
      );
    }
  }
  enemiesStep(dt: number) {
    const p = this.p,
      grid = new Map<number, Enemy[]>();
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      e.flash = Math.max(0, e.flash - dt);
      e.immune -= dt;
      e.stun -= dt;
      e.burn -= dt;
      e.tick -= dt;
      if (e.burn > 0 && e.tick <= 0) {
        this.hit(e, 0.25, false);
        e.tick = 0.42;
      }
      if (e.hp <= 0 || e.stun > 0) continue;
      if (e.k !== 8 && !e.elite && dist(e, p) > 395) {
        e.x = p.x;
        e.y = p.y;
        move(e, rand() * tau, 265);
        this.solid(e);
      }
      const d = dist(p, e),
        a = angle(e, p),
        k = e.k,
        ranged = k === 3 || k === 5;
      // Steer along the tangent of nearby props instead of walking into them.
      let heading = a;
      if (!ranged || d > 108)
        for (const obj of this.obstacles) {
          if (
            Math.abs(obj.x - e.x) > obj.r + e.r + 6 ||
            Math.abs(obj.y - e.y) > obj.r + e.r + 6
          )
            continue;
          const towards = angle(e, obj),
            offset = Math.sin(a - towards);
          if (dist(e, obj) < obj.r + e.r + 5 && Math.cos(a - towards) > 0.25) {
            heading = towards + (offset >= 0 ? 1 : -1) * 1.48;
            break;
          }
        }
      e.face = p.x > e.x ? 1 : -1;
      e.cd -= dt;
      if (this.forest && k === 8 && e.cd <= 0 && d < 205) {
        // Hoofprints give the player time to leave each line of roots.
        const stage = this.bossAttack++ % 3;
        e.cd = this.phase === 1 ? 2.7 : 1.85;
        if (stage === 0) {
          for (let i = -4; i <= 4; i++) {
            let z = { x: p.x, y: p.y, r: 16, ttl: 1.05 + Math.abs(i) * 0.07 };
            move(z, a + Math.PI / 2, i * 27);
            this.zones.push({ ...z, duration: z.ttl });
            if (this.phase === 2 && i !== 0) {
              let cross = { ...p, r: 14, ttl: 1.37 };
              move(cross, a, i * 27);
              this.zones.push({ ...cross, duration: cross.ttl });
            }
          }
        } else if (stage === 1) {
          for (let i = -3; i <= 3; i++)
            this.shoot(e, -2, a + i * 0.24, 90, 2.65);
          for (let i = 0; i < this.phase + 1; i++) this.spawn(1, false, 128);
        } else {
          e.angle = a;
          e.charge = 1.15;
        }
      } else if (e.charge > 0) {
        e.charge -= dt;
        if (e.charge < 0.38) move(e, e.angle, dt * 216);
      } else if (e.cd <= 0 && d < 180 && (ranged || k >= 6)) {
        e.cd = k === 8 ? (this.phase === 1 ? 2.35 : 1.45) : k === 3 ? 2.9 : 4;
        const pattern =
          k === 8 ? this.bossAttack++ % 3 : k === 7 ? 0 : k === 3 ? 1 : 2;
        if (pattern === 0) {
          e.angle = a;
          e.charge = 1.06;
        }
        if (pattern === 1) {
          const count = k === 8 ? 8 + this.phase * 4 : this.forest ? 2 : 1;
          for (let i = 0; i < count; i++)
            this.shoot(
              e,
              this.forest ? -2 : -1,
              a + (this.forest ? (i - 0.5) * 0.26 : (i * tau) / count),
              79,
              3.2,
            );
        }
        if (pattern === 2) {
          if (this.forest && k === 5) {
            for (let i = -1; i <= 1; i++) {
              const z = { ...p, r: 15, ttl: 1.12 + i * 0.12 };
              move(z, a, i * 29);
              this.zones.push({ ...z, duration: z.ttl });
            }
            continue;
          }
          for (let i = 0; i < (k === 8 ? 6 : 1); i++) {
            const z = { x: p.x, y: p.y, r: k === 8 ? 30 : 23, ttl: 1.1 };
            if (i) move(z, (tau * i) / 5, 55);
            this.zones.push({ ...z, duration: z.ttl });
          }
        }
      } else if (!ranged || d > 107 || d < 64)
        move(
          e,
          heading +
            (k === 1 || k === 4 ? 0.66 * Math.sin(this.time * 5 + e.id) : 0),
          dt *
            e.v *
            (this.forest && k === 0
              ? Math.max(0, 1 + 1.1 * Math.sin(this.time * 6 + e.id))
              : 1) *
            (ranged && d < 64 ? -0.65 : 1),
        );
      const cell = Math.floor(e.x / 30) + Math.floor(e.y / 30) * 64;
      for (const off of [-65, -64, -63, -1, 0, 1, 63, 64, 65])
        for (const other of grid.get(cell + off) || []) {
          const gap = e.r + other.r - dist(e, other);
          if (gap > 0) {
            const dir = angle(other, e);
            move(e, dir, gap * 0.45);
            move(other, dir, -gap * 0.45);
          }
        }
      if (!grid.has(cell)) grid.set(cell, []);
      grid.get(cell)!.push(e);
      this.solid(e);
      if (dist(p, e) < e.r + 5) this.hurt(e.power);
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0);
  }
  stepGame(dt: number, x = 0, y = 0) {
    if (this.mode !== "play") return;
    if (this.hitStop > 0) {
      this.hitStop -= dt;
      return;
    }
    this.time += dt;
    this.bossBuffer = Math.max(0, this.bossBuffer - 135 * dt);
    this.inv -= dt;
    this.shake -= dt;
    this.cooldown -= dt;
    this.toastTime -= dt;
    const p = this.p,
      s = this.stats,
      len = Math.hypot(x, y);
    this.walking = len > 0.025;
    if (this.walking) {
      this.dir = Math.abs(x) > Math.abs(y) ? 2 : y < 0 ? 1 : 0;
      this.face = this.dir === 2 && x < 0 ? -1 : 1;
      this.frame += dt * 11;
      this.step -= dt;
      if (this.step <= 0) {
        this.step = 0.33;
        this.sound("step");
      }
      move(p, Math.atan2(y, x), dt * 84 * Math.min(1, len) * (1 + s[4] / 100));
      this.solid(p);
    }
    this.hp = Math.min(this.max, this.hp + (dt * s[7]) / 5);
    this.fx = this.fx.filter((f) => {
      f.age += dt;
      if (f.age < f.ttl) return true;
      this.spareEffects.push(f);
      return false;
    });
    if (this.time >= 900 - 1e-8) {
      this.hunt(dt);
      return;
    }
    this.waves(dt);
    this.enemiesStep(dt);
    if (this.hp <= 0 || this.mode !== "play") return;
    this.attack();
    if (this.mode !== "play") return;
    this.shots = this.shots.filter((b) => {
      b.life -= dt;
      if (b.k === 5 && (b.life < 0 || (b.home && b.home.hp <= 0)))
        b.back = true;
      if (b.back) {
        b.a = angle(b, p);
        if (dist(p, b) < 6 || b.life < -2) return this.recycle(b);
      } else if (b.life < 0) return this.recycle(b);
      else if ((b.k === 1 || b.k === 5) && b.home && b.home.hp > 0)
        b.a = angle(b, b.home);
      move(b, b.a, b.v * dt);
      if (b.k < 0) {
        if (dist(p, b) < 9) {
          this.hurt(11);
          return this.recycle(b);
        }
      } else if (!b.back)
        for (const e of this.enemies)
          if (
            e.hp > 0 &&
            this.visible(e) &&
            !b.hits.has(e.id) &&
            dist(e, b) < e.r + 4
          ) {
            this.hit(e);
            b.hits.add(e.id);
            if (b.k === 5) {
              b.back = true;
              break;
            }
            if (b.k !== 2 || b.hits.size >= 3 + s[13]) return this.recycle(b);
          }
      return true;
    });
    this.zones = this.zones.filter((z) => {
      z.ttl -= dt;
      if (z.ttl > 0) return true;
      this.effect(z, "ring", "#ff755a", 0.3, z.r);
      if (dist(p, z) < z.r) this.hurt(14);
      return false;
    });
    if (this.mode !== "play") return;
    this.drops = this.drops.filter((g) => {
      let d = dist(p, g);
      if (d < 10) {
        this.xp += g.value;
        this.sound("collect");
        return false;
      }
      if (d < 52 + s[3]) move(g, angle(g, p), dt * 184);
      return true;
    });
    const i = this.chests.findIndex((c) => dist(c, p) < 16);
    if (i >= 0) {
      this.chests.splice(i, 1);
      this.coins += 20;
      this.hp = Math.min(this.max, this.hp + 15);
      this.offer(true);
    } else if (this.xp >= this.need) {
      this.xp -= this.need;
      this.lv++;
      this.need = 7 + this.lv * 5 + Math.floor(this.lv ** 2 / 10);
      this.offer();
    }
  }
}
