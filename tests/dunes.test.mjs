import test from "node:test";
import assert from "node:assert/strict";
import { fresh, unlocked, weapons } from "../src/data.ts";
import {
  pairs,
  recipes,
  fusions,
  evolutions,
  enemies,
} from "../src/catalog.ts";
import { Run } from "../src/run.ts";
import { slot } from "../src/progression.ts";
import { curses } from "../src/pacts.ts";
import { officers } from "../src/tide.ts";
import { moves } from "../src/nauro.ts";
function run(id = 14, region = 2) {
  const r = new Run(id, fresh(), [], undefined, region);
  r.enemies = [];
  r.spawnIn = r.nextChest = r.nextWave = r.nextElite = 1111;
  r.need = 1e8;
  return r;
}
const tick = (r, n, x = 0, y = 0, fps = 60) => {
  for (let i = 0; i < n; i++) r.stepGame(1 / fps, x, y);
};
function duel() {
  const r = run();
  r.time = 540;
  r.waves(0);
  r.spawnIn = 999;
  r.inv = 0;
  r.cooldown = 100;
  return r;
}
function enemy(r, x = 32, y = 0, k = 0) {
  return Object.assign(r.spawn(k), {
    x: r.p.x + x,
    y: r.p.y + y,
    hp: 5000,
    max: 5000,
    cd: 1000,
    v: 0,
  });
}
function pact(r, id) {
  r.pacts.choices = [id];
  r.pacts.seal(r, id);
  assert.equal(r.pacts.id, id);
}
test("IDs preservados, mapa 3 e coleção", () => {
  const legacy = { wins: 4, forestWins: 2, seen: ["enemy:18"], coins: 457 };
  const save = Object.assign(fresh(), legacy);
  assert.equal(enemies[18], "Ceifador");
  assert.equal(weapons.length, 23);
  assert.equal(evolutions.length, recipes.length);
  assert.equal(fusions.length, pairs.length);
  assert.equal(curses.length, 8);
  assert(unlocked(save)[14]);
  assert.equal(unlocked(save)[13], false);
  const r = new Run(14, save, [], undefined, 2);
  assert(unlocked(save)[13]);
  assert.equal(save.coins, 457);
  for (const k of officers) {
    let e = r.spawn(k, true);
    e.hp = 1;
    r.hit(e, 100);
  }
  assert(unlocked(save)[12] && unlocked(save)[15]);
  assert.equal(save.duneElites, 7);
  assert(save.seen.includes("enemy:18") && save.seen.includes("enemy:30"));
});
for (const region of [0, 1, 2])
  test("Fusões em ambas as ordens • mapa " + region, () => {
    for (const [i, ids] of pairs.entries())
      for (const list of [ids, [...ids].reverse()]) {
        const r = run(list[0], region);
        r.inv = 30;
        r.build.slots = list.map((id) => ({ ...slot(id), level: 8 }));
        r.build.offer(r, true, true);
        r.choose(r.offers.findIndex((o) => o.kind === "fusion" && o.id === i));
        assert.equal(r.build.slots.length, 1);
        assert.equal(r.build.slots[0].fusion, i);
        for (let j = 0; j < 8; j++)
          enemy(r, 30 * Math.cos(0.785 * j), 30 * Math.sin(0.785 * j));
        tick(r, 145);
        assert(r.damage > 0, "fusion " + i);
        r.offer();
        assert(
          !r.offers.some((o) => o.kind === "weapon" && ids.includes(o.id)),
        );
      }
  });
