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
          path.resolve("../Tiny-Relics-Rasante-de-Outono.html") +
          "?capture" +
          (control ? "&control" : ""),
      );
      await p.waitForFunction(() => window.ready, null, { timeout: 7000 });
      for (const alt of [false, true]) {
        const rows = await p.evaluate((alt) => {
          setAlt(alt);
          start("demo");
          tick(192);
          const describe = () => ({
            hp: r.hp,
            x: Math.round(r.p.x),
            y: Math.round(r.p.y),
            near: r.enemies.filter(
              (e) => e.hp > 0 && Math.hypot(e.x - r.p.x, e.y - r.p.y) < 56,
            ).length,
            xp: r.xp,
            kills: r.kills,
            clear: r.rasante.lastClear,
            push: r.rasante.lastPush,
          });
          const a = describe();
          tick(72);
          const b = describe();
          tick(90);
          return [a, b, describe()];
        }, alt);
        proof.push({ alt, control, rows });
        console.log(alt, control, JSON.stringify(rows));
      }
    }
    for (let j = 0; j < 2; j++)
      assert.deepEqual(proof[j].rows[0], proof[j + 2].rows[0]);
    fs.writeFileSync("../Rasante-Cerco.json", JSON.stringify(proof, null, 2));
  } finally {
    await b.close();
  }
})();
