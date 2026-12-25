import type { Run, Point as P, Strike, Enemy, Shot } from "./run.ts";
const { sin, cos, hypot, atan2, PI, min, max, abs } = Math;
export const gap = (a: P, b: P) => hypot(b.x - a.x, b.y - a.y);
export const dir = (a: P, b: P) => atan2(b.y - a.y, b.x - a.x);
export const at = (p: P, a: number, d: number) => ({
  x: p.x + cos(a) * d,
  y: p.y + sin(a) * d,
});
export const copy = (p: P) => ({ x: p.x, y: p.y });
export const segment = (p: P, a: P, b: P) => {
  const x = b.x - a.x,
    y = b.y - a.y,
    k = min(
      1,
      max(0, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1)),
    );
  return hypot(p.x - a.x - k * x, p.y - a.y - k * y);
};
export type Mark = {
  a: P;
  b: P;
  type: string;
  width: number;
  age: number;
  wait: number;
  life: number;
  power: number;
  source?: Enemy;
  turn?: number;
  angle?: number;
  live?: boolean;
  visual?: Strike;
  branch?: boolean;
};
type Clock = {
  center: P;
  start: number;
  rad: number;
  end: number;
  w: Strike;
  targets: Map<Enemy, { damage: number; old: P }>;
};
type Laser = {
  w: Strike;
  origin: P;
  lines: P[][];
  next: number;
  until: number;
  left: number;
  target?: Enemy;
};
export const officers = [1, 6, 5];
export class Tide {
  prisms: P[] = [];
  marks: Mark[] = [];
  clocks: Clock[] = [];
  rays: Laser[] = [];
  plates: { p: P; end: number }[] = [];
  prints: (P & { t: number })[] = [];
  charges = 1;
  facing = 0;
  private turned = -5;
  private refill = 0;
  held = 0;
  private release = 0;
  seeds = 0;
  private combo = 0;
  private bites = 0;
  private casts = 0;
  private taught = 0;
  private lastMark = 0;
  private lastSound = 0;
  slowUntil = 0;
  shield?: Strike;
  init() {
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 5; j++)
        this.prisms.push({
          x: 120 + j * 210 + 40 * sin(i + j),
          y: 180 + 218 * i + 30 * cos(j),
        });
  }
  mark(
    type: string,
    a: P,
    b: P,
    width: number,
    wait: number,
    life: number,
    power = 0,
    source?: Enemy,
    delay = 0,
  ) {
    const m: Mark = {
      a: copy(a),
      b: copy(b),
      type,
      width,
      age: -delay,
      wait,
      life,
      power,
      source,
    };
    if (power || source || this.marks.length < 180) this.marks.push(m);
    return m;
  }
  bend(a: P, b: P) {
    const prism = this.prisms
      .filter((p) => gap(a, p) > 12 && segment(p, a, b) < 12)
      .sort((p, q) => gap(a, p) - gap(a, q))[0];
    if (!prism) return [a, b];
    const end = at(
      prism,
      -dir(a, prism) + PI / 2,
      max(0, gap(a, b) - gap(a, prism)),
    );
    return [a, prism, end];
  }
  beam(
    a: P,
    b: P,
    wait: number,
    life: number,
    power: number,
    source?: Enemy,
    delay = 0,
  ) {
    const pts = this.bend(a, b);
    for (let j = 1; j < pts.length; j++)
      this.mark(
        "beam",
        pts[j - 1],
        pts[j],
        4,
        wait,
        life,
        power,
        source,
        delay,
      );
  }
  glass(a: P, b: P, power = 9) {
    const all = this.marks.filter((m) => m.type === "glass");
    if (all.length >= 3) all[0].life = -1;
    this.mark("glass", a, b, 7, 0.8, 2.9, power);
  }
  shatter(r: Run, a: P, b: P, w: Strike, radius = 4) {
    for (const m of this.marks)
      if (m.type === "glass" && m.life > 0 && m.age > m.wait + 0.4) {
        const mid = at(m.a, dir(m.a, m.b), gap(m.a, m.b) / 2);
        if (
          segment(mid, a, b) > radius + 8 &&
          segment(b, m.a, m.b) > radius + 8
        )
          continue;
        m.life = -1;
        r.effect(mid, "burst", "#abffff", 0.4, 35);
        r.sound("glass");
        for (let j = 0; j < 6; j++)
          r.shoot(mid, 2, (j * PI) / 3, 172, 0.54, undefined, {
            ...w,
            power: w.power * 0.6,
            secondary: true,
          });
      }
  }
  damage(r: Run, e: Enemy, w: Strike, n: number, direct: boolean) {
    if (!direct || w.secondary) return;
    for (const z of this.clocks) {
      const rec = z.targets.get(e);
      if (rec && gap(e, z.center) <= z.rad + e.r) rec.damage += n;
    }
    const marked = (e.ruby ?? 0) > r.time && w.k !== 12;
    if (marked) e.ruby = 0;
    if (w.k === 12 && w.fusion === -1 && w.evo) e.ruby = r.time + 2;
    if (
      r.pacts.id === 0 ||
      marked ||
      w.leech ||
      (w.k === 12 && w.fusion === -1)
    ) {
      const before = r.pacts.drained;
      r.pacts.drain(r, n);
      if (r.pacts.drained > before && r.time > this.lastMark) {
        this.mark("drop", e, r.p, 2, 0, 0.32);
        this.lastMark = r.time + 0.12;
      }
    }
  }
  cast(r: Run, p: P, w: Strike, a: number) {
    const { k, fusion: f, rank: h, evo } = w;
    const dist =
      f >= 5 ? max(w.range, f === 9 || f === 12 ? 76 : 158) : w.range;
    const near = r.enemies
      .filter((e) => e.hp > 0 && gap(p, e) <= dist + e.r && r.visible(e))
      .sort((a, b) => gap(a, p) - gap(b, p));
    const e = near[0],
      end = e ? copy(e) : at(p, a, dist);
    if (f === 9) {
      const pull = ++this.combo % 3 === 0;
      const arc = at(p, a, 70);
      this.mark("rose", p, arc, 70, 0, 0.37).visual = w;
      for (const enemy of near)
        if (Math.cos(dir(p, enemy) - a) > 0.12) {
          enemy.petals = min(4, (enemy.petals || 0) + 1);
          r.hit(enemy, 0.9, true, w);
        }
      if (pull)
        for (const enemy of r.enemies)
          if (enemy.petals) {
            this.mark("drop", enemy, p, 4, 0, 0.36);
            r.hit(enemy, 0.65 * enemy.petals, true, { ...w, leech: true });
            enemy.petals = 0;
          }
    } else if (f === 10) {
      r.shoot(p, 9, a, 190, 0.72, undefined, w, 6, 5);
    } else if (f === 6) {
      const chain = [copy(p), ...near.slice(0, 3).map(copy)];
      if (chain.length > 1)
        this.rays.push({
          origin: copy(p),
          w,
          lines: [chain],
          next: r.time,
          until: r.time + 0.44,
          left: 3,
        });
    } else if (k === 12 && f === -1) {
      this.bites++;
      if (h >= 2) near.sort((a, b) => a.hp / a.max - b.hp / b.max);
      let last = p;
      const count = h >= 1 ? 3 : 2;
      for (const q of near.slice(0, count)) {
        this.mark("bite", last, q, 8, 0, 0.36).visual = w;
        r.hit(q, 1, true, w);
        last = q;
      }
      if (r.weapon === 12 && this.bites % 4 === 0 && e) r.hit(e, 1, true, w);
    } else if (k === 13 || f === 5) {
      this.casts++;
      const span = f === 12 ? 72 : w.range;
      this.mark(
        f === 12 ? "honey" : "bash",
        p,
        at(p, a, span),
        span,
        0,
        0.36,
      ).visual = w;
      let hits = 0;
      for (const q of near)
        if (
          gap(q, p) <= span + q.r &&
          (f === 12 || cos(dir(p, q) - a) > 0.15)
        ) {
          r.hit(q, 1, true, w);
          if (q.k !== 8) q.stun = 0.24;
          hits++;
        }
      if (hits >= 3 && r.weapon === 13) this.refill -= 0.25;
      if (f === 5 && this.casts % 3 === 0 && e) this.pearl(r, p, e, w);
      if (f === 7)
        for (let j = -2; j <= 2; j++)
          r.shoot(p, 2, a + j * 0.24, 142, 1, undefined, {
            ...w,
            power: w.power * 0.54,
          });
      if (f === 11) {
        for (let j = 0; j < 8 + this.seeds; j++)
          r.shoot(
            p,
            10,
            a + (2 * PI * j) / (8 + this.seeds),
            156,
            0.96,
            undefined,
            w,
          );
        this.seeds = 0;
      }
      if (f === 12) {
        this.plates.push({ p: at(p, a, 32), end: r.time + 3 });
        if (this.plates.length > 2) this.plates.shift();
        this.shatter(r, p, p, w, 72);
      }
    } else if (k === 14) {
      const origin = copy(p);
      let score = 0;
      for (const q of near.slice(0, 12)) {
        const b = at(origin, dir(origin, q), dist),
          value = near.reduce(
            (n, u) => n + Number(segment(u, origin, b) < u.r + 3),
            0,
          );
        if (value > score) {
          score = value;
          a = dir(origin, q);
        }
      }
      const first = near.find(
        (q) => segment(q, origin, at(origin, a, dist)) < q.r + 3,
      );
      let lines = [this.bend(origin, at(origin, a, dist))];
      if (evo && first)
        for (const sign of [-1, 1])
          lines.push([copy(first), at(first, a + sign * 0.436, 88)]);
      if (f === 13) {
        const tri = Array.from({ length: 3 }, (_, i) =>
          at(end, a + (i * 2 * PI) / 3, 42),
        );
        for (const v of tri)
          r.effect(v, "surf", "#fff99e", 0.54, 22, 0, "", 16);
        lines = [[...tri, tri[0]]];
      }
      const left = f === 13 ? 6 : h >= 2 ? 4 : 3;
      const laser = {
        origin,
        w,
        lines,
        next: r.time + 0.18,
        until: r.time + 0.18 + left * 0.12,
        left,
        target: h >= 3 && f < 0 ? first : undefined,
      };
      this.rays.push(laser);
      if (f === 8)
        this.rays.push({
          ...laser,
          next: r.time + 0.83,
          until: r.time + 0.83 + left * 0.12,
          lines: lines.map((l) => l.slice().reverse()),
        });
    } else if (f === 14) {
      this.mark("moons", p, p, 49, 0, min(w.delay, 2));
    } else if (k === 15) {
      const rad = (38 + (h >= 1 ? 10 : 0)) * (1 + 0.1 * r.build.passives[4]);
      const z: Clock = {
        center: end,
        start: r.time,
        rad,
        w,
        end: r.time + (h >= 2 ? 1.6 : 1.2) * (1 + 0.12 * r.build.passives[3]),
        targets: new Map(),
      };
      this.clocks.push(z);
      for (const q of near)
        if (gap(q, end) < rad + q.r) {
          z.targets.set(q, { damage: 0, old: copy(q) });
          if (r.weapon === 15 && !q.elite && q.k !== 8)
            Object.assign(q, at(q, dir(q, end), min(9, gap(q, end))));
          r.hit(q, 1, true, w);
        }
    }
    if (r.time >= this.lastSound) {
      r.sound(k === 14 ? "prism" : k === 12 ? "bite" : "magic");
      this.lastSound = r.time + 0.25;
    }
  }
  pearl(r: Run, p: P, e: Enemy, w: Strike) {
    r.shoot(p, 13, dir(p, e), 191, 1.4, e, { ...w, leech: true });
  }
  guard(r: Run, dt: number) {
    const w = this.shield;
    if (!w && r.pacts.id !== 5) return;
    const rank = w?.rank || 0,
      cap = rank >= 1 ? 2 : 1;
    if (this.charges < cap && (this.refill -= dt) <= 0) {
      this.charges++;
      this.refill = rank >= 3 ? 1.8 : 2.4;
    }
    let time = Infinity,
      target = r.target as P | undefined;
    for (const b of r.shots)
      if (b.k < 0 && b.life > 0) {
        const d = gap(b, r.p),
          t = d / b.v;
        if (t < time && cos(dir(b, r.p) - b.a) > 0.88) {
          target = b;
          time = t;
        }
      }
    if (target) {
      const delta = dir(r.p, target) - this.facing;
      const angle = atan2(sin(delta), cos(delta));
      if (abs(angle) > 0.16) this.turned = r.time;
      this.facing += max(-dt * 14, min(dt * 14, angle));
    }
    if (w && this.held && r.time >= this.release) {
      for (let j = 0; j < this.held; j++)
        r.shoot(
          r.p,
          2,
          this.facing + (j - (this.held - 1) / 2) * 0.31,
          188,
          1.5,
          undefined,
          w,
        );
      this.held = 0;
    }
  }
  reflect(r: Run, b: Pick<Shot, "source" | "weapon" | "x" | "y">, from: P) {
    const w = this.shield,
      full = r.pacts.id === 5;
    if (!w && !full) return false;
    const plate = this.plates.find((v) => segment(v.p, from, b) < 16);
    if (!plate) {
      if ((!full && !this.charges) || segment(r.p, from, b) > 23) return false;
      const d = cos(dir(r.p, from) - this.facing);
      if (
        !full &&
        (w?.evo ? abs(d) : d) <
          cos(((w && w.rank >= 2 ? 67.5 : 52.5) * PI) / 180)
      )
        return false;
      if (!full) {
        if (this.charges === (w && w.rank >= 1 ? 2 : 1))
          this.refill = w && w.rank >= 3 ? 1.8 : 2.4;
        this.charges--;
      }
    } else this.plates.splice(this.plates.indexOf(plate), 1);
    r.sound("reflect");
    r.effect(
      b,
      "surf",
      "#b9fff7",
      0.38,
      32,
      0,
      "",
      w && w.fusion >= 5 ? w.fusion + 3 : w?.evo ? 5 : 1,
    );
    const enemy = b.source && b.source.hp > 0 ? b.source : r.nearest(b, 360);
    if (w?.evo && r.time - this.turned < 0.2) {
      r.effect(r.p, "surf", "#aaffff", 0.48, 67, 0, "", 5);
      for (const e of r.enemies)
        if (!e.elite && e.k !== 8 && gap(r.p, e) < 62) {
          Object.assign(e, at(e, dir(r.p, e), 22));
          r.solid(e);
        }
    }
    if (w?.fusion === 11) this.seeds = min(8, this.seeds + 1);
    if (w?.fusion === 7 && this.held < 4 && !full) {
      if (!this.held) this.release = r.time + 1.5;
      this.held++;
      return true;
    }
    if (enemy) {
      const strike = {
        ...(w ?? b.weapon),
        sourceId: 500,
        power: (w?.power ?? 14) * (full ? 3 : 1),
        secondary: w?.fusion !== 5,
      };
      if (w?.fusion === 5) this.pearl(r, b, enemy, strike);
      else
        r.shoot(b, 2, dir(b, enemy), 195, 2, undefined, {
          ...strike,
          sticky: !!plate,
        });
    }
    return true;
  }
  update(r: Run, dt: number) {
    this.guard(r, dt);
    if (
      r.dunes &&
      r.walking &&
      (!this.prints.length || r.time - this.prints.at(-1)!.t > 0.12)
    ) {
      this.prints.push({
        x: r.p.x + 3 * (Math.floor(r.time * 8) % 2 ? 1 : -1),
        y: r.p.y,
        t: r.time,
      });
      if (this.prints.length > 13) this.prints.shift();
    }
    this.plates = this.plates.filter((v) => v.end > r.time);
    if (r.dunes && !r.reaper && !r.boss && !r.cleared) {
      if (!this.taught && r.time >= 90) this.taught = 2;
      if (!this.taught && r.time > 47) {
        this.taught = 1;
        this.glass(at(r.p, -0.42, 68), at(r.p, 0.42, 68), 0);
        r.say("Vidro frio • Quebre com laser ou martelo");
      }
      if (this.taught === 1 && r.time > 85) {
        this.taught = 2;
        this.beam(at(r.p, -1, 88), at(r.p, 1, 88), 1, 0.45, 0);
        r.say("Prismas desviam feixes de luz");
      }
    }
    const off = r.pacts.silent(r);
    this.clocks = this.clocks.filter((z) => {
      if (off) return false;
      for (const q of r.enemies)
        if (q.hp > 0 && gap(q, z.center) < z.rad + q.r) {
          if (q.k !== 8) q.slow = 0.12;
          if (!z.targets.has(q) || z.end - r.time > 0.7) {
            const record = z.targets.get(q);
            z.targets.set(q, { old: copy(q), damage: record?.damage || 0 });
          }
        }
      if (z.end > r.time) return true;
      r.effect(
        z.center,
        "surf",
        "#67ffea",
        0.44,
        z.rad * 1.2,
        0,
        "",
        z.w.evo ? 7 : 3,
      );
      for (const [q, h] of z.targets) {
        if (q.hp <= 0 || gap(q, z.center) > z.rad + q.r) continue;
        if (z.w.evo && !q.elite && q.k !== 8) {
          this.mark("rewind", q, h.old, 3, 0, 0.32);
          Object.assign(q, h.old);
          r.solid(q);
        }
        r.hit(
          q,
          min(3, (h.damage * 0.25) / z.w.power) + (z.w.rank >= 3 ? 0.7 : 0),
          false,
          z.w,
        );
      }
      return false;
    });
    this.rays = this.rays.filter((l) => {
      if (off) return false;
      if (l.next > r.time + 1e-7) return true;
      const { w, lines } = l;
      if (l.target && l.target.hp > 0 && lines[0].length === 2) {
        const b = dir(l.origin, lines[0][1]),
          d = dir(l.origin, l.target) - b;
        lines[0][1] = at(
          l.origin,
          b + max(-0.085, min(0.085, atan2(sin(d), cos(d)))),
          w.range,
        );
      }
      const struck = new Set<Enemy>();
      for (const [n, path] of lines.entries())
        for (let j = 1; j < path.length; j++) {
          const a = path[j - 1],
            b = path[j];
          const pulse = this.mark(
            w.fusion === 6 ? "blood" : w.fusion === 13 ? "star" : "ray",
            a,
            b,
            2,
            0,
            0.136,
          );
          pulse.visual = w;
          pulse.branch = n > 0;
          this.shatter(r, a, b, w);
          const candidates = r.enemies
            .filter(
              (e) => e.hp > 0 && segment(e, a, b) <= e.r + 2 && !struck.has(e),
            )
            .sort((x, y) => gap(x, a) - gap(y, a));
          for (const q of candidates) {
            if (w.rank < 1 && struck.size >= 2) break;
            struck.add(q);
            r.hit(
              q,
              (n ? 0.45 : 1) * (r.weapon === 14 && l.left === 1 ? 1.2 : 1),
              true,
              { ...w, leech: w.fusion === 6 && l.left === 1 },
            );
          }
        }
      l.next += 0.12;
      return --l.left > 0;
    });
    this.marks = this.marks.filter((m) => {
      if (m.life <= 0) return false;
      m.age += dt;
      if (m.age < 0) return true;
      if (m.source && m.source.hp <= 0) return false;
      const age = m.age - m.wait;
      if (age >= m.life) return false;
      if (age < 0) return true;
      if (!m.live) {
        m.live = true;
        if (m.type === "glass") r.sound("glass");
        if (m.type === "beam") r.sound("prism");
      }
      if (m.type === "moons") {
        if (off) return false;
        const w = r.build.slots.find((s) => s.fusion === 14);
        if (w)
          for (let i = 0; i < 6; i++) {
            const a = moonAngle(age, m.life, i);
            const u = at(r.p, a, moonRadius(age, m.life));
            for (const e of r.enemies)
              if (
                e.hp > 0 &&
                e.immune <= 0 &&
                (gap(e, u) < e.r + 8 || gap(e, r.p) < 20)
              ) {
                r.hit(e, 0.85, true, r.strike(w));
                e.immune = 0.26;
              }
          }
      }
      if (m.turn) m.b = at(m.a, m.angle! + m.turn * age, 223);
      if (m.type === "ink" && gap(r.p, m.a) < m.width)
        this.slowUntil = r.time + 0.25;
      if (
        m.power &&
        !(m.type === "glass" && age > 0.4) &&
        segment(r.p, m.a, m.b) <= r.p.r + m.width
      ) {
        if (m.type !== "sweep" || gap(r.p, m.a) > 32)
          r.hurt(
            m.power,
            m.type === "beam" || m.type === "sweep" ? "laser" : "area",
          );
      }
      return true;
    });
  }
}
export const moonRadius = (age: number, life: number) =>
  22 + 35 * sin((PI * age) / life);