test("Drenagem efetiva, teto móvel e descarte de excesso", () => {
  const r = run(12);
  r.hp = 50;
  const e = enemy(r);
  e.hp = 10;
  r.hit(e, 200);
  assert.equal(r.hp, 50.6);
  r.pacts.drain(r, 500);
  assert.equal(r.hp, 53);
  r.pacts.drain(r, 900);
  assert.equal(r.hp, 53);
  r.time += 1.01;
  r.hp = 100;
  r.pacts.drain(r, 100);
  r.hp = 90;
  r.pacts.drain(r, 100);
  assert.equal(r.hp, 93);
  const b = duel();
  b.hp = 40;
  b.encounter.pose = "jump";
  b.hit(b.boss, 1, true, { ...b.strike(), leech: true });
  assert.equal(b.hp, 40);
});
test("Mercado opcional, segunda seleção e incompatibilidades", () => {
  const r = run();
  r.time = 210;
  r.pacts.step(r);
  const old = r.pacts.choices;
  assert.equal(old.length, 2);
  r.pacts.decline();
  assert.equal(r.build.rerolls, 3);
  r.time = 390;
  r.pacts.step(r);
  assert(!r.pacts.choices.some((x) => old.includes(x)));
  r.build.blessings = [2, 6];
  assert(!r.pacts.legal(r, 0));
  assert(!r.pacts.legal(r, 3));
  r.time = 435;
  r.pacts.step(r);
  assert(!r.pacts.merchant);
});
test("Coração oco, fontes de cura, reviver e Ceifador", () => {
  const r = run();
  pact(r, 0);
  r.hp = 12;
  r.stats[7] = 100;
  tick(r, 60);
  assert.equal(r.hp, 12);
  assert.equal(r.max, 45);
  r.pacts.drain(r, 200);
  assert.equal(r.hp, 15.6);
  r.build.blessings = [9];
  r.hurt(999);
  assert(r.revived);
  r.time = 899.99;
  tick(r, 110);
  assert(!r.reaped && r.hp > 0);
});
test("Sol de Vidro, Dívida, Coroa, Moeda e Pavio", () => {
  const r = run();
  pact(r, 1);
  r.stats[6] = 90;
  r.hurt(1);
  assert.equal(r.hp, 50);
  const d = run();
  pact(d, 2);
  d.cooldown = 1;
  tick(d, 6);
  assert(Math.abs(d.cooldown - 0.6) < 1e-5);
  d.time = 5.1;
  enemy(d);
  tick(d, 108);
  assert.equal(d.damage, 0);
  const c = run();
  pact(c, 3);
  assert.equal(c.pacts.limit, 2);
  enemy(c);
  c.attack();
  assert.equal(c.sea.rays.length, 3);
  const g = run();
  g.coins = 75;
  g.save.coins = 570;
  pact(g, 4);
  g.coins += 150;
  g.pacts.step(g);
  assert.equal(g.pacts.bonus, 10);
  g.hurt(1);
  assert.equal(g.coins, 0);
  assert.equal(g.save.coins, 570);
  const s = run();
  pact(s, 6);
  for (let i = 0; i < 10; i++) s.pacts.pay(s);
  assert.equal(s.hp, 95);
  s.time = 2;
  s.hp = 2;
  s.pacts.pay(s);
  assert(s.pacts.resting);
  assert.equal(s.hp, 1);
});
test("Preço do Amanhã exige exatamente duas básicas e fecha os espaços", () => {
  const r = run();
  assert(!r.pacts.legal(r, 7));
  r.build.slots.push(slot(13));
  pact(r, 7);
  assert(r.build.slots.every((s) => s.evolved && s.level === 8));
  assert.equal(r.build.upgrades(true).length, 0);
  for (let i = 0; i < 50; i++) {
    r.offer();
    assert(!r.offers.some((o) => o.kind === "weapon"));
  }
});
test("Reflexão precede dano, consome carga e não reflete de novo", () => {
  const r = run(13),
    e = enemy(r, 85);
  r.shoot(e, -1, Math.PI, 480, 1);
  tick(r, 9);
  assert.equal(r.sea.charges, 0);
  assert.equal(r.hp, 100);
  assert(r.shots.some((b) => b.k === 2));
  r.shoot(e, -1, Math.PI, 480, 1);
  tick(r, 13);
  assert(r.hp < 100);
  const b = run(13);
  b.sea.shield = b.strike();
  assert(
    !b.sea.reflect(
      b,
      { x: 521, y: 240, weapon: b.strike() },
      { x: 513, y: 240 },
    ),
  );
  pact(b, 5);
  assert(
    b.sea.reflect(
      b,
      { x: 521, y: 240, weapon: b.strike() },
      { x: 513, y: 240 },
    ),
  );
  b.hurt(10, "laser");
  assert.equal(b.hp, 90);
  b.inv = 0;
  b.hurt(10, "area");
  assert.equal(b.hp, 60);
});
test("Laser com os mesmos pulsos a 30/60/120 Hz", () => {
  const values = [30, 60, 120].map((fps) => {
    const r = run();
    r.stats[5] = -50;
    const e = enemy(r, 54);
    r.attack();
    r.cooldown = 10;
    tick(r, fps, 0, 0, fps);
    return 5000 - e.hp;
  });
  assert(values[0] > 0);
  assert.equal(new Set(values).size, 1);
});
test("Três elites em ordem e baú lendário às 08:00", () => {
  const r = run();
  r.nextElite = 65;
  r.nextChest = 55;
  for (const [i, time] of [65, 160, 255, 350, 480].entries()) {
    r.time = time;
    r.waves(0);
    if (i < 3) assert.equal(r.enemies.at(-1).k, officers[i]);
  }
  assert(r.chests.at(-1).legendary);
});
test("Quatro fusões compartilhadas em um baú", () => {
  const r = run();
  r.build.slots = [12, 13, 14, 15].map((k) => ({ ...slot(k), level: 8 }));
  r.build.offer(r, true, true);
  assert.equal(r.offers.length, 4);
  r.choose(3);
  assert.equal(r.build.slots.length, 3);
  assert.equal(r.build.slots[2].fusion, 8);
});
test("Nauro interrompe padrões e entrega uma única vitória", () => {
  for (let id = 0; id < 8; id++) {
    const r = duel();
    r.encounter.start(r, id);
    tick(r, 4);
    r.boss.hp = 1400;
    tick(r, 2);
    assert.equal(r.encounter.pose, "transform");
    assert.equal(r.sea.marks.length, 0);
    tick(r, 120);
    assert.equal(r.encounter.pose, "special");
    r.boss.hp = 1;
    r.hit(r.boss, 1000);
    r.hit(r.boss, 1000);
    assert.equal(r.save.duneWins, 1);
    assert.equal(r.chests.length, 1);
    assert(!r.sea.marks.length);
    r.continueRun();
    tick(r, 150);
    assert(!r.encounter);
    assert.equal(r.mode, "play");
  }
});
// Reproduce fixed basic-speed routes in the arena without a shield or player attack.
for (const [id, name] of moves.entries())
  test("Esquiva • " + name, () => {
    for (const [x, y] of [
      [540, 240],
      [40, 77],
      [1040, 1400],
      [40, 1400],
      [1040, 77],
      [40, 650],
      [540, 77],
    ]) {
      let clear = false;
      for (let d = 0; d < 16 && !clear; d++) {
        const r = duel();
        Object.assign(r.p, { x, y });
        const loc = {
          x: x + (x < 540 ? 78 : -78),
          y: y + (y < 300 ? 38 : -38),
        };
        Object.assign(r.encounter, loc);
        Object.assign(r.boss, loc);
        if (id === 7) r.phase = 2;
        r.encounter.start(r, id);
        for (let j = 0; j < (id === 7 ? 390 : 156) && r.hp === 100; j++) {
          const a = (d * Math.PI) / 8;
          r.stepGame(1 / 60, Math.cos(a), Math.sin(a));
        }
        clear = r.hp === 100;
      }
      assert(clear, "sem rota em " + x + "," + y);
    }
  });

