import assert from "node:assert/strict";
import test from "node:test";
import { fresh, weapons } from "../src/data.ts";
import { heroes, normalize, available } from "../src/heroes.ts";
import { trophies } from "../src/trophies.ts";
import { pairs, recipes } from "../src/catalog.ts";
import { slot } from "../src/progression.ts";
import { Run } from "../src/run.ts";
function arena(id, k = 0) {
  const r = new Run(
    k,
    { ...fresh(), hero: id },
    [],
    () => {},
    0,
    () => 0.74,
  );
  r.enemies = [];
  r.spawnIn = r.nextWave = r.nextElite = r.nextChest = r.need = 99999;
  const e = Object.assign(r.spawn(3), {
    x: 570,
    y: 240,
    v: 0,
    hp: 1e6,
    max: 1e6,
    cd: 999,
  });
  return { r, e, h: r.talent };
}
function step(r, n, x = 0, y = 0) {
  for (let i = 0; i < n; i++) r.stepGame(1 / 60, x, y);
}
test("Heróis • migração mantém as 16 taças, ignora IDs inválidos e isola teste", () => {
  const s = {
    ...fresh(),
    hero: 50,
    seals: null,
    suits: [1, 2],
    runs: 8,
    kills: 1000,
    lv: 12,
    elites: 3,
    forestWins: 1,
    duneWins: 1,
    towerWins: 1,
    iceWins: 1,
    soulWins: 1,
    duneElites: 7,
    best: 190,
    wins: 5,
    sinos: 31,
    cycles: 2,
  };
  const old = trophies(s);
  normalize(s);
  assert.equal(s.hero, 0);
  assert.deepEqual(s.seals, [0, 0, 0, 0, 0, 0, 0]);
  assert.equal(trophies(s).at(-1).earned, true);
  assert.deepEqual(old, trophies(s));
  for (let i = 1; i < heroes.length; i++) {
    assert.ok(!available(fresh(), i));
    assert.ok(available(fresh(), i, true));
    assert.ok(available(s, i));
  }
  const f = { ...fresh(), hero: 2 };
  normalize(f);
  assert.equal(f.hero, 0);
});
test("Improviso preserva os dois vizinhos, sorteios e banimentos", () => {
  const { r, h } = arena(0);
  r.offer();
  const old = [...r.offers];
  assert.ok(h.swap(r, 1));
  assert.equal(old[0], r.offers[0]);
  assert.equal(old[2], r.offers[2]);
  assert.ok(!old.some((o) => o.idx === r.offers[1].idx));
  assert.equal(r.build.rerolls, 3);
  assert.ok(!h.swap(r, 2));
  r.choose(1);
  assert.equal(h.earned, 1);
  const b = arena(0);
  b.r.offer();
  b.r.offers = [{ kind: "coins", idx: 700 }];
  b.r.build.banned = new Set(Array.from({ length: 1000 }, (_, i) => i));
  assert.ok(!b.h.swap(b.r, 0));
  assert.ok(!b.h.swapped);
});
test("Guarda • devolve uma vez, abre nas costas, preserva a carga se a arma interceptou", () => {
  const { r, e, h } = arena(1);
  h.dx = 1;
  h.dy = 0;
  const shot = () => r.shoot(e, -1, Math.PI, 90, 2);
  shot();
  shot();
  step(r, 46);
  assert.equal(h.defenses, 1);
  assert.ok(r.hp < 100);
  assert.ok(r.dealt.get(601) > 0);
  r.time = 7;
  assert.equal(h.block(r, { x: 539, y: 240 }), false);
  assert.equal(h.block(r, e, { source: { k: 8 } }), false);
  r.reaper = e;
  assert.equal(h.block(r, e), false);
  const w = arena(1, 13);
  w.h.dx = 1;
  w.h.dy = 0;
  w.r.sea.facing = 0;
  w.r.sea.charges = 1;
  w.r.shoot(w.e, -1, Math.PI, 90, 2);
  step(w.r, 23);
  assert.equal(w.h.defenses, 0);
  assert.equal(w.r.hp, 100);
});
test("Selo • completa em posição, perde a canalização ao sair e expira", () => {
  const { r, h } = arena(2);
  for (let i = 0; i < 3; i++) h.trigger(r);
  r.build.slots[0].cooldown = 2;
  h.step(r, 0.5);
  r.p.x += 19;
  h.step(r, 0.32);
  assert.equal(h.count, 0);
  r.p.x -= 19;
  h.step(r, 0.81);
  assert.ok(r.build.slots[0].cooldown < 2);
  assert.equal(h.count, 1);
  r.time = 8;
  for (let i = 0; i < 3; i++) h.trigger(r);
  r.time = 11;
  h.step(r, 0.2);
  assert.equal(h.count, 1);
  assert.ok(!h.seal);
});
test("Passo • conta deslocamento, sem teleporte, e uma flecha por carga", () => {
  const { r, h } = arena(3, 2);
  r.p.x += 23;
  step(r, 12);
  assert.equal(h.charge, 0);
  step(r, 50, 1);
  step(r, 50, -1);
  step(r, 80);
  assert.equal(h.hits, 1);
  assert.ok(r.dealt.get(603) > 0);
});
test("Domador • cinco coletas e um salto em cada forma sem duplicar XP", () => {
  for (let f = 0; f <= 6; f++) {
    const { r, h } = arena(4);
    r.build.slime = f;
    r.slime.x = r.p.x - 50;
    for (let i = 0; i < 5; i++)
      r.drops.push({ x: r.slime.x, y: r.slime.y, value: 1 });
    step(r, 3);
    assert.equal(h.charge, 5);
    step(r, 13, -1);
    step(r, 55);
    assert.equal(h.hits, 1);
    assert.equal(r.xp, 5);
    assert.ok(!h.jump);
    assert.equal(r.slime.form, f);
  }
});
test("Pacto rubro • teto por segundo e metade da vida, nada de cura recursiva ou excesso", () => {
  const { r, h, e } = arena(5);
  assert.equal(r.hp, 85);
  r.hp = 30;
  e.hp = 1;
  r.hit(e, 100);
  assert.equal(r.hp, 30.02);
  for (let i = 0; i < 100; i++) h.drain(r, 1000);
  assert.ok(r.hp <= 30.85001);
  r.time = 2;
  r.hp = 42.49;
  h.drain(r, 1000);
  assert.equal(r.hp, 42.5);
  r.time = 4;
  r.hp = 25;
  r.pacts.id = 0;
  h.drain(r, 1000);
  assert.equal(r.hp, 25);
});
test("Maestria • vitória da luta atual, repetição e troca de herói sem copiar selos", () => {
  for (let i = 0; i < heroes.length; i++) {
    const { r, h } = arena(i);
    h.win(r);
    assert.equal(h.earned, 0);
    r.build.slots[0].evolved = true;
    h.defenses = 3;
    h.bossHits = 3;
    r.build.slime = 1;
    h.win(r);
    assert.equal(h.earned, 4);
    h.win(r);
    assert.equal(h.bossHits, 0);
    assert.equal(r.save.seals.filter(Boolean).length, 1);
  }
});
test("Matriz • 161 pares, 161 evoluções e 168 fusões no combate", () => {
  const run = (r, k) => {
    step(r, 36);
    assert.equal(r.weapon, k);
    assert.ok(Number.isFinite(r.damage) && r.damage >= 0);
    assert.ok(r.build.slots.every((s) => Number.isFinite(s.cooldown)));
    assert.ok(
      Math.abs([...r.dealt.values()].reduce((a, b) => a + b, 0) - r.damage) <
        1e-6,
    );
  };
  for (let i = 0; i < heroes.length; i++) {
    weapons.forEach((_, k) => {
      const { r } = arena(i, k);
      run(r, k);
      r.build.slots[0].level = 8;
      r.build.passives[recipes[k]] = 1;
      r.offer(true);
      r.choose(0);
      assert.ok(r.build.slots[0].evolved);
      r.build.slots[0].cooldown = 0;
      run(r, k);
    });
    pairs.forEach(([a, b], j) => {
      const { r } = arena(i, a);
      r.build.slots = [a, b].map((k) => ({ ...slot(k), level: 8 }));
      r.build.offer(r, true, true);
      r.choose(r.offers.findIndex((o) => o.kind === "fusion" && o.id === j));
      assert.equal(r.build.slots[0].fusion, j);
      run(r, a);
    });
  }
});
test("Herdeiro • eco atrasado no ponto do ataque, acerto único por gesto", () => {
  const { r, e, h } = arena(6);
  assert.equal(available(r.save, 6), false);
  r.save.soulWins = 1;
  assert.equal(available(r.save, 6), true);
  const second = Object.assign(r.spawn(2), { x: 581, y: 240, hp: 900 });
  h.trigger(r, 0);
  r.p.x = 430;
  r.time = 0.6;
  h.step(r, 1 / 60);
  assert.equal(h.hits, 0);
  r.time = 0.66;
  h.step(r, 1 / 60);
  assert.equal(h.hits, 1);
  assert.ok(r.dealt.get(606) > 0);
  assert.ok(e.hp < 1e6 && second.hp < 900);
  h.step(r, 1 / 60);
  assert.equal(h.hits, 1);
  h.trigger(r, 0);
  assert.equal(h.echo.x, 540);
  r.clearArena();
  assert.ok(!h.echo);
});

test("Amaldiçoado • golpe da arma durante o rugido usa uma única drenagem e para na metade", () => {
  for (const blocked of [true, false]) {
    const { r, h, e } = arena(5);
    r.time = 30;
    r.lv = 5;
    r.fera.grant(r);
    r.hp = 0.49 * r.max;
    if (blocked) r.pacts.id = 0;
    Object.assign(e, { x: r.p.x + 90, y: r.p.y, hp: 1000 });
    Object.assign(r.spawn(0), { x: r.p.x + 25, y: r.p.y });
    assert.ok(r.fera.request(r));
    r.time += 0.38;
    r.fera.step(r);
    assert.equal(r.fera.lastClear, 1);
    assert.equal(r.pacts.drained, 0);
    assert.equal(h.drains.length, 0);
    assert.equal(h.healed, 0);
    r.hit(e, 100);
    assert.equal(h.drains.length, blocked ? 0 : 1);
    assert.ok(
      Math.abs(r.hp - r.max * (blocked ? 0.57 : 0.5)) < 1e-8,
      JSON.stringify([blocked, r.hp, r.max, h.drains, e.hp]),
    );
    r.hit(e, 100);
    assert.equal(h.drains.length, blocked ? 0 : 1);
  }
});
