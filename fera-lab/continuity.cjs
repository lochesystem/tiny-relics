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
        path.resolve("../Tiny-Relics-Fera-do-Avesso.html") +
        "?capture",
    );
    await p.waitForFunction(() => window.ready, null, { timeout: 15000 });
    for (let width of [390, 844])
      for (let alt of [true, false]) {
        await p.setViewportSize({ width, height: 1234 - width });
        const report = await p.evaluate((alt) => {
          setAlt(alt);
          setForm(+alt);
          start("demo");
          tick(192);
          r.save.particles = innerWidth === 390;
          r.build.slots[0].id = 4;
          const ctx = document.getElementById("board").getContext("2d"),
            base = ctx.drawImage;
          let layers = [],
            counts = Array(12).fill(0),
            paused = false;
          ctx.drawImage = function (m, ...args) {
            if (m.width === 512 && m.height === 2016)
              layers.push([this.getTransform().a, args[0], args[1]]);
            return base.call(this, m, ...args);
          };
          try {
            for (let j = 0; j < 90; j++) {
              layers = [];
              tick();
              let n = r.fera.frame(r.time);
              if (n < 0) {
                if (layers.length) throw Error("camada residual");
                continue;
              }
              counts[n]++;
              if (
                layers.length !== 2 ||
                layers.some((l) => l[1] !== 128 * (n % 4))
              )
                throw Error(JSON.stringify([n, layers]));
              if (n === 5 && !paused) {
                let t = r.time;
                dispatchEvent(new Event("blur"));
                tick(15);
                if (r.time !== t) throw Error("pausa");
                action("continue");
                paused = true;
              }
              if ([5, 6, 10].includes(n) && counts[n] === 1) {
                let f = r.face;
                r.face = -r.fera.cast.face;
                layers = [];
                render(0);
                if (
                  layers.length !== 2 ||
                  Math.sign(layers[0][0]) !==
                    (n === 10 ? r.face : r.fera.cast.face)
                )
                  throw Error("orientação " + n);
                r.face = f;
              }
            }
          } finally {
            ctx.drawImage = base;
          }
          if (!counts.every(Boolean) || !paused || r.fera.cast)
            throw Error("faltou pose " + counts);
          return counts.join(",");
        }, alt);
        console.log(width, alt, report);
      }
  } finally {
    await b.close();
  }
})();
