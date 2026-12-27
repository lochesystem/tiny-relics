const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    p.on("pageerror", (e) => console.log(e.message.slice(0, 130)));
    await p.goto(
      "file://" +
        path.resolve("../Tiny-Relics-Pacto-Incandescente.html") +
        "?capture",
    );
    await p.waitForFunction(() => window.ready, null, { timeout: 15000 });
    console.log(
      await p.evaluate(() => {
        let results = { 4: [], 5: [] };
        for (let j = 0; j < 110; j++)
          for (let hero of j % 2 ? [4, 5] : [5, 4]) {
            let seed = 45;
            const rnd = () =>
              (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) /
              4294967296;
            let a = new Run(0, { ...fresh(), hero }, [], () => {}, 1, rnd);
            a.enemies = [];
            a.lv = 5;
            a.time = 81;
            const s = a.special;
            s.grant(a);
            for (let i = 0; i < 100; i++) {
              let e = a.spawn(0),
                d = 12 + 1.8 * i;
              e.x = a.p.x + Math.cos(i * 2.4) * d;
              e.y = a.p.y + Math.sin(i * 2.4) * d;
            }
            let start = performance.now();
            if (!s.request(a)) throw Error("ativação");
            s.step(a);
            let first = performance.now() - start;
            for (let i = 1; i <= 78; i++) {
              a.time = 81 + i / 60;
              s.step(a);
            }
            let elapsed = performance.now() - start;
            if (!s.spent || !s.lastPush) throw Error("onda");
            results[hero].push([first, elapsed]);
          }
        return Object.entries(results).map(([hero, v]) => {
          const t = v
            .slice(10)
            .map((x) => x[1])
            .sort((x, y) => x - y);
          return {
            hero,
            first: v[0][0],
            totalFirst: v[0][1],
            mean: t.reduce((x, y) => x + y) / 100,
            p50: t[49],
            p95: t[94],
          };
        });
      }),
    );
  } finally {
    await b.close();
  }
})();
