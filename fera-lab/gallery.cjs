const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  path = require("node:path"),
  fs = require("node:fs");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ hasTouch: true });
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.setDefaultTimeout(4500);
    fs.mkdirSync("../fprovas", { recursive: true });
    await p.goto(
      "file://" +
        path.resolve("../Tiny-Relics-Pacto-Incandescente.html") +
        "?capture",
    );
    await p.waitForFunction(() => window.ready);
    const tap = (id) => p.locator('[data-id="' + id + '"]').tap();
    for (const [width, height] of [
      [390, 844],
      [844, 390],
      [320, 568],
      [667, 375],
    ]) {
      await p.setViewportSize({ width, height });
      await tap("study");
      await p.screenshot({ path: "../fprovas/art" + width + ".png" });
      await tap("bg");
      await tap("tint");
      await tap("look");
      await tap("form");
      await p.screenshot({ path: "../fprovas/alt" + width + ".png" });
      await tap("home");
    }
    const scans = await p.evaluate(() => {
      action("study");
      let cells = 0;
      for (let skin = 0; skin < 2; skin++) {
        for (let dir = 0; dir < 4; dir++) {
          for (let trail = 0; trail < 2; trail++) {
            for (let fx = 0; fx < 2; fx++) {
              for (let z = 0; z < 2; z++) {
                for (let i = 0; i < 12; i++) {
                  action("frame" + i);
                  const data = document
                    .getElementById("study")
                    .getContext("2d")
                    .getImageData(0, 0, 192, 192).data;
                  let count = 0;
                  for (let j = 3; j < data.length; j += 4) {
                    if (!data[j]) continue;
                    const x = (j >> 2) % 192,
                      y = Math.floor(j / 768);
                    if (x === 0 || x === 191 || y === 0 || y === 191)
                      throw Error("Recorte " + [skin, dir, fx, z, i, x, y]);
                    count++;
                  }
                  if (count === 0) throw Error("Quadro vazio");
                  cells++;
                }
                action("zoom");
              }
              action("form");
            }
            action("fx");
          }
          action("look");
        }
        action("tint");
      }
      for (let speed = 0; speed < 2; speed++) {
        action("loop");
        const found = new Set();
        for (let i = 0; i < 830; i++) {
          playback(1 / 60);
          found.add(document.querySelector("#poseName").textContent);
        }
        if (found.size !== 12) throw Error("Quadros perdidos");
        action("loop");
        action("rate");
      }
      return cells;
    });
    console.log(scans, "quadros sem cortes, 1× e ½× OK");
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
