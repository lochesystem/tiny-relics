import { test } from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/run.ts";
import { fresh, unlocked } from "../src/data.ts";
import { migrate, count } from "../src/ritual.ts";
const go = (r, n = 1) => {
  for (let i = 0; i < n; i++) r.stepGame(1 / 60);
};
function duel() {
  const r = new Run(0, fresh(), []);
  r.save.sinos = 31;
  r.cleared = true;
  r.time = 900;
  r.arrive();
  return r;
}
test("Sinos • migração idempotente com repetições, progresso parcial e arquivos antigos", () => {
  for (let [wins, forestWins, duneWins, mask] of [
    [0, 0, 0, 0],
    [8, 0, 0, 1],
    [4, 4, 0, 3],
    [3, 1, 1, 7],
    [0, 0, 1, 7],
  ]) {
    const s = { ...fresh(), v: 2, wins, forestWins, duneWins, coins: 120 };
    migrate(s);
    migrate(s);
    assert.equal(s.sinos, mask);
    assert.equal(s.coins, 120);
    assert.equal(s.iceWins, 0);
  }
});
test("Sinos • vitória persistida, repetição e quinta peça já habilita duelo", () => {
  const s = fresh();
  for (let i of [0, 0, 1, 2, 3, 4]) {
    const r = new Run(0, s, [], undefined, i);
    r.time = 540;
    r.summon();
    if (r.ritual) r.ritual.set("walk", 1);
    r.boss.hp = 1;
    r.hit(r.boss, 300);
    assert.equal(r.mode, "win");
    assert.equal(count(s), i + 1);
    assert.equal(r.dirty, true);
    const saved = JSON.parse(JSON.stringify(s));
    migrate(saved);
    assert.equal(saved.sinos, s.sinos);
    if (i === 4) {
      r.continueRun();
      r.time = 900;
      go(r);
      assert(r.ritual.duel);
    }
  }
  assert.equal(s.wins, 6);
  assert.equal(s.soulWins, 0);
});
test("Danos simultâneos, proteção, teto de maldição e PV mínimos", () => {
  for (const max of [2, 30, 60, 120])
    for (const power of [12, 18, 30, 45])
      for (const id of [-1, 1, 5]) {
        const r = duel();
        r.hp = r.max = max;
        r.pacts.id = id;
        go(r, 85);
        r.soulHit(12, "corpo");
        r.soulHit(power, "golpe");
        go(r);
        let hp = r.hp;
        assert(hp > 0 && hp < max && hp >= max * 0.3 - 1e-5);
        if (id === -1) assert.equal(hp, max - Math.ceil((max * power) / 100));
        r.soulHit(45, "golpe");
        go(r);
        assert.equal(r.hp, hp);
      }
});
test("Resgate é único, inclusive com Coração Oco, e preserva a capacidade de abrir", () => {
  const r = duel();
  r.pacts.id = 0;
  r.max = 60;
  r.hp = 1;
  r.build.blessings = [9];
  go(r, 88);
  r.soulHit(45, "Colheita");
  go(r);
  assert.equal(r.hp, 15);
  assert(!r.ritual.rescue && r.ritual.locked && !r.revived);
  assert.equal(r.inv, 2);
  r.inv = 0;
  r.soulHit(45, "Colheita");
  go(r);
  assert(r.reaped && !r.revived);
  assert.equal(r.cause, "Colheita");
});
test("Colheita • direção trava, esquiva abre guarda, vitória gravada antes da cena", () => {
  const r = duel(),
    z = r.ritual;
  go(r, 78);
  r.boss.hp = 1;
  r.hit(r.boss, 999);
  assert.equal(r.boss.hp, 1);
  for (let i = 0; i < 110 && !z.opened; i++) {
    const p = z.target;
    r.stepGame(
      1 / 60,
      z.timer < 0.48 ? 0 : p ? (p.x - r.p.x) / 8 : 0,
      z.timer < 0.48 ? 1 : p ? (p.y - r.p.y) / 8 : 0,
    );
  }
  assert(z.opened);
  assert.equal(r.hp, 100);
  r.hit(r.boss, 999);
  assert.equal(r.save.soulWins, 1);
  assert(unlocked(JSON.parse(JSON.stringify(r.save)))[20]);
  go(r, 230);
  assert.equal(r.mode, "crowned");
  assert.equal(r.save.soulWins, 1);
  const build = r.build;
  r.startInfinite(1);
  assert.equal(r.endlessTime, 0);
  assert.equal(r.build, build);
  go(r, 4);
  assert(!r.reaper && r.save.infinite[1] > 0);
  assert.equal(r.save.infinite[0], 0);
});
test("Infinito • visitante, pacto, atraso e troca de região sem duplicar chefe", () => {
  const r = new Run(0, fresh(), []);
  r.startInfinite();
  r.time = 120;
  go(r);
  assert(r.enemies.some((e) => e.elite && e.homeRegion === 3));
  r.time = 210;
  go(r);
  assert(r.pacts.merchant);
  r.time = 240;
  go(r);
  let e = r.boss;
  r.time = 310;
  go(r, 4);
  assert.equal(e, r.boss);
  e.hp = 1;
  r.hit(e, 200);
  go(r, 165);
  assert.equal(r.mode, "cycle");
  assert.equal(r.save.wins, 0);
  assert(unlocked(r.save)[22]);
  r.nextCycle(1);
  assert.equal(r.region, 1);
  assert.equal(r.max, 110);
});

