import type { Run, Enemy, Point } from "./run.ts";
import type { Hazard } from "./encounter.ts";
import { gap, dir, copy, at, segment } from "./tide.ts";
const { cos, sin, min, max, PI } = Math;
export const moves = [
  "Pinça de Estaleiro",
  "Quilha à Deriva",
  "Canhão de Pérolas",
  "Luz de Vigia",
  "Recife Quebrado",
  "Maré Fantasma",
  "Câmara de Espelhos",
  "Última Luz",
];
const clamp = (n: number, a: number, b: number) => max(a, min(n, b));
const lerp = (a: Point, b: Point, p: number) => ({
  x: a.x + (b.x - a.x) * p,
  y: a.y + (b.y - a.y) * p,
});
// One action clock owns both bodies, including the lighthouse after separation.
export class Nauro {
  x: number;
  y: number;
  angle: number;
  tower: Point;
  pose = "intro";
  move = -1;
  p = 0;
  hazards: Hazard[] = [];
  private elapsed = 0;
  private duration = 2.2;
  private specialAt = 0;
  private previous = -1;
  private stage = 0;
  private chain = 0;
  private origin: Point;
  private dest: Point;
  private landing = false;
  private open = false;
  private stride = 1;
  private attacked = 0;

  constructor(r: Run, e: Enemy) {
    let best = -Infinity;
    for (let i = 0; i < 24; i++) {
      const a = (i * PI) / 12,
        u = this.place(r, at(r.p, a, 95));
      const score = -Math.abs(gap(r.p, u) - 95) - Math.abs(u.y - r.p.y) * 0.6;
      if (score > best) {
        best = score;
        Object.assign(e, u);
      }
    }
    this.x = e.x;
    this.y = e.y;
    this.tower = copy(e);
    this.angle = dir(e, r.p);
    this.origin = this.dest = copy(e);
    this.clear(r);
    r.enemies = [e];
    r.sea.prisms = [-1, 1].map((d) =>
      this.place(r, { x: r.p.x + 44 * d, y: r.p.y + 66 * d }),
    );
    r.inv = max(r.inv, 2.2);
    r.sound("sun-intro");
  }
  private place(r: Run, p: Point) {
    const b = { ...copy(p), r: 22 };
    r.solid(b);
    return copy(b);
  }
  private clear(r: Run) {
    r.sea.marks = [];
    r.zones = [];
    for (const b of r.shots) if (b.k < 0) b.life = 0;
  }
  private set(pose: string, duration: number) {
    this.pose = pose;
    this.elapsed = this.p = 0;
    this.duration = duration;
    this.stage = 0;
  }
  transform(r: Run) {
    this.clear(r);
    this.tower = copy(this);
    this.set("transform", 1.8);
    r.inv = max(r.inv, 1.8);
    r.sound("sun-transform");
    this.chain = 0;
  }
  die(r: Run) {
    this.clear(r);
    this.set("death", 2.2);
    r.sound("moon-death");
    r.inv = 3;
    r.sea.prisms = [];
    r.sea.init();
  }
  private safe(r: Run) {
    // Simulate escape directions within the basic walking budget before combining hazards.
    for (let j = 0; j < 16; j++) {
      const p = { ...at(r.p, (j * PI) / 8, 45), r: 6 };
      r.solid(p);
      if (
        gap(p, r.p) > 37 &&
        r.sea.marks.every(
          (m) =>
            !m.power ||
            m.age > m.wait + 0.5 ||
            segment(p, m.a, m.b) > m.width + 10,
        )
      )
        return true;
    }
    return false;
  }
  private choose(r: Run) {
    const far = gap(this, r.p) > 82;
    const prefer = far ? [1, 5, 2, 6] : [0, 4, 2, 3, 1, 6, 5];
    const pending =
      this.move === 2 ? 1 : this.move === 3 ? 0 : this.move === 5 ? 4 : -1;
    let id = prefer.filter((v) => v !== this.move && v !== this.previous);
    const choice = id[Math.floor(Math.random() * id.length)];
    return r.phase === 2 && r.time >= this.specialAt
      ? 7
      : pending >= 0 &&
          pending !== this.previous &&
          Math.random() < 0.62 &&
          (!far || pending !== 0) &&
          this.safe(r)
        ? pending
        : choice;
  }
  private volley(
    r: Run,
    from: Point,
    a: number,
    n: number,
    step: number,
    speed = 98,
  ) {
    for (let j = 0; j < n; j++) {
      const u = j - (n - 1) / 2;
      r.shoot(from, -2, a + u * step + (u >= 0 ? 0.14 : -0.14), speed, 3);
    }
    r.sound("sun-launch");
  }
  start(r: Run, id: number, repeat = false) {
    const sea = r.sea,
      p = r.p;
    this.previous = this.move;
    this.move = id;
    this.landing = repeat;
    this.origin = copy(this);
    this.open = false;
    this.angle = dir(this, p);
    if (!repeat) {
      this.attacked++;
      this.chain++;
    }
    const a = this.angle,
      far = gap(this, p);
    this.dest = this.place(r, at(this, a, min(far + 38, 167)));
    if (id === 7) {
      this.clear(r);
      this.specialAt = r.time + 20;
      this.set("special", 6.5);
      r.sound("bell");
      // Three parallel broken beams. The side with more space has a clear lane.
      const side = p.x > 540 ? -1 : 1;

      for (let i = 0; i < 3; i++) {
        const xx = p.x + side * [-54, 0, 86][i],
          y = p.y;
        const q = { x: xx, y: y - 125 },
          j = { x: xx, y: y - 37 },
          z = { x: xx + side * 11, y: y + 136 };
        sea.mark("beam", q, j, 4, 1.4 + i * 0.45, 0.65, 13);
        sea.mark("beam", j, z, 4, 1.4 + i * 0.45, 0.65, 13);
        sea.mark("facet", j, j, 0, 0, 3);
      }
      return;
    }

    const wait =
      [0.65, 0.8, 0.55, 0.95, 0.9, 0.85, 1.15][id] - (repeat ? 0.09 : 0);
    this.set("wind", wait);
    r.sound(id === 3 || id === 6 ? "prism" : "sun-cast");
    if (id === 0) {
      const q = at(this, a, 42);
      sea.mark("claw", this, q, 22, wait, 0.16, 14);
    } else if (id === 1) {
      sea.mark("rush", this, this.dest, 17, wait, 0.42);
    } else if (id === 2) {
      for (let j = -2; j <= 2; j++)
        sea.mark("aim", this, at(this, a + j * 0.29, 65), 1, wait, 0.06);
    } else if (id === 3) {
      const source = r.phase === 2 ? this.tower : this;
      const src = { x: source.x, y: source.y - 8 };
      const heading = dir(src, p) - 0.91;
      const u = sea.mark("sweep", src, at(src, heading, 223), 4, wait, 1.6, 12);
      u.turn = 1.82 / 1.6;
      u.angle = heading;
    } else if (id === 4) {
      for (let i = 0; i < 3; i++)
        for (let j = -2; j <= 2; j++) {
          const z = at(at(p, a, (i - 1) * 37), a + PI / 2, j * 26);
          sea.mark("reef", z, z, 11, wait + i * 0.36, 0.29, 11);
        }
    } else if (id === 5) {
      this.dest = this.place(r, p);
      sea.mark("dive", this.dest, this.dest, 23, wait + 0.4, 0.23, 14);
      if (r.phase === 2) {
        const fake = at(this.dest, a + 1.57, 53);
        sea.mark("fake", fake, fake, 23, 0.4, 0.05);
      }
    } else {
      const source = r.phase === 2 ? this.tower : this;
      const src = { x: source.x, y: source.y - 8 };
      const side = dir(src, p) + PI / 2;
      sea.prisms = [-1, 1].map((d) => at(lerp(src, p, 0.55), side, d * 42));
      sea.prisms.forEach((q, i) => {
        const z = at(p, side, (i ? 1 : -1) * 23);
        sea.mark("beam", src, q, 4, wait + i * 0.38, 0.55, 12);
        sea.mark(
          "beam",
          q,
          at(q, dir(q, z), 155),
          4,
          wait + i * 0.38,
          0.55,
          12,
        );
      });
    }
  }
  private walk(r: Run, dt: number) {
    const d = gap(this, r.p),
      a = dir(this, r.p),
      speed = (r.phase === 2 ? 92 : 68) * (d > 150 ? 1.5 : 1);
    const angle = a + this.stride * (d > 115 ? 0.28 : d < 55 ? 2.16 : 1.23);
    const dest = this.place(r, at(this, angle, speed * dt));
    if (gap(dest, this) < 0.15) this.stride *= -1;
    Object.assign(this, dest);
    this.angle = a;
  }
  private finish(r: Run) {
    if (this.chain >= 2 || this.open || this.move === 7 || !this.safe(r)) {
      this.chain = 0;
      this.set("recover", this.open ? 1.4 : 1.08);
      r.effect(this, "ring", "#84ffdd", 0.5, 35);
      r.sound("reflect");
    } else {
      this.stride *= -1;
      this.set("walk", r.phase === 2 ? 0.44 : 0.68);
    }
  }
  private launch(r: Run) {
    const k = this.move;
    this.set(
      k === 5 ? "jump" : k === 1 ? "rush" : "strike",
      [0.35, 0.42, 1.02, 1.6, 1.08, 0.46, 1][k],
    );
    if (k === 0) {
      this.volley(r, at(this, this.angle, 40), this.angle + PI / 2, 3, 0.31);
      r.shake = 0.16;
      r.sound("sun-impact");
    }
    if (k === 1) {
      r.sea.glass(this, this.dest);
      r.sound("sun-dash");
    }
    if (k === 5) r.sound("moon-dash");
  }
  private special(r: Run) {
    const t = this.elapsed;
    if (t < 3 && this.stage < 2 && t >= (this.stage + 1) * 0.46) {
      r.sound("bell");
      this.stage++;
    }
    if (t >= 3 && this.stage < 4) {
      this.origin = copy(this);
      this.dest = this.place(r, r.p);
      this.stage = 4;
      r.sea.mark("dive", this.dest, this.dest, 25, 1.2, 0.18, 15);
    }
    if (t >= 3.55 && t < 4.2)
      Object.assign(this, lerp(this.origin, this.dest, (t - 3.55) / 0.65));
    if (t >= 4.2 && this.stage < 5) {
      this.stage = 5;
      Object.assign(this, this.dest);
      r.shake = 0.24;
      r.sound("sun-impact");
      for (const d of [-1, 1]) this.volley(r, this, (d * PI) / 2, 8, 0.26, 87);
    }
    if (t >= 5.1) {
      this.chain = 0;
      r.sound("reflect");
      this.set("recover", 1.4);
    }
  }
  step(r: Run, dt: number) {
    this.elapsed += dt;
    this.p = min(1, this.elapsed / this.duration);
    const phase = r.phase;
    if (this.pose === "death") {
      if (this.p >= 1) r.encounter = undefined;
      return;
    }
    const e = r.boss!;
    if (this.pose === "special") this.special(r);
    else if (this.pose === "transform") {
      if (this.p >= 1) this.start(r, 7);
    } else if (this.pose === "intro" || this.pose === "recover") {
      if (this.p >= 1) {
        this.stride *= -1;
        this.set("walk", phase === 2 ? 0.42 : 0.63);
      }
    } else if (this.pose === "walk") {
      this.walk(r, dt);
      if (this.p >= 1) {
        if (gap(this, r.p) > 150 && this.move !== 5) this.start(r, 5);
        else this.start(r, this.choose(r));
      }
    } else if (this.pose === "wind") {
      if (this.p >= 1) this.launch(r);
    } else {
      if (this.move === 1 || this.move === 5) {
        Object.assign(this, lerp(this.origin, this.dest, this.p));
        if (this.move === 1 && gap(this, r.p) < 23) r.hurt(15);
      }
      if (
        this.move === 2 &&
        this.stage < 3 &&
        this.elapsed >= this.stage * 0.34
      ) {
        const src = phase === 2 && this.stage === 2 ? this.tower : this;
        this.volley(
          r,
          src,
          dir(src, r.p) + (this.stage === 1 ? 0.23 : -0.13),
          5,
          0.29,
        );
        this.stage++;
      }
      if ((this.move === 3 || this.move === 6) && phase === 2) this.walk(r, dt);
      if (
        this.move === 6 &&
        phase === 2 &&
        r.sea.marks.some(
          (m) => m.type === "beam" && m.live && segment(this, m.a, m.b) < 17,
        )
      )
        this.open = true;
      if (this.p >= 1) {
        if (this.move === 5) {
          r.shake = 0.24;
          r.sound("sun-impact");
          for (let j = 0; j < 16; j++)
            if (j % 8 > 1) r.shoot(this, -1, (j * PI) / 8, 76, 2.4);
        }
        if (
          phase === 2 &&
          (this.move === 0 || this.move === 1) &&
          !this.landing &&
          this.safe(r)
        )
          this.start(r, this.move, true);
        else this.finish(r);
      }
    }
    if (this.pose === "walk" && gap(this, r.p) < 24) r.hurt(12);
    e.x = this.x;
    e.y = this.y;
    e.angle = this.angle;
  }
}
