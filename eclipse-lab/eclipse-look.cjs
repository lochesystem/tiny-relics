const { chromium } = require("playwright"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    p.on("pageerror", console.error);
    await p.goto(
      "file://" +
        require("path").resolve("../Tiny-Relics-Eclipse-Arcano.html") +
        "?capture",
    );
    await p.waitForFunction(() => window.ready, null, { timeout: 6000 });
    for (const alt of [0, 1]) {
      fs.writeFileSync(
        "../ea" + alt + ".png",
        Buffer.from(
          await p.evaluate((a) => atlas(a).toDataURL().split(",")[1], alt),
          "base64",
        ),
      );
      await p.screenshot({ path: "../eh" + alt + ".png" });
      await p.evaluate((a) => {
        setAlt(a);
        start("demo");
      }, alt);
      let last = 0;
      for (const j of [
        188, 194, 200, 204, 210, 216, 221, 224, 229, 235, 246, 255, 268, 306,
      ]) {
        const state = await p.evaluate((n) => {
          tick(n);
          return [
            r.talent.id,
            r.eclipse.frame(r.time),
            r.eclipse.lastClear,
            r.special.lastPush,
            r.hp,
            r.mode,
          ];
        }, j - last);
        last = j;
        if (!alt) console.log(j, state);
        await p.screenshot({ path: "../ec" + alt + "-" + j + ".png" });
      }
      await p.evaluate(() => action("home"));
    }
  } finally {
    await b.close();
  }
})();
