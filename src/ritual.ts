import type { Run, Enemy, Point } from "./run.ts";
import { at, dir, gap, segment, copy } from "./tide.ts";
import type { Save } from "./data.ts";
const { sin, cos, min, max, PI } = Math;
export const bells = [
  "Sino da Forja",
  "Sino dos Galhos",
  "Sino da Vigília",
  "Sino do Eco",
  "Sino Mudo",
];
export const clues = [
  "Os anéis têm uma brecha.",
  "Só a lâmina real projeta sombra.",
  "A linha para de seguir você antes do golpe.",
  "Saia de lado quando a marca travar.",
  "Leve a foice até o sino rachado.",
];
export const count = (s: Save) =>
  bells.filter((_, i) => s.sinos & (1 << i)).length;
export function migrate(s: Save) {
  if (s.v < 3) {
    if (s.wins > s.forestWins + s.duneWins || s.forestWins || s.duneWins)
      s.sinos |= 1;
    if (s.forestWins || s.duneWins) s.sinos |= 3;
    if (s.duneWins) s.sinos |= 7;
    s.v = 3;
  }
}
export const names = [
  [
    "Colheita",
    "Coroa das Horas",
    "Foice Errante",
    "Costura do Véu",
    "Corte dos Ausentes",
    "Último Minuto",
    "Leque do Além",
  ],
  [
    "Voo rasante",
    "Penas de marfim",
    "Fenda glacial",
    "Eco tardio",
    "Nevasca",
    "Lago Partido",
  ],
  [
    "Martelada",
    "Círculo de bronze",
    "Pêndulo",
    "Contrapesos",
    "Recolher corrente",
    "Hora Vazia",
  ],
];
type Danger = {
  a: Point;
  b: Point;
  age: number;
  wait: number;
  life: number;
  r: number;
  dmg: number;
  kind: string;
  hit: boolean;
};
export class Ritual {
  body: Enemy;
  kind: number;
  duel: boolean;
  age = 0;
  timer = 1.15;
  span = 1.15;
  pose = "intro";
  move = 0;
  turn = 0;
  phase = 1;
  angle = 0;
  opened = false;
  rescue = false;
  debris: (Point & { age: number })[] = [];
  dangers: Danger[] = [];
  // Preview and release use the same world-space launch points.
  knives: (Point & { angle: number; delay: number; speed: number })[] = [];
  flank = 1;
  get hunt() {
    return this.kind === 0 && this.duel;
  }
  get emblem() {
    return this.kind === 2 ? 7 : this.move === 4 ? 4 : 1;
  }
  private regalia() {
    const owl = this.kind === 1,
      blizzard = owl && this.move === 4;
    const rows = blizzard ? 3 : this.phase;
    const n = blizzard ? 7 : owl ? 11 : 12 + this.phase * 2;
    for (let wave = 0; wave < rows; wave++) {
      const tilt = this.flank * (wave % 2 ? 1 : -1);
      for (let i = 0; i < n; i++) {
        const middle = (n - 1) / 2;
        if (owl ? i === middle + (blizzard ? tilt : wave) : i % (n / 2) === 0)
          continue;
        const a =
          this.angle +
          (owl
            ? (i - middle) * (blizzard ? 0.31 : 0.235) +
              tilt * (blizzard ? 0.16 : 0.07)
            : (i * 2 * PI) / n + wave * 0.25 * this.flank);
        this.knives.push({
          ...at(this.body, a, owl ? 45 : 39),
          angle: a,
          speed: (blizzard ? 142 : owl ? 122 : 103) + this.phase * 9,
          delay:
            this.span +
            wave * (blizzard ? 0.34 : 0.46) +
            (owl ? 0.024 * Math.abs(i - middle) : 0),
        });
      }
    }
  }
  private volley() {
    const fan = this.move === 6;
    const rows = fan ? this.phase : this.phase === 1 ? 1 : 2;
    for (let wave = 0; wave < rows; wave++) {
      const n = fan ? 9 : 10 + this.phase * 2;
      const heading =
        this.angle + (wave % 2 ? this.flank * (fan ? 0.24 : 0.38) : 0);
      for (let i = 0; i < n; i++) {
        // The two conspicuous breaks in the ring are actual escape routes.
        if (fan ? i === (wave % 2 ? 5 : 3) : i % (n / 2) === 0) continue;
        const a = heading + (fan ? (i - 4) * 0.235 : (i * 2 * PI) / n);
        this.knives.push({
          ...at(this.body, a, fan ? 40 : 42),
          angle: a,
          speed: 112 + this.phase * 15 + (fan ? 12 : 0),
          delay:
            this.span +
            wave * (fan ? 0.29 : 0.4) +
            (fan ? Math.abs(i - 4) * 0.022 : 0),
        });
      }
    }
  }
  target?: Point;
  fake?: Point;
  portal?: Point;
  images: Point[] = [];
  trail: Point[] = [];
  track = 0;
  lastBell = -20;
  nextGhost = 1.7;
  freeze = 0;
  special = false;
  slowed = false;
  impact?: Point;
  from: Point;
  goal: Point;
  outro = 0;
  touching = false;
  constructor(r: Run, e: Enemy, kind: number, duel = true) {
    this.body = e;
    this.kind = kind;
    this.duel = duel;
    this.rescue = kind === 0 && duel;
    Object.assign(e, this.place(r, r.p.x > 540 ? PI : 0, 91));
    this.from = this.goal = copy(e);
    this.angle = dir(e, r.p);
    if (!kind) {
      r.save.seen.includes("enemy:18") || r.save.seen.push("enemy:18");
      r.sound("reap");
      r.say(
        duel
          ? "Faça a foice tocar o sino"
          : (r.cleared ? count(r.save) + "/5 sinos" : "Chefe local pendente") +
              " • Sobreviva 30 s",
      );
    }
    r.inv = max(r.inv, 1.15);
  }
  get q() {
    return min(1, max(0, 1 - this.timer / this.span));
  }
  get name() {
    return names[this.kind][this.move];
  }
  get exposed() {
    return this.pose === "open";
  }
  get locked() {
    return !this.kind && !this.opened;
  }
  get safe() {
    return (
      ["intro", "transform", "open", "death"].includes(this.pose) ||
      !!this.portal
    );
  }
  set(p: string, d: number) {
    this.pose = p;
    this.timer = this.span = d;
  }
  place(r: Run, a: number, d: number, rad = 14, away?: Point) {
    let best = copy(r.p),
      score = -Infinity;
    for (let i = 0; i < 18; i++) {
      const p = { ...at(r.p, a + i * 2.4, d), r: rad };
      r.solid(p);
      const n =
        -Math.abs(gap(p, r.p) - d) -
        i * 1.1 -
        (away ? Math.max(0, 110 - gap(p, away)) * 2 : 0) -
        (p.y < r.p.y - 36 ? 24 : 0) -
        r.obstacles.filter((o) => segment(o, p, r.p) < o.r + 7).length * 50;
      if (n > score) {
        score = n;
        best = copy(p);
      }
    }
    return best;
  }
  clear(r: Run) {
    this.debris = [];
    this.dangers = [];
    this.knives = [];
    this.images = [];
    this.fake = this.target = undefined;
    for (const s of r.shots) if (s.k < 0) s.life = 0;
    r.zones = [];
  }
  strike(r: Run, n: number) {
    if (this.safe) return;
    if (this.kind) r.hurt(n * 0.46, "area");
    else r.soulHit(n, this.name);
  }
  danger(
    a: Point,
    b: Point,
    r: number,
    wait: number,
    dmg: number,
    kind = "cut",
    life = 0.17,
  ) {
    this.dangers.push({
      a: copy(a),
      b: copy(b),
      r,
      age: 0,
      wait,
      dmg,
      kind,
      life,
      hit: false,
    });
  }
  prepare(r: Run, id: number) {
    this.move = id;
    this.angle = dir(this.body, r.p);
    this.from = copy(this.body);
    this.goal = copy(r.p);
    this.images = [];
    this.impact = undefined;
    const p = r.p;
    this.aim(r);
    const cast =
      id === 0
        ? 1.1
        : id === 5
          ? 1.25
          : this.kind
            ? (this.kind === 1 ? 0.79 : 0.91) - 0.07 * this.phase
            : 0.85;
    this.set(
      "wind",
      this.hunt && id !== 0 && id !== 5
        ? id === 6
          ? 0.78
          : 0.79 - 0.055 * this.phase
        : cast,
    );
    if (this.kind && (id === 1 || (id === 4 && this.kind === 1)))
      this.regalia();
    if (this.hunt && (id === 1 || id === 6)) this.volley();
    if (id === 0 || id === 5) {
      if (!this.kind && this.lastBell < 0)
        r.say(
          this.duel
            ? "Atraia a lâmina e saia de lado"
            : "Faça a foice tocar o sino",
        );
      this.target = this.place(r, this.angle + PI * 0.61, 28, 9);
      if (gap(this.target, this.body) < 22)
        this.target = this.place(r, this.angle - 1.6, 28, 9);
      if (!this.kind && this.turn > 0)
        this.fake = this.place(r, this.angle + 1.4, 54, 9);
      if (!this.kind) r.sound("bell");
      else if (this.lastBell < 0)
        r.say(
          this.kind === 1
            ? "Leve o mergulho ao gelo rachado"
            : "Atraia o malho até o sino",
        );
      this.lastBell = this.age;
    }
    if (id === 4 && !this.kind)
      this.images = [
        this.place(r, this.angle + 2, 80),
        this.place(r, this.angle - 1, 80),
      ];
    if (id === 3)
      for (let i = 0; i < 3; i++) {
        const before = this.trail[Math.max(0, this.trail.length - 1 - i * 3)];
        let m =
          this.kind === 2
            ? at(p, this.angle + PI / 2, (i - 1) * 36)
            : (before ?? copy(p));
        if (i && gap(m, p) < 12)
          m = at(p, this.angle + PI / 2, i === 1 ? -34 : 34);
        this.danger(
          m,
          m,
          16,
          this.span + i * (this.kind === 2 ? 0.24 : 0.18),
          30,
          "seam",
          this.kind ? 0.32 : 0.17,
        );
      }
    if (id === 5) {
      this.special = true;
      if (!this.kind)
        for (let k of [-1, 1]) {
          let a = this.angle + k * 1.55;
          this.danger(
            this.body,
            at(this.body, a, 167),
            7,
            0.49,
            30,
            k < 0 ? "left" : "right",
            0.74,
          );
        }
      else
        for (let k of [-1, 1]) {
          let m = at(p, this.angle + PI / 2, k * 48);
          this.danger(m, m, 21, 1, 35, "seam", 0.38);
        }
    }
  }
  aim(r: Run) {
    const a = this.from;
    this.angle = dir(a, r.p);
    const d = max(72, min(175, gap(a, r.p) + 35));
    this.goal = at(a, this.angle, d);
  }
  perform(r: Run) {
    const e = this.body,
      a = this.angle,
      m = this.move;
    r.sound(this.kind === 1 ? "glass" : "shot");
    if (this.kind && (m === 1 || (this.kind === 1 && m === 4))) {
      if (this.kind === 1)
        this.goal = this.place(
          r,
          dir(r.p, e) + this.flank * (m === 4 ? 1.75 : 1.1),
          99,
          e.r,
          e,
        );
      this.set("attack", m === 4 ? 1.02 : this.phase === 2 ? 0.78 : 0.48);
      return;
    }
    if (this.hunt && (m === 1 || m === 6)) {
      this.set("attack", m === 6 ? 0.29 * (this.phase - 1) + 0.24 : 0.25);
      return;
    }
    if (m === 2 && this.kind === 1) {
      for (let i = 0; i < 5; i++) {
        const u = at(e, a, 28 + i * 26);
        this.danger(u, u, 14, 0.12 + i * 0.115, 32, "seam", 0.31);
      }
    } else if (m === 2 && this.kind === 2) {
      this.danger(
        e,
        at(e, a - 0.95, 102),
        11,
        0.19,
        34,
        "pendulum",
        this.phase === 2 ? 1.48 : 0.86,
      );
    } else if (m === 4 && this.kind === 2) {
      this.danger(this.goal, e, 9, 0.13, 32, "pull", 0.52);
    } else if (m === 1) {
      let n = this.phase > 1 ? 16 : 12;
      for (let i = 1; i < n; i++) r.shoot(e, -1, a + (2 * PI * i) / n, 92, 2.3);
      if (this.phase > 1)
        for (let i = 1; i < 10; i++)
          r.shoot(e, -1, a + (2 * PI * i) / 10, 61, 2.7);
    } else if (m === 2) {
      const far = at(e, a, 144);
      const landing = { ...at(e, a + (this.flank * PI) / 2, 62), r: e.r };
      if (this.hunt) {
        r.solid(landing);
        this.goal = landing;
      }
      this.danger(e, far, 9, 0.06, 30, "throw", this.hunt ? 0.36 : 0.44);
      this.danger(
        far,
        this.hunt ? this.goal : at(e, a + PI / 2, 52),
        10,
        this.hunt ? 0.61 : 0.92,
        30,
        "return",
        this.hunt ? 0.4 : 0.5,
      );
    } else if (m !== 3) {
      this.danger(
        e,
        this.goal,
        12,
        0,
        m === 0 || m === 5 ? 45 : 30,
        "cut",
        0.24,
      );
      if (this.kind === 1 && this.phase > 1)
        this.danger(e, this.goal, 11, 0.96, 30, "echo", 0.32);
    }
    this.set(
      "attack",
      m === 2
        ? this.hunt
          ? 1.06
          : this.kind === 1
            ? 0.96
            : this.phase === 2
              ? 1.73
              : 1.13
        : m === 3 || (this.kind === 2 && m === 4)
          ? 0.68
          : 0.34,
    );
  }
  chime(r: Run) {
    this.impact = copy(this.target!);
    this.clear(r);
    this.opened = true;
    this.lastBell = this.age;
    this.set("open", this.kind ? 2.05 : this.duel ? 2.55 : 1.5);
    r.sound("evolve");
    r.effect(this.impact, "revive", "#fff195", 0.87, 74);
    r.say(
      this.kind
        ? this.kind === 1
          ? "Garras presas no gelo"
          : "Guarda rompida"
        : this.duel
          ? "Sexta Badalada • Ataque!"
          : "O sino o deteve!",
    );
  }
  step(r: Run, dt: number) {
    if (this.outro) return;
    this.age += dt;
    if (this.debris.length)
      this.debris = this.debris.filter((m) => (m.age += dt) < 0.34);
    this.timer -= dt;
    if (this.age >= this.track) {
      this.track = this.age + 0.14;
      this.trail.push(copy(r.p));
      if (this.trail.length > 9) this.trail.shift();
    }
    const e = this.body,
      p = r.p,
      d = gap(e, p);
    if (!this.duel) {
      if (this.age >= 30) {
        if (!this.portal) {
          this.clear(r);
          this.portal = this.place(r, dir(e, p), 48);
          r.say("Atravesse a passagem!");
          r.sound("win");
        }
        if (this.age >= 38)
          Object.assign(
            this.portal,
            at(
              this.portal,
              dir(this.portal, p),
              min(gap(this.portal, p), dt * 200),
            ),
          );
        if (gap(p, this.portal) < 19) {
          r.save.escapes++;
          r.dirty = true;
          r.mode = "escaped";
        }
        return;
      }
      if (this.age >= this.nextGhost) {
        this.nextGhost += 3.8;
        let q = r.spawn(1, false, 90);
        q.hp = q.max = 24;
        q.power = 8;
        q.v = 28;
      }
    }
    if (
      this.duel &&
      !this.exposed &&
      this.pose !== "transform" &&
      this.pose !== "intro"
    ) {
      let phase = this.kind
        ? e.hp <= e.max * 0.5
          ? 2
          : 1
        : e.hp <= e.max * 0.3
          ? 3
          : e.hp <= e.max * 0.65
            ? 2
            : 1;
      if (phase > this.phase && (!this.target || this.pose === "walk")) {
        this.phase = r.phase = phase;
        if (this.kind) this.turn = 0;
        this.clear(r);
        this.set("transform", 1.1);
        r.inv = max(r.inv, 1.1);
        r.sound("reap");
        this.special = false;
        return;
      }
    }
    if (this.knives.length) {
      for (const k of this.knives) {
        k.delay -= dt;
        if (k.delay <= 0) {
          const shot = r.shoot(
            k,
            this.kind === 1 ? -2 : -1,
            k.angle,
            k.speed,
            1.85,
          );
          if (shot && this.kind) shot.insignia = this.emblem;
        }
      }
      this.knives = this.knives.filter((k) => k.delay > 0);
    }
    if (this.pose === "veil") {
      if (this.q >= 0.5) Object.assign(e, this.goal);
      this.angle = dir(e, p);
    } else if (this.pose === "walk") {
      const a = dir(e, p),
        v =
          dt *
          (this.kind
            ? (this.kind === 1 ? 108 : 69) + this.phase * 17
            : this.hunt
              ? 114 + this.phase * 22
              : 73 + this.phase * 9);
      if (this.hunt || this.kind) this.angle = a;
      const delta = at(
        e,
        a +
          (this.kind
            ? this.flank *
              (d > 126 ? 0.26 : d < 62 ? 2.39 : this.kind === 1 ? 1.54 : 1.03)
            : this.hunt
              ? this.flank * (d > 116 ? 0.28 : d < 64 ? 2.48 : 1.47)
              : d > 102
                ? 0
                : d < 52
                  ? PI
                  : 1.22 * sin(this.age * 1.7)),
        v,
      );
      Object.assign(e, delta);
      r.solid(e);
    } else if (this.pose === "wind") {
      if (this.timer > 0.5 && this.move !== 3 && !this.knives.length)
        this.aim(r);
      if (
        this.timer <= 0.5 &&
        this.timer + dt > 0.5 &&
        [0, 5].includes(this.move)
      )
        r.sound("select");
      if (this.fake && gap(this.fake, p) < 16) {
        r.effect(this.fake, "burst", "#b984e2", 0.33, 18);
        this.fake = undefined;
      }
    } else if (
      this.kind === 1 &&
      this.pose === "attack" &&
      [1, 4].includes(this.move)
    ) {
      const u = (1 - cos(this.q * PI)) * 0.5;
      Object.assign(
        e,
        at(
          {
            x: this.from.x + (this.goal.x - this.from.x) * u,
            y: this.from.y + (this.goal.y - this.from.y) * u,
          },
          dir(this.from, this.goal) + (this.flank * PI) / 2,
          38 * sin(PI * u),
        ),
      );
      this.angle = dir(e, p);
      r.solid(e);
    } else if (this.kind === 2 && this.pose === "attack" && this.move === 4) {
      Object.assign(e, at(this.from, this.angle, 34 * this.q * this.q));
      r.solid(e);
    } else if (
      this.pose === "attack" &&
      this.hunt &&
      [1, 2, 3, 6].includes(this.move)
    ) {
      const side =
        dir(e, p) + this.flank * (d < 65 ? 2.3 : d > 116 ? 0.6 : 1.52);
      if (this.move === 2) {
        const f = Math.sin((this.q * PI) / 2);
        Object.assign(
          e,
          at(
            {
              x: this.from.x + (this.goal.x - this.from.x) * f,
              y: this.from.y + (this.goal.y - this.from.y) * f,
            },
            this.angle,
            -22 * Math.sin(PI * this.q),
          ),
        );
      } else Object.assign(e, at(e, side, dt * 75));
      r.solid(e);
    } else if (
      this.pose === "attack" &&
      ([0, 5].includes(this.move) || (this.hunt && this.move === 4))
    ) {
      const q = min(1, this.q * (this.kind ? this.span / 0.24 : 1.35));
      Object.assign(
        e,
        at(this.from, this.angle, gap(this.from, this.goal) * q),
      );
      r.solid(e);
    } else if (this.exposed) {
      const delta = this.duel ? d - 35 : -45;
      Object.assign(e, at(e, dir(e, p), min(110 * dt, max(-110 * dt, delta))));
      r.solid(e);
    }
    for (const h of this.dangers) {
      h.age += dt;
      if (["left", "right", "pendulum"].includes(h.kind)) {
        const q = min(1, max(0, (h.age - h.wait) / h.life));
        h.b = at(
          h.a,
          this.angle +
            (h.kind === "pendulum"
              ? (this.phase === 2 ? -cos(q * PI * 2) : q * 2 - 1) * 0.95
              : (h.kind === "left" ? -1 : 1) * (1.55 - q * 0.9)),
          h.kind === "pendulum" ? 102 : 167,
        );
      }
      if (
        h.kind === "pendulum" &&
        this.phase === 2 &&
        h.age >= h.wait + h.life / 2 &&
        h.age - dt < h.wait + h.life / 2
      ) {
        h.hit = false;
        r.sound("bell");
      }
      if (h.kind === "pull") {
        const u = min(1, max(0, (h.age - h.wait) / h.life));
        h.a = at(
          this.goal,
          dir(this.goal, this.from),
          gap(this.goal, this.from) * u * 0.65,
        );
        h.b = copy(e);
      }
      if (this.kind && h.kind === "seam" && h.age >= h.wait + h.life)
        this.debris.push({ ...h.a, age: 0 });
      if (h.age < h.wait) continue;
      if (this.kind && (h.kind === "cut" || h.kind === "echo")) {
        // Sweep only the distance covered this tick, including a marker behind the player.
        const distance = gap(h.a, h.b),
          heading = dir(h.a, h.b);
        const sample = (time: number) =>
          at(h.a, heading, distance * min(1, max(0, (time - h.wait) / h.life)));
        const prev = sample(h.age - dt),
          tip = sample(h.age);
        if (!h.hit && segment(p, prev, tip) < h.r + 5) {
          this.strike(r, h.dmg);
          h.hit = true;
        }
        if (
          h.kind === "cut" &&
          this.target &&
          segment(this.target, prev, tip) <= h.r + 8
        ) {
          this.chime(r);
          break;
        }
        continue;
      }
      if (h.hit) continue;
      if (this.kind && h.kind === "seam" && h.age - dt < h.wait)
        r.sound(this.kind === 1 ? "glass" : "bell");
      if (
        h.kind === "cut" &&
        this.target &&
        segment(this.target, h.a, h.b) <= h.r + 8
      ) {
        if (segment(p, h.a, h.b) < h.r + 5) this.strike(r, h.dmg);
        this.chime(r);
        break;
      }
      const q = min(1, (h.age - h.wait) / h.life);
      const miss =
        h.kind === "throw" || h.kind === "return"
          ? gap(p, at(h.a, dir(h.a, h.b), q * gap(h.a, h.b)))
          : segment(p, h.a, h.b);
      if (miss < h.r + 5) {
        h.hit = true;
        this.strike(r, h.dmg);
        if (h.kind === "pull") {
          Object.assign(p, at(p, dir(p, e), min(22, gap(e, p))));
          r.solid(p);
        }
      }
    }
    this.dangers = this.dangers.filter((h) => h.age < h.wait + h.life);
    if (!this.safe && d < 18 && !this.touching && this.pose === "walk") {
      this.strike(r, 12);
      this.touching = true;
    }
    if (d > 24) this.touching = false;
    if (this.timer > 1e-6) return;
    if (this.pose === "wind") {
      this.perform(r);
      return;
    }
    if (this.pose === "open" || this.pose === "attack") {
      this.images = [];
      this.target = this.fake = undefined;
      if (this.kind) this.flank *= -1;
      if (this.hunt) {
        this.flank *= -1;
        if (
          !this.slowed &&
          this.pose === "attack" &&
          (this.move === 2 ||
            this.move === 4 ||
            (this.phase === 3 && this.move === 1))
        ) {
          this.from = copy(e);
          this.goal = this.place(r, dir(p, e) + this.flank * 2.12, 93, e.r, e);
          this.set("veil", 0.42);
          return;
        }
      }
      this.set(
        "walk",
        (this.kind
          ? (this.kind === 1 ? 0.69 : 0.81) - this.phase * 0.1
          : this.hunt
            ? 0.62 - this.phase * 0.09
            : 1.02 - this.phase * 0.14) + (this.slowed ? 0.34 : 0),
      );
      this.slowed = false;
      return;
    }
    let special = !this.special && this.phase === (this.kind ? 2 : 3);
    const pattern = this.kind
      ? this.kind === 1
        ? this.phase === 1
          ? [1, 2, 3]
          : [4, 2, 1, 3]
        : this.phase === 1
          ? [2, 1, 3]
          : [2, 4, 3, 1]
      : this.hunt && this.phase > 1
        ? this.phase === 2
          ? [6, 4, 1, 2, 3]
          : [4, 6, 2, 1, 3, 6]
        : this.phase === 1
          ? [1, 2]
          : [4, 3, 1, 2];
    const id = special
      ? 5
      : this.age - this.lastBell > 5.6
        ? 0
        : pattern[this.turn++ % pattern.length];
    this.prepare(r, id);
  }
}
