import { SnowTravel } from "./snow.ts";
import { Requiem } from "./requiem.ts";
import { Fera } from "./fera.ts";
import { Colo } from "./colo.ts";
import { Rasante } from "./rasante.ts";
import { Eclipse } from "./eclipse.ts";
import { Aurora } from "./aurora.ts";
import { Tralha } from "./tralha.ts";
import { SandTrail } from "./sandTrail.ts";
import { Talent } from "./heroes.ts";
import { origin } from "./score.ts";
import { Midnight } from "./midnight.ts";
import { highUnits, highElites, summitStep } from "./summit.ts";
import { Ritual, count } from "./ritual.ts";
import { Pacts } from "./pacts.ts";
import { Tide, reefStep, officers, gap } from "./tide.ts";
import { Nauro } from "./nauro.ts";
import { duneMobs } from "./data.ts";
import { enemies as names } from "./catalog.ts";
import { Encounter } from "./encounter.ts";
import {
  realms,
  forestMobs,
  monsterHealth,
  weapons,
  monsters,
  units,
  type Save,
} from "./data.ts";
import { Build, type Offer } from "./progression.ts";
type Slot = Build["slots"][number];
export type Strike = {
  sourceId?: number;
  leech?: boolean;
  sticky?: boolean;
  k: number;
  power: number;
  range: number;
  delay: number;
  rank: number;
  evo: boolean;
  fusion: number;
  secondary?: boolean;
};
type Field = Point & {
  kind:
    | "fire"
    | "ice"
    | "poison"
    | "mushroom"
    | "honey"
    | "meteor"
    | "fruit"
    | "flower"
    | "quake"
    | "queen";
  age: number;
  ttl: number;
  r: number;
  strike: Strike;
  tick: number;
};
type FollowUp = {
  time: number;
  point: Point;
  weapon: Strike;
  kind: "mirror" | "explosion" | "shatter" | "split" | "sword";
  angle: number;
};
export type Point = { x: number; y: number };
export type Body = Point & { r: number };
export type Enemy = Body & {
  echoFrom?: Point;
  guardUntil?: number;
  homeRegion?: number;
  ruby?: number;
  petals?: number;
  goal?: Point;
  repeat?: boolean;
  id: number;
  k: number;
  hp: number;
  max: number;
  v: number;
  power: number;
  cd: number;
  flash: number;
  frozen: number;
  slow: number;
  burnPower?: Strike;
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
  bowStart?: number;
  insignia?: number;
  source?: Enemy;
  bank?: number;
  a: number;
  v: number;
  life: number;
  k: number;
  evo: boolean;
  fusion: number;
  size: number;
  weapon: Strike;
  rebounds: number;
  pierce: number;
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
  style: number;
};
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const angle = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x);
const tau = Math.PI * 2,
  clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const move = (p: Point, a: number, d: number) => {
  p.x += Math.cos(a) * d;
  p.y += Math.sin(a) * d;
};
export class Run {
  talent: Talent;
  readonly requiem = new Requiem();
  readonly fera = new Fera();
  readonly colo = new Colo();
  readonly rasante = new Rasante();
  readonly eclipse = new Eclipse();
  readonly aurora = new Aurora();
  get special() {
    if (this.talent.id === 6) return this.requiem;
    return this.talent.id === 5
      ? this.fera
      : this.talent.id === 4
        ? this.colo
        : this.talent.id === 3
          ? this.rasante
          : this.talent.id === 2
            ? this.eclipse
            : this.talent.id === 1
              ? this.aurora
              : this.tralha;
  }
  readonly tralha = new Tralha();
  private readonly discard = (b: Shot) => this.recycle(b);
  private readonly random: () => number;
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
  readonly dealt = new Map<number, number>();
  frame = 0;
  dir = 0;
  face = 1;
  walking = false;
  tracks?: SandTrail;
  snow?: SnowTravel;
  mode:
    | "play"
    | "level"
    | "chest"
    | "win"
    | "loss"
    | "escaped"
    | "crowned"
    | "cycle" = "play";
  enemies: Enemy[] = [];
  shots: Shot[] = [];
  drops: (Point & { value: number })[] = [];
  fx: Effect[] = [];
  chests: (Point & { legendary?: boolean })[] = [];
  zones: (Point & { r: number; duration: number; ttl: number })[] = [];
  stats = units.map(() => 0);
  build: Build;
  offers: Offer[] = [];
  slime = { x: 518, y: 249, form: 0, frame: 0 };
  echo?: Point;
  fields: Field[] = [];
  revived = false;
  private slimeCd = 1;
  private pleasedUntil = 0;
  private activeElement = 0;
  private numberCount = 0;
  private echoCd = 0;
  private motion = 0;
  private destinyAt = -1;
  private destiny = -1;
  private volleys = Array(weapons.length).fill(0);
  private pending: FollowUp[] = [];
  private lastPause = 0;
  private grid = new Map<number, Enemy[]>();
  private pool: Enemy[][] = [];
  private blessed(index: number) {
    return this.build.blessings.includes(index);
  }
  private get duration() {
    return 1 + 0.12 * this.build.passives[3];
  }
  private get area() {
    return 1 + 0.1 * this.build.passives[4];
  }
  private get projectile() {
    return 1 + 0.12 * this.build.passives[2];
  }
  private get summons() {
    return 1 + 0.15 * this.build.passives[5];
  }
  get cooldown() {
    return this.build.slots[0].cooldown;
  }
  set cooldown(v: number) {
    this.build.slots[0].cooldown = v;
  }
  // Snapshot damage and upgrades when firing; a weapon picked later must
  // never retroactively change the owner of an in-flight projectile.
  strike(slot: Slot = this.build.slots[0]): Strike {
    const { id: k, level, evolved: evo, fusion } = slot,
      w = weapons[k],
      lv = level - 1;
    const rank = Math.floor(lv / 2) + this.stats[13];
    const affinity = k === 2 && this.weapon === 2 ? 1 + this.motion * 0.4 : 1;
    const summon = k === 5 || k === 6 || k === 21 || fusion === 2;
    const power =
      w.power *
      (this.weapon === 18 && k === 18 ? 1.2 : 1) *
      (1 + lv * 0.21) *
      (1 + this.stats[0] / 100) *
      (1 + this.pacts.bonus * 0.25) *
      affinity *
      (summon ? this.summons : 1) *
      (k === this.destiny ? 2 : 1) *
      (fusion >= 0 ? 1.8 : evo ? 1.35 : 1);
    const range =
      (fusion >= 5 && fusion < 15
        ? [9, 12].includes(fusion)
          ? 76
          : 162
        : w.range) *
      (1 + this.stats[8] / 100) *
      ([0, 3, 4, 7, 8, 13, 19, 20].includes(k) ? this.area : 1) *
      (k === 8 ? 1 + 0.08 * rank : 1);
    const delay =
      (w.delay * (this.weapon === 19 && k === 19 ? 0.85 : 1)) /
      Math.min(
        3.5,
        1 +
          this.stats[1] / 100 +
          this.pacts.bonus * 0.05 +
          lv * 0.05 +
          (this.blessed(4) ? this.motion * 0.45 : 0),
      );
    return {
      k,
      power,
      range,
      delay,
      rank,
      evo,
      fusion,
      sourceId: origin({ k, evo, fusion }),
    };
  }
  get range() {
    return this.strike().range;
  }
  get delay() {
    return this.strike().delay;
  }
  get power() {
    return this.strike().power;
  }
  private orbit(w: Strike, center: Point) {
    const n =
      3 +
      w.rank +
      (this.weapon === 3 ? Math.min(3, Math.floor(this.lv / 10)) : 0);
    const result = [];
    for (let i = 0; i < (w.evo ? 2 : 1) * n; i++) {
      const radius = w.range * (i < n ? 1 : 1.52);
      const a =
        this.time * 2.65 * (0.32 / w.delay) * (i < n ? 1 : -0.83) +
        (i * tau) / n;
      result.push({
        x: center.x + Math.cos(a) * radius,
        y: center.y + Math.sin(a) * radius,
        spirit: w.fusion === 2,
      });
    }
    return result;
  }
  get moons() {
    const slot = this.build.slots.find((w) => w.id === 3);
    return slot ? this.orbit(this.strike(slot), this.p) : [];
  }
  inv = 0;
  shake = 0;
  private readonly spareEffects: Effect[] = [];
  private readonly spareShots: Shot[] = [];
  private recycle(b: Shot) {
    b.home = b.source = undefined;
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
  victorySeen = false;
  forest: boolean;
  region: number;
  dunes: boolean;
  magic = new Midnight();
  sea = new Tide();
  pacts = new Pacts();
  private officersSpawned = 0;
  private get muted() {
    return this.requiem.exhausted(this.time) || this.pacts.silent(this);
  }
  heal(value: number) {
    if (this.pacts.id !== 0) this.hp = Math.min(this.max, this.hp + value);
  }

  reaper?: Point;
  ritual?: Ritual;
  newlyFound = false;
  cause = "";
  dirty = false;
  infinite?: {
    start: number;
    cycle: number;
    stage: number;
    entry: number;
    boss: boolean;
  };

  get endlessTime() {
    return this.time - (this.infinite?.start ?? 0);
  }
  get endlessTier() {
    return this.infinite
      ? Math.max(0, Math.floor((this.endlessTime + 1e-8) / 300) - 5)
      : 0;
  }
  healthFactor(boss: boolean, tier = this.endlessTier) {
    if (!tier) return 1;
    // Boss damage intake is capped, so their HP increases more slowly.
    return boss ? 1.25 + (tier - 1) * 0.1 : 2 + (tier - 1) * 0.5;
  }
  private raisePressure(previous: number) {
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const boss = e.k === 8;
      const max = Math.round(
        (e.max * this.healthFactor(boss)) / this.healthFactor(boss, previous),
      );
      e.hp *= max / e.max;
      e.max = max;
    }
    this.say("Infinito • Mais vida e dano inimigo");
  }
  startInfinite(entry = 0) {
    this.clearArena();
    this.infinite = {
      start: this.time,
      cycle: this.time,
      stage: 0,
      entry,
      boss: false,
    };
    this.resetCycle();
    this.special.beginRefill(this);
  }
  resetCycle() {
    this.talent.bossHits = 0;
    this.talent.seal = undefined;
    this.talent.volleys = [];
    this.talent.impacts = [];
    this.talent.jump = undefined;
    this.mode = "play";
    this.cleared = false;
    this.phase = 0;
    this.inv = 3;
    this.snow = undefined;
    this.p.x = 540;
    this.p.y = 240;
    this.nextElite = this.time + 120;
    this.nextWave = this.time + 36;
    this.spawnIn = 0.5;
    this.slime.x = this.p.x - 22;
    this.slime.y = this.p.y + 9;
    this.say(this.realm.name + " • Ciclo " + (this.infinite!.stage + 1));
  }
  nextCycle(choice: number) {
    const f = this.infinite;
    if (!f || this.mode !== "cycle") return;
    if (choice === 0) this.stats[0] += 6;
    if (choice === 1) {
      this.max += 10;
      this.heal(this.max * 0.35);
    }
    if (choice === 2) {
      this.stats[4] = Math.min(75, this.stats[4] + 4);
    }
    this.region = (this.region + 1) % 5;
    this.tracks = undefined;
    this.snow = undefined;
    this.forest = this.region === 1;
    this.dunes = this.region === 2;
    f.cycle = this.time;
    f.boss = false;
    this.resetCycle();
  }
  record() {
    const f = this.infinite;
    if (f)
      this.save.infinite[f.entry] = Math.max(
        this.save.infinite[f.entry],
        this.endlessTime,
      );
  }
  endlessStep(dt: number) {
    const f = this.infinite!,
      age = this.time - f.cycle;
    this.record();
    if (this.cleared && this.boss) {
      this.clearArena();
      this.say("Chefe vencido • Última onda");
    }
    if (age >= 300 && this.cleared) {
      this.clearArena();
      this.mode = "cycle";
      this.save.cycles++;
      this.dirty = true;
      f.stage++;
      return;
    }
    if (age >= 240 && !f.boss) {
      f.boss = true;
      this.pacts.merchant = undefined;
      if ((f.stage + 1) % 6 === 0) this.arrive(true);
      else this.summon();
      return;
    }
    this.bossPhase();
    if (this.boss) return;
    if (this.time >= this.nextElite) {
      this.nextElite = Infinity;
      this.say("Visitante • " + realms[this.region === 3 ? 4 : 3].name);
      this.spawn(1, true, 164, this.region === 3 ? 4 : 3);
    }
    if (this.time >= this.nextWave && age < 235) {
      this.nextWave += 40;
      const a = this.random() * tau;
      for (let i = 0; i < 10 && this.enemies.length < 138; i++) {
        const m = this.spawn((i + f.stage) % 8, false, 178);
        Object.assign(m, this.p, { r: m.r });
        move(m, a + i * 0.45, 160 + 20 * (i % 2));
        this.solid(m);
      }
    }
    if ((this.spawnIn -= dt) <= 0) {
      this.spawnIn = Math.max(0.115, 0.58 - age * 0.0012 - f.stage * 0.055);
      if (this.enemies.length < 140)
        this.spawn(
          Math.floor(this.random() * Math.min(8, 3 + f.stage + age / 30)),
          false,
          196,
        );
    }
  }
  private incoming = 0;
  private source = "";
  soulHit(percent: number, source: string) {
    if (percent > this.incoming) {
      this.incoming = percent;
      this.source = source;
    }
  }
  clearArena() {
    this.tralha.cast = undefined;
    this.aurora.cast = undefined;
    this.fera.cast = undefined;
    this.requiem.cast = undefined;
    this.colo.cast = undefined;
    this.eclipse.cast = this.rasante.cast = undefined;
    this.talent.echo = undefined;
    this.talent.bossHits = 0;
    this.talent.volleys = [];
    this.talent.impacts = [];
    this.talent.jump = undefined;
    this.talent.seal = undefined;
    this.boss =
      this.encounter =
      this.reaper =
      this.ritual =
      this.target =
        undefined;
    this.shots.length =
      this.enemies.length =
      this.zones.length =
      this.fields.length =
      this.pending.length =
      this.chests.length =
      this.drops.length =
        0;
    this.pacts.merchant = undefined;
    this.magic = new Midnight();
    this.sea = new Tide();
    this.fx = [];
    this.numberCount = 0;
    this.incoming = this.bossBuffer = 0;
  }
  arrive(duel = this.cleared && count(this.save) === 5) {
    const echoes = this.magic.echoes,
      companions = this.fields.filter(
        (f) => f.kind === "queen" || f.kind === "flower",
      ),
      spirits = this.shots.filter((s) => s.k === 5 || s.k === 6);
    this.clearArena();
    this.magic.echoes = echoes;
    this.fields.push(...companions);
    const seen = this.save.seen.length;
    const e = this.spawn(8, false, 95);
    this.save.seen.length = seen;
    this.phase = 1;
    e.r = 15;
    e.hp = e.max = this.infinite
      ? Math.round(7200 * this.healthFactor(true))
      : 24000;
    this.reaper = e;
    for (const s of spirits) {
      s.home = duel ? e : undefined;
      this.shots.push(s);
    }
    if (duel) this.boss = e;
    else this.enemies = [];
    this.ritual = new Ritual(this, e, 0, duel);
  }

