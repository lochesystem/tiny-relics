const { chromium } = require("playwright"),
  path = require("path"),
  assert = require("node:assert/strict"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ hasTouch: true });
    fs.mkdirSync("../gprovas", { recursive: true });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    for (const [width, height, reduced] of [
      [390, 844, true],
      [844, 390, false],
      [390, 844, false],
      [844, 390, true],
    ]) {
      await p.setViewportSize({ width, height });
      await p.emulateMedia({
        reducedMotion: reduced ? "reduce" : "no-preference",
      });
      await p.goto(
        "file://" +
          path.resolve("../Tiny-Relics-Colo-de-Gigante.html") +
          "?capture",
      );
      await p.waitForFunction(() => window.ready);
      const result = await p.evaluate((red) => {
        setAlt(true);
        setForm(6);
        start("demo");
        if (r.save.particles === red) throw Error("FX");
        r.build.slots[0].id = 2;
        const ctx = document.querySelector("#board").getContext("2d");
        const original = ctx.drawImage;
        let back = 0,
          slime = 0;
        ctx.drawImage = function (img, ...args) {
          if (img.width === 480 && img.height === 2240) back++;
          if (
            args.length === 4 &&
            args[2] === 20 &&
            args[3] === 20 &&
            img.width === 32
          )
            slime++;
          return original.call(this, img, ...args);
        };
        let ride = 0,
          wind = 0,
          exit = 0;
        tick(192);
        r.time = 86;
        const pet = r.slime;
        const elements = new Set();
        for (let t = 0; t < 358; t++) {
          back = 0;
          slime = 0;
          tick();
          if (pet !== r.slime) throw Error("Companheiro substituído");
          const n = r.colo.frame(r.time, r.walking);
          if (n > 0 && n !== 11) {
            if (slime) throw Error("Sobreposição " + [n, t, slime]);
            if (back !== 2) throw Error("Camadas " + [n, t, back]);
            if (n >= 12 || n === 7) ride++;
            else if (n >= 8) exit++;
            else wind++;
            elements.add(r.activeElement);
          }
        }
        ctx.drawImage = original;
        return {
          wind,
          ride,
          exit,
          elements: [...elements],
          spent: r.colo.spent,
        };
      }, reduced);
      console.log(width, reduced, result);
      assert.equal(result.spent, 1);
      assert.deepEqual(result.elements, [5, 1]);
      assert.ok(result.ride >= 300 && result.exit > 0 && result.wind > 0);
      await p.evaluate(() => {
        setAlt(true);
        setForm(6);
        start("demo");
        tick(289);
      });
      await p.screenshot({ path: "../gprovas/ice" + width + reduced + ".png" });
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
