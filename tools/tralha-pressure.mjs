// Controlled stress test. Substitute one constant at a time in a disposable copy.
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  copyFileSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const src = new URL("../src/", import.meta.url);
const obstacles = JSON.parse(
  readFileSync(new URL("../lab/ruins.json", import.meta.url)),
);
const N = Number(process.env.SEEDS || 32);
for (const [radius, duration] of [
  [0, 0],
  [64, 650],
  [76, 650],
  [88, 650],
  [76, 500],
  [76, 800],
]) {
  const dir = mkdtempSync(join(tmpdir(), "test-tralha-"));
  try {
    for (const file of readdirSync(src))
      if (file.endsWith(".ts"))
        copyFileSync(new URL(file, src), join(dir, file));
    let original = readFileSync(join(dir, "tralha.ts"), "utf8");
    let ts = original
      .replace(/const radius\s*=\s*76/, "const radius = " + radius)
      .replace(
        />=\s*0?\.65\s*-\s*epsilon/,
        ">= " + duration / 1000 + " - epsilon",
      );
    if (
      !ts.includes("const radius = " + radius) ||
      !ts.includes(">= " + duration / 1000 + " - epsilon")
    )
      throw Error("Check tuning constants");
    writeFileSync(join(dir, "tralha.ts"), ts);
    const { Run, dist } = await import(pathToFileURL(join(dir, "run.ts")));
    const { fresh } = await import(pathToFileURL(join(dir, "data.ts")));
    for (const input of ["touch", "pad"])
      for (let i = 1; i <= N; i++) {
        let seed = i;
        const rng = () =>
          (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
        Math.random = rng;
        const r = new Run(0, fresh(), obstacles, () => {}, 0, rng),
          s = r.tralha;
        r.time = 112;
        r.lv = 5;
        r.hp = 22;
        r.need = 34;
        r.enemies = [];
        r.nextElite = 160;
        r.nextWave = 150;
        r.nextChest = 130;
        const a = rng() * Math.PI * 2;
        for (let j = 0; j < 52; j++) {
          const theta = j * 2.399963 + a + 0.25 * rng(),
            d =
              j < 18
                ? 17 + rng() * 33
                : j < 34
                  ? 54 + rng() * 42
                  : 103 + rng() * 60;
          const e = r.spawn([0, 1, 2, 1, 4, 3, 2][j % 7]);
          Object.assign(e, {
            x: r.p.x + d * Math.cos(theta),
            y: r.p.y + d * Math.sin(theta),
            cd: 0.25 + rng() * 1.8,
          });
          r.solid(e);
        }
        if (i % 2 === 0) r.spawn(7, true, 68);
        s.grant(r);
        if (radius && !s.request(r)) throw Error("No target");
        const o = { radius, duration, input, i };
        let n = 0,
          dir = a;
        for (let j = 0; j < 900 && r.mode !== "loss"; j++) {
          if (r.mode === "level" || r.mode === "chest") r.choose(0);
          // A short reaction delay, then stay on the first escape heading for 0.7 s.
          if (j >= 51 && j % 12 === 0) {
            let best = -Infinity;
            for (let h = 0; h < 12; h++) {
              const w = (h * Math.PI) / 6,
                p = {
                  x: r.p.x + Math.cos(w) * 30,
                  y: r.p.y + Math.sin(w) * 30,
                };
              let risk = 8 * Math.cos(w - dir);
              for (const e of r.enemies)
                risk -= Math.max(0, 47 - dist(p, e)) ** 2 * 0.09;
              for (const z of obstacles)
                if (Math.abs(z.x - p.x) < 36)
                  risk -= Math.max(0, z.r + 13 - dist(p, z)) ** 2 * 0.3;
              if (risk > best) {
                best = risk;
                o.next = w;
              }
            }
            dir = o.next;
          }
          const v = j < 9 ? 0 : 1;
          const hp = r.hp;
          r.stepGame(
            1 / 60,
            v * Math.cos(dir),
            v * Math.sin(dir),
            input === "touch",
          );
          if (r.hp < hp) o.firstHit ??= r.time - 112;
          if (j === 11) o.removed = s.lastClear;
          if (j >= 12 && j % 6 === 0) {
            let q = 0,
              k = 0;
            for (let e of r.enemies)
              if (!e.elite && dist(r.p, e) <= 55) {
                k++;
                q |= 1 << ((e.x > r.p.x ? 1 : 0) + (e.y > r.p.y ? 2 : 0));
              }
            n = k >= 6 && [7, 11, 13, 14, 15].includes(q) ? n + 1 : 0;
            if (n >= 6) o.another ??= r.time - 112;
          }
          if (j === 600) o.survived = r.hp > 0;
        }
        delete o.next;
        console.log(
          JSON.stringify({
            ...o,
            hp: r.hp,
            alive: r.hp > 0,
            elapsed: r.time - 112,
          }),
        );
      }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