  reaped = false;
  lastWarning = false;
  get realm() {
    return realms[this.region];
  }
  continueRun() {
    if (this.mode !== "win") return;
    this.mode = "play";
    this.ritual = undefined;
    this.boss = undefined;
    this.enemies = this.enemies.filter((e) => e.hp > 0 && e.k !== 8);
    this.target = undefined;
    for (const shot of this.shots) this.recycle(shot);
    this.shots.length = this.zones.length = 0;
    this.pending.length = 0;
    this.inv = 2;
    this.nextElite = this.time + 25;
    this.nextWave = this.time + 15;
    this.nextChest = this.time + 45;
    this.say("O Ceifador chega aos 15:00");
  }
  bowAt = -Infinity;
  bowHeading = 0;
  bowFace = 1;
  target?: Enemy;
  phase = 0;
  encounter?: Encounter | Nauro;
  private wonAt = -Infinity;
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
    forest: boolean | number = false,
    random = Math.random,
  ) {
    this.random = random;
    this.region = Number(forest);
    this.forest = this.region === 1;
    this.dunes = this.region === 2;
    if (this.dunes) {
      save.visitedDunes = true;
      this.sea.init();
    }
    this.weapon = weapon;
    this.build = new Build(weapon);
    this.save = save;
    this.talent = new Talent(save);
    this.obstacles = obstacles;
    this.sound = sound;
    this.max = this.hp = Math.round(
      (100 + save.perks[0] * 5) * (this.talent.id === 5 ? 0.85 : 1),
    );
    this.stats[0] = save.perks[1] * 4;
    this.stats[3] = save.perks[2] * 6;
    for (let i = 0; i < 6; i++) this.spawn(i % 3, false, 88 + i * 10);
  }
  get w() {
    return weapons[this.weapon];
  }
  camera?: { left: number; top: number; width: number; height: number };
  get ranged() {
    return [1, 2, 5, 6, 9, 10, 11].includes(this.weapon);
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
    style = 0,
  ) {
    // Reserve space for player skills, boss cues and combat telegraphs.
    if (this.fx.length >= 200) return;
    if (kind === "number") {
      if (this.numberCount >= 36 && p !== this.p) return;
      this.numberCount++;
    }
    if ((kind === "burst" || kind === "bolt") && this.fx.length >= 136) return;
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
      f.style = style;
      this.fx.push(f);
    } else
      this.fx.push({
        x: p.x,
        y: p.y,
        kind,
        color,
        age: 0,
        ttl,
        r,
        a,
        label,
        style,
      });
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
  spawn(k: number, elite = false, d = 260, home = this.region) {
    const [hp, v, power, r] = (
        home >= 3
          ? highUnits
          : home === 2
            ? duneMobs
            : home === 1
              ? forestMobs
              : monsters
      )[k],
      boss = k === 8;
    let p = { ...this.p };
    for (let i = 0; i < 20; i++) {
      p = { ...this.p };
      move(p, this.random() * tau, d);
      this.solid(p);
      if (dist(this.p, p) > d * 0.82) break;
    }
    const baseHealth = boss
      ? hp
      : monsterHealth(
          this.dunes && elite ? 38 : hp,
          this.infinite ? Math.min(790, this.endlessTime) : this.time,
          this.lv,
          elite,
        );
    const max = Math.round(baseHealth * this.healthFactor(boss));
    const e: Enemy = {
      ...p,
      id: ++this.serial,
      homeRegion: home,
      r: r * (elite ? 1.28 : 1),
      k,
      hp: max,
      max,
      v:
        v *
        (1 +
          0.06 +
          (this.infinite ? Math.min(790, this.endlessTime) : this.time) / 940),
      power,
      cd: 1 + this.random() * 2,
      flash: 0,
      frozen: -1,
      slow: 0,
      stun: 0,
      burn: 0,
      tick: 0,
      elite,
      angle: 0,
      charge: 0,
      face: 1,
      immune: 0,
    };
    const key =
      "enemy:" +
      (home >= 3
        ? 31 + (home - 3) * 12 + (elite ? 9 + highElites.indexOf(k) : k)
        : home === 2
          ? elite
            ? 28 + officers.indexOf(k)
            : 19 + k
          : (home === 1 ? 9 : 0) + k);
    if (!this.save.seen.includes(key)) this.save.seen.push(key);
    this.enemies.push(e);
    return e;
  }
  hurt(power: number, kind: "area" | "laser" | "bullet" | "touch" = "touch") {
    if (
      this.requiem.immortal(this.time) ||
      this.inv > 0 ||
      this.hp <= 0 ||
      this.mode !== "play"
    )
      return;
    if (this.reaper && kind !== "laser") {
      this.soulHit(
        kind === "bullet" ? 18 : 12,
        kind === "bullet" ? "Lanterna" : "Contato",
      );
      return;
    }
    const tier = this.endlessTier;
    if (tier) power *= 1.5 + (tier - 1) * 0.25;
    let hit = this.reaper
      ? Math.max(Math.ceil(power * 0.4), Math.ceil(power) - this.stats[6])
      : Math.max(
          Math.ceil(power * 0.4),
          Math.ceil(power * (1 + Math.min(this.time, 540) / 2100)) -
            this.stats[6],
        );
    if (this.pacts.id === 1) hit = Math.max(hit, Math.ceil(this.max / 2));
    if (
      this.pacts.id === 5 &&
      (kind === "area" ||
        kind === "touch" ||
        (this.reaper && this.source !== "Lanterna"))
    )
      hit *= 3;
    if (this.reaper) hit = Math.min(hit, Math.floor(this.max * 0.7));
    if (this.pacts.id === 1 || (this.pacts.id === 4 && this.pacts.bonus > 0))
      this.effect(this.p, "oath", "#ffd56e", 0.42, 30, 0, "", this.pacts.id);
    this.pacts.lose(this);
    this.hp = Math.max(0, this.hp - hit);
    this.inv = this.boss ? 0.96 : 0.92;
    this.shake = 0.16;
    this.sound("hurt");
    this.effect(this.p, "number", "#ff8581", 0.6, 0, 0, "−" + hit);
    if (!this.hp) {
      this.tralha.cast = undefined;
      this.aurora.cast = undefined;
      this.fera.cast = undefined;
      this.requiem.cast = undefined;
      this.colo.cast = undefined;
      this.eclipse.cast = this.rasante.cast = undefined;
      if (this.reaper && this.ritual?.rescue) {
        this.ritual.rescue = false;
        this.inv = 2;
        this.hp = Math.ceil(this.max * 0.25);
        this.ritual.clear(this);
        const e = this.ritual.body;
        Object.assign(e, this.ritual.place(this, angle(this.p, e), 83));
        this.incoming = 0;
        this.ritual.set("walk", 1.4);
        this.sound("evolve");
        this.effect(this.p, "revive", "#fff295", 1, 104);
        this.say("Os cinco sinos protegeram você");
      } else if (!this.revived && this.blessed(9) && !this.reaper) {
        this.revived = true;
        this.hp = Math.ceil((this.max * 55) / 100);
        this.inv = 3;
        for (const b of this.shots) if (b.k < 0) b.life = 0;
        for (const z of this.zones) z.ttl = 0;
        for (const e of this.enemies) if (!e.elite && e.k !== 8) e.hp = 0;
        this.effect(this.p, "revive", "#fff9b6", 1, 105);
        this.sound("chest");
        this.say("Último Suspiro • Vida restaurada");
      } else {
        this.mode = "loss";
        if (this.reaper) {
          this.reaped = true;
          this.cause = this.source;
        }
      }
    }
  }
  private queue(
    kind: FollowUp["kind"],
    delay: number,
    p: Point,
    weapon: Strike,
    a = 0,
  ) {
    if (this.pending.length < 64)
      this.pending.push({
        kind,
        time: this.time + delay,
        point: { x: p.x, y: p.y },
        weapon,
        angle: a,
      });
  }
  private freeze(e: Enemy, seconds: number) {
    // Each freeze is followed by a short thaw window.
    if (e.k === 8 || e.frozen > -0.45) return;
    e.frozen = Math.max(
      e.frozen,
      seconds *
        this.duration *
        (this.weapon === 8 ? 1.5 : 1) *
        (e.elite ? 0.5 : 1),
    );
  }
  hit(
    e: Enemy,
    factor = 1,
    proc = true,
    w = this.strike(),
    impactAngle?: number,
  ) {
    if (e.hp <= 0 || this.mode !== "play" || this.muted || factor <= 0) return;
    const s = this.stats,
      k = w.k;
    const fuse =
      proc && !w.secondary && this.pacts.id === 6 && !this.pacts.resting;
    const crit =
      fuse || (proc && this.random() < (s[5] + (k === 2 ? 20 : 6)) / 100);
    const raw =
      w.power *
      factor *
      (this.talent.id === 5 && this.hp < this.max / 2 ? 1.18 : 1) *
      (fuse ? 3.5 : crit ? 2 : 1) *
      (proc && !w.secondary && this.pacts.id === 1
        ? 3
        : this.dunes &&
            e.k === 1 &&
            !e.elite &&
            e.charge > 0.36 &&
            Math.cos(e.angle - angle(e, this.p)) > 0.35
          ? 0.25
          : 1) *
      (e.stun > 0 && this.weapon === 4 ? 1.5 : 1) *
      (e.frozen > 0 && this.blessed(7) ? 3 : 1);
    let damage = Math.max(
      1,
      Math.round(raw * ((e.guardUntil ?? 0) > this.time ? 0.52 : 1)),
    );
    if (e.k === 8 && this.ritual) {
      const b = this.ritual;
      if ((b.safe && !b.exposed) || b.outro) return;
      if (k === 8 || w.fusion === 3) b.slowed = true;
      const mult = b.exposed ? 1 : b.kind ? 0.62 : 0.35;
      damage = Math.min(
        Math.floor(172 - this.bossBuffer),
        Math.max(1, Math.round((raw * mult * 110) / (110 + raw))),
        Math.ceil(e.hp) - (b.locked ? 1 : 0),
      );
      if (damage <= 0) return;
      this.bossBuffer += damage;
      if (this.reaper && !this.infinite)
        damage = Math.min(
          Math.ceil(e.hp) - (b.locked ? 1 : 0),
          damage + Math.floor(Math.min(20, raw * 0.055) * mult),
        );
    } else if (e.k === 8) {
      const pose = this.encounter?.pose;
      if (
        pose === "jump" ||
        (this.dunes &&
          pose === "special" &&
          this.encounter!.p * 6.5 >= 3.55 &&
          this.encounter!.p * 6.5 < 4.2)
      )
        return;
      // Boss armour absorbs heavy simultaneous volleys, then opens during recovery.
      const modifier =
        pose === "recover"
          ? 1.5
          : pose === "transform" || pose === "intro"
            ? 0.28
            : 1;
      const cap = k === 0 || k === 3 || k === 4 ? 9 : this.dunes ? 7.65 : 6.4;
      damage = Math.min(
        Math.max(
          1,
          Math.round(
            (cap *
              raw *
              modifier *
              (this.dunes && pose === "recover" ? 1.28 : 1)) /
              (raw + 65),
          ),
        ),
        Math.floor(80 - this.bossBuffer),
      );
      if (damage <= 0) return;
      this.bossBuffer += damage;
    }
    if (proc && !w.secondary) this.magic.share(this, e, damage);
    this.sea.damage(this, e, w, Math.min(e.hp, damage), proc);
    const dealt = Math.min(e.hp, damage),
      source = w.sourceId ?? origin(w);
    if ((source === 603 || source === 606) && e === this.boss)
      this.talent.bossHits++;
    if (proc && !w.secondary && source < 300 && ![5, 6, 7, 21].includes(w.k))
      this.talent.drain(this, dealt, e);
    this.damage += dealt;
    this.dealt.set(source, (this.dealt.get(source) ?? 0) + dealt);
    e.hp -= damage;
    e.flash = 0.1;
    if (this.save.text)
      this.effect(
        e,
        "number",
        crit ? "#ffd04d" : "#fff3d3",
        0.52,
        0,
        0,
        String(damage) + (crit ? "!" : ""),
      );
    if (k >= 16 && this.fx.length < 105)
      this.effect(
        e,
        "surf",
        weapons[k].color,
        0.36,
        21,
        0,
        "",
        [2, 7, 14, 15, w.fusion === 21 ? 0 : 2, 6, 12][k - 16],
      );
    else if (k >= 12 && this.fx.length < 105)
      this.effect(
        e,
        "surf",
        weapons[k].color,
        0.32,
        crit ? 21 : 15,
        0,
        "",
        w.fusion >= 5 ? w.fusion + 3 : k - 12 + (w.evo ? 4 : 0),
      );
    else
      this.effect(
        e,
        "burst",
        weapons[k].color,
        0.24,
        crit ? 17 : 10,
        impactAngle ?? angle(this.p, e),
        "",
        k < 12 && k >= 0 ? 100 + k + (w.fusion >= 0 ? 24 : w.evo ? 12 : 0) : 0,
      );
    if (proc) {
      this.sound("hit");
      if (crit && this.time > this.lastPause + 0.38) {
        this.shake = 0.07;
        this.hitStop = 0.018;
        this.lastPause = this.time;
      }
      if (e.k !== 8) {
        move(e, angle(this.p, e), (k === 0 ? 11 : 4) * (1 + s[12] / 100));
        this.solid(e);
        if (k === 4) e.stun = (0.5 + w.rank * 0.15) * this.duration;
        if (k === 8 || w.fusion === 3 || this.random() < s[9] / 100)
          this.freeze(e, k === 8 ? 1.35 : 0.9);
      }
      if (this.random() < s[11] / 100 || (k === 10 && w.evo)) {
        e.burn = 2 * this.duration;
        e.burnPower = w;
      }
      // Secondary effects cannot recursively trigger other on-hit effects.
      if ((crit && this.blessed(11)) || this.random() < s[10] / 100) {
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
          this.hit(next, 0.72, false, w);
          at = next;
        }
      }
    }
    if (e.hp > 0) return;
    if (this.reaper) {
      if (e === this.reaper && this.ritual && !this.ritual.outro) {
        if (!this.infinite) this.save.soulWins++;
        this.dirty = true;
        this.ritual.clear(this);
        this.ritual.outro = 0.001;
        this.ritual.set("death", 3);
        this.enemies = [];
        this.inv = 5;
        this.sound("bell");
      }
      return;
    }
    if (this.build.slots.some((s) => s.id === 21))
      this.magic.echoes = Math.min(3, this.magic.echoes + 1);
    this.creditKill(e, w);
    this.effect(
      e,
      "burst",
      "#ffbc92",
      0.45,
      22,
      0,
      "",
      200 + (e.homeRegion ?? this.region),
    );
    if (e.elite) {
      this.elites++;
      if (e.homeRegion === 2 && officers.includes(e.k))
        this.save.duneElites |= 1 << officers.indexOf(e.k);
      this.chests.push({
        x: e.x,
        y: e.y,
        legendary: this.time >= 540 || (this.dunes && this.time >= 350),
      });
      this.say("Elite vencida • Baú liberado");
    }
    if (e.k === 8) {
      // The defeat sequence owns its timing even on a critical final hit.
      this.hitStop = 0;
      this.talent.win(this);
      this.encounter?.die(this);
      this.wonAt = this.time;
      this.coins += this.dunes ? 400 : this.forest ? 300 : 200;
      this.cleared = true;
      if (this.infinite) return;
      this.newlyFound = !(this.save.sinos & (1 << this.region));
      this.save.sinos |= 1 << this.region;
      this.dirty = true;
      if (this.region === 3) this.save.iceWins++;
      if (this.region === 4) this.save.towerWins++;
      this.save.wins++;
      if (this.forest) this.save.forestWins++;
      if (this.dunes) this.save.duneWins++;
      // A spectral dash may cross a prop. Leave the reward on walkable ground.
      const loot = { x: e.x, y: e.y, r: this.p.r };
      this.solid(loot);
      this.chests.push({ x: loot.x, y: loot.y, legendary: true });
      this.mode = "win";
      return;
    }
    if (proc && e.frozen > 0 && w.fusion === 3)
      this.queue("shatter", 0.04, e, w);
    this.dropFlower(e, w);
    if (proc && !w.secondary && this.weapon === 5 && this.random() < 0.16) {
      // A bounded number of temporary phantoms can come from kills.
      if (this.shots.filter((b) => b.k === 5).length < 12) {
        const next = this.nearest(e, 112);
        if (next)
          this.shoot(e, 5, angle(e, next), 125, 1.4 * this.duration, next, {
            ...this.strike(),
            k: 5,
            fusion: -1,
            evo: false,
            secondary: true,
            sourceId: 5,
            power: 16 * this.summons,
          });
      }
    }
    this.dropCrystal(e);
  }
  // The bells award ordinary loot without weapon procs or elite/boss chests.
  rewardToll(victims: ReadonlySet<Enemy>) {
    if (!victims.size) return;
    const w = this.strike();
    for (const e of victims) {
      this.creditKill(e, w);
      this.dropFlower(e, w);
      this.dropCrystal(e);
    }
  }
  private creditKill(e: Enemy, w: Strike) {
    this.kills++;
    this.coins += e.elite ? 15 : 1;
    if (this.kills % (this.cleared ? 64 : 24) === 0 && e.k !== 8)
      this.field(e, "fruit", 9, 13, w);
    if (this.activeElement === 4 && this.kills % 4 === 0) this.coins++;
  }
  private dropFlower(e: Enemy, w: Strike) {
    if (this.blessed(10) && this.random() < 0.045)
      this.field(e, "flower", 8, 10, w);
  }
  private dropCrystal(e: Enemy) {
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
  nearest(p: Point, radius: number, ignore?: Set<number>) {
    let best: Enemy | undefined,
      score = radius * radius;
    for (const e of this.enemies) {
      if (e.hp <= 0 || ignore?.has(e.id)) continue;
      const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
      if (d <= score && this.visible(e)) {
        score = d;
        best = e;
      }
    }
    return best;
  }
  shoot(
    p: Point,
    k: number,
    a: number,
    v: number,
    life: number,
    home?: Enemy,
    w = this.strike(),
    size = 4,
    pierce = 1,
  ) {
    if (
      k >= 0 &&
      (this.requiem.exhausted(this.time) || this.shots.length >= 148)
    )
      return;
    const b = this.spareShots.pop() || ({ hits: new Set<number>() } as Shot);
    b.insignia = undefined;
    b.bank = 0;
    b.source = k < 0 ? ("id" in p ? (p as Enemy) : this.boss) : undefined;
    b.x = p.x;
    b.y = p.y;
    b.a = a;
    b.k = k;
    b.v = v;
    b.life = life;
    b.bowStart =
      k === 2 && p === this.p && this.build.slots[0]?.id === 2
        ? this.time
        : undefined;
    if (b.bowStart !== undefined && this.bowAt !== this.time) {
      this.bowAt = this.time;
      this.bowFace = this.face;
      this.bowHeading = a;
    }
    b.back = false;
    b.home = home;
    b.evo = w.evo;
    b.fusion = w.fusion;
    b.weapon = w;
    b.size = size;
    b.pierce = pierce;
    b.rebounds =
      this.blessed(8) && [0, 1, 2, 4, 5, 9, 10, 11, 12].includes(k) ? 2 : 0;
    this.shots.push(b);
    return b;
  }
  private field(
    p: Point,
    kind: Field["kind"],
    r: number,
    ttl: number,
    strike: Strike,
  ) {
    if (this.fields.length >= 68) return;
    this.fields.push({ x: p.x, y: p.y, age: 0, r, ttl, strike, kind, tick: 0 });
  }
  private radial(p: Point, w: Strike, r: number, factor: number, proc = true) {
    for (const e of this.enemies)
      if (e.hp > 0 && this.visible(e) && dist(p, e) <= r + e.r)
        this.hit(e, factor, proc, w);
  }
  private blast(
    p: Point,
    w: Strike,
    r: number,
    factor: number,
    kind = "pop",
    chain = true,
  ) {
    this.effect(p, kind, weapons[w.k].color, 0.35, r);
    this.radial(p, w, r, factor, chain && w.k === 11);
    if (chain && this.blessed(1)) {
      const next = this.nearest(p, r * 2.4);
      if (next) this.queue("explosion", 0.16, next, w);
    }
  }
  private launchSwarm(p: Point, w: Strike, count: number, k: number) {
    const first = this.nearest(p, w.range);
    if (!first) return;
    const speed =
      (k === 1 ? 146 : k === 2 ? 190 : k === 6 ? 128 : 140) * this.projectile;
    const alternatives = this.enemies.filter(
      (e) =>
        e !== first && e.hp > 0 && dist(e, p) <= w.range && this.visible(e),
    );
    for (let i = 0; i < count; i++) {
      const target = i === 0 ? first : alternatives[i - 1] || first;
      const a = angle(p, target) + 0.11 * (i - (count - 1) / 2);
      this.shoot(
        p,
        k,
        a,
        speed,
        (w.range / speed) * (k === 6 ? 1.35 * this.duration : 1),
        target,
        w,
        4,
        k === 2 ? 3 + w.rank : 1,
      );
    }
  }
  private slash(p: Point, w: Strike, a: number) {
    const arc = 1.5 + 0.31 * w.rank;
    this.effect(
      p,
      "slash",
      w.fusion === 0 ? "#a7e9ff" : w.evo ? "#95ef98" : weapons[0].color,
      0.24,
      w.range,
      a,
      String(arc),
      w.fusion === 0 ? 2 : w.evo ? 1 : 0,
    );
    for (const e of this.enemies)
      if (
        e.hp > 0 &&
        dist(e, p) < w.range + e.r + 7 &&
        Math.cos(angle(p, e) - a) >= Math.cos(arc)
      )
        this.hit(e, 1, true, w);
    if (w.evo || w.fusion === 0) {
      this.effect(p, "leaves", w.evo ? "#98ec79" : "#a3c7ff", 0.46, w.range, a);
      for (let i = -1; i <= 1; i++)
        this.shoot(
          p,
          w.fusion === 0 ? 0 : 4,
          a + i * 0.33,
          165 * this.projectile,
          0.82,
          undefined,
          w,
          7,
          3,
        );
    }
  }
  private cast(p: Point, w: Strike, a: number) {
    if (w.k >= 16) return this.magic.cast(this, p, w, a);
    if (w.k >= 12) return this.sea.cast(this, p, w, a);
    if (w.k === 4) this.sea.shatter(this, p, p, w, w.range);
    const { k, evo, fusion, rank: n, range: r } = w;
    if (k === 0) return this.slash(p, w, a);
    if (k === 4) {
      this.shake = 0.12;
      this.effect(
        p,
        "quake",
        "#ffb842",
        0.43,
        r,
        a,
        "",
        fusion === 1 ? 2 : evo ? 1 : 0,
      );
      this.radial(p, w, r + 7, 1);
      if (this.blessed(1)) {
        const next = this.nearest(p, r * 1.5);
        if (next) this.queue("explosion", 0.16, next, w);
      }
      if (evo || fusion === 1) {
        this.field(p, "honey", r, 3.2 * this.duration, w);
        if (evo) this.field(p, "quake", r * 1.12, 0.69, w);
        else this.launchSwarm(p, w, 5, 6);
      }
      return;
    }
    this.sound(
      k >= 6
        ? ["bee", "spore", "chill", "biscuit", "seed", "bubble"][k - 6]
        : k === 2
          ? "shot"
          : "magic",
    );
    if (k === 1) {
      const count =
        1 + n + (this.weapon === 1 ? Math.min(4, Math.floor(this.lv / 5)) : 0);
      this.launchSwarm(p, w, count, k);
      if (evo) {
        let remaining = 3;
        for (const e of this.enemies)
          if (e.hp > 0 && dist(e, p) < r && this.visible(e)) {
            this.field(e, "meteor", 32 * this.area, 0.35 + 0.1 * remaining, w);
            if (--remaining === 0) break;
          }
      }
    } else if (k === 2) {
      this.launchSwarm(p, w, evo ? 7 : fusion === 3 ? 3 : 1, k);
    } else if (k === 3) {
      for (const moon of this.orbit(w, p)) {
        this.effect(moon, "ring", "#c8a1ff", 0.23, 10);
        this.radial(moon, w, 11, 0.54);
      }
    } else if (k === 5) {
      if (evo) {
        // Spirits start on the flanks, then take turns seeking fresh targets.
        for (let side = -1; side <= 1; side++) {
          const start = { x: p.x + side * 21, y: p.y - Math.abs(side) * 11 };
          this.launchSwarm(start, w, 2 + Math.floor(n / 2), 5);
        }
      } else this.launchSwarm(p, w, 2 + n, 5);
    } else if (k === 6) {
      this.launchSwarm(p, w, 2 + n + (this.weapon === 6 ? 1 : 0), 6);
      if (evo && !this.fields.some((f) => f.kind === "queen"))
        this.field(p, "queen", 12, 6 * this.duration, w);
    } else if (k === 7) {
      for (let i = 0; i < 1 + n + (evo ? 2 : 0); i++) {
        const place = { x: p.x, y: p.y };
        if (i) move(place, a + (tau * (i - 1)) / (n + (evo ? 2 : 0)), r * 0.73);
        if (fusion === 4)
          this.shoot(
            place,
            7,
            a + i * 1.47,
            83,
            1.5 * this.duration,
            this.nearest(place, 128),
            w,
            7,
            3,
          );
        else this.field(place, "mushroom", r * 0.69, 0.48, w);
      }
    } else if (k === 8) {
      this.effect(p, "ice", "#97e8ff", 0.56, r);
      this.radial(p, w, r, 1);
      if (evo) this.field(p, "ice", r, 2 * this.duration, w);
    } else if (k === 9) {
      const count = 1 + n + (evo ? 3 : 0);
      for (let i = 0; i < count; i++)
        this.shoot(
          p,
          9,
          a + (evo ? (i * tau) / count : (i - (count - 1) / 2) * 0.36),
          157 * this.projectile,
          r / (157 * this.projectile),
          undefined,
          w,
          6,
          10,
        );
    } else if (k === 10) {
      const count = 8 + 2 * n + (this.weapon === 10 ? 2 : 0);
      this.effect(p, "sun", "#ffdb75", 0.32, 17);
      for (let i = 0; i < count; i++) {
        const heading = a + (tau * i) / count,
          speed = 151 * this.projectile;
        this.shoot(p, 10, heading, speed, r / speed, undefined, w);
        if (evo && i % 3 === 0)
          this.shoot(
            p,
            12,
            heading + Math.PI / count,
            192,
            0.7,
            undefined,
            w,
            5,
            6,
          );
      }
    } else if (k === 11) {
      for (let i = 0; i < 2 + n; i++)
        this.shoot(
          p,
          11,
          a + (i - (1 + n) / 2) * 0.47,
          68 * this.projectile,
          (r / (68 * this.projectile)) * this.duration,
          undefined,
          w,
          evo ? 11 : 6,
        );
    }
  }
  private lunar(p: Point, w: Strike) {
    const moons = this.orbit(w, p);
    for (const e of this.enemies) {
      if (e.hp <= 0 || e.immune > 0) continue;
      if (dist(p, e) < 22) {
        this.hit(e, 0.8, true, w);
        e.immune = w.delay * 1.2;
        this.effect(p, "ring", "#cb94ff", 0.25, 18);
      } else if (
        moons.some((m) => (e.x - m.x) ** 2 + (e.y - m.y) ** 2 < (e.r + 11) ** 2)
      ) {
        this.hit(e, 1, true, w);
        e.immune = w.delay;
      }
    }
    if (w.fusion === 2)
      for (const moon of moons.slice(0, 3))
        this.launchSwarm(moon, { ...w, range: 94 }, 1, 3);
  }
  attack() {
    if (this.mode !== "play" || this.muted) return;
    const p = this.p;
    if (this.blessed(3) && this.time >= this.destinyAt) {
      const choices = this.build.slots;
      this.destiny = choices[Math.floor(this.random() * choices.length)].id;
      this.destinyAt = this.time + 10;
    }
    for (const slot of this.build.slots) {
      const k = slot.id;
      if (slot.cooldown > 0 && k !== 3) continue;
      const w = this.strike(slot);
      const radius = w.range + (k === 0 || k === 4 ? 7 : 0);
      let target = this.nearest(p, radius + (k === 3 ? 48 : 0));
      if (!target && (k === 0 || k === 4))
        target = this.enemies.find(
          (e) => e.hp > 0 && dist(e, p) < radius + e.r,
        );
      if (slot === this.build.slots[0]) this.target = target;
      if (k === 3) {
        this.lunar(p, { ...w, fusion: slot.cooldown > 0 ? -1 : w.fusion });
        if (slot.cooldown > 0) continue;
      }
      if (!target && k !== 7 && k !== 10 && k !== 11 && w.fusion !== 14)
        continue;
      const a = target ? angle(p, target) : this.time;
      slot.cooldown = k === 3 ? w.delay * 3 : w.delay;
      if (slot === this.build.slots[0]) this.talent.trigger(this, a);
      this.pacts.pay(this);
      if (k !== 3) this.cast(p, w, a);
      if (this.pacts.id === 3 && slot === this.build.slots[0])
        for (const side of [-1, 1]) {
          const shadow = { x: p.x + 22 * side, y: p.y - 6 };
          const aim = target ? angle(shadow, target) : a;
          this.cast(shadow, { ...w, secondary: true }, aim);
        }
      if (++this.volleys[k] % 5 === 0) {
        if (this.blessed(0)) this.queue("mirror", 0.19, p, w, a);
        if (k === 0 && this.weapon === 0)
          this.queue("sword", 0.12, p, w, a + Math.PI);
      }
      if (this.mode !== "play") break;
    }
    if (this.echo && this.echoCd <= 0 && this.mode === "play") {
      const slot = this.build.slots.find((s) => s.id === this.weapon);
      const w = this.strike({
        id: this.weapon,
        level: slot?.level || 8,
        evolved: false,
        fusion: -1,
        cooldown: 0,
      });
      const e = this.nearest(this.echo, w.range + 5);
      if (e) {
        this.echoCd = Math.max(0.64, w.delay);
        this.cast(
          this.echo,
          { ...w, sourceId: 406, power: w.power * 0.55 },
          angle(this.echo, e),
        );
      }
    }
  }
  private events() {
    for (let i = this.pending.length - 1; i >= 0; i--) {
      const f = this.pending[i];
      if (this.time < f.time) continue;
      this.pending.splice(i, 1);
      const { point: p, weapon: w } = f;
      if (f.kind === "explosion")
        this.blast(p, w, 34 * this.area, 0.68, "pop", false);
      else if (f.kind === "shatter") {
        this.effect(p, "ice", "#8adfff", 0.3, 25);
        for (let j = 0; j < 6; j++)
          this.shoot(
            p,
            8,
            (j * tau) / 6,
            136,
            0.42,
            undefined,
            { ...w, power: w.power * 0.5 },
            3,
          );
      } else if (f.kind === "split") {
        for (let j = 0; j < 3; j++)
          this.shoot(
            p,
            11,
            f.angle + (j * tau) / 3,
            79,
            0.68,
            undefined,
            { ...w, evo: false, power: w.power * 0.48 },
            4,
          );
      } else this.cast(f.kind === "sword" ? this.p : p, w, f.angle);
    }
  }
  private sidekick(dt: number) {
    const s = this.slime,
      p = this.p;
    if (s.form !== this.build.slime) {
      s.form = this.build.slime;
      this.pleasedUntil = this.time + 1.4;
      this.slimeCd = 0.4;
    }
    const walking = dist(p, s) > 26;
    if (this.colo.cast) this.colo.follow(this);
    else if (walking)
      move(s, angle(s, p), (dist(p, s) - 21) * (1 - Math.exp(-8 * dt)));
    this.slimeCd -= dt;
    const form = s.form === 6 ? 1 + (Math.floor(this.time / 6) % 5) : s.form;
    if (form !== this.activeElement) {
      this.activeElement = form;
      this.slimeCd = 0.4;
    }
    let anim = this.time < this.pleasedUntil ? 3 : walking ? 1 : 0;
    if (this.slimeCd <= 0 && !this.requiem.exhausted(this.time)) {
      const w = {
        ...this.strike(),
        sourceId: 300 + s.form,
        power: (10 + this.lv * 0.66) * this.summons,
        k: 5,
        range: 112,
        evo: false,
        fusion: -1,
      };
      if (form === 1) this.field(s, "fire", 18, 2.2 * this.duration, w);
      if (form === 2) this.field(s, "fruit", 9, 14, w);
      if (form === 3) this.launchSwarm(s, w, 3, 5);
      if (form === 5) {
        this.effect(s, "ice", "#7edfff", 0.55, 66);
        for (const e of this.enemies) if (dist(s, e) < 66) this.freeze(e, 1.3);
      }
      this.slimeCd = [1, 0.45, 11, 2.3, 1, 3.4][form];
    }
    if (
      form &&
      form !== 4 &&
      this.slimeCd > [1, 0.45, 11, 2.3, 1, 3.4][form] - 0.32
    )
      anim = 2;
    s.frame = anim * 8 + (Math.floor(this.time * (anim === 1 ? 12 : 8)) % 8);
    if (this.blessed(6)) {
      this.echo ??= { x: p.x + 19, y: p.y - 8 };
      const smooth = 1 - Math.exp(-10 * dt);
      this.echo.x += (p.x + this.face * 20 - this.echo.x) * smooth;
      this.echo.y += (p.y - 12 - this.echo.y) * smooth;
      this.echoCd -= dt;
    }
  }
  private ground(dt: number) {
    for (let i = this.fields.length - 1; i >= 0; i--) {
      const f = this.fields[i],
        w = f.strike;
      f.age += dt;
      f.tick -= dt;
      if (f.age >= f.ttl) {
        this.fields.splice(i, 1);
        if (f.kind === "mushroom")
          this.field(f, "poison", f.r, 3.8 * this.duration, w);
        if (f.kind === "meteor" || f.kind === "quake")
          this.blast(f, w, f.r, 1.12, f.kind);
        continue;
      }
      if (f.kind === "fruit" || f.kind === "flower") {
        if (this.pacts.id !== 0 && this.hp < this.max && dist(this.p, f) < 16) {
          this.hp = Math.min(this.max, this.hp + (f.kind === "fruit" ? 12 : 7));
          this.effect(this.p, "burst", "#6fffa9", 0.38, 15);
          this.sound("collect");
          this.fields.splice(i, 1);
          this.pleasedUntil = this.time + 0.65;
        }
        continue;
      }
      if (f.kind === "queen") {
        f.x += (this.p.x - 20 - f.x) * dt * 5;
        f.y += (this.p.y - 8 - f.y) * dt * 5;
        if (f.tick <= 0) {
          f.tick = 0.8;
          this.launchSwarm(f, w, 3, 6);
        }
        continue;
      }
      if (
        f.kind === "mushroom" ||
        f.kind === "meteor" ||
        f.kind === "quake" ||
        f.tick > 0
      )
        continue;
      f.tick = 0.52;
      if (f.kind === "ice") {
        const target = this.nearest(f, f.r);
        if (target) this.blast(target, w, 26 * this.area, 0.65, "ice");
      }
      for (const e of this.enemies) {
        if (e.hp <= 0 || !this.visible(e) || dist(e, f) > f.r + e.r) continue;
        if (f.kind === "honey" || (f.kind === "poison" && this.weapon === 7))
          e.slow = 0.8;
        if (f.kind === "ice") this.freeze(e, 0.26);
        if (f.kind === "fire" || f.kind === "poison")
          this.hit(
            e,
            f.kind === "fire" ? 0.65 : 0.44,
            f.kind === "poison" && f.age < 0.1 && w.fusion < 0,
            w,
          );
      }
    }
  }
  private bubble(b: Shot) {
    this.blast(
      b,
      b.weapon,
      (b.size > 7 ? 39 : 23) * this.area * (this.weapon === 11 ? 1.3 : 1),
      0.89,
    );
    if (b.size > 7) this.queue("split", 0.05, b, b.weapon, b.a);
  }
  private advance(b: Shot, dt: number) {
    const k = b.k,
      p = this.p,
      w = b.weapon;
    b.life -= dt;
    const returning = k === 3 || k === 5 || k === 6 || k === 9;
    if (
      !b.back &&
      returning &&
      (b.life <= 0 || (k !== 9 && b.home && b.home.hp <= 0))
    ) {
      b.back = true;
      if (k === 9 && w.fusion !== 10) b.hits.clear();
    }
    if (b.back) {
      b.a = angle(b, p);
      if (dist(p, b) < 6 || b.life < -2) {
        if (b.bank && dist(p, b) < 6) this.pacts.drain(this, b.bank);
        return false;
      }
    } else if (b.life <= 0) {
      if (k === 11) this.bubble(b);
      return false;
    } else if ([1, 3, 5, 6, 7, 13].includes(k) && b.home && b.home.hp > 0) {
      b.a = angle(b, b.home) + (k === 6 ? 0.32 * Math.sin(b.life * 16) : 0);
    }
    if (k === 9 && !b.back) b.a += dt * 0.84;
    if (k === 5 && b.evo && !b.back)
      b.a += Math.sin(this.time * 9 + b.life * 4) * 0.23;
    if (k === 7 && Math.floor(b.life * 5) !== Math.floor((b.life + dt) * 5))
      this.field(b, "poison", 19 * this.area, 1.9 * this.duration, w);
    const before = k < 0 ? { x: b.x, y: b.y } : p;
    move(b, b.a, b.v * dt);
    if (k < 0) {
      if (this.fera.intercept(this, b, before)) return false;
      if (this.colo.intercept(this, b, before)) return false;
      if (this.aurora.intercept(this.time, b, before, dt, p)) return false;
      if (this.sea.reflect(this, b, before)) return false;
      if (dist(p, b) < 13 && this.talent.block(this, before, b)) return false;
      if (dist(p, b) < 9) {
        if (this.rasante.intercept(this.time, b)) return false;
        if (this.eclipse.intercept(this.time, b)) return false;
        if (this.tralha.intercept(this.time, b)) return false;
        if (
          k === -1 &&
          b.source?.k === 3 &&
          b.insignia === undefined &&
          !this.ritual?.hunt &&
          this.inv <= 0
        )
          this.effect(b, "impact", "#ff8228", 0.27, 18, b.a);
        this.hurt(this.boss || this.time > 360 ? 11 : 7, "bullet");
        return false;
      }
      return true;
    }
    if (b.back && (k !== 9 || w.fusion === 10)) return true;
    // Same 30-pixel cells as physical separation. Search an extra ring to
    // account for knockback between melee and projectile resolution.
    const cell = Math.floor(b.x / 30) + Math.floor(b.y / 30) * 64;
    for (let row = -2; row <= 2; row++)
      for (let col = -2; col <= 2; col++) {
        const group = this.grid.get(cell + row * 64 + col);
        if (!group) continue;
        for (const e of group) {
          if (
            e.hp <= 0 ||
            b.hits.has(e.id) ||
            (e.x - b.x) ** 2 + (e.y - b.y) ** 2 > (e.r + b.size) ** 2 ||
            !this.visible(e)
          )
            continue;
          if (k === 11) this.bubble(b);
          else {
            const factor =
              k === 9 && b.back && this.weapon === 9
                ? 1.5
                : k === 6 && w.k === 4
                  ? 0.26
                  : k === 3
                    ? 0.42
                    : 1;
            const prev = e.hp;
            this.hit(e, factor, k !== 8 && (k !== 13 || !!w.leech), w, b.a);
            if (w.sticky) e.slow = 1.3;
            if (w.fusion === 10 && !b.back) {
              b.bank = (b.bank || 0) + Math.min(prev, prev - e.hp);
              b.size++;
            }
            if (k === 0) this.blast(e, w, 24, 0.48);
          }
          b.hits.add(e.id);
          if (w.fusion === 10 && !b.back && b.hits.size >= 5) {
            b.life = 0;
            return true;
          }
          if (b.rebounds > 0) {
            const next = this.nearest(e, 82, b.hits);
            if (next) {
              b.rebounds--;
              b.a = angle(b, next);
              b.home = next;
              b.life = Math.max(b.life, 86 / b.v);
              return true;
            }
          }
          if (k === 3 || k === 5 || k === 6) {
            if ((k === 6 || k === 5) && w.evo && b.hits.size < 3) {
              const next = this.nearest(e, 60, b.hits);
              if (next) {
                b.home = next;
                b.life = Math.max(b.life, 68 / b.v);
                return true;
              }
            }
            b.back = true;
            return true;
          }
          if (b.hits.size >= b.pierce && w.fusion !== 10) return false;
        }
      }
    return true;
  }
  private projectiles(dt: number) {
    // Allow on-kill summons to join the next tick without mutating the
    // list currently being iterated or losing them to Array.filter.
    const end = this.shots.length;
    let write = 0;
    for (let i = 0; i < end; i++) {
      const b = this.shots[i];
      if (this.advance(b, dt)) this.shots[write++] = b;
      else this.recycle(b);
    }
    for (let i = end; i < this.shots.length; i++)
      this.shots[write++] = this.shots[i];
    this.shots.length = write;
  }
  choose(idx: number) {
    this.talent.choice(this, idx);
    this.build.choose(this, idx);
    this.special.grant(this);
  }
  offer(chest = false) {
    this.build.offer(this, chest);
  }
  private formation() {
    const wave = Math.floor((this.nextWave - 30) / 40);
    const kind = ((wave % 4) + 4) % 4;
    const count = Math.min(
      210 - this.enemies.length,
      Math.floor(9 + this.time / 23),
    );
    if (count < 3) return;
    const a = this.random() * tau,
      p = this.p;
    this.say(
      [
        "Cerco • Procure a abertura!",
        "Bando em disparada!",
        "Fileiras em marcha!",
        "Guarda pesada!",
      ][kind],
    );
    for (let i = 0; i < count; i++) {
      const unit =
        kind === 0
          ? i % 2
          : kind === 1
            ? 1
            : kind === 2
              ? i % 3
              : i % 5 === 0
                ? 6
                : i % 2
                  ? 2
                  : 0;
      const e = this.spawn(unit, false, 190);
      const pos = { ...p };
      if (kind === 0) {
        // Leave a broad gap, never close a full ring.
        move(pos, a + (tau * 0.78 * i) / count, 202);
      } else if (kind === 1) {
        move(pos, a + (i % 2) * Math.PI, 175 + Math.floor(i / 8) * 18);
        move(pos, a + Math.PI / 2, ((i % 8) - 3.5) * 20);
        e.v *= 1.18;
      } else {
        const side = kind === 2 ? i % 2 : 0;
        move(pos, a + side * Math.PI, 178 + Math.floor(i / 16) * 29);
        move(pos, a + Math.PI / 2, ((Math.floor(i / 2) % 8) - 3.5) * 29);
      }
      this.solid(pos);
      if (dist(pos, p) > 142) {
        e.x = pos.x;
        e.y = pos.y;
      }
    }
  }
  waves(dt: number) {
    this.spawnIn -= dt;
    if (this.spawnIn <= 0) {
      this.spawnIn = this.boss
        ? 3.25
        : 1 /
          (1.01 +
            this.time / 230 +
            (this.time > 420 ? 0.65 : 0) +
            (this.cleared ? (this.time - 540) / 160 : 0));
      this.spawnIn += Math.max(0, 1 - (this.time - this.wonAt) / 9) * 1.4;
      if (
        (!this.dunes || this.time < 525 || this.time >= 540) &&
        this.enemies.length < (this.boss ? 12 : 175)
      )
        this.spawn(
          Math.floor(
            this.random() *
              (this.dunes && this.boss
                ? 2
                : Math.min(
                    8,
                    3 + Math.floor(this.time / (this.dunes ? 48 : 34)),
                  )),
          ),
        );
    }
    if (
      this.time >= this.nextWave &&
      !this.boss &&
      (!this.dunes || this.time < 525 || this.cleared)
    ) {
      this.formation();
      this.nextWave += 40;
    }
    if (this.time >= this.nextElite && !this.boss) {
      this.nextElite += this.cleared ? 64 : 95;
      if (this.region >= 3) {
        const index = this.officersSpawned++ % 3;
        this.spawn(highElites[index], true, 150);
        this.say(names[40 + (this.region - 3) * 12 + index] + "!");
      } else if (this.dunes) {
        const index = this.officersSpawned++ % 3;
        this.spawn(officers[index], true, 154);
        this.say(names[28 + index] + "!");
      } else {
        this.spawn(7, true, 154);
        if (this.time >= 690) this.spawn(6, true, 205);
        this.say(this.forest ? "Javali de elite!" : "Cavaleiro de elite!");
      }
    }
    if (this.time >= this.nextChest && !this.boss) {
      this.nextChest += this.activeElement === 4 ? 100 : 125;
      if (
        this.dunes &&
        !this.cleared &&
        this.time < 420 &&
        this.nextChest >= 420
      )
        this.nextChest = 480;
      let box = { ...this.p };
      move(box, this.random() * tau, 75);
      this.solid(box);
      this.chests.push({
        ...box,
        legendary: this.time >= 540 || (this.dunes && this.time >= 420),
      });
      this.say("Um baú apareceu!");
    }
    if (this.time >= 840 && this.time < 840 + dt && !this.cleared)
      this.say("Vença o chefe antes de 15:00 para duelar");
    if (this.time >= 885 && !this.lastWarning) {
      this.lastWarning = true;
      this.sound("sino0");
      this.say(
        !this.cleared
          ? "Chefe vivo • Prepare-se para fugir"
          : count(this.save) === 5
            ? "Atraia a foice ao sino"
            : "Fuja por 30 s • " + count(this.save) + "/5 sinos",
      );
    }
    if (this.time >= 525 && !this.warned && !this.boss && !this.cleared) {
      this.warned = true;
      if (this.dunes) {
        this.sea.marks = [];
        this.enemies = this.enemies.filter((e) => e.k < 3 || e.elite);
        this.zones = [];
        for (const b of this.shots) if (b.k < 0) b.life = 0;
      }
      this.say(
        this.region >= 3
          ? this.realm.boss.split(",")[0] + " em 15 segundos!"
          : this.dunes
            ? "Nauro em 15 segundos!"
            : this.forest
              ? "Cervo em 15 segundos!"
              : "Guardião em 15 segundos!",
      );
    }
    if (this.time >= 540 && !this.boss && !this.cleared) this.summon();
    this.bossPhase();
  }
  summon() {
    this.tralha.cast = undefined;
    this.aurora.cast = undefined;
    this.fera.cast = undefined;
    this.requiem.cast = undefined;
    this.colo.cast = undefined;
    this.eclipse.cast = this.rasante.cast = undefined;
    this.talent.bossHits = 0;
    this.boss = this.spawn(8, false, 123);
    this.boss.hp = this.boss.max = Math.round(
      this.realm.hp * this.healthFactor(true),
    );
    // Clear the entry area without awarding free kills or drops.
    this.enemies = this.enemies
      .filter((e) => e === this.boss || e.elite || dist(e, this.p) > 126)
      .slice(-12);
    this.zones.length = 0;
    for (const b of this.shots) if (b.k < 0) b.life = 0;
    if (this.region >= 3)
      this.ritual = new Ritual(this, this.boss, this.region - 2);
    else
      this.encounter = this.dunes
        ? new Nauro(this, this.boss)
        : new Encounter(this, this.boss);
    this.spawnIn = 3;
    this.effect(this.boss, "ring", "#ff965a", 1, 65);
    this.effect(this.boss, "burst", "#ffdb7a", 1, 55);
    this.phase = 1;
    this.shake = 0.3;
    this.say(this.realm.boss + " despertou!");
  }
  bossPhase() {
    if (
      this.boss &&
      this.boss.hp > 0 &&
      this.boss.hp <= this.boss.max / 2 &&
      this.phase === 1 &&
      !this.ritual
    ) {
      this.effect(this.boss, "ring", "#ff796a", 0.65, 88);
      this.phase = 2;
      this.encounter?.transform(this);
      this.say(
        this.dunes
          ? "Fase II • Última Luz"
          : this.forest
            ? "Fase II • Eclipse lunar"
            : "Fase II • Fúria da Brasa",
      );
    }
  }
  enemiesStep(dt: number) {
    const p = this.p,
      grid = this.grid;
    for (const list of grid.values()) {
      list.length = 0;
      this.pool.push(list);
    }
    grid.clear();
    if (this.boss) this.encounter?.step(this, dt);
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      e.flash = Math.max(0, e.flash - dt);
      e.frozen -= dt;
      e.slow -= dt;
      e.immune -= dt;
      e.stun -= dt;
      e.burn -= dt;
      e.tick -= dt;
      if (e.burn > 0 && e.tick <= 0) {
        this.hit(e, 0.25, false, e.burnPower);
        e.tick = 0.42;
      }
      if (e.hp <= 0) continue;
      if (
        e.k === 8 ||
        e.stun > 0 ||
        e.frozen > 0 ||
        this.special.wave?.moving.has(e)
      ) {
        const c = Math.floor(e.x / 30) + Math.floor(e.y / 30) * 64;
        if (!grid.has(c)) grid.set(c, this.pool.pop() || []);
        grid.get(c)!.push(e);
        continue;
      }
      if (e.k !== 8 && !e.elite && dist(e, p) > 395) {
        e.x = p.x;
        e.y = p.y;
        move(e, this.random() * tau, 265);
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
      // Don't swap a raised claw from side to side as the hero crosses the attack.
      if ((e.homeRegion ?? 0) < 2 || (e.charge <= 0 && Math.abs(p.x - e.x) > 3))
        e.face = p.x > e.x ? 1 : -1;
      e.cd -= dt;
      if ((e.homeRegion ?? 0) >= 3) summitStep(this, e, heading, dt);
      else if (e.homeRegion === 2) reefStep(this, e, heading, dt);
      else if (e.charge > 0) {
        e.charge -= dt;
        if (e.charge < 0.38) move(e, e.angle, dt * 216);
      } else if (e.cd <= 0 && d < 180 && (ranged || k >= 6)) {
        e.cd = k === 3 ? 3.6 : 4.8;
        const pattern = k === 7 ? 0 : k === 3 ? 1 : 2;
        if (pattern === 0) {
          e.angle = a;
          e.charge = 1.06;
        }
        if (pattern === 1) {
          if (!this.forest)
            this.effect(
              { x: e.x + Math.cos(a) * 10, y: e.y + Math.sin(a) * 10 },
              "release",
              "#ff8228",
              0.2,
              13,
              a,
            );
          const count = this.forest ? 2 : 1;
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
          this.zones.push({ x: p.x, y: p.y, r: 23, ttl: 1.1, duration: 1.1 });
        }
      } else if (!ranged || d > 107 || d < 64)
        move(
          e,
          heading +
            (k === 1 || k === 4 ? 0.66 * Math.sin(this.time * 5 + e.id) : 0),
          dt *
            e.v *
            (e.slow > 0 ? 0.54 : 1) *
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
            if (other.k !== 8 && !this.special.wave?.moving.has(other))
              move(other, dir, -gap * 0.45);
          }
        }
      if (!grid.has(cell)) grid.set(cell, this.pool.pop() || []);
      grid.get(cell)!.push(e);
      this.solid(e);
      if (dist(p, e) < e.r + 5 && !this.special.contact(this.time, e))
        this.hurt(
          e.power *
            (this.inv <= 0 && e.k !== 8 && this.talent.block(this, e)
              ? 0.7
              : 1),
        );
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0);
  }
  walk(dt: number, x: number, y: number, touchAssist = false) {
    const p = this.p,
      s = this.stats,
      len = Math.hypot(x, y);
    this.walking = len > 0.025 && this.encounter?.pose !== "death";
    const ox = p.x,
      oy = p.y;
    if (this.walking) {
      this.dir = Math.abs(x) > Math.abs(y) ? 2 : y < 0 ? 1 : 0;
      this.face = this.dir === 2 && x < 0 ? -1 : 1;
      this.talent.dx = x / len;
      this.talent.dy = y / len;
      this.frame += dt * 11;
      this.step -= dt;
      if (this.step <= 0) {
        this.step = 0.33;
        this.sound("step");
      }
    }
    if (!this.walking && this.region !== 3) return;
    const speed = this.walking
      ? 84 *
        (this.time < this.talent.speedUntil ? 1.12 : 1) *
        (this.time < this.sea.slowUntil ? 0.65 : 1) *
        (touchAssist ? 1.07 * Math.min(1, len / 0.95) : Math.min(1, len)) *
        (1 + s[4] / 100)
      : 0;
    if (this.region === 3) {
      const snow = (this.snow ??= new SnowTravel());
      if (this.encounter?.pose === "death") {
        snow.vx = snow.vy = 0;
        return;
      }
      const factor = len ? speed / len : 0;
      snow.steer(dt, ox, oy, x * factor, y * factor);
      if (!snow.vx && !snow.vy) return;
      p.x += snow.vx * dt;
      p.y += snow.vy * dt;
      const tx = p.x,
        ty = p.y;
      this.solid(p);
      // Remove inward momentum, retaining only motion tangent to the wall.
      const nx = p.x - tx,
        ny = p.y - ty,
        d = nx * nx + ny * ny;
      if (d > 1e-8) {
        const inward = Math.min(0, (nx * snow.vx + ny * snow.vy) / d);
        snow.vx -= nx * inward;
        snow.vy -= ny * inward;
      }
      snow.trace(ox, oy, p.x, p.y, this.time);
    } else {
      move(p, Math.atan2(y, x), dt * speed);
      this.solid(p);
    }
    if (this.walking) {
      if (this.dunes)
        (this.tracks ??= new SandTrail()).walk(ox, oy, p.x, p.y, this.time);
      if (this.talent.id === 3)
        this.talent.charge = Math.min(
          120,
          this.talent.charge +
            Math.min(dt * 150, Math.hypot(p.x - ox, p.y - oy)),
        );
    }
  }
  stepGame(dt: number, x = 0, y = 0, touchAssist = false) {
    if (this.mode !== "play") return;
    if (this.hitStop > 0) {
      this.hitStop -= dt;
      return;
    }
    const previousTier = this.endlessTier;
    this.time += dt;
    if (this.endlessTier > previousTier) this.raisePressure(previousTier);
    this.bossBuffer = Math.max(
      0,
      this.bossBuffer -
        (this.ritual
          ? this.reaper
            ? this.ritual.exposed
              ? 252
              : 104
            : 115
          : this.dunes
            ? 62
            : 55) *
          dt,
    );
    this.inv -= dt;
    this.shake -= dt;
    this.pacts.step(this);
    for (const s of this.build.slots)
      s.cooldown -= dt * (this.pacts.id === 2 ? (this.muted ? 0 : 4) : 1);

    this.toastTime -= dt;
    if (this.rasante.cast && !this.rasante.cast.origin) this.walking = false;
    else this.walk(dt, x, y, touchAssist);
    this.special.step(this, this.discard);
    const p = this.p,
      s = this.stats;
    this.heal((dt * s[7]) / 5);
    this.fx = this.fx.filter((f) => {
      f.age += dt;
      if (f.age < f.ttl) return true;
      if (f.kind === "number") this.numberCount--;
      this.spareEffects.push(f);
      return false;
    });
    if (this.time >= 900 - 1e-8 && !this.infinite && !this.reaper)
      this.arrive();
    if (this.ritual?.outro) {
      const b = this.ritual;
      if (b.outro === 0.001) {
        this.shots = [];
        this.zones = [];
        this.fields = [];
        this.fx = [];
        this.magic = new Midnight();
        this.sea = new Tide();
      }
      b.outro += dt;
      for (let i = 0; i < 6; i++) {
        const cue = 1.57 + i * 0.235;
        if (b.outro >= cue && b.outro - dt < cue) this.sound("sino" + i);
      }
      if (b.outro > 3.4) {
        if (this.infinite) {
          this.clearArena();
          this.cleared = true;
        } else this.mode = "crowned";
      }
      return;
    }
    if (this.encounter?.pose === "death") {
      this.encounter.step(this, dt);
      return;
    }
    this.motion = clamp(this.motion + dt * (this.walking ? 0.42 : -0.62), 0, 1);
    this.build.morph(this);
    this.sidekick(dt);
    this.talent.step(this, dt);
    if (this.mode !== "play") return;
    if (!this.reaper) {
      if (this.infinite) this.endlessStep(dt);
      else this.waves(dt);
    }
    this.ritual?.step(this, dt);
    if (this.mode !== "play") return;
    this.enemiesStep(dt);
    if (this.hp <= 0 || this.mode !== "play") return;
    const guard = this.build.slots.find((s) => s.id === 13 || s.fusion === 5);
    this.sea.shield = guard ? this.strike(guard) : undefined;
    this.sea.update(this, dt);
    this.attack();
    if (this.mode !== "play") return;
    if (this.muted) {
      this.pending.length = 0;
      this.shots = this.shots.filter((s) => s.k < 0);
      this.fields = this.fields.filter((f) =>
        ["fruit", "flower"].includes(f.kind),
      );
    } else this.events();
    if (!this.muted) this.magic.step(this, dt);
    if (this.mode !== "play") return;
    this.ground(dt);
    this.projectiles(dt);
    this.zones = this.zones.filter((z) => {
      z.ttl -= dt;
      if (z.ttl > 0) return true;
      this.effect(z, "ring", "#ff755a", 0.3, z.r);
      if (dist(p, z) < z.r)
        this.hurt(this.boss || this.time > 360 ? 14 : 9, "area");
      return false;
    });
    if (this.mode !== "play") return;
    if (this.reaper) {
      if (
        this.incoming > 0 &&
        (!this.ritual?.safe || (this.ritual.exposed && this.ritual.q === 0)) &&
        !this.ritual?.outro
      )
        this.hurt((this.max * this.incoming) / 100, "laser");
      this.incoming = 0;
      return;
    }
    // The companion keeps collecting. Flight never vacuums the corridor.
    const airborne = this.rasante.cast?.committed && !this.rasante.cast.origin;
    this.drops = this.drops.filter((g) => {
      const d = airborne ? Infinity : dist(p, g);
      const toSlime = dist(g, this.slime);
      if (d < 10 || toSlime < 9) {
        if (toSlime < 9 && this.talent.id === 4)
          this.talent.charge = Math.min(5, this.talent.charge + 1);
        if (toSlime < 9) this.pleasedUntil = this.time + 0.31;
        if (this.blessed(5) && this.random() < 0.32) {
          const target = this.nearest(g, 105);
          if (target)
            this.shoot(g, 13, angle(g, target), 172, 0.75, target, {
              ...this.strike(),
              sourceId: 405,
              power: 16 + this.lv,
            });
        }
        if (!this.infinite || this.lv < 60) this.xp += g.value;
        this.sound("collect");
        return false;
      }
      // Give the companion first pick when it is closer. The same gem still grants XP once.
      if (this.talent.id === 4 && toSlime < d && toSlime < 56 + s[3])
        move(g, angle(g, this.slime), dt * 192);
      else if (d < 52 + s[3]) move(g, angle(g, p), dt * 184);
      else if (toSlime < 46) move(g, angle(g, this.slime), dt * 164);
      return true;
    });
    const i = airborne ? -1 : this.chests.findIndex((c) => dist(c, p) < 16);
    if (i >= 0) {
      const [chest] = this.chests.splice(i, 1);
      this.coins += 20;
      this.heal(15);
      this.build.offer(this, true, !!chest.legendary);
    } else if (this.xp >= this.need) {
      this.xp -= this.need;
      this.lv++;
      this.heal(9);
      this.need = 7 + this.lv * 5 + Math.floor(this.lv ** 2 / 10);
      this.offer();
    }
  }
}
