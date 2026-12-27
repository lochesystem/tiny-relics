const fs = require("fs"),
  path = require("path"),
  { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    p.setDefaultTimeout(5000);
    p.on("pageerror", (e) => console.error(e));
    await p.goto("file://" + path.resolve("../Tiny-Relics-Force-Push.html"));
    await p.waitForFunction(() => window.ready);
    const tap = (id) => p.locator('[data-id="' + id + '"]').tap();
    await p.screenshot({ path: "../home-final.png" });
    await tap("study");
    await p.screenshot({ path: "../study.png" });
    for (let i = 0; i < 12; i++) {
      await tap("frame" + i);
      assert.equal(
        (await p.locator("#poseName").innerText()).slice(0, 2),
        String(i + 1).padStart(2, "0"),
      );
    }
    await tap("frame3");
    await tap("tint");
    await tap("bg");
    await tap("fx");
    await tap("look");
    await p.setViewportSize({ width: 844, height: 390 });
    await p.screenshot({ path: "../studyl.png" });
    await tap("zoom");
    await tap("loop");
    await tap("rate");
    const x = await p.locator("#duration").innerText();
    await p.waitForTimeout(380);
    const y = await p.locator("#duration").innerText();
    assert.notEqual(x, y);
    await tap("loop");
    console.log(
      "12 poses, avanço, troca de traje, lascas, fundo, zoom e ½× OK",
    );
    for (let [width, height] of [
      [320, 568],
      [360, 640],
      [390, 844],
      [640, 360],
      [844, 390],
      [1366, 768],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(100);
      const sizes = () =>
        p.evaluate(() => [
          panel.scrollHeight - panel.clientHeight,
          panel.scrollWidth - panel.clientWidth,
        ]);
      console.log(width, height, "arte", await sizes());
      await tap("home");
      console.log("menu", await sizes());
      await tap("study");
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.log(e);
  process.exitCode = 1;
});
