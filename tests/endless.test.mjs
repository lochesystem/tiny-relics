import { test } from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";
function setup(hero = 0, infinite = true) {
  const r = new Run(
    0,
    { ...fresh(), hero },
    [],
    () => {},
    0,
    () => 0.35,
  );
  if (infinite) r.startInfinite();
  r.lv = 18;
  r.special.grant(r);
  r.p.y = 740;
  r.inv = 0;
  r.need = r.spawnIn = r.nextElite = r.nextWave = r.nextChest = 1e6;
  r.build.slots[0].cooldown = 1e5;
  return r;
}
function use(r) {
  const s = r.special;
  r.enemies = [];
  Object.assign(r.spawn(0), { x: r.p.x + 22, y: r.p.y, stun: 3, v: 0 });
  assert.ok(s.request(r, 1, 0));
  for (let i = 0; i < 120 && s.cast; i++) {
    r.time += 1 / 60;
    s.step(r);
  }
  assert.equal(s.cast?.origin !== undefined || !s.cast, true);
}
for (let hero = 0; hero < 7; hero++)
  test("Recarga infinita • herói " + hero, () => {
    const r = setup(hero),
      s = r.special;
    assert.equal(s.charges, 2);
    use(r);
    assert.equal(s.charges, 1);
    assert.equal(s.refillLabel(r), "");
    r.time = 40;
    s.step(r);
    use(r);
    assert.equal(s.spent, 2);
    assert.equal(s.charges, 0);
    r.time = 42;
    assert.equal(s.refillLabel(r), [1, 6].includes(hero) ? "04:58" : "04:59");
    r.time = 339;
    s.step(r);
    assert.equal(s.charges, 0);
    r.mode = "cycle";
    r.nextCycle(0);
    r.time = 342;
    s.step(r);
    assert.equal(s.charges, 1);
    r.time = 1500;
    s.step(r);
    assert.equal(s.charges, 1);
    r.infinite.cycle = r.time;
    use(r);
    assert.equal(s.spent, 3);
    r.time = 1802;
    s.step(r);
    assert.equal(s.charges, 1);
    r.infinite.cycle = r.time;
    use(r);
    r.time = 1804;
    assert.equal(s.refillLabel(r), [1, 6].includes(hero) ? "07:58" : "07:59");
    r.time = 2281;
    s.step(r);
    assert.equal(s.charges, 0);
    r.time = 2284;
    s.step(r);
    assert.equal(s.charges, 1);
  });
test("Campanha não recarrega e a continuação inicia um novo relógio", () => {
  const r = setup(1, false);
  use(r);
  r.time = 40;
  use(r);
  r.time = 1050;
  r.special.step(r);
  assert.equal(r.special.charges, 0);
  r.startInfinite(1);
  assert.equal(r.special.refillLabel(r), "05:00");
  r.mode = "cycle";
  r.stepGame(60);
  assert.equal(r.special.refillLabel(r), "05:00");
  r.nextCycle(0);
  r.time += 300;
  r.summon();
  r.special.step(r);
  assert.equal(r.special.charges, 1);
  assert.equal(r.special.request(r), false);
  assert.equal(r.special.locked(r), true);
  assert.equal(r.endlessTier, 0);
});
test("Uso cancelado não inicia recarga", () => {
  const r = setup();
  use(r);
  r.time = 40;
  r.enemies = [];
  assert.equal(r.special.request(r), false);
  Object.assign(r.spawn(0), { x: r.p.x + 20, y: r.p.y });
  assert.ok(r.special.request(r));
  r.enemies = [];
  r.time += 0.2;
  r.special.step(r);
  assert.equal(r.special.charges, 1);
  assert.equal(r.special.refillLabel(r), "");
});
test("30:00 e 35:00 • preserva a fração de vida e escala novos inimigos e dano", () => {
  const r = setup();
  r.time = 1799.99;
  r.infinite.cycle = 1790;
  const e = r.spawn(0),
    a = r.spawn(1, true),
    h = e.max,
    l = a.max;
  e.hp /= 2;
  r.stepGame(0.01);
  assert.equal(e.max, h * 2);
  assert.equal(e.hp, h);
  assert.equal(a.max, l * 2);
  assert.equal(r.spawn(0).max, h * 2);
  r.time = 2099.99;
  r.infinite.cycle = 2090;
  r.stepGame(0.01);
  assert.equal(e.max, Math.round(h * 2.5));
  assert.equal(e.hp, e.max / 2);
  for (const kind of ["area", "touch", "bullet"]) {
    for (const [time, m] of [
      [1799, 1],
      [1800, 1.5],
      [2100, 1.75],
      [3600, 3],
    ]) {
      const q = setup();
      q.time = time;
      const hp = q.hp;
      q.hurt(10, kind);
      assert.equal(hp - q.hp, Math.ceil(10 * m * (1 + 540 / 2100)));
    }
  }
});
test("Chefes e Ceifador • escala de vida e limite de dano", () => {
  const r = setup();
  r.time = 1800;
  r.summon();
  assert.equal(r.boss.max, Math.round(1.25 * r.realm.hp));
  r.arrive(true);
  assert.equal(r.boss.max, 9000);
  r.inv = 0;
  r.hurt(100, "laser");
  assert.equal(r.hp, r.max - Math.floor(r.max * 0.7));
});
test("A recarga em andamento mantém o prazo e as novas levam 480 s a partir de 30:00", () => {
  const r = setup(1),
    s = r.special;
  use(r);
  r.time = r.infinite.cycle = 1600;
  use(r);
  r.time = 1800;
  s.step(r);
  assert.equal(s.refillLabel(r), "01:40");
  r.time = 1899.99;
  s.step(r);
  assert.equal(s.charges, 0);
  r.time = r.infinite.cycle = 1900;
  s.step(r);
  assert.equal(s.charges, 1);
  use(r);
  r.time = 2379.99;
  s.step(r);
  assert.equal(s.charges, 0);
  r.time = 2380;
  s.step(r);
  assert.equal(s.charges, 1);
  const q = setup(1);
  use(q);
  q.time = q.infinite.cycle = 1800;
  use(q);
  q.time = 1801;
  assert.equal(q.special.refillLabel(q), "07:59");
});