test("Janela de fuga, imunidade, quinta peça e abertura a 30, 60 e 120 Hz", () => {
  function sample(rate) {
    const r = new Run(0, fresh(), [], undefined, 4);
    r.save.sinos = 15;
    r.summon();
    r.boss.hp = 1;
    r.ritual.set("walk", 1);
    r.hit(r.boss, 900);
    r.continueRun();
    r.inv = 0;
    r.time = 900;
    let frames = 0,
      ticks = 0,
      warning = 0,
      opened = 0,
      hit = 0,
      invEnd = 0;
    while (frames++ < rate * 5) {
      while (ticks < Math.floor((60 * frames) / rate)) {
        ticks++;
        const z = r.ritual,
          p = z?.target;
        if (z?.pose === "wind" && !warning) {
          warning = ticks;
          r.soulHit(18, "Lanterna");
        }
        const dodge = z?.timer <= 0.48;
        r.stepGame(
          1 / 60,
          p && !dodge ? (p.x - r.p.x) / 7 : 0,
          dodge ? 1 : p ? (p.y - r.p.y) / 7 : 0,
        );
        if (!hit && r.hp < 100) hit = ticks;
        if (hit && !invEnd && r.inv <= 0) invEnd = ticks;
        if (!opened && r.ritual.opened) opened = ticks;
      }
    }
    assert.equal(count(r.save), 5);
    assert(r.ritual.duel);
    assert(hit && warning && opened);
    assert(invEnd - hit >= 54);
    return [hit, warning, opened, invEnd, r.hp];
  }
  const ref = sample(60);
  assert.deepEqual(sample(30), ref);
  assert.deepEqual(sample(120), ref);
});
test("Não conceder vitória por acumular dano sem nunca atingir um sino", () => {
  const r = duel();
  r.inv = 200;
  r.boss.hp = 6;
  r.time = 900;
  r.bossBuffer = 0;
  go(r, 80);
  r.hit(r.boss, 500);
  assert.equal(r.boss.hp, 1);
  go(r, 100);
  assert(!r.ritual.opened);
  assert.equal(r.save.soulWins, 0);
});
test("Fases especiais têm início próprio e preservam a janela de dano", () => {
  const r = duel(),
    z = r.ritual;
  z.opened = true;
  z.set("open", 1);
  r.boss.hp = 2000;
  go(r, 30);
  assert.equal(z.phase, 1);
  assert(z.exposed);
  go(r, 112);
  assert.equal(z.phase, 3);
  assert.equal(z.move, 5);
  assert(z.target);
});
test("Recarga das armas e progresso do slime continuam após a chegada", () => {
  const r = new Run(20, fresh(), []);
  r.time = 899.99;
  r.build.morphed = true;
  r.build.slime = 3;
  r.cooldown = 2;
  r.hp = 48;
  r.shots.push({ k: -1, life: 80 });
  go(r);
  assert(r.reaper);
  assert.equal(r.build.slime, 3);
  assert(r.cooldown > 1.9);
  assert.equal(r.hp, 48);
  assert(!r.shots.length);
});
import { slot } from "../src/progression.ts";
import { pairs, recipes } from "../src/catalog.ts";
test("As nove fusões da expansão consomem as duas armas e têm impacto real", () => {
  for (let id = 15; id < 24; id++) {
    const [a, b] = pairs[id],
      r = new Run(a, fresh(), []);
    r.build.slots = [a, b].map((k) => ({ ...slot(k), level: 8 }));
    r.build.passives[recipes[a]] = 1;
    const all = r.build.upgrades(true);
    assert(all.some((o) => o.kind === "evolution" && o.id === a));
    const offer = all.find((o) => o.kind === "fusion" && o.id === id);
    assert(offer);
    r.offers = [offer];
    r.mode = "chest";
    r.build.choose(r, 0);
    assert.equal(r.build.slots.length, 1);
    assert.equal(r.build.slots[0].fusion, id);
    r.enemies = [];
    const e = r.spawn(0);
    Object.assign(e, { x: r.p.x + 42, y: r.p.y, hp: 10000, max: 10000, v: 0 });
    r.magic.cast(r, r.p, r.strike(), 0);
    for (let i = 0; i < 240; i++) r.magic.step(r, 1 / 60);
    assert(e.hp < 10000, "sem impacto " + id);
    assert.equal(r.magic.spells.length, 0);
  }
});