test("Última Luz • três sinos antes do primeiro feixe e núcleo exposto no final", () => {
  const r = duel(),
    bells = [];
  r.sound = (k) => {
    if (k === "bell") bells.push(r.time);
  };
  r.phase = 2;
  r.inv = 20;
  r.encounter.start(r, 7);
  tick(r, 80);
  assert.equal(bells.length, 3);
  assert(!r.sea.marks.some((m) => m.type === "beam" && m.live));
  tick(r, 20);
  assert(r.sea.marks.some((m) => m.type === "beam" && m.live));
  tick(r, 214);
  assert.equal(bells.length, 3);
  assert.equal(r.encounter.pose, "recover");
});
test("Banquete Rubro • cinco mordidas na multidão e cura só no retorno", () => {
  const r = run(12);
  r.hp = 50;
  r.build.slots[0].fusion = 10;
  const w = r.strike();
  const victims = Array.from({ length: 9 }, () => enemy(r, 25));
  const p = { x: r.p.x + 25, y: r.p.y };
  r.grid.set(Math.floor(p.x / 30) + Math.floor(p.y / 30) * 64, victims);
  r.shoot(p, 9, 0, 190, 0.72, undefined, w, 6, 5);
  const b = r.shots[0];
  assert(r.advance(b, 0.001));
  assert.equal(b.hits.size, 5);
  assert.equal(victims.filter((e) => e.hp < 5000).length, 5);
  assert.equal(r.hp, 50);
  for (let i = 0; i < 30 && r.advance(b, 1 / 60); i++) {}
  assert(r.hp > 50 && r.hp <= 53);
  assert.equal(b.hits.size, 5);
});
test("Vidro de memória • quebra única, sem dano em cadeia", () => {
  const r = run(),
    a = r.p,
    b = { x: a.x + 80, y: a.y };
  r.sea.glass(a, b);
  const glass = r.sea.marks[0];
  glass.age = 1;
  r.sea.shatter(r, a, b, r.strike());
  assert.equal(r.shots.length, 0);
  glass.age = 1.3;
  r.sea.shatter(r, a, b, r.strike());
  r.sea.shatter(r, a, b, r.strike());
  assert.equal(r.shots.length, 6);
  assert(r.shots.every((b) => b.weapon.secondary));
});

test("Siri de Lata trava o lado e belisca dentro do alcance anunciado", () => {
  const r = run();
  const crab = enemy(r, 34, 0, 1);
  crab.cd = 0;
  r.cooldown = 10;
  tick(r, 1);
  const m = r.sea.marks.find((m) => m.type === "pinch");
  assert(m);
  assert.equal(m.a.x, crab.x - 22);
  assert.equal(crab.face, -1);
  r.p.x = crab.x + 16;
  tick(r, 8);
  assert.equal(crab.face, -1);
  r.p.x = m.a.x;
  tick(r, 54);
  assert(r.hp < r.max);
});
