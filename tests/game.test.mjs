import assert from "node:assert/strict";
import { test } from "node:test";
import { Run, dist } from "../src/run.ts";
import { fresh, unlocked } from "../src/data.ts";
const make = (k = 0) => new Run(k, fresh(), []);
test("unlock thresholds and permanent state", () => {
  const s = fresh();
  assert.deepEqual(unlocked(s), [true, false, false, false, false, false]);
  Object.assign(s, { kills: 100, lv: 10, elites: 1, best: 180, wins: 1 });
  assert(unlocked(JSON.parse(JSON.stringify(s))).every(Boolean));
});
test("diagonal normalization and prop collision", () => {
  const r = make(),
    p = { ...r.p };
  r.stepGame(1 / 60, 1, 1);
  assert(Math.abs(dist(p, r.p) - 1.4) < 0.001);
  r.obstacles = [{ x: 560, y: 240, r: 10 }];
  for (let i = 0; i < 6; i++) r.stepGame(1 / 60, 1, 0);
  assert(dist(r.p, r.obstacles[0]) >= 15.99);
});
for (let k = 0; k < 6; k++)
  test("auto attack " + k, () => {
    const r = make(k);
    r.enemies = [];
    const e = r.spawn(7);
    Object.assign(e, { x: 577, y: 240, v: 0, cd: 10 });
    for (let i = 0; i < 100; i++) r.stepGame(1 / 60);
    assert(r.damage > 0);
  });
test("three distinct choices freeze simulation", () => {
  const r = make();
  r.xp = r.need;
  r.stepGame(0.016);
  assert.equal(r.mode, "level");
  assert.equal(new Set(r.offers.map((o) => o.idx)).size, 3);
  r.stepGame(1);
  assert.equal(r.time, 0.016);
  r.choose(0);
  assert.equal(r.mode, "play");
});
test("chest, damage, invulnerability and defeat", () => {
  const r = make();
  r.chests.push({ ...r.p });
  r.stepGame(0.016);
  assert.equal(r.mode, "chest");
  assert(r.offers.every((o) => o.tier >= 2));
  r.choose(2);
  r.hurt(9);
  let n = r.hp;
  r.hurt(20);
  assert.equal(r.hp, n);
  r.inv = 0;
  r.hurt(999);
  assert.equal(r.mode, "loss");
});
test("boss phase and victory", () => {
  const r = make();
  r.time = 540;
  r.waves(0);
  assert.equal(r.phase, 1);
  r.boss.hp = 1;
  r.waves(0);
  assert.equal(r.phase, 2);
  r.hit(r.boss);
  assert.equal(r.mode, "win");
});
test("primeira horda, elite, aviso e Guardião respeitam os tempos da partida", () => {
  const r = make();
  r.spawnIn = 9999;
  r.time = 29.99;
  r.waves(0);
  assert.equal(r.enemies.length, 6);
  r.time = 30;
  r.waves(0);
  assert(r.enemies.length > 6);
  r.time = 65;
  r.waves(0);
  assert(r.enemies.some((e) => e.elite));
  r.time = 525;
  r.waves(0);
  assert.match(r.toast, /15 segundos/);
  r.time = 539.999;
  r.waves(0);
  assert.equal(r.boss, undefined);
  r.time = 540;
  r.waves(0);
  r.waves(0);
  assert.equal(r.enemies.filter((e) => e.k === 8).length, 1);
});
test("XP e dano mínimo com armadura", () => {
  const r = make();
  assert.equal(r.need, 12);
  r.xp = 12;
  r.stepGame(0.016);
  assert.equal(r.lv, 2);
  assert.equal(r.need, 17);
  r.choose(0);
  r.stats[6] = 12;
  const hp = r.hp;
  r.hurt(10);
  assert.equal(hp - r.hp, 4);
});
