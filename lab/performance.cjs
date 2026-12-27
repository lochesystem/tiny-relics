// Same 150 enemies and same camera, with and without the atlas.
// Keep the mob count identical: this compares drawing cost, not the removal.
const { chromium } = require("playwright"),
  path = require("node:path"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const page = await b.newPage({ viewport: { width: 844, height: 390 } });
    await page.goto(
      "file://" + path.resolve("../Tiny-Relics-Force-Push.html") + "?capture",
    );
    await page.waitForFunction(() => window.ready);
    const result = await page.evaluate(() => {
      start("arena");
      r.enemies = [];
      for (let i = 0; i < 150; i++) r.spawn(i % 7, false, 60 + (i % 80));
      const g = document.getElementById("board").getContext("2d"),
        measure = (on) => {
          const mark = performance.now();
          for (let t = 0; t < 36; t++) {
            r.aurora.cast = on
              ? {
                  start: r.time - 0.12 - t / 60,
                  origin: { ...r.p },
                  dx: 0,
                  dy: 1,
                  length: 96,
                }
              : undefined;
            view.draw(g, r, g.canvas.width, g.canvas.height, 1 / 60);
          }
          g.getImageData(0, 0, 1, 1);
          return (performance.now() - mark) / 36;
        };
      const a = [],
        b = [];
      measure(false);
      measure(true);
      for (let j = 0; j < 7; j++) {
        if (j % 2 === 0) {
          a.push(measure(false));
          b.push(measure(true));
        } else {
          b.push(measure(true));
          a.push(measure(false));
        }
      }
      return {
        mobs: r.enemies.length,
        width: g.canvas.width,
        height: g.canvas.height,
        base: a.sort((a, b) => a - b)[3],
        special: b.sort((a, b) => a - b)[3],
      };
    });
    console.log(JSON.stringify(result));
    assert.equal(result.mobs, 150);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
