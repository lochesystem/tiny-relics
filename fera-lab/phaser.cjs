require("fs").mkdirSync("../fprovas", { recursive: true });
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
              "\n;Object.assign(window,{trial:{begin,menu,run:()=>run,sample:()=>[studyStep,studyRun.fera.frame(studyRun.time),studyRun.fera.lastClear],input,view:()=>view,state:()=>state,combat:(i=wolfStudy)=>{demoId=i;combatPage()},save,profile}})"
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
    for (const id of [68, 0, 103]) {
      await p.evaluate((id) => trial.combat(id), id);
      console.log(id, (await p.locator("#ui").innerText()).split("‹")[0]);
      for (let slow = 0; slow <= 1; slow++) {
        if (slow) {
          await p.click('[data-a="speed"]');
          await p.evaluate((id) => trial.combat(id), id);
        }
        await p.waitForFunction(
          (id) =>
            id === 103 ? trial.sample()[1] === 6 : trial.sample()[0] >= 87,
          id,
          { timeout: 10000 },
        );
        await p.screenshot({
          path: "../fprovas/ref" + id + "-" + slow + ".png",
        });
        if (id === 103)
          assert.ok((await p.evaluate(() => trial.sample()))[2] > 0);
      }
      await p.click('[data-a="speed"]');
    }
    await p.screenshot({ path: "../fprovas/gallery.png" });
    await p.click('[data-a="speed"]');
    await p.waitForTimeout(210);
    await p.evaluate(() => {
      trial.menu();
      trial.save.hero = 5;
      trial.save.sinos = 31;
      trial.save.duneWins = 1;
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
      r.fera.grant(r);
      r.enemies = [];
      Object.assign(r.spawn(0), { x: r.p.x, y: r.p.y + 35 });
      for (let i = 0; i < 20; i++) r.spawn(i % 3, false, 54);
    });
    await p.waitForTimeout(150);
    await p.screenshot({ path: "../fprovas/fullportrait.png" });
    console.log(
      "Button",
      await p.locator("#tralha").boundingBox(),
      await p.locator("#tralha").innerText(),
    );
    await p.locator("#tralha").tap();
    await p.waitForTimeout(460);
    await p.screenshot({ path: "../fprovas/fullhit.png" });
    await p.waitForFunction(() => trial.run().fera.spent === 1);
    console.log(
      "touch",
      await p.evaluate(() => [
        trial.run().fera.spent,
        trial.run().fera.lastClear,
      ]),
    );
    assert.equal(await p.evaluate(() => trial.run().fera.spent), 1);
    await p.setViewportSize({ width: 844, height: 390 });
    await p.waitForTimeout(250);
    await p.evaluate(() => {
      const r = trial.run();
      r.build.blessings = [0];
      r.time = 250;
      r.talent.dx = 1;
      r.talent.dy = 0;
      r.fera.grant(r);
      Object.assign(r.spawn(0), { x: r.p.x, y: r.p.y + 40 });
      r.spawn(0, false, 48);
      r.spawn(1, false, 42);
    });
    await p.waitForFunction(
      () => trial.run().mode === "play" && !trial.run().fera.cast,
    );
    await p.keyboard.press("f");
    await p.waitForTimeout(460);
    await p.screenshot({ path: "../fprovas/fullland.png" });
    await p.waitForFunction(() => trial.run().fera.spent === 2);
    assert.equal(await p.evaluate(() => trial.run().fera.spent), 2);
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
