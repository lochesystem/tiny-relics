const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("fs"),
  path = require("path");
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
        reducedMotion: "reduce",
      }),
      issues = [];
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => {
      issues.push(e.message);
      console.log(e.message.slice(0, 140));
    });
    p.on("request", (req) => {
      if (!/^(data:|file:|blob:)/.test(req.url()))
        issues.push(req.url().slice(0, 120));
    });
    const url = "file://" + path.resolve("../Tiny-Relics-Pacto-Incandescente.html");
    await p.goto(url + "?capture");
    await p.waitForFunction(() => window.ready);
    const client = await p.context().newCDPSession(p);
    const touch = (type, ...touchPoints) =>
      client.send("Input.dispatchTouchEvent", { type, touchPoints });
    const tapBtn = async (id) => p.locator('[data-id="' + id + '"]').tap();
    await tapBtn("arena");

    console.log(
      "Ruínas",
      await p.evaluate(() => r.obstacles.length),
      "obstáculos",
    );
    for (const [w, h] of [
      [390, 844],
      [844, 390],
      [320, 568],
      [667, 375],
    ]) {
      await p.setViewportSize({ width: w, height: h });
      await p.evaluate(() => {
        dispatchEvent(new Event("resize"));
        start("arena");
        tick(179);
      });
      const down = { x: 60, y: h - 100, id: 0 },
        move = { x: 112, y: h - 100, id: 0 };
      await touch("touchStart", down);
      await touch("touchMove", move);
      await p.evaluate(() => tick(2));
      const [tx, ty, assist] = await p.evaluate(() => input.vector());
      const box = await p.locator("#tralha").boundingBox();
      assert.ok(box.height >= 48 && box.x > w / 2 && box.x + box.width <= w);
      assert.ok(tx > 0.9 && ty === 0 && assist);
      const gateBtn = { x: box.x + 20, y: box.y + 20, id: 1 };
      await touch("touchStart", move, gateBtn);
      await p.evaluate(() => tick(40));
      assert.deepEqual(await p.evaluate(() => input.vector()), [tx, ty, true]);
      assert.equal(await p.evaluate(() => r.fera.spent), 1);
      await touch("touchEnd", move);
      await touch("touchEnd");
      assert.deepEqual(await p.evaluate(() => input.vector()), [0, 0, false]);
      await touch("touchStart", { ...down, x: w - 102, y: h * 0.63 });
      await p.evaluate(() => tick());
      assert.ok((await p.locator("#tralha").boundingBox()).x < w / 2);
      await touch("touchCancel");
      await p.waitForFunction(() => !input.touch, null, { timeout: 1500 });
      assert.equal(await p.evaluate(() => !!input.touch), false);
      console.log(
        "Dois dedos, movimento, lados, cancelamento e toque assistido",
        w,
        h,
        "OK",
      );
    }
    await p.evaluate(() => {
      start("arena");
      tick(175);
      r.lv = 18;
      r.fera.grant(r);
      input.last = "pad";
      const buttons = Array.from({ length: 16 }, () => ({
        pressed: false,
        value: 0,
      }));
      window.pad = {
        index: 0,
        id: "GameSir simulado",
        mapping: "standard",
        connected: true,
        axes: [0, 0, 0, 0],
        buttons,
      };
      Object.defineProperty(navigator, "getGamepads", {
        value: () => (pad.connected ? [pad] : []),
      });
      buttons[2].pressed = true;
      input.poll(0);
    });
    assert.equal(await p.evaluate(() => !!r.fera.cast), false);
    await p.evaluate(() => {
      pad.buttons[2].pressed = false;
      pad.axes[0] = 1;
      input.poll(10);
    });
    assert.deepEqual(await p.evaluate(() => input.vector()), [1, 0, false]);
    await p.evaluate(() => {
      pad.buttons[2].pressed = true;
      input.poll(20);
      tick(40);
      pad.axes[0] = 0;
      tick(60);
      r.time += 32;
      Object.assign(r.spawn(0), { x: r.p.x + 35, y: r.p.y });
      input.poll(33000);
      tick(40);
    });
    assert.equal(await p.evaluate(() => r.fera.spent), 1);
    await p.evaluate(() => {
      pad.connected = false;
      input.poll(35000);
      pad.connected = true;
      input.poll(35100);
      action("continue");
      input.poll(35110);
      tick(1);
    });
    assert.equal(await p.evaluate(() => !!r.fera.cast), false);
    await p.evaluate(() => {
      pad.buttons[2].pressed = false;
      input.poll(35500);
      pad.buttons[2].pressed = true;
      input.poll(36000);
      tick(40);
    });
    assert.equal(await p.evaluate(() => r.fera.spent), 2);
    console.log(
      "Gamepad simulado • X, eixo cheio, botão segurado e reconexão OK",
    );
    await p.evaluate(() => {
      pad.buttons[2].pressed = false;
      input.poll(36100);
      input.save.buttons = [2, 1, 9, 4, 5];
    });
    assert.equal(await p.evaluate(() => input.specialButton), 3);
    await p.evaluate(() => {
      input.bind = 5;
      pad.buttons[1].pressed = true;
      input.poll(37000);
    });
    assert.deepEqual(
      await p.evaluate(() => input.save.buttons),
      [2, 3, 9, 4, 5, 1],
    );
    console.log("Remapeamento, troca e perfil antigo OK");
    await p.evaluate(() => {
      start("arena");
      tick(160);
      action("pause");
    });
    await p.keyboard.press("f");
    await p.evaluate(() => {
      action("continue");
      tick(15);
    });
    assert.equal(await p.evaluate(() => !!r.fera.cast), false);
    await p.keyboard.down("f");
    await p.evaluate(() => tick(40));
    await p.keyboard.up("f");
    assert.equal(await p.evaluate(() => r.fera.spent), 1);
    await p.evaluate(() => {
      start("arena");
      tick(180);
      action("tralha");
      tick(2);
      dispatchEvent(new Event("blur"));
      tick(20);
    });
    assert.equal(await p.evaluate(() => r.fera.frame(r.time)), 0);
    await p.evaluate(() => {
      action("continue");
      tick(40);
    });
    assert.equal(await p.evaluate(() => r.fera.spent), 1);
    console.log("F, pausa e desfoque OK");
    await p.evaluate(() => {
      start("fresh");
      r.xp = r.need;
      tick();
    });
    assert.equal(await p.locator('[data-id="swap"]').count(), 0);
    await tapBtn("take1");
    assert.equal(await p.evaluate(() => r.mode), "play");
    console.log("Do nível 1 sem Improviso OK");
    await p.goto(url);
    await p.waitForFunction(() => window.ready);
    await tapBtn("custom");
    await tapBtn("arena");
    await p.waitForTimeout(400);
    await p.keyboard.press("p");
    await tapBtn("fresh");
    await p.keyboard.press("p");
    await tapBtn("home");
    await tapBtn("boss");
    await p.locator("#tralha").tap();
    assert.equal(await p.locator("#notice").innerText(), "Chefe em combate");
    console.log("Fluxo offline e bloqueio de chefe OK");
    assert.deepEqual(issues, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
