// Fixed inputs in an empty arena, not a performance or playability measurement.
import { fresh } from "../src/data.ts";
import { Run } from "../src/run.ts";
import { slot } from "../src/progression.ts";
import { heroes } from "../src/heroes.ts";
import assert from "node:assert/strict";
const old = Math.random;
try {
  for (let n = 0; n < (process.argv.includes("--sample") ? 10 : 1); n++)
    for (const [weapon, seed] of [
      [0, 81],
      [1, 82],
      [2, 83],
    ])
      for (const [hero, [name]] of heroes.entries()) {
        let state = seed + n * 3;
        Math.random = () =>
          ((state = Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
        const s = {
          ...fresh(),
          hero,
          perks: [5, 5, 5],
          kills: 1200,
          sinos: 31,
          wins: 5,
          forestWins: 1,
          duneWins: 1,
          iceWins: 1,
          towerWins: 1,
          soulWins: 1,
          lv: 25,
          elites: 10,
          best: 900,
          cycles: 1,
        };
        const r = new Run(weapon, s, [], () => {}, 0, Math.random);
        const boss = process.argv.includes("--boss");
        const endurance = process.argv.includes("--endurance");
        if (endurance && weapon !== 0) continue;
        if (boss || endurance) {
          r.time = boss ? 540 : 0;
          r.enemies = [];
          r.build.slots = [weapon, 3, 13, 19].map((id) => ({
            ...slot(id),
            level: 8,
            evolved: true,
          }));
          r.lv = 30;
          r.stats[0] = 75;
          r.stats[1] = 50;
          r.stats[6] = 5;
          r.stats[7] = 5;
          r.build.blessings = [0, 4];
          if (boss) r.summon();
          else r.need = 1e7;
        }
        let peak = 0,
          collected = 0;
        r.sound = (id) => {
          if (id === "collect") collected++;
        };
        for (let i = 0; i < 60 * 1100 && r.time < 1050; i++) {
          if (endurance && r.mode === "win") r.continueRun();
          if (r.mode === "crowned") break;
          if (r.mode === "win" || r.mode === "loss") break;
          if (r.mode === "level" || r.mode === "chest") {
            const score = (o) =>
              o.kind === "weapon"
                ? o.id === weapon
                  ? 85
                  : [3, 13, 19, 0, 6, 1].includes(o.id)
                    ? 72
                    : 32
                : o.kind === "passive"
                  ? [70, 65, 15, 10, 9, 9, 63, 8, 28, 56, 22, 64][o.id]
                  : o.tier === 4
                    ? 95
                    : 5;
            r.choose(
              r.offers.map(score).indexOf(Math.max(...r.offers.map(score))),
            );
          }
          const elapsed = r.time - (boss ? 540 : 0);
          const a = elapsed * 0.86;
          const b = r.boss;
          const dx = b
            ? b.x + 53 * Math.cos(a * 2) - r.p.x
            : 540 + 96 * Math.cos(a) - r.p.x;
          const dy = b
            ? b.y + 53 * Math.sin(a * 2) - r.p.y
            : 350 + 96 * Math.sin(a) - r.p.y;
          const d = Math.max(1, Math.hypot(dx, dy));
          const hold =
            (!!r.talent.seal && hero === 2) ||
            (hero === 4 && r.talent.charge === 5 && r.time >= r.talent.ready);
          r.stepGame(1 / 60, hold ? 0 : dx / d, hold ? 0 : dy / d);
          peak = Math.max(peak, r.enemies.length);
          if (
            r.build.blessings.length <
            (r.time >= 360 ? 2 : r.time >= 180 ? 1 : 0)
          )
            r.build.bless(r);
          assert.ok(Number.isFinite(r.hp + r.damage + r.p.x + r.p.y));
        }
        assert.ok(
          Math.abs(
            r.damage - [...r.dealt.values()].reduce((a, b) => a + b, 0),
          ) < 1e-4,
        );
        const h = r.talent;
        console.log(
          JSON.stringify({
            name,
            weapon,
            seed: seed + n * 3,
            status: r.mode,
            time: Math.round(r.time - (boss ? 540 : 0)),
            hp: Math.round(r.hp),
            damage: Math.round(r.damage),
            kills: r.kills,
            collected,
            peak,
            blocks: h.defenses,
            hits: h.hits,
            charge: h.charge,
            count: h.count,
            drain: Math.round(h.healed * 100),
            seals: h.earned,
            bySource: Object.fromEntries(r.dealt),
          }),
        );
      }
} finally {
  Math.random = old;
}
