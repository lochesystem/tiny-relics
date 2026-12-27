import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { PNG } from "pngjs";
import { heights, prepareIce } from "../src/heights.ts";
test("Geleira • nove peças de cenário com margem transparente e base alinhada", () => {
  const img = PNG.sync.read(readFileSync("src/ice-shrine.png"));
  assert.deepEqual([img.width, img.height], [216, 216]);
  for (let i = 0; i < 9; i++) {
    let base = 0,
      area = 0;
    for (let y = 0; y < 72; y++)
      for (let x = 0; x < 72; x++) {
        const a =
          img.data[
            ((Math.floor(i / 3) * 72 + y) * 216 + (i % 3) * 72 + x) * 4 + 3
          ];
        if (!a) continue;
        assert.ok(x > 0 && x < 71 && y < 71, "margem " + i);
        area++;
        base = y;
      }
    assert.ok(base >= 66 && base <= 69 && area > 1100, "base " + i);
  }
});
test("Geleira • colisões, reconstrução e modo econômico", async (t) => {
  const doc = globalThis.document,
    img = globalThis.Image;
  t.after(() => {
    globalThis.document = doc;
    globalThis.Image = img;
  });
  globalThis.Image = class {
    async decode() {}
  };
  await prepareIce("atlas");
  globalThis.document = {
    createElement() {
      const canvas = { getContext: () => ctx };
      const ctx = new Proxy(
        { canvas, createRadialGradient: () => ({ addColorStop() {} }) },
        { get: (o, k) => o[k] ?? (() => {}) },
      );
      return canvas;
    },
  };
  for (let i = 0; i < 2; i++) {
    const job = heights(true);
    let result = job.next();
    while (!result.done) result = job.next();
    const m = result.value;
    assert.equal(
      createHash("sha256").update(JSON.stringify(m.obstacles)).digest("hex"),
      "3b9bdd7be494b9fe9d6e001809faa6ba3d6fe85ebe91466298633c0ddb192dc9",
    );
    const cells = new Set(),
      ctx = document.createElement().getContext();
    ctx.drawImage = (img, x, y, w) => {
      if (w === 72) cells.add(x + "," + y);
    };
    for (const p of m.obstacles) m.drawFront(ctx, p.x, p.y, 0);
    assert.equal(cells.size, 9);
    let flakes = 0;
    ctx.fillRect = () => flakes++;
    m.draw(ctx, 100, 300, 270, 480, 1, false);
    assert.equal(flakes, 42);
  }
});
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";
import { underfoot, SnowTravel } from "../src/snow.ts";
import { snowPath } from "../src/iceLake.ts";
test("Gelo • distância de parada curta no toque e no controle, reversão rápida", () => {
  for (const touch of [true, false]) {
    const r = new Run(0, fresh(), [], () => {}, 3);
    r.p.x = 340;
    for (let i = 0; i < 40; i++) r.walk(1 / 60, 1, 0, touch);
    const x = r.p.x;
    assert.equal(underfoot(x, 240), 0);
    for (let i = 0; i < 25; i++) r.walk(1 / 60, 0, 0, touch);
    assert.ok(r.p.x - x > 6 && r.p.x - x < 8);
    assert.equal(r.snow.vx, 0);
    assert.equal(r.snow.marks.length, 0);
    for (let i = 0; i < 15; i++) r.walk(1 / 60, 1, 0, touch);
    r.walk(1 / 60, -1, 0, touch);
    assert.ok(r.snow.vx > 0);
    for (let i = 0; i < 2; i++) r.walk(1 / 60, -1, 0, touch);
    assert.ok(r.snow.vx < 0);
  }
});
test("Neve • pegadas alternam, somem com o tempo e não deslizam", () => {
  const r = new Run(0, fresh(), [], () => {}, 3);
  r.p.y = 380;
  for (let i = 0; i < 30; i++) r.walk(1 / 60, 1, 0);
  const x = r.p.x;
  r.walk(1 / 60, 0, 0);
  assert.equal(r.p.x, x);
  assert.deepEqual(
    r.snow.marks.slice(0, 4).map((m) => m.side),
    [1, 0, -1, 0],
  );
  let draws = 0;
  const g = {
    save() {},
    restore() {},
    fillRect() {
      draws++;
    },
  };
  snowPath(g, r.snow, 400, 300, 270, 480, 1, false);
  assert.ok(draws > 0);
  draws = 0;
  snowPath(g, r.snow, 400, 300, 270, 480, 23, true);
  assert.equal(draws, 0);
  const travel = new SnowTravel();
  for (let i = 0; i < 900; i++) travel.trace(540, 380, 544, 380, i);
  assert.ok(travel.marks.length <= 640);
});
test("Geleira • mosaico firme, obstáculos sem impulso residual e outros biomas intactos", () => {
  for (let i = 0; i < 5; i++) {
    const r = new Run(0, fresh(), [], () => {}, i);
    r.walk(1 / 60, 1, 0);
    const x = r.p.x;
    r.walk(1 / 60, 0, 0);
    assert.equal(r.p.x, x);
    if (i !== 3) assert.equal(r.snow, undefined);
  }
  const wall = new Run(0, fresh(), [{ x: 400, y: 240, r: 15 }], () => {}, 3);
  wall.p.x = 340;
  for (let i = 0; i < 60; i++) wall.walk(1 / 60, 1, 0);
  assert.equal(wall.p.x, 379);
  assert.ok(Math.abs(wall.snow.vx) < 0.001);
});

test("Neve • sulcos contínuos se fundem e respeitam as bordas do terreno", () => {
  const snow = new SnowTravel();
  for (let x = 420; x < 710; x += 10) snow.trace(x, 380, x + 10, 380, 1);
  for (let y = 310; y < 450; y += 10) snow.trace(540, y, 540, y + 10, 1);
  const render = (left, width) => {
    const dots = new Map();
    const g = {
      save() {},
      restore() {},
      fillRect(x, y) {
        assert.equal(underfoot(x, y), 1);
        const id = x + "," + y;
        assert.ok(!dots.has(id));
        dots.set(id, this.fillStyle);
      },
    };
    snowPath(g, snow, left, 300, width, 170, 2, false);
    return dots;
  };
  const full = render(400, 330);
  for (let x = 510; x <= 570; x++) assert.ok(full.has(x + ",380"));
  assert.ok(new Set(full.values()).size >= 6);
  snow.marks.reverse();
  assert.deepEqual(render(400, 330), full);
  const crop = render(500, 100);
  for (const [id, tone] of crop) {
    const x = Number(id.split(",")[0]);
    if (x >= 500 && x < 600) assert.equal(tone, full.get(id));
  }
});
