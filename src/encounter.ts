import type { Run, Point, Enemy } from "./run.ts";

export type Hazard = {
  kind:
    | "sword"
    | "moth"
    | "crescent"
    | "ember"
    | "blade"
    | "root"
    | "rain"
    | "rift"
    | "fall"
    | "land"
    | "rush"
    | "clone"
    | "fake"
    | "trail";
  x: number;
  y: number;
  r: number;
  angle: number;
  length: number;
  age: number;
  warn: number;
  duration: number;
  speed: number;
  turn: number;
  origin: Point;
  heading: number;
};
const tau = 2 * Math.PI;
const dir = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x);
const dist = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
const offset = (v: Point, a: number, d: number) => ({
  x: v.x + d * Math.cos(a),
  y: v.y + d * Math.sin(a),
});
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export class Encounter {
  x: number;
  y: number;
  angle: number;
  move = -1;
  pose = "intro";
  p = 0;
  hazards: Hazard[] = [];
  private used: number[] = [];
  private pool: Hazard[] = [];
  private next: number[] = Array(7).fill(0);
  private time = 0;
  private duration = 2.4;
  private previous = -1;
  private streak = 0;
  private startPoint: Point;
  private landing: Point;
  private pulse = 0;
  private clock = 0;
  private lastPlayer: Point;
  private orbitRate = 0;
  private recovery = 1.1;
  private trail = 0;
  private route?: Hazard;
  private lastSound = -1;
  private readonly forest: boolean;
  constructor(r: Run, e: Enemy) {
    this.forest = r.forest;
    this.lastPlayer = { ...r.p };
    // Bias the entry toward a clear patch of visible ground near the player.
    let best = -Infinity;
    for (let i = 0; i < 20; i++) {
      const pos = { ...offset(r.p, (i * tau) / 20 + e.id, 95), r: e.r };
      r.solid(pos);
      const score =
        -Math.abs(dist(r.p, pos) - 95) -
        (r.visible({ ...e, ...pos }) ? 0 : 200) -
        Math.max(0, r.p.y - pos.y) * 0.2;
      if (score > best) {
        best = score;
        e.x = pos.x;
        e.y = pos.y;
      }
    }
    this.x = e.x;
    this.y = e.y;
    this.startPoint = this.landing = { x: e.x, y: e.y };
    this.angle = dir(e, r.p);
    this.sound(r, "intro");
    r.inv = Math.max(r.inv, this.duration);
  }
  private sound(r: Run, id: string) {
    if (id === "impact" || id === "launch") {
      if (this.clock - this.lastSound < 0.105) return;
      this.lastSound = this.clock;
    }
    r.sound((this.forest ? "moon-" : "sun-") + id);
  }
  private set(pose: string, duration: number) {
    this.pose = pose;
    this.duration = duration;
    this.previous = -1;
    this.p = this.time = 0;
  }
  transform(r: Run) {
    this.pool.push(...this.hazards);
    this.hazards.length = 0;
    this.set("transform", 1.8);
    this.sound(r, "transform");
    r.inv = Math.max(r.inv, 1.8);
  }
  die(r: Run) {
    this.pool.push(...this.hazards);
    this.hazards.length = 0;
    this.set("death", 1.88);
    this.sound(r, "death");
  }
  private place(
    kind: Hazard["kind"],
    pos: Point,
    r: number,
    warn: number,
    duration: number,
    angle = 0,
    speed = 0,
    length = 0,
    turn = 0,
  ) {
    const h = this.pool.pop() || ({ origin: { x: 0, y: 0 } } as Hazard);
    h.kind = kind;
    h.x = h.origin.x = pos.x;
    h.y = h.origin.y = pos.y;
    h.r = r;
    h.warn = warn;
    h.duration = duration;
    h.angle = h.heading = angle;
    h.speed = speed;
    h.length = length;
    h.age = 0;
    h.turn = turn;
    this.hazards.push(h);
    return h;
  }
  private ring(
    n: number,
    base: number,
    kind: "moth" | "ember" | "crescent",
    warn: number,
    speed: number,
    turn = 0,
  ) {
    for (let i = 0; i < n; i++) {
      const a = base + (i * tau) / n;
      this.place(
        kind,
        offset(this, a, 24),
        kind === "crescent" ? 6 : 4,
        warn,
        2.55,
        a,
        speed,
        0,
        turn,
      );
    }
  }
  private swords(r: Run, n: number, full = false) {
    const a = dir(this, r.p);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const theta = full ? a + (i * tau) / n : a + (u - 0.5) * Math.PI * 1.35;
      const pos = offset(this, theta, 54);
      this.place(
        "sword",
        pos,
        6,
        0.74 + 0.105 * i,
        2.38,
        full && i % 2 ? theta : dir(pos, r.p),
        120,
      );
    }
  }
  private target(r: Run) {
    // Lock the projected position at telegraph time, never retarget after launch.
    const to = offset(
      r.p,
      r.dir === 2
        ? r.face > 0
          ? 0
          : Math.PI
        : r.dir === 1
          ? -tau / 4
          : tau / 4,
      r.walking ? 18 : 0,
    );
    const pos = { ...to, r: 14 };
    r.solid(pos);
    return pos;
  }
  private lineOfRoots(r: Run, special = false) {
    const a = this.angle + tau / 4;
    for (let i = -4; i <= 4; i++) {
      const warn = 1.05 + Math.abs(i) * 0.07;
      if (!special || Math.abs(i) > 1)
        this.place("root", offset(r.p, a, i * 27), 13, warn, 0.4, a);
      if (!special && r.phase === 2 && i)
        this.place(
          "root",
          offset(r.p, this.angle, i * 27),
          13,
          warn + 0.25,
          0.34,
          this.angle,
        );
    }
  }
  private rush(r: Run) {
    this.angle = dir(this, r.p);
    const max = Math.min(194, dist(this, r.p) + 56);
    const pos = { ...offset(this, this.angle, max), r: r.boss!.r };
    r.solid(pos);
    this.angle = dir(this, pos);
    this.route = this.place(
      "rush",
      this,
      15,
      0.83,
      0.44,
      this.angle,
      0,
      dist(this, pos),
    );
    this.set("charge", this.route.warn);
  }
  private clone(r: Run, side: number, fake: boolean, warn: number) {
    const a = dir(this, r.p) + side * 1.06;
    const pos = offset(r.p, a, -110);
    this.place(fake ? "fake" : "clone", pos, 15, warn, 0.64, a, 0, 216);
  }
  private leap(r: Run) {
    this.startPoint = { x: this.x, y: this.y };
    this.landing = this.target(r);
    this.angle = dir(this, this.landing);
    this.place("land", this.landing, 29, 1.08, 0.29);
    this.set("jump", 1.08);
  }
  // Public entry point also drives deterministic pattern previews and tests.
  start(r: Run, move: number) {
    const second = r.phase === 2;
    this.move = move;
    this.angle = dir(this, r.p);
    this.used.push(move);
    if (this.used.length > 2) this.used.shift();
    this.next[move] = this.clock + [5, 5.8, 6, 6, 7.5, 6.5, 18][move];
    this.recovery =
      move === 6
        ? 1.65
        : !second
          ? 0.68
          : this.forest && move === 5
            ? 0.56
            : 0.42;
    this.pulse = 0;
    this.sound(r, move === 6 ? "special" : "cast");
    if (move === 6) {
      this.set("special", this.forest ? 5.6 : 4.9);
      return;
    }
    if (move === 1) {
      this.streak = second ? (this.forest ? 2 : 1) : 0;
      this.rush(r);
      return;
    }
    if (this.forest) {
      switch (move) {
        case 0: {
          this.set("cast", second ? 2.1 : 1.85);
          const n = second ? 7 : 4;
          for (let i = 0; i < n; i++) {
            this.place(
              "rain",
              offset(r.p, this.angle + (i * tau) / (n - 1), i ? 46 : 0),
              17,
              1.05 + 0.2 * i,
              0.24,
            );
          }
          break;
        }
        case 2:
          this.set("slam", 1.8);
          this.lineOfRoots(r);
          break;
        case 3:
          this.set("cast", second ? 2.32 : 1.94);
          this.ring(7, this.angle, "moth", 0.64, 76, 0.45);
          // Living mariposas arrive outside melee reach.
          for (let i = 0; i < (second ? 3 : 2); i++)
            if (r.enemies.length < 16) r.spawn(1, false, 145);
          break;
        case 4:
          this.set("cast", 2.28);
          this.clone(r, 1, false, 1.08);
          this.clone(r, -1, !second, 1.75);
          break;
        case 5:
          this.leap(r);
      }
    } else {
      switch (move) {
        case 0:
          this.set("cast", second ? 2.45 : 1.92);
          this.swords(r, second ? 6 : 8);
          break;
        case 2:
          this.set("cast", second ? 2.95 : 2.08);
          this.place("fall", r.p, 20, 1.08, 0.27);
          break;
        case 3:
          this.set("slam", 2.11);
          for (let j = 0; j < (second ? 6 : 4); j++) {
            const a = this.angle + (j * tau) / (second ? 6 : 4);
            for (let i = 1; i <= 5; i++)
              this.place(
                "rift",
                offset(this, a, i * 25),
                12,
                0.78 + 0.18 * i,
                0.24,
                a,
              );
          }
          break;
        case 4:
          this.set("cast", 3.05);
          for (let i = 0; i < 2; i++) {
            const a = this.angle + tau / 4 + i * Math.PI;
            const h = this.place(
              "blade",
              offset(this, a, 32),
              9,
              0.68,
              3.65,
              a,
              0,
              0,
              second && i ? -1 : 1,
            );
            h.origin.x = this.x;
            h.origin.y = this.y;
          }
          break;
        case 5:
          this.set("cast", second ? 2.42 : 1.98);
          this.ring(12, this.angle, "ember", 0.72, 78);
      }
    }
  }
  private fire(r: Run) {
    const t = this.time;
    const crossed = (mark: number) => this.previous < mark && t >= mark;
    const second = r.phase === 2;
    if (this.pose === "special") {
      if (this.forest) {
        if (crossed(0.8)) this.lineOfRoots(r, true);
        if (crossed(1.42)) this.clone(r, 1, false, 0.95);
        if (crossed(2.1)) this.clone(r, -1, false, 0.95);
        if (crossed(3.4)) this.ring(9, dir(this, r.p), "moth", 0.55, 77, -0.35);
      } else {
        if (crossed(1.95)) {
          r.shake = 0.22;
          this.sound(r, "impact");
          this.ring(14, this.angle, "ember", 0.43, 80);
        }
        if (crossed(2.66))
          this.ring(14, this.angle + tau / 28, "ember", 0.43, 80);
        if (crossed(3.41)) this.swords(r, 8, true);
      }
      return;
    }
    if (this.pose !== "cast") return;
    if (this.forest) {
      if (this.move === 3) {
        if (crossed(0.73))
          this.ring(
            7,
            this.angle + 0.47,
            "moth",
            0.6,
            76,
            second ? -0.44 : 0.45,
          );
        if (second && crossed(1.46))
          this.ring(7, this.angle + 0.94, "moth", 0.6, 76, 0.48);
      }
    } else {
      if (this.move === 0 && second && crossed(1.08)) this.swords(r, 6, true);
      if (
        this.move === 2 &&
        this.pulse < (second ? 4 : 2) &&
        crossed(0.54 * (this.pulse + 1))
      ) {
        this.pulse++;
        const pos = second
          ? this.target(r)
          : offset(r.p, this.angle + tau / 4, this.pulse === 1 ? 41 : -41);
        this.place("fall", pos, 20, 1.03, 0.28);
      }
      if (this.move === 5) {
        if (crossed(0.76))
          this.ring(12, this.angle + tau / 24, "ember", 0.62, 78);
        if (second && crossed(1.52))
          this.ring(12, this.angle + tau / 12, "ember", 0.62, 78);
      }
    }
  }
  private tickHazards(r: Run, dt: number) {
    let n = 0;
    for (const h of this.hazards) {
      h.age += dt;
      const t = h.age - h.warn;
      if (t >= h.duration + 0.3) {
        this.pool.push(h);
        continue;
      }
      this.hazards[n++] = h;
      if (
        h.kind === "sword" &&
        t < -0.35 &&
        !(this.move === 6 || (r.phase === 2 && this.time > 1.08))
      )
        h.angle = dir(h, r.p);
      if (t < 0 || t >= h.duration || h.kind === "trail" || h.kind === "fake")
        continue;
      if (t < dt) {
        if (h.speed || h.kind === "blade") this.sound(r, "launch");
        else if (h.length) this.sound(r, "dash");
        else {
          this.sound(r, "impact");
          if (h.kind === "fall" || h.kind === "land") r.shake = 0.13;
        }
      }
      let x = h.x,
        y = h.y;
      if (h.kind === "blade") {
        // Orbit first, then leave along the tangent without changing direction.
        const q = Math.min(2.15, t);
        const a = h.heading + q * h.turn * 3.1;
        const radius = 32 + q * 33;
        h.angle = a + (h.turn * tau) / 4;
        const away = Math.max(0, t - 2.15) * 126;
        x = h.x = h.origin.x + Math.cos(a) * radius + Math.cos(h.angle) * away;
        y = h.y = h.origin.y + Math.sin(a) * radius + Math.sin(h.angle) * away;
      } else if (h.length) {
        const d = (h.length * t) / h.duration;
        x += Math.cos(h.angle) * d;
        y += Math.sin(h.angle) * d;
      } else if (h.speed) {
        h.angle += h.turn * dt;
        x = h.x += Math.cos(h.angle) * dt * h.speed;
        y = h.y += Math.sin(h.angle) * dt * h.speed;
      }
      if (
        h.speed &&
        (h.kind === "ember" || h.kind === "moth") &&
        (r.sea.shield || r.pacts.id === 5) &&
        r.sea.reflect(
          r,
          { x, y, source: r.boss, weapon: r.strike() },
          {
            x: x - Math.cos(h.angle) * dt * h.speed,
            y: y - Math.sin(h.angle) * dt * h.speed,
          },
        )
      ) {
        n--;
        this.pool.push(h);
        continue;
      }
      if (r.inv <= 0 && Math.hypot(r.p.x - x, r.p.y - y) < h.r + 2) {
        r.hurt(h.speed ? 8 : h.length ? 12 : 10, h.speed ? "bullet" : "area");
      }
    }
    this.hazards.length = n;
  }
  private choose(r: Run, e: Enemy) {
    if (r.phase === 2 && this.next[6] <= this.clock) return 6;
    const d = dist(e, r.p);
    const tight =
      r.obstacles.some((b) => dist(b, r.p) < b.r + 27) ||
      r.p.x < 64 ||
      r.p.x > 1016 ||
      r.p.y < 114 ||
      r.p.y > 1366;
    const weights = d > 92 ? [4, 6, 4, 2, 1, 3] : [3, 1, 2, 5, 5, 3];
    let best = -1,
      max = 0;
    for (let i = 0; i < 6; i++) {
      if (this.used.includes(i) || this.next[i] > this.clock) continue;
      const w =
        weights[i] *
        (tight && (i === 3 || i === 4 || i === 1) ? 0.25 : 1) *
        (this.next[i] === 0 ? 3 : 1);
      const score = Math.random() * w;
      if (score > max) {
        best = i;
        max = score;
      }
    }
    return best;
  }
  // Estimate only the player's tangential movement, excluding the boss's own motion.
  private trackOrbit(r: Run, e: Enemy, dt: number) {
    const a = dir(e, r.p) - dir(e, this.lastPlayer);
    const rate = Math.atan2(Math.sin(a), Math.cos(a)) / Math.max(dt, 0.001);
    this.orbitRate +=
      (Math.max(-2, Math.min(2, rate)) - this.orbitRate) *
      (1 - Math.exp(-dt * 4));
    this.lastPlayer.x = r.p.x;
    this.lastPlayer.y = r.p.y;
  }
  private intercept(r: Run, e: Enemy) {
    const radius = dist(e, r.p);
    if (
      r.phase !== 2 ||
      this.move === 6 ||
      !r.walking ||
      Math.abs(this.orbitRate) < 0.65 ||
      radius < 35 ||
      radius > 115 ||
      this.hazards.length > 12
    )
      return;
    const mark = {
      ...offset(e, dir(e, r.p) + this.orbitRate * 1.1, radius),
      r: 16,
    };
    r.solid(mark);
    if (
      dist(mark, r.p) < 30 ||
      dist(r.p, mark) > 110 ||
      r.obstacles.some((o) => dist(o, r.p) < o.r + 24)
    )
      return;
    this.place(this.forest ? "rain" : "fall", mark, 19, 1, 0.24);
    this.sound(r, "cast");
  }
  // Circle between volleys. Existing ground targets, orbits and dash lanes stay locked.
  private strafe(r: Run, e: Enemy, dt: number) {
    if (this.time < 0.32 || (!this.forest && this.move === 4)) return;
    const d = dist(e, r.p),
      a = dir(e, r.p);
    const speed =
      (this.forest ? 46 : 35) *
      (r.phase === 2 ? 1.28 : 1) *
      (e.slow > 0 ? 0.68 : 1);
    const side = this.used.length > 1 && this.used[0] > this.move ? -1 : 1;
    const turn = d > 105 ? 0.48 : d < 45 ? 2 : 1.28;
    for (const s of [side, -side]) {
      const target = {
        ...offset(e, a + turn * s, dt * speed * Math.sin(Math.PI * this.p)),
        r: e.r,
      };
      r.solid(target);
      if (
        dist(target, e) > dt * speed + 0.01 ||
        dist(target, e) < dt * speed * 0.08
      )
        continue;
      e.x = target.x;
      e.y = target.y;
      break;
    }
  }
  private approach(r: Run, e: Enemy, dt: number) {
    const d = dist(e, r.p);
    const a = dir(e, r.p);
    const catchUp = d > 125 || (!r.visible(e) && d > 65);
    this.angle = a;
    if (this.p >= 1 && !catchUp && this.hazards.length < 14) {
      const candidate = this.choose(r, e);
      if (candidate >= 0) {
        this.start(r, candidate);
        return;
      }
    }
    // Re-enter view rapidly when the player kites out of range.
    const v = catchUp
      ? Math.min(220, 120 + d * 0.27)
      : (this.forest ? 94 : 74) *
        (r.phase === 2 ? 1.25 : 1) *
        (e.slow > 0 ? 0.68 : 1);
    const step = Math.min(d, v * dt);
    const side = Math.sin(e.id + this.clock * 0.7) > 0 ? 1 : -1;
    const aim = catchUp ? a : a + (d < 54 ? 2.24 : d < 83 ? 1.22 : 0.28) * side;
    const dest = { ...offset(e, aim, step), r: e.r };
    r.solid(dest);
    if (catchUp && d - dist(dest, r.p) < step * 0.15) {
      // Spirits can pass through scenery while returning from outside the camera.
      const through = offset(e, a, step);
      e.x = through.x;
      e.y = through.y;
    } else {
      e.x = dest.x;
      e.y = dest.y;
    }
  }
  step(r: Run, dt: number) {
    this.clock += dt;
    this.previous = this.time;
    this.time += dt;
    this.p = Math.min(1, this.time / this.duration);
    if (this.pose === "death") {
      if (this.p >= 1) r.encounter = undefined;
      return;
    }
    const e = r.boss!;
    this.trackOrbit(r, e, dt);
    this.fire(r);
    this.tickHazards(r, dt);
    if (this.pose === "cast") this.strafe(r, e, dt);
    if (this.pose === "walk") this.approach(r, e, dt);
    else {
      if (this.pose === "dash" && this.route) {
        const h = this.route;
        e.x = h.x + Math.cos(h.angle) * h.length * this.p;
        e.y = h.y + Math.sin(h.angle) * h.length * this.p;
        if (this.clock >= this.trail) {
          this.trail = this.clock + 0.072;
          this.place("trail", e, 0, 0, 0.01, h.angle);
        }
      }
      if (this.pose === "jump") {
        e.x = mix(this.startPoint.x, this.landing.x, this.p);
        e.y = mix(this.startPoint.y, this.landing.y, this.p);
      }
      if (this.p >= 1) {
        if (this.pose === "charge") this.set("dash", this.route!.duration);
        else if (this.pose === "dash" && this.streak > 0 && r.visible(e)) {
          this.streak--;
          this.rush(r);
        } else if (this.pose === "transform") this.start(r, 6);
        else if (this.pose === "special" && this.forest) this.leap(r);
        else if (this.pose === "intro" || this.pose === "recover") {
          this.set("walk", this.move < 0 ? 0.24 : r.phase === 2 ? 0.44 : 0.68);
        } else {
          if (this.pose === "jump") {
            this.ring(8, dir(e, r.p), "crescent", 0.51, 82);
          }
          if (this.pose === "dash") {
            r.shake = 0.08;
            this.sound(r, "impact");
          }
          this.intercept(r, e);
          this.set("recover", this.recovery);
        }
      }
    }
    this.x = e.x;
    this.y = e.y;
  }
}
