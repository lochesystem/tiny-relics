require("fs").mkdirSync("../provas", { recursive: true });
const fs = require("fs"),
  path = require("path"),
  { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
    });
    p.on("pageerror", (e) => console.log(e));
    p.setDefaultTimeout(5000);
    await p.goto(
      "file://" + path.resolve("../Tiny-Relics-Force-Push.html") + "?capture",
    );
    await p.waitForFunction(() => window.ready);
    await p.evaluate(() => document.fonts.ready);
    const snap = (name) => p.screenshot({ path: "../provas/" + name + ".png" });
    await snap("inicio");
    await p.setViewportSize({ width: 390, height: 844 });
    await snap("iniciom");
    await p.click('[data-id="study"]');
    await snap("estudo");
    await p.click('[data-id="home"]');
    await p.setViewportSize({ width: 960, height: 540 });
    for (const k of ["demo", "arena", "wall", "boss"]) {
      await p.evaluate((k) => {
        start(k);
        if (k !== "demo") action("tralha");
      }, k);
      let n = 0;
      for (let frame of k === "demo"
        ? [125, 192, 198, 201, 205, 210, 216, 221, 229, 235, 245, 268, 346, 562]
        : [1, 14, 29, 59]) {
        let res = await p.evaluate((count) => {
          tick(count);
          return [
            r.mode,
            r.hp,
            r.aurora.charges,
            r.aurora.swept,
            r.aurora.blocked,
            r.aurora.frame(r.time),
            r.p.x | 0,
            r.p.y | 0,
            r.enemies.length,
            r.toast,
            r.enemies.filter((e) => e.elite).length,
          ];
        }, frame - n);
        console.log(k, frame, JSON.stringify(res));
        n = frame;
        await snap(k + frame);
      }
    }
  } finally {
    await b.close();
  }
})();
