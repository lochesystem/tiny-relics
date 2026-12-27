// Paired escape scenario, no human play. One fixed route through the same horde.
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";
import fs from "node:fs";
const ruins = JSON.parse(
  fs.readFileSync(new URL("../lab/ruins.json", import.meta.url)),
);
const trials = Number(process.env.SEEDS || 64);
const results = [];
for (let id = 1; id <= trials; id++)
  for (const enabled of [0, 1]) {
    let seed = id;
    const random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const original = Math.random;
    Math.random = random;
    try {
      const r = new Run(0, { ...fresh(), hero: 1 }, ruins, () => {}, 0, random);
      r.time = 83;
      r.lv = 5;
      r.xp = 8;
      r.need = 34;
      r.nextElite = 160;
      r.nextChest = 130;
      r.nextWave = 110;
      r.hp = 35;
      r.enemies = [];
      r.aurora.grant(r);
      for (let i = 0; i < 65; i++) {
        const a = ((i + random()) * Math.PI * 2) / 65,
          d = 17 + random() * 52;
        const e = r.spawn([0, 0, 1, 2, 4, 0, 2, 3][i % 8]);
        Object.assign(e, {
          x: r.p.x + d * Math.cos(a),
          y: r.p.y + d * Math.sin(a),
        });
        r.solid(e);
      }
      const gap = (r) =>
        r.enemies.filter(
          (e) => e.hp > 0 && Math.hypot(e.x - r.p.x, e.y - r.p.y) < 30,
        ).length;
      const x = r.p.x,
        y = r.p.y;
      const didUse = enabled && r.aurora.request(r, 1, 0);
      let crossing = false,
        firstOpen = null,
        recapture = null,
        damage = 0,
        damage2 = 0,
        hp = r.hp;
      for (let i = 0; i < 600 && r.hp > 0; i++) {
        // Commit to the escape, then follow the same looping route for both groups.
        const a = i < 76 ? 0 : (i - 76) * 0.016;
        r.stepGame(1 / 60, Math.cos(a), Math.sin(a));
        if (r.hp < hp) {
          damage += hp - r.hp;
          if (i < 120) damage2 += hp - r.hp;
        }
        hp = r.hp;
        if (i < 90 && r.p.x - x >= 90 && Math.abs(r.p.y - y) < 24)
          crossing = true;
        if (i >= 30 && firstOpen === null && gap(r) < 3) firstOpen = i;
        if (firstOpen !== null && recapture === null && gap(r) >= 6)
          recapture = i;
        if (r.mode === "level" || r.mode === "chest") r.choose(0);
      }
      results.push({
        id,
        enabled,
        cast: !!didUse,
        through: crossing,
        clean: crossing && !damage2,
        damage2,
        damage,
        hp: r.hp,
        alive: r.hp > 0,
        open: firstOpen,
        recapture,
        swept: r.aurora.swept,
        blocked: r.aurora.blocked,
      });
    } finally {
      Math.random = original;
    }
  }
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(results));
for (const enabled of [0, 1]) {
  const rows = results.filter((x) => x.enabled === enabled);
  const total = (k) => rows.reduce((a, b) => a + Number(b[k]), 0),
    avg = (k) => Number((total(k) / rows.length).toFixed(2));
  const gaps = rows
    .filter((x) => x.recapture !== null)
    .map((x) => (x.recapture - x.open) / 60)
    .sort((a, b) => a - b);
  console.log(
    JSON.stringify({
      enabled,
      n: rows.length,
      casts: total("cast"),
      crossed: total("through"),
      clean: total("clean"),
      alive: total("alive"),
      damage2: avg("damage2"),
      damage10: avg("damage"),
      swept: avg("swept"),
      blocked: avg("blocked"),
      recaptured: gaps.length,
      medianSeconds: gaps.length ? gaps[gaps.length >> 1] : null,
    }),
  );
}
