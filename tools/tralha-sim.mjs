// Compare policies with the same opening RNG and steering algorithm. No rendering.
import { Run, dist } from "../src/run.ts";
import { fresh } from "../src/data.ts";
import fs from "node:fs";
const full = process.argv.includes("--ruins");
const obstacles = full
  ? JSON.parse(fs.readFileSync(new URL("../lab/ruins.json", import.meta.url)))
  : [];
const seeds = Number(process.env.SEEDS || 24);
let seed = 1;
const rng = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
Math.random = rng;
const policies = ["base", "5", "8+18", "10+18", "5+18/240"];
for (const strategy of ["primeira", "arma"])
  for (let i = 1; i <= seeds; i++)
    for (const policy of policies) {
      seed = i;
      const r = new Run(0, fresh(), obstacles, () => {}, 0, rng),
        s = r.tralha;
      let o = { strategy, i, policy, uses: [], full },
        a = 0,
        next = 0,
        n = 0;
      if (policy !== "5+18/240")
        s.grant = () => {
          let [f, l] = policy.split("+").map(Number);
          if (r.mode !== "play" || s.locked(r)) return;
          if (r.lv >= f) s.granted = 1;
          if (r.lv >= l) s.granted = 2;
        };
      for (let j = 0; j < 35000 && r.time < 524; j++) {
        if (
          full &&
          r.mode === "play" &&
          r.build.blessings.length < (r.time >= 360 ? 2 : r.time >= 180 ? 1 : 0)
        )
          r.build.bless(r);
        if (full)
          r.camera = {
            left: Math.max(0, Math.min(810, r.p.x - 135)),
            top: Math.max(0, Math.min(960, r.p.y - 240)),
            width: 270,
            height: 480,
          };
        if (["level", "chest"].includes(r.mode))
          r.choose(
            strategy === "arma"
              ? Math.max(
                  0,
                  r.offers.findIndex((o) => o.kind === "weapon"),
                )
              : 0,
          );
        if (r.mode !== "play") break;
        if (j % 9 === 0) {
          let best = -Infinity;
          const nearby = obstacles.filter((ob) => dist(ob, r.p) < 70);
          for (let h = 0; h < 16; h++) {
            let b = (h * Math.PI) / 8,
              x = r.p.x + Math.cos(b) * 30,
              y = r.p.y + Math.sin(b) * 30,
              d = (e) => Math.hypot(x - e.x, y - e.y);
            let v = -Math.hypot(x - 540, y - 450) * 0.035 + 4 * Math.cos(b - a);
            for (let e of r.enemies)
              v -=
                Math.max(0, 55 - d(e)) ** 2 * 0.055 +
                Math.max(
                  0,
                  23 -
                    Math.hypot(
                      (x + r.p.x) * 0.5 - e.x,
                      (y + r.p.y) * 0.5 - e.y,
                    ),
                ) *
                  6;
            if (full) {
              for (const ob of nearby)
                v -= Math.max(0, ob.r + 11 - d(ob)) ** 2 * 0.23;
            }
            v -= Math.min(140, ...r.drops.map(d), ...r.chests.map(d)) * 0.55;
            if (v > best) {
              best = v;
              next = b;
            }
          }
          a = next;
        }
        if (j % 6 === 0) {
          let q = 0,
            k = 0,
            close = 0;
          for (let e of r.enemies)
            if (!e.elite && e.k !== 8) {
              let x = e.x - r.p.x,
                y = e.y - r.p.y;
              if (x * x + y * y <= 3025) {
                k++;
                q |= 1 << ((x > 0 ? 1 : 0) + (y > 0 ? 2 : 0));
              }
              if (dist(r.p, e) < 28) close++;
            }
          n = k >= 6 && [7, 11, 13, 14, 15].includes(q) ? n + 1 : 0;
          if (n >= 6) {
            o.trap ??= [Math.round(r.time), r.lv];
            let u = o.uses.at(-1);
            if (u && r.time - u.time > 1)
              u.again ??= Math.round(r.time - u.time);
          }
          if (
            s.charges > 0 &&
            (n >= 6 ||
              (r.hp <= r.max * 0.4 &&
                close >= (process.argv.includes("--early") ? 1 : 2))) &&
            s.request(r)
          )
            o.uses.push({ time: r.time, lv: r.lv, hp: r.hp });
        }
        let spent = s.spent;
        r.stepGame(1 / 60, Math.cos(a), Math.sin(a), full);
        if (s.spent !== spent) {
          o.uses.at(-1).count = s.lastClear;
          o.uses.at(-1).spent = s.spent;
        }
        if (s.granted && !o.first) o.first = r.time;
        if (s.granted === 2 && !o.second) o.second = r.time;
        if (r.hp <= r.max * 0.4) o.low ??= [Math.round(r.time), r.lv];
      }
      console.log(
        JSON.stringify({
          ...o,
          end: r.time,
          lv: r.lv,
          granted: s.granted,
          spent: s.spent,
          remaining: s.charges,
        }),
      );
    }
