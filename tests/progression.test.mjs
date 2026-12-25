import test from "node:test";
import assert from "node:assert/strict";
import { fresh, unlocked } from "../src/data.ts";
import { Run } from "../src/run.ts";
import { recipes, pairs } from "../src/catalog.ts";
import { slot } from "../src/progression.ts";
const make = () =>
  new Run(
    0,
    Object.assign(fresh(), {
      wins: 2,
      forestWins: 1,
      lv: 20,
      best: 900,
      kills: 1200,
      elites: 10,
    }),
    [],
  );
test("Guardar o progresso de um save v1 garante arsenal e floresta", () => {
  const s = Object.assign(fresh(), {
    v: 1,
    kills: 100,
    lv: 10,
    elites: 1,
    wins: 1,
    coins: 444,
    best: 181,
  });
  assert(unlocked(s).slice(0, 6).every(Boolean));
  assert.equal(s.coins, 444);
  assert.deepEqual(s.seen, ["slime:0"]);
});
for (const [id, p] of recipes.entries())
  test("Receita " + id + " exige passivo, nível 8 e baú", () => {
    const r = make(),
      b = r.build;
    b.slots = [{ ...slot(id), level: 7 }];
    b.passives[p] = 1;
    assert.equal(b.upgrades(true).length, 0);
    b.slots[0].level = 8;
    b.passives[p] = 0;
    assert.equal(b.upgrades(true).length, 0);
    b.passives[p] = 1;
    r.offer();
    assert(!r.offers.some((o) => o.kind === "evolution"));
    r.offer(true);
    assert.equal(r.offers[0].kind, "evolution");
    r.choose(0);
    assert(b.slots[0].evolved);
    assert(b.upgrades(true).length === 0);
    assert(r.save.seen.includes("evolution:" + id));
  });
test("Fusão é opcional e exige baú lendário. Os dois ingredientes saem do sorteio", () => {
  for (let [id, pair] of pairs.entries()) {
    const r = make(),
      b = r.build;
    b.slots = pair.map((k) => ({ ...slot(k), level: 8 }));
    pair.forEach((k) => (b.passives[recipes[k]] = 1));
    r.offer(true);
    assert(!r.offers.some((o) => o.kind === "fusion"));
    b.offer(r, true, true);
    assert.equal(r.offers.length, 3);
    r.choose(r.offers.findIndex((o) => o.kind === "fusion"));
    assert.equal(b.slots.length, 1);
    assert.equal(b.slots[0].fusion, id);
    for (let i = 0; i < 40; i++) {
      r.offer();
      assert(!r.offers.some((o) => o.kind === "weapon" && pair.includes(o.id)));
    }
  }
});
test("Bênçãos não se repetem. Pacto só aplica a penalidade uma vez", () => {
  const r = make(),
    b = r.build;
  for (let n = 0; n < 3; n++) {
    b.bless(r);
    assert.equal(r.offers.length, 3);
    assert(!r.offers.some((o) => b.blessings.includes(o.id)));
    r.choose(0);
  }
  b.bless(r);
  assert.equal(r.mode, "play");
  assert.equal(b.blessings.length, 3);
  assert.equal(r.max, b.blessings.includes(2) ? 60 : 100);
});
test("Sorteio, banimento e limite de opções", () => {
  const r = make(),
    b = r.build;
  r.offer();
  const before = r.offers.map((o) => o.idx);
  b.alter(r, "roll");
  assert(r.offers.every((o) => !before.includes(o.idx)));
  const id = r.offers[1].idx;
  b.alter(r, "ban", 1);
  b.alter(r, "skip");
  assert.equal(r.mode, "play");
  for (let i = 0; i < 100; i++) {
    r.offer();
    assert(r.offers.length > 0);
    assert(!r.offers.some((o) => o.idx === id));
    assert.equal(new Set(r.offers.map((o) => o.idx)).size, r.offers.length);
    r.choose(i % r.offers.length);
    assert(b.slots.length <= 4 && b.slots.every((s) => s.level <= 8));
    assert(
      b.passives.filter(Boolean).length <= 4 && b.passives.every((v) => v <= 5),
    );
  }
});
test("O segredo dos três elementos só se manifesta a partir de 05:00", () => {
  const r = make();
  r.stats.fill(15, 9, 12);
  r.time = 299;
  r.build.morph(r);
  assert.equal(r.build.slime, 0);
  r.time = 300;
  r.build.morph(r);
  assert.equal(r.build.slime, 6);
  assert(r.save.seen.includes("slime:6"));
});
test("mesmo com vários pares, ainda aparecem armas para os espaços restantes", () => {
  const r = make(),
    b = r.build;
  for (let n = 1; n <= 3; n++) {
    let option = -1;
    for (let attempt = 0; attempt < 100 && option < 0; attempt++) {
      r.offer();
      option = r.offers.findIndex(
        (o) => o.kind === "weapon" && !b.slots.some((s) => s.id === o.id),
      );
    }
    assert(option >= 0);
    r.choose(option);
  }
  assert.equal(b.slots.length, 4);
});
