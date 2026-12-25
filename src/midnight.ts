import type { Enemy, Point, Run, Strike } from "./run.ts";
import { at, dir, gap, copy, segment } from "./tide.ts";
const { min, max, PI, cos, sin } = Math;
export type Spell = {
  type: string;
  w: Strike;
  a: Point;
  b: Point;
  angle: number;
  r: number;
  t: number;
  d: number;
  hit: Set<number>;
  source?: Enemy;
  target?: Enemy;
  repeat: boolean;
};
export function tip(s: Spell, q: number) {
  const { a, b, angle, type, r } = s;
  if (type === "arc" || type === "weight") {
    const turn = (s.repeat ? -1 : 1) * (2 * q - 1) * 1.48;
    return at(
      a,
      angle + turn,
      r * (type === "weight" ? 0.76 + 0.21 * sin(q * PI) : 1),
    );
  }
  let p = at(a, angle, gap(a, b) * q);
  if (type === "soul")
    p = at(p, angle + PI / 2, sin(PI * q) * (s.repeat ? -1 : 1) * 22);
  return p;
}
export class Midnight {
  spells: Spell[] = [];
  echoes = 0;
  marks = new Map<number, number>();
  add(
    type: string,
    w: Strike,
    a: Point,
    b: Point,
    d: number,
    wait = 0,
    r = 0,
    repeat = false,
  ) {
    const s: Spell = {
      type,
      w,
      a: copy(a),
      b: copy(b),
      angle: dir(a, b),
      t: -wait,
      d,
      r,
      repeat,
      hit: new Set<number>(),
    };
    if (this.spells.length < 68) this.spells.push(s);
    return s;
  }
  share(r: Run, e: Enemy, n: number) {
    const link = this.spells.find(
      (s) =>
        s.type === "thread" && s.t >= 0 && (s.source === e || s.target === e),
    );
    if (!link) return;
    const other = link.source === e ? link.target : link.source;
    if (other && other.hp > 0)
      r.hit(other, 1, false, {
        ...link.w,
        power: n * (r.weapon === 22 ? 0.45 : 0.3),
        secondary: true,
      });
  }
  cast(r: Run, p: Point, w: Strike, a: number) {
    const { fusion: f, k, range: h, evo, rank } = w;
    const targets = r.enemies
      .filter((e) => e.hp > 0 && gap(e, p) <= h + e.r && r.visible(e))
      .sort((x, y) => gap(x, p) - gap(y, p));
    if (!targets.length) return;
    const first = targets[0];
    const speed = 1 + r.build.passives[2] * 0.12;
    const swing = (radius: number, wait: number, rev: boolean, offset = 0) =>
      this.add(
        k === 20 ? "arc" : "weight",
        w,
        p,
        at(p, a + offset, h),
        k === 20 ? 0.29 : 0.47,
        wait,
        radius,
        rev,
      );
    if (k === 16) {
      const num = f === 16 ? 2 : evo || rank >= 2 ? 1 : 0;
      for (let i = -num; i <= num; i++)
        for (let pass = 0; pass < 2; pass++)
          this.add(
            "plume",
            w,
            p,
            at(p, a + i * 0.21, h),
            0.37 / speed,
            pass * 0.36,
            0,
            pass > 0,
          );
    } else if (k === 17 || k === 18) {
      let pt = k === 17 ? first : at(p, a, min(41, gap(p, first))),
        d = (k === 17 ? 34 : 37) + rank * 3;
      d *= 1 + 0.1 * r.build.passives[4];
      if (k === 17 && r.weapon === 17) d *= 1.2;
      this.add(k === 17 ? "frost" : "hammer", w, pt, p, 0.58, 0, d);
      if (k === 17 && (evo || f === 17))
        this.add("frost", w, pt, p, 0.6, 0.44, d * 1.26, true);
      if (k === 18 && evo)
        for (let i of [-1, 1])
          this.add("fault", w, pt, at(pt, a + i * 1.56, 69), 0.55, 0.2, 12);
      if (f === 18) {
        swing(h, 0.25, false);
        swing(h, 0.25, true);
      }
      if (f === 19) this.add("wax", w, pt, p, 1.75, 0.23, d);
    } else if (k === 19) {
      swing(h, 0, false);
      if (evo) swing(h, 0.15, true);
      if (f === 20)
        for (let i = 1; i <= 3; i++)
          this.add("moon", w, p, at(p, a, h), 0.47, i * 0.09, h * 0.91);
    } else if (k === 20) {
      swing(h, 0, false);
      swing(h * 0.74, 0.34, true);
    } else if (k === 21) {
      const n = 1 + max(this.echoes, r.weapon === 21 ? 1 : 0);
      this.echoes = 0;
      for (let i = 0; i < n; i++) {
        const e = targets[i % targets.length];
        const z = this.add(
          "soul",
          w,
          at(p, (i * PI) / 2, 15),
          e,
          0.43 / speed,
          i * 0.085,
          0,
          i % 2 === 1,
        );
        z.target = e;
      }
    } else {
      const z = this.add(
        "thread",
        w,
        first,
        targets[1] ?? at(first, a, 42),
        0.93,
        0,
        7,
      );
      z.source = first;
      z.target = targets[1];
      this.add("needle", w, p, first, 0.16 / speed);
      if (evo || f === 23)
        this.add("stitch", w, z.a, z.b, 0.44, 0.66, 14, true);
    }
    r.sound(["shot", "glass", "hit", "bell", "bite", "magic", "prism"][k - 16]);
  }
  step(r: Run, dt: number) {
    for (const [id, end] of this.marks) if (r.time > end) this.marks.delete(id);
    const keep: Spell[] = [];
    for (let s of this.spells) {
      const { w, a, b, type, hit, repeat } = s,
        f = w.fusion;
      s.t += dt;
      const q = min(1, s.t / s.d),
        prev = max(0, (s.t - dt) / s.d);
      if (q < 1) keep.push(s);
      if (q < 0 || r.mode !== "play") continue;
      if (type === "soul" && s.target && s.target.hp > 0) {
        Object.assign(b, copy(s.target));
        s.angle = dir(a, b);
      }
      if (type === "thread" && f !== 23) {
        if (s.source) Object.assign(a, copy(s.source));
        if (s.target) Object.assign(b, copy(s.target));
        s.angle = dir(a, b);
      }
      const from = tip(s, prev),
        to = tip(s, q);
      if (type === "hammer" && prev < 0.32 && q >= 0.32) {
        r.sea.shatter(r, a, a, w, s.r);
        r.shake = 0.11;
      }
      if (type === "plume" && q >= 1 && f === 15)
        this.add("frost", w, b, a, 0.42, 0, 31);
      if (type === "soul" && q >= 1) {
        if (w.evo) this.add("ash", w, b, a, 1.1, 0, 24);
        if (f === 22)
          for (let i of [-1, 1])
            this.add("ray", w, b, at(b, s.angle + i * 0.72, 104), 0.31, 0, 5);
      }
      for (const e of r.enemies) {
        if (e.hp <= 0 || hit.has(e.id)) continue;
        let yes = false,
          scale = 1;
        switch (type) {
          case "frost":
          case "hammer":
            yes = q >= 0.32 && q < 0.82 && gap(a, e) < s.r + e.r;
            if (yes && e.k !== 8) {
              if (type === "frost") {
                e.frozen = f === 17 ? 1.42 : 0.62;
                e.slow = 1.7;
              } else {
                Object.assign(e, at(e, dir(a, e), 9));
                r.solid(e);
                e.stun = 0.4;
              }
            }
            break;
          case "wax":
          case "ash":
            yes = gap(a, e) < s.r + e.r;
            if (yes) {
              e.slow = 1.1;
              e.burn = 1.3;
              e.burnPower = w;
            }
            scale = 0.45;
            break;
          case "weight":
          case "arc":
          case "moon": {
            let mark = this.marks.has(e.id);
            yes =
              segment(e, from, to) < e.r + 14 ||
              (type !== "moon" && segment(e, a, to) < e.r + 7);
            if (yes && type === "arc") {
              if (!repeat) this.marks.set(e.id, r.time + 0.95);
              else {
                scale = (r.weapon === 20 ? 1.25 : 1) + w.rank * 0.09;
                if (mark) {
                  this.marks.delete(e.id);
                  if (w.evo || f === 21)
                    this.add("harvest", w, e, a, 0.36, 0, 23);
                  if (f === 21) {
                    let n = r.hp;
                    r.pacts.drain(r, w.power);
                    if (r.hp > n) this.add("drop", w, e, r.p, 0.35);
                  }
                }
              }
            }
            if (type === "moon") scale = 0.38;
            break;
          }
          case "plume":
          case "fault":
          case "soul":
            yes = segment(e, from, to) < e.r + 7;
            if (type === "soul") scale = 0.84 + w.rank * 0.06;
            if (type === "plume" && repeat && r.weapon === 16) scale = 1.25;
            break;
          case "thread":
          case "stitch":
          case "ray":
            yes = q > 0.17 && segment(e, a, b) < s.r + e.r;
            scale = type === "thread" ? 1 + w.rank * 0.09 : 0.78;
            break;
          case "harvest":
            yes = gap(e, a) <= s.r + e.r;
            scale = 0.62;
            break;
        }
        if (!yes) continue;
        hit.add(e.id);
        r.hit(e, scale, true, w);
        if (w.k === 21) this.echoes = min(3, this.echoes + 1);
      }
    }
    this.spells = keep;
  }
}
