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
    "Procissão",
    "Foice Errante",
    "Costura do Véu",
    "Corte dos Ausentes",
    "Último Minuto",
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
  dangers: Danger[] = [];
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
  place(r: Run, a: number, d: number, rad = 14) {
    let best = copy(r.p),
      score = -Infinity;
    for (let i = 0; i < 18; i++) {
      const p = { ...at(r.p, a + i * 2.4, d), r: rad };
      r.solid(p);
      const n =
        -Math.abs(gap(p, r.p) - d) -
        i * 1.1 -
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
    this.dangers = [];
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
    this.set("wind", id === 0 ? 1.1 : id === 5 ? 1.25 : 0.85);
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
        this.danger(m, m, 16, 0.85 + i * 0.18, 30, "seam");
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
          this.danger(m, m, 21, 1, 35, "seam");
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
    if (m === 2 && this.kind === 1) {
      for (let i = 0; i < 5; i++) {
        const u = at(e, a, 28 + i * 26);
        this.danger(u, u, 14, 0.12 + i * 0.115, 32, "seam", 0.31);
      }
    } else if (m === 2 && this.kind === 2) {
      this.danger(e, at(e, a - 0.95, 102), 11, 0.19, 34, "pendulum", 0.88);
    } else if (m === 4 && this.kind === 2) {
      this.danger(this.goal, e, 9, 0.13, 32, "pull", 0.52);
    } else if (m === 1) {
      let n = this.phase > 1 ? 16 : 12;
      if (this.kind === 1) {
        for (let i = -5; i <= 5; i++)
          if (i) r.shoot(e, -2, a + i * 0.235, 104, 2.4);
      } else {
        for (let i = 1; i < n; i++)
          r.shoot(e, -1, a + (2 * PI * i) / n, 92, 2.3);
        if (this.phase > 1)
          for (let i = 1; i < 10; i++)
            r.shoot(e, -1, a + (2 * PI * i) / 10, 61, 2.7);
      }
    } else if (m === 2) {
      const far = at(e, a, 144);
      this.danger(e, far, 9, 0.06, 30, "throw", 0.44);
      this.danger(far, at(e, a + PI / 2, 52), 10, 0.92, 30, "return", 0.5);
    } else if (m === 4 && this.kind === 1) {
      for (let k = -3; k <= 3; k++)
        if (k !== 1) r.shoot(e, -2, a + k * 0.28, 116, 2.1);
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
      m === 2 ? 1.48 : m === 3 || (this.kind === 2 && m === 4) ? 0.68 : 0.34,
    );
  }
  chime(r: Run) {
    this.impact = copy(this.target!);
    this.clear(r);
    this.opened = true;
    this.lastBell = this.age;
    this.set("open", this.kind ? 2.75 : this.duel ? 4 : 1.5);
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
        this.clear(r);
        this.set("transform", 1.1);
        r.inv = max(r.inv, 1.1);
        r.sound("reap");
        this.special = false;
        return;
      }
    }
    if (this.pose === "walk") {
      const a = dir(e, p),
        v = dt * (this.kind ? 63 : 73 + this.phase * 9);
      const delta = at(
        e,
        a + (d > 102 ? 0 : d < 52 ? PI : 1.22 * sin(this.age * 1.7)),
        v,
      );
      Object.assign(e, delta);
      r.solid(e);
    } else if (this.pose === "wind") {
      if (this.timer > 0.5 && this.move !== 3) this.aim(r);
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
    } else if (this.pose === "attack" && [0, 5].includes(this.move)) {
      const q = min(1, this.q * 1.35);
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
              ? (q * 2 - 1) * 0.95
              : (h.kind === "left" ? -1 : 1) * (1.55 - q * 0.9)),
          h.kind === "pendulum" ? 102 : 167,
        );
      }
      if (h.age < h.wait || h.hit) continue;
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
      this.set(
        "walk",
        (this.kind ? 1.06 : 1.02 - this.phase * 0.14) +
          (this.slowed ? 0.34 : 0),
      );
      this.slowed = false;
      return;
    }
    let special = !this.special && this.phase === (this.kind ? 2 : 3);
    const pattern = this.phase === 1 ? [1, 2] : [4, 3, 1, 2];
    const id = special
      ? 5
      : this.age - this.lastBell > 5.6
        ? 0
        : pattern[this.turn++ % pattern.length];
    this.prepare(r, id);
  }
}
