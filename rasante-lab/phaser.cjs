require("fs").mkdirSync("../hprovas", { recursive: true });
const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const { createServer } = await import("vite");
  const srv = await createServer({
    mode: "showcase",
    server: { host: "127.0.0.1", port: 5260 },
    plugins: [
      {
        name: "private-test-hook",
        enforce: "pre",
        transform(source, id) {
          if (id.endsWith("src/main.ts"))
            return (
              source +
              "\n;Object.assign(window,{trial:{begin,menu,run:()=>run,input,view:()=>view,state:()=>state,combat:(i=hawkStudy)=>{demoId=i;combatPage()},save,profile}})"
            );
        },
      },
    ],
  });
  await srv.listen();
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    p.setDefaultTimeout(5500);
    let issues = [];
    p.on("pageerror", (e) => {
      issues.push(e.message);
      console.log(e.message.slice(0, 90));
    });
    await p.route(/(mp4|webm|menu.mp3|battle.mp3|dungeon.mp3|boss.mp3)$/, (r) =>
      r.abort(),
    );
    await p.goto(srv.resolvedUrls.local[0]);
    await p.waitForFunction(
      () =>
        window.trial && trial.view() && document.querySelector("#studio .skip"),
    );
    await p.locator("#studio .skip").click();
    await p.evaluate(() => {
      trial.menu();
      trial.combat();
    });
    await p.waitForFunction(
      () => document.querySelector("#arenaStudy")?.height === 212,
    );
    console.log("Gallery", await p.locator("#ui").innerText());
    await p.waitForTimeout(1575);
    await p.screenshot({ path: "../hprovas/gallery.png" });
    await p.click('[data-a="speed"]');
    await p.waitForTimeout(210);
    await p.evaluate(() => {
      trial.menu();
      trial.save.hero = 3;
      trial.save.kills = 110;
      trial.save.lv = 12;
      trial.save.elites = 1;
      trial.begin();
    });
    await p.waitForFunction(() => trial.state() === "play");
    await p.evaluate(() => {
      const r = trial.run();
      r.lv = 5;
      r.need = 900;
      r.rasante.grant(r);
      r.enemies = [];
      Object.assign(r.spawn(0), { x: r.p.x, y: r.p.y + 35 });
      for (let i = 0; i < 20; i++) r.spawn(i % 3, false, 54);
    });
    await p.waitForTimeout(150);
    await p.screenshot({ path: "../hprovas/fullportrait.png" });
    console.log(
      "Button",
      await p.locator("#tralha").boundingBox(),
      await p.locator("#tralha").innerText(),
    );
    await p.locator("#tralha").tap();
    await p.waitForTimeout(460);
    await p.screenshot({ path: "../hprovas/fullhit.png" });
    await p.waitForFunction(() => trial.run().rasante.spent === 1);
    console.log(
      "touch",
      await p.evaluate(() => [
        trial.run().rasante.spent,
        trial.run().rasante.lastClear,
      ]),
    );
    assert.equal(await p.evaluate(() => trial.run().rasante.spent), 1);
    await p.setViewportSize({ width: 844, height: 390 });
    await p.waitForTimeout(250);
    await p.evaluate(() => {
      const r = trial.run();
      r.build.blessings = [0];
      r.time = 250;
      r.talent.dx = 1;
      r.talent.dy = 0;
      r.rasante.grant(r);
      Object.assign(r.spawn(0), { x: r.p.x, y: r.p.y + 40 });
      r.spawn(0, false, 48);
      r.spawn(1, false, 42);
    });
    await p.waitForFunction(
      () => trial.run().mode === "play" && !trial.run().rasante.cast,
    );
    await p.keyboard.press("f");
    await p.waitForTimeout(460);
    await p.screenshot({ path: "../hprovas/fullland.png" });
    await p.waitForFunction(() => trial.run().rasante.spent === 2);
    assert.equal(await p.evaluate(() => trial.run().rasante.spent), 2);
    await p.keyboard.press("Escape");
    console.log("pause state", await p.evaluate(() => trial.state()));
    console.log(
      "saved keys",
      await p.evaluate(() => Object.keys(localStorage)),
    );
    assert.deepEqual(issues, []);
  } finally {
    await b.close();
    await srv.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
