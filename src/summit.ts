import type { Run, Enemy, Point } from "./run.ts";
import { at, dir, gap } from "./tide.ts";
const { sin, cos, min, max, PI } = Math;
export const highUnits = [
  [10, 32, 8, 6],
  [8, 27, 7, 6],
  [17, 30, 11, 9],
  [17, 22, 10, 9],
  [23, 17, 10, 8],
  [19, 23, 8, 7],
  [20, 19, 10, 8],
  [34, 20, 15, 10],
  [3150, 26, 18, 17],
];
export const highElites = [1, 6, 5];
export function summitStep(r: Run, e: Enemy, a: number, dt: number) {
  const snowy = e.homeRegion === 3,
    k = e.k,
    p = r.p,
    d = gap(e, p),
    h = dir(e, p),
    v = e.v * dt * (e.slow > 0 ? 0.56 : 1);
  const walk = (angle: number, n: number) => Object.assign(e, at(e, angle, n));
  const mark = (c: Point, rad: number, duration: number) => {
    if (r.zones.length < 56)
      r.zones.push({ ...c, r: rad, duration, ttl: duration });
  };
  const fan = (n: number, speed: number, theta = h, delta = 0.25) => {
    for (let j = 0; j < n; j++)
      r.shoot(
        e,
        snowy ? -2 : -1,
        theta + (j - (n - 1) * 0.5) * delta,
        speed,
        2.6,
      );
  };
  if (e.charge > 0) {
    const before = e.charge;
    e.charge = max(0, e.charge - dt);
    if (e.charge < 0.38) walk(e.angle, dt * (e.elite ? 247 : 201));
    if (before > 0 && !e.charge) {
      if (e.elite) {
        if (snowy && k === 6 && !e.repeat) {
          e.repeat = true;
          e.echoFrom = { x: e.x, y: e.y };
          e.angle = h;
          e.charge = 0.76;
          mark(e, 23, 0.62);
          mark(at(e, h, 68), 19, 0.74);
        } else {
          e.repeat = false;
          e.echoFrom = undefined;
          fan(k === 1 ? 10 : 5, 76, h, k === 1 ? PI / 5 : 0.27);
        }
      } else if (k === 0 && snowy && !e.repeat) {
        e.angle = h;
        e.repeat = true;
        e.charge = 0.69;
      } else e.repeat = false;
    }
    return;
  }
  if (e.elite) {
    if (e.cd <= 0 && d < 154) {
      e.cd = 3.9;
      if (k === 1) {
        if (snowy) {
          e.angle = h;
          e.charge = 1.28;
          for (let m = 1; m <= 4; m++)
            mark(at(e, h, 29 * m), 17, 0.9 + m * 0.16);
        } else {
          fan(14, 72, h, PI / 7);
          fan(10, 47, h + 0.31, PI / 5);
        }
      } else if (k === 6 && !snowy) {
        const center = { x: p.x, y: p.y };
        for (let i = -4; i <= 4; i++)
          mark(at(center, h + PI / 2, 20 * i), 11, 1.1 + i * 0.055);
        fan(3, 96);
      } else {
        e.angle = h;
        e.charge = 1.06;
        if (snowy && k === 5)
          for (let i = -2; i <= 2; i++) mark(at(e, h + i * 0.49, 57), 19, 1.24);
      }
    } else walk(a + sin(e.id + r.time) * 0.52, v * 1.15);
    return;
  }
  if (snowy) {
    if (k === 0 || k === 3 || k === 7) {
      if (d < 119 && e.cd <= 0) {
        e.cd = k === 0 ? 4 : 3.3;
        e.angle = h;
        e.charge = k === 0 ? 0.8 : 1.16;
      } else walk(a, v * (k === 0 ? max(0, 1 + sin(r.time * 6 + e.id)) : 1));
    } else if (k === 2) walk(a + (d > 45 ? sin(e.id) * 1.13 : 0.05), v * 1.28);
    else if (k === 6) {
      if (d < 131 && e.cd <= 0) {
        e.cd = 4.5;
        e.goal = { x: p.x, y: p.y };
        mark(e.goal, 19, 0.97);
      }
      if (e.goal && e.cd < 3.56) {
        Object.assign(e, e.goal);
        e.goal = undefined;
        fan(3, 69);
      } else walk(a, v * 0.72);
    } else {
      if (e.cd <= 0 && d < 151) {
        e.cd = 4.6;
        if (k === 4)
          for (let j = -1; j <= 1; j++)
            mark(at(p, a + PI / 2, j * 31), 16, 1.2);
        else if (k === 5) mark({ x: p.x, y: p.y }, 22, 0.95);
        else {
          mark(e, 15, 1);
          fan(2, 72);
        }
      }
      walk(a + (d < 86 ? 1.84 : 0.24) * sin(e.id) * 1.36, v);
    }
  } else {
    if (k === 0)
      walk(
        a + 0.8 * sin(r.time * 4 + e.id),
        v * (1.1 + 0.57 * cos(r.time * 5)),
      );
    else if (k === 1)
      walk(Math.abs(p.x - e.x) > 28 ? (p.x < e.x ? PI : 0) : a, v * 1.4);
    else if (k === 2) {
      if (e.cd <= 0 && d < 120) {
        mark(e, 20, 0.95);
        e.cd = 2.7;
        fan(1, 77);
      }
      walk(a, v);
    } else if (k === 3 || k === 7) {
      if (e.cd <= 0 && d < 128) {
        e.angle = h;
        e.charge = 0.97;
        e.cd = 3.2;
      } else if (k === 7 || d < 165) walk(a, v);
    } else if (k === 4) {
      if (e.cd <= 0 && d < 140) {
        for (let i = 0; i < 4; i++)
          mark(at(e, h, 20 + i * 22), 11, 0.92 + i * 0.08);
        e.cd = 4;
      }
      walk(a, v);
    } else if (k === 5) {
      walk(a, v);
      if (e.cd <= 0) {
        for (const other of r.enemies)
          if (other.k !== 8 && gap(other, e) < 37)
            other.guardUntil = r.time + 1.8;
        e.cd = 4;
      }
    } else {
      if (d < 132 && e.cd <= 0) {
        fan(3, 88);
        e.cd = 3.25;
      }
      if (e.hp < e.max * 0.52 && !e.repeat && r.enemies.length < 165) {
        e.repeat = true;
        for (let i of [-1, 1]) {
          const baby = r.spawn(0, false, 95);
          Object.assign(baby, at(e, h + PI / 2, i * 15));
          baby.hp = baby.max = Math.round(9 * r.healthFactor(false));
        }
      }
      walk(a + sin(r.time * 4) * 0.6, v);
    }
  }
}
