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
      "file://" + path.resolve("../Tiny-Relics-Pacto-24.html") + "?capture",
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

          const ctx = document.getElementById("board").getContext("2d"),
            base = ctx.drawImage;
          let layers = [],
            counts = Array(12).fill(0),
            paused = false;
          const poses = new Set();
          ctx.drawImage = function (m, ...args) {
            if (
              (m.width === 768 && m.height === 288) ||
              (m.width === 384 && m.height === 256)
            ) {
              layers.push(m.width);
              if (m.width === 768 && r.time - r.fera.cast.start < 0.93)
                poses.add(args[0] + ":" + args[1]);
              if (m.width === 384 && args[1] !== 64 * (r.walking ? r.dir : 3))
                throw Error("direção");
            }
            return base.call(this, m, ...args);
          };
          try {
            for (let j = 0; j < 440; j++) {
              layers = [];
              tick();
              let n = r.fera.frame(r.time);
              if (n < 0) {
                if (layers.length) throw Error("camada residual");
                continue;
              }
              counts[n]++;
              let age = r.time - r.fera.cast.start;
              if (layers.length !== 1) throw Error("camadas " + age);
              if (n === 9 && r.fera.cast.hand && !paused) {
                const t = r.time,
                  left = r.fera.remaining(t),
                  range = r.fera.cast.hand.range;
                dispatchEvent(new Event("blur"));
                tick(25);
                if (
                  t !== r.time ||
                  left !== r.fera.remaining(r.time) ||
                  range !== r.fera.cast.hand.range
                )
                  throw Error("pausa");
                action("continue");
                paused = true;
              }
            }
          } finally {
            ctx.drawImage = base;
          }
          if (!counts.every(Boolean) || !paused || r.fera.cast)
            throw Error("faltou pose " + counts);
          if (poses.size !== 24) throw Error("poses " + poses.size);
          return poses.size;
        }, alt);
        console.log(width, alt, report);
      }
  } finally {
    await b.close();
  }
})();
