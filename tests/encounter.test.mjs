import { test } from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";

const dt = 1 / 60;
function scene(forest) {
  const r = new Run(0, fresh(), [], undefined, forest);
  r.time = 540;
  r.enemies = [];
  r.nextWave = r.nextChest = r.nextElite = 1000;
  r.waves(0);
  return r;
}
const moves = [
  ["sword", "rush", "fall", "rift", "blade", "ember", "ember sword"],
  [
    "rain",
    "rush",
    "root",
    "moth",
    "clone",
    "land crescent",
    "root clone moth land crescent",
  ],
];
for (const forest of [false, true]) {
  const name = forest ? "Cervo" : "Guardião";
  for (const [move, kinds] of moves[+forest].entries()) {
    test(name + " prepara e executa " + kinds, () => {
      const r = scene(forest),
        e = r.encounter;
      r.phase = 2;
      r.inv = 0;
      e.start(r, move);
      const seen = new Set();
      let n = 0;
      while (e.pose !== "walk" && n++ < 600) {
        e.step(r, dt);
        if (n < 18) assert.equal(r.hp, r.max);
        for (const h of e.hazards) {
          assert(Number.isFinite(h.x + h.y + h.age + h.angle));
          assert(h.kind === "trail" || h.warn >= 0.35);
          if (h.age >= h.warn) seen.add(h.kind);
        }
      }
      assert.equal(e.pose, "walk");
      for (const kind of kinds.split(" ")) assert(seen.has(kind));
    });
  }
  test(
    name + " interrompe o golpe na transição e limpa os ataques ao morrer",
    () => {
      const r = scene(forest),
        e = r.encounter;
      e.start(r, 0);
      assert(e.hazards.length);
      r.boss.hp = r.boss.max / 2;
      r.waves(0);
      assert.equal(e.pose, "transform");
      assert.equal(e.hazards.length, 0);
      for (let i = 0; i < 112; i++) e.step(r, dt);
      assert.equal(e.pose, "special");
      const prop = { x: r.boss.x, y: r.boss.y, r: 18 };
      r.obstacles.push(prop);
      r.boss.hp = 1;
      r.stats[5] = 100; // force a critical final hit
      r.hit(r.boss);
      assert.equal(r.save.wins, 1);
      assert.equal(r.mode, "win");
      assert.equal(e.pose, "death");
      assert.equal(r.hitStop, 0);
      assert(!e.hazards.length);
      const x = r.p.x;
      r.continueRun();
      for (let i = 0; i < 113; i++) r.stepGame(dt, 1, 0);
      assert.equal(r.p.x, x);
      assert(!r.encounter);
      assert(r.cleared);
      const loot = r.chests.find((c) => c.legendary);
      assert(loot);
      assert(Math.hypot(loot.x - prop.x, loot.y - prop.y) >= prop.r + r.p.r);
    },
  );
  test(name + " permite sair da investida após o aviso", () => {
    const r = scene(forest),
      e = r.encounter;
    r.inv = 0;
    e.start(r, 1);
    const a = e.angle + Math.PI / 2;
    for (let i = 0; i < 78; i++) r.stepGame(dt, Math.cos(a), Math.sin(a));
    assert.equal(r.hp, r.max);
  });
  test(name + " acerta quem ignora o aviso de investida", () => {
    const r = scene(forest),
      e = r.encounter;
    r.inv = 0;
    e.start(r, 1);
    for (let i = 0; i < 78; i++) r.stepGame(dt);
    assert(r.hp < r.max);
  });
}

test("Ilusão do Cervo sinaliza uma passagem sem colisão", () => {
  const r = scene(true),
    b = r.encounter;
  b.start(r, 4);
  const fake = b.hazards.find((h) => h.kind === "fake");
  assert(fake);
  b.hazards = [fake];
  r.inv = 0;
  for (let i = 0; i < 150; i++) b.step(r, dt);
  assert.equal(r.hp, r.max);
});
test("Último Suspiro protege a retomada durante o ataque", () => {
  const r = scene(false);
  r.build.blessings = [9];
  r.encounter.start(r, 3);
  r.hp = 1;
  r.inv = 0;
  for (let i = 0; i < 135; i++) r.stepGame(dt);
  assert(r.revived && r.inv > 0);
  assert.equal(r.hp, 55);
  assert.equal(r.mode, "play");
});
test("Ceifador substitui a luta e descarta os efeitos pendentes", () => {
  const r = scene(true);
  r.encounter.start(r, 0);
  r.time = 900 - dt;
  r.stepGame(dt);
  assert(r.reaper);
  assert(!r.encounter && !r.boss);
  assert(!r.cleared);
});
test("O salto protege o Cervo só até a aterrissagem", () => {
  const r = scene(true),
    b = r.encounter;
  b.start(r, 5);
  r.hit(r.boss);
  assert.equal(r.boss.hp, r.boss.max);
  for (let i = 0; i < 70; i++) b.step(r, dt);
  r.hit(r.boss);
  assert(r.boss.hp < r.boss.max);
});

for (const forest of [false, true]) {
  const name = forest ? "Cervo" : "Guardião";
  test(
    name + " muda de posição ao conjurar sem arrastar a mira travada",
    () => {
      const r = scene(forest),
        b = r.encounter;
      b.start(r, forest ? 0 : 2);
      const { x, y } = r.boss,
        mark = b.hazards[0],
        origin = [mark.x, mark.y];
      for (let i = 0; i < 54; i++) b.step(r, dt);
      assert(Math.hypot(r.boss.x - x, r.boss.y - y) > 8);
      assert.deepEqual([mark.x, mark.y], origin);
    },
  );
  test(
    name +
      " antecipa uma órbita na fase II e mantém o aviso fixo por um segundo",
    () => {
      const r = scene(forest),
        b = r.encounter;
      r.phase = 2;
      r.walking = true;
      r.inv = 999;
      b.start(r, forest ? 4 : 3);
      for (let i = 0; i < 180 && b.pose !== "recover"; i++) {
        r.p.x = b.x + 65 * Math.cos(i * dt * 1.2);
        r.p.y = b.y + 65 * Math.sin(i * dt * 1.2);
        b.step(r, dt);
      }
      const h = b.hazards.find((h) => h.kind === (forest ? "rain" : "fall"));
      assert(h && h.warn === 1);
      const point = [h.x, h.y];
      r.walking = false;
      r.p.x += 30;
      for (let i = 0; i < 55; i++) b.step(r, dt);
      assert.deepEqual([h.x, h.y], point);
      assert(h.age < h.warn);
    },
  );
}