export const moonAngle = (age: number, life: number, j: number) =>
  (j * PI) / 3 + (4 * PI * min(age, life - age)) / life;
export function reefStep(r: Run, e: Enemy, heading: number, dt: number) {
  const p = r.p,
    k = e.k,
    t = r.time,
    d = gap(p, e),
    a = dir(e, p),
    elite = e.elite,
    hard = elite && e.hp < 0.4 * e.max;
  const ranged = k === 3 || k === 5 || k === 7;
  const sea = r.sea;
  if (e.charge > 0) {
    const before = e.charge;
    e.charge -= dt;
    if (before > 0.36 && e.charge <= 0.36) {
      if (k === 3 && r.shots.filter((s) => s.k < 0).length < 16)
        for (let i = 0; i < 6; i++)
          r.shoot(e, -1, e.angle + (PI * (i + 0.5)) / 3, 62, 2.65);
      if (k === 4) sea.glass(e, e.goal!);
      if (k === 6 && elite && e.repeat === hard)
        for (let i = -3; i <= 3; i++)
          r.shoot(e, -2, e.angle + i * 0.34, 83, 1.7);
      if (k === 7) sea.mark("ink", e.goal!, e.goal!, 27, 0, 1.2, 0, e);
      if (k === 1 && elite && hard)
        sea.mark("slam", e, e, 34, 0.38, 0.21, 10, e);
    }
    if (
      e.charge < 0.36 &&
      e.goal &&
      (k === 2 || k === 4 || k === 6 || (elite && k === 1))
    ) {
      const m = min(1, dt / max(0.001, before));
      e.x += (e.goal.x - e.x) * m;
      e.y += (e.goal.y - e.y) * m;
      if (e.charge <= 0 && elite && k === 1 && gap(e, r.p) > e.r + 8)
        e.stun = 1;
    }
    return;
  }
  if (
    k !== 0 &&
    e.cd <= 0 &&
    d < (elite ? 171 : ranged ? 145 : k === 1 ? 47 : 95) &&
    r.visible(e)
  ) {
    if (k === 5 && sea.marks.filter((m) => m.type === "beam").length >= 2) {
      e.cd = 0.42;
      return;
    }
    if (
      !elite &&
      sea.marks.filter((m) => !!m.source).length >=
        (r.enemies.some((q) => q.elite) ? 2 : 3)
    ) {
      e.cd = 0.36;
      return;
    }
    const wait = k === 5 ? 1.08 : elite ? 0.92 : k === 1 ? 1 : 0.68;
    e.cd = (elite ? 3.3 : 5.5) + Math.random() * 0.7;
    e.charge = wait + 0.36;
    e.angle = a;
    if (k === 6 && elite && !e.repeat) {
      e.repeat = true;
      e.cd = 1.48;
    } else e.repeat = false;
    const dest = {
      ...at(
        e,
        a,
        k === 4 || (k === 1 && elite)
          ? min(d + 32, 137)
          : k === 1
            ? min(22, d)
            : d,
      ),
      r: e.r,
    };
    r.solid(dest);
    e.goal = dest;
    if (k === 5) {
      if (elite) {
        if (hard) {
          e.x += cos(a + PI * 0.5) * 39;
          e.y += sin(a + PI * 0.5) * 39;
          r.solid(e);
        }
        for (let side of [-1, 1])
          sea.mark(
            "decoy",
            at(e, a + side * PI * 0.5, 41),
            e,
            0,
            wait,
            0.28,
            0,
            e,
          );
      }
      const theta = dir(e, p);
      sea.beam(e, at(e, theta, 192), wait, 0.34, 10, e);
    } else if (k === 2 || k === 6 || k === 7)
      sea.mark(
        k === 6 ? "dive" : "slam",
        dest,
        dest,
        k === 7 ? 27 : elite ? 24 : 14,
        wait + 0.31,
        0.18,
        k === 7 ? 0 : e.power,
        e,
      );
    else if (k === 4 || (k === 1 && elite))
      sea.mark(k === 4 ? "rush" : "chain", e, dest, e.r, wait, 0.36, 0, e);
    else if (k === 1) sea.mark("pinch", dest, dest, 12, wait, 0.18, 7, e);
    return;
  }
  const speed = e.v * (e.slow > 0 ? (elite ? 0.88 : 0.72) : 1);
  const s = ranged && d < 105 ? (d < 71 ? -0.7 : 0) : 1;
  const theta =
    heading +
    (k === 1 ? 0.63 * sin(t * 3 + e.id) : k === 0 ? 0.27 * sin(t * 5) : 0);
  e.x += cos(theta) * speed * s * dt;
  e.y += sin(theta) * speed * s * dt;
}
