import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, weapons } from "../src/data.ts";
import { slot } from "../src/progression.ts";
import { Run, dist } from "../src/run.ts";
import { pairs } from "../src/catalog.ts";

function arena(id = 0) {
  const r = new Run(id, fresh(), []);
  r.enemies = [];
  r.inv = 200;
  r.spawnIn = r.nextChest = r.nextWave = r.nextElite = 999;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    Object.assign(r.spawn(0), {
      x: r.p.x + Math.cos(a) * 29,
      y: r.p.y + Math.sin(a) * 29,
      v: 0,
      cd: 500,
      hp: 20000,
      max: 20000,
    });
  }
  return r;
}
function tick(r, n) {
  for (let i = 0; i < n; i++) r.stepGame(1 / 60);
}
for (let id = 0; id < weapons.length; id++)
  test(
    weapons[id].name +
      ": base e evolução causam dano e respeitam a própria cadência",
    () => {
      for (const evolved of [false, true]) {
        const r = arena(id);
        const s = r.build.slots[0];
        if (evolved) {
          s.level = 8;
          s.evolved = true;
        }
        r.stepGame(1 / 60);
        assert(s.cooldown > 0);
        if (!evolved && id !== 3)
          assert.equal(s.cooldown, weapons[id].delay * (id === 19 ? 0.85 : 1));
        tick(r, 122);
        assert(r.damage > 0);
        assert(r.enemies.every((e) => Number.isFinite(e.hp)));
      }
    },
  );
pairs.forEach(([a, b], id) =>
  test("fusão " + id + " mantém ataque após consumir ingredientes", () => {
    const r = arena(b);
    r.build.slots = [a, b].map((k) => ({ ...slot(k), level: 8 }));
    r.build.offer(r, true, true);
    const i = r.offers.findIndex((o) => o.kind === "fusion" && o.id === id);
    assert(i >= 0);
    r.choose(i);
    assert.equal(r.build.slots.length, 1);
    assert.equal(r.build.slots[0].fusion, id);
    assert.equal(r.weapon, b);
    tick(r, 120);
    assert(r.damage > 0);
  }),
);
test("quatro armas simultâneas têm relógios separados e bônus de projéteis conservam o alcance", () => {
  const r = arena(0);
  r.build.slots = [0, 1, 2, 4].map(slot);
  r.build.passives[2] = 3;
  r.attack();
  assert.deepEqual(
    r.build.slots.map((s) => s.cooldown),
    [0.85, 0.96, 0.8, 2.1],
  );
  for (const shot of r.shots)
    assert(Math.abs(shot.v * shot.life - weapons[shot.k].range) < 0.00001);
  for (const s of r.build.slots) s.cooldown -= 0.82;
  r.attack();
  assert.equal(r.build.slots[2].cooldown, 0.8);
  assert(r.build.slots[0].cooldown < 0.04 && r.build.slots[3].cooldown > 1.2);
});
test("esgrimista e espelho acionam golpes separados no quinto ataque", () => {
  const r = arena(0);
  r.build.blessings.push(0);
  for (let i = 0; i < 5; i++) {
    r.cooldown = 0;
    r.attack();
  }
  assert.equal(r.fx.filter((f) => f.kind === "slash").length, 5);
  tick(r, 14);
  assert.equal(r.fx.filter((f) => f.kind === "slash").length, 7);
});
test("último suspiro funciona com vários disparos no mesmo quadro e não afeta o Ceifador", () => {
  const r = arena();
  r.build.blessings.push(9);
  r.inv = 0;
  r.hp = 1;
  for (let i = 0; i < 3; i++) r.shoot(r.p, -1, 0, 6, 2);
  r.stepGame(1 / 60);
  assert(r.revived && r.hp > 0);
  r.inv = 0;
  r.hurt(999);
  assert.equal(r.mode, "loss");
  const fatal = arena();
  fatal.build.blessings.push(9);
  fatal.time = 900;
  tick(fatal, 110);
  assert(!fatal.reaped && fatal.hp > 0);
  fatal.hp = 1;
  fatal.inv = 0;
  fatal.soulHit(45, "Colheita");
  tick(fatal, 1);
  assert(fatal.reaped && !fatal.revived);
});
test("morfose, coleta e seguidor em movimento", () => {
  const r = arena(5);
  r.time = 300;
  r.drops.push({ ...r.slime, value: 1 });
  r.stepGame(1 / 60);
  assert.equal(r.xp, 1);
  assert.equal(r.slime.form, 3);
  const x = r.slime.x;
  for (let i = 0; i < 60; i++) r.stepGame(1 / 60, 1, 0);
  assert(r.slime.x > x && dist(r.slime, r.p) < 48);
});
test("reação em cadeia, ricochetes e duplicação têm limites finitos", () => {
  const r = arena(11);
  r.build.blessings.push(0, 1, 8);
  r.build.slots = [11, 10, 6, 1].map((k) => ({
    ...slot(k),
    level: 8,
    evolved: true,
  }));
  r.stats[1] = 200;
  r.stats[10] = 45;
  r.inv = 1000;
  for (let i = 0; i < 720; i++) {
    r.stepGame(1 / 60);
    if (r.mode !== "play") r.choose(0);
    assert(r.shots.length <= 148);
    assert(r.fields.length <= 68);
    assert(r.fx.length <= 200);
    assert(r.shots.every((b) => Number.isFinite(b.x) && Number.isFinite(b.y)));
  }
  assert(r.damage > 0);
});
test("baú lendário de chefe é físico e permanece após a vitória", () => {
  const r = arena();
  r.time = 539.99;
  r.waves(0);
  assert(!r.boss);
  r.time = 540;
  r.waves(0);
  r.boss.hp = 1;
  r.hit(r.boss);
  assert(r.chests.some((c) => c.legendary));
  const pos = r.chests.find((c) => c.legendary);
  r.continueRun();
  tick(r, 114); // Resolve the defeat animation before normal chest pickup.
  assert(!r.encounter);
  Object.assign(r.p, pos);
  tick(r, 5);
  assert.equal(r.mode, "chest");
  assert(r.build.legendary);
  assert.equal(r.save.wins, 1);
});
