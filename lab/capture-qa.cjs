require("fs").mkdirSync("../provas", { recursive: true });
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
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(5000);
    await p.goto(
      "file://" + path.resolve("../Tiny-Relics-Force-Push.html") + "?capture",
    );
    await p.waitForFunction(() => window.ready);
    await p.evaluate(() => document.fonts.ready);
    for (const k of ["wall", "boss", "demo"]) {
      await p.evaluate((k) => start(k), k);
      for (const n of k === "demo"
        ? [192, 17, 10, 12, 340]
        : k === "wall"
          ? [22, 1, 61, 3, 1, 16, 10, 31, 90]
          : [84, 1, 108]) {
        let res = await p.evaluate(
          ([n, k]) => {
            if (n === 22 || n === 84 || n === 192) window.now = 0;
            if (k === "wall" && now === 84) input.keys.add("d");
            if (
              (k === "wall" && [22, 87].includes(now)) ||
              (k === "boss" && now === 84)
            )
              action("tralha");
            tick(n);
            window.now += n;
            return [
              now,
              r.aurora.spent,
              r.aurora.swept,
              r.aurora.blocked,
              r.toast,
              r.mode,
              r.hp,
              r.enemies
                .filter((e) => e.k === 3)
                .map((e) => [e.x | 0, e.y | 0, e.cd.toFixed(2)]),
              r.shots.filter((b) => b.k < 0).map((b) => [b.x | 0, b.y | 0]),
              r.talent.defenses,
              r.aurora.cast?.length,
            ];
          },
          [n, k],
        );
        console.log(k, ...res);
        if (k === "wall" && res[0] === 145) {
          assert.ok(res[2]);
          assert.ok(res[3]);
        }
        if (k === "boss") assert.equal(res[1], 0);
        if (k === "demo" && res[0] === 231) assert.ok(res[2]);
        await p.screenshot({ path: "../provas/m-" + k + res[0] + ".png" });
      }
    }
    await p.evaluate(() => {
      start("arena");
      action("pause");
      action("home");
      action("study");
    });
    for (let i = 0; i < 8; i++) {
      await p.click("[data-id=frame7]");
      await p.click("[data-id=zoom]");
      await p.click("[data-id=bg]");
      await p.click("[data-id=tint]");
      await p.click("[data-id=look]");
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
