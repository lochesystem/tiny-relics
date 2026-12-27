const fs = require("fs"),
  path = require("path"),
  { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    const proof = [];
    for (const control of [true, false]) {
      await p.goto(
        "file://" +
          path.resolve("../Tiny-Relics-Pacto-Incandescente.html") +
          "?capture" +
          (control ? "&control" : ""),
      );
      await p.waitForFunction(() => window.ready, null, { timeout: 7000 });
      for (const alt of [false, true]) {
        const rows = await p.evaluate((alt) => {
          setAlt(alt);
          setForm(alt ? 1 : 0);
          start("demo");
          tick(192);
          const describe = () => ({
            hp: r.hp,
            healed: r.talent.healed,
            time: r.time,
            status: r.mode,
            blocked: r.fera.blocked,
            x: Math.round(r.p.x),
            y: Math.round(r.p.y),
            coins: r.coins,
            drops: r.drops.length,
            chests: r.chests.length,
            near: r.enemies.filter(
              (e) =>
                !e.elite &&
                e.k !== 8 &&
                e.hp > 0 &&
                Math.hypot(e.x - r.p.x, e.y - r.p.y) < 56,
            ).length,
            xp: r.xp,
            kills: r.kills,
            clear: r.fera.lastClear,
            push: r.fera.lastPush,
          });
          const a = describe();
          const t = r.time;
          const until = (d) => {
            let i = 0;
            while (r.time - t + 1e-8 < d && r.mode === "play" && i++ < 400)
              tick();
          };
          until(0.38);
          const hit = describe();
          until(0.71);
          const b = describe();
          until(1.3);
          return [a, hit, b, describe()];
        }, alt);
        proof.push({ alt, control, rows });
        console.log(alt, control, JSON.stringify(rows));
      }
    }
    for (let j = 0; j < 2; j++)
      assert.deepEqual(proof[j].rows[0], proof[j + 2].rows[0]);
    fs.writeFileSync("../Pacto-Cerco.json", JSON.stringify(proof, null, 2));
  } finally {
    await b.close();
  }
})();
