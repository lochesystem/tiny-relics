import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PNG } from "pngjs";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";
import { poses, clearLength } from "../src/aurora.ts";
function stage(lv = 5, id = 1) {
  const save = fresh();
  save.hero = id;
  const r = new Run(
    0,
    save,
    [],
    () => {},
    0,
    () => 0.35,
  );
  r.enemies = [];
  r.time = 20;
  r.lv = lv;
  r.build.slots[0].cooldown = 1e4;
  r.need = r.spawnIn = r.nextWave = r.nextElite = r.nextChest = 1e5;
  r.special.grant(r);
  r.talent.dx = 1;
  r.talent.dy = 0;
  return r;
}
const pt = (r, x, y = 0) => ({ x: r.p.x + x, y: r.p.y + y });
const mob = (r, x, y = 0, elite = false, k = 0) =>
  Object.assign(r.spawn(k, elite), pt(r, x, y), { stun: 2, v: 0, cd: 9 });
const shot = (r, e, x, y = 0, v = 0) =>
  Object.assign(r.shoot(e, -1, Math.PI, v, 4), pt(r, x, y));
const cast = (r, x = 0, y = 0) => r.aurora.request(r, x, y);
const tick = (r, count, hz = 60, x = 0, y = 0) => {
  for (let i = 0; i < count; i++) r.stepGame(1 / hz, x, y);
};
const check = (a, b) =>
  assert.ok(Math.abs(a - b) < 1e-5, JSON.stringify({ a, b }));
for (const hz of [30, 60, 120]) {
  test("Aurora • varredura, alcance exato e retorno a " + hz + " Hz", () => {
    const r = stage(),
      s = r.aurora,
      cues = [];
    r.sound = (k) => cues.push(k);
    const a = mob(r, 12, -24),
      b = mob(r, 47, 3),
      c = mob(r, 96, -3),
      outside = mob(r, 97, 6),
      off = mob(r, 24, 24.1),
      behind = mob(r, -18),
      elite = mob(r, 54, -8, true, 7);
    const list = r.enemies.map((e) => [e.id, e.hp]),
      base = { ...r.p };
    const drop = { ...pt(r, -88), value: 1 };
    r.drops.push(drop);
    assert.ok(cast(r));
    assert.equal(s.charges, 0);
    tick(r, hz * 0.1, hz);
    assert.equal(s.swept, 0);
    tick(r, hz * 0.6, hz);
    assert.equal(s.swept, 3);
    assert.ok(a.y < base.y - 24 && b.y > base.y + 24 && c.y < base.y - 24);
    for (const e of [a, b, c])
      assert.ok(Math.abs(e.y - base.y) >= 24 + e.r - 1e-6);
    check(outside.y, base.y + 6);
    check(off.y, base.y + 24.1);
    check(behind.y, base.y);
    check(elite.y, base.y - 8);
    assert.deepEqual(r.p, base);
    assert.deepEqual(
      list,
      r.enemies.map((e) => [e.id, e.hp]),
    );
    assert.equal(r.coins + r.kills + r.xp, 0);
    assert.equal(r.drops[0], drop);
    tick(r, hz * 0.3, hz);
    assert.equal(s.cast, undefined);
    assert.deepEqual(
      cues.filter((k) =>
        ["ferrolho", "cravar", "encaixe", "frear", "fecho"].includes(k),
      ),
      ["ferrolho", "cravar", "encaixe", "frear", "fecho"],
    );
  });
  test(
    "Aurora • tiro veloz, insignia, elite e Guarda de retorno a " + hz + " Hz",
    () => {
      const r = stage(),
        e = mob(r, 107, 0, false, 3),
        elite = mob(r, 142, 0, true, 3);
      const aim = shot(r, e, 60, 0),
        outer = shot(r, e, 60, 25),
        gold = shot(r, elite, 60, 10),
        blue = shot(r, e, 60, -10);
      blue.insignia = 1;
      assert.ok(cast(r));
      tick(r, hz * 0.2, hz);
      aim.v = 180 * hz;
      tick(r, 1, hz);
      assert.equal(r.aurora.blocked, 1);
      assert.deepEqual(r.shots, [outer, gold, blue]);
      assert.equal(r.talent.ready, 0);
      assert.equal(r.talent.defenses, 0);
      shot(r, e, 7);
      tick(r, 1, hz);
      assert.equal(r.talent.ready, 0);
      tick(r, hz, hz);
      shot(r, e, 7);
      tick(r, 1, hz);
      assert.equal(r.talent.defenses, 1);
      check(r.talent.ready, r.time + 6);
    },
  );
}
test("Aurora • 47, 48 e 96 livres, raio do jogador, beira do mapa", () => {
  for (const n of [47, 48, 96]) {
    const r = stage();
    r.obstacles.push({ ...pt(r, n + 6 + 9), r: 9 });
    mob(r, 32);
    check(clearLength(r, r.p, 1, 0), n);
    assert.equal(cast(r), n >= 48);
    if (n < 48) {
      assert.equal(r.aurora.charges, 1);
      assert.equal(r.toast, "Sem passagem");
    } else check(r.aurora.cast.length, n);
  }
  const r = stage();
  r.p.x = 1000;
  mob(r, 20);
  assert.equal(cast(r), false);
});
test("Aurora • saída pelo lado oposto, duas paredes, diagonal sem atravessar obstáculos", () => {
  for (const sides of [1, 2]) {
    const r = stage(),
      e = mob(r, 40, 3);
    r.obstacles = [{ ...pt(r, 40, 22), r: 8 }];
    if (sides === 2) r.obstacles.push({ ...pt(r, 40, -22), r: 8 });
    assert.ok(cast(r));
    for (let i = 0; i < 48; i++) {
      r.stepGame(1 / 60);
      for (const b of r.obstacles)
        assert.ok(Math.hypot(e.x - b.x, e.y - b.y) >= e.r + b.r - 1e-7);
    }
    if (sides === 2) {
      check(e.y, r.p.y + 3);
      assert.equal(r.aurora.swept, 0);
    } else assert.ok(e.y < r.p.y - 24);
  }
  const r = stage(),
    e = mob(r, 35, 35),
    x = e.x,
    y = e.y;
  assert.ok(cast(r, 1, 1));
  tick(r, 44, 60, -1, 0);
  check(e.x + e.y, x + y);
  assert.ok(Math.abs(e.x - x) > 16);
  check(r.aurora.cast.dx, Math.SQRT1_2);
});
test("Aurora • contato traseiro, proteção de 800 ms, elite e área", () => {
  const r = stage(),
    e = mob(r, -5);
  assert.ok(cast(r));
  assert.ok(r.aurora.contact(r.time + 0.799, e));
  assert.equal(r.aurora.contact(r.time + 0.8, e), false);
  assert.equal(r.aurora.contact(r.time + 0.1, mob(r, 5, 0, true)), false);
  r.zones.push({ ...r.p, r: 22, ttl: 0.01, duration: 0.01 });
  tick(r, 1);
  assert.ok(r.hp < 100);
});
test("Aurora • um passo longo cobre a faixa inteira uma vez", () => {
  const r = stage(),
    targets = [10, 50, 90].map((x) => mob(r, x, 2));
  assert.ok(cast(r));
  r.time += 0.64;
  r.aurora.step(r);
  assert.equal(r.aurora.swept, 3);
  assert.ok(targets.every((e) => e.y > r.p.y + 24));
  r.time += 0.14;
  r.aurora.step(r);
  assert.equal(r.aurora.swept, 3);
});
test("Aurora • nenhuma ameaça, pausa e último rumo válido", () => {
  const r = stage();
  assert.equal(cast(r), false);
  mob(r, 50, 0, true, 7);
  assert.equal(cast(r), false);
  mob(r, 0, 46);
  assert.equal(cast(r), false);
  r.walk(0.02, 0, 1);
  r.walk(0.02, 0, 0);
  assert.ok(cast(r));
  r.mode = "level";
  const now = r.time;
  tick(r, 95);
  check(r.time, now);
  assert.equal(r.aurora.frame(now), 0);
});
test("Aurora • conceder somente ao Cavaleiro, duas cargas e 30 s de intervalo", () => {
  for (const id of [0, 2, 3, 4, 5, 6]) {
    const r = stage(18, id);
    mob(r, 18);
    assert.equal(cast(r), false);
    assert.equal(r.aurora.charges, 0);
  }
  const r = stage(4);
  mob(r, 44);
  assert.equal(cast(r), false);
  r.lv = 5;
  r.special.grant(r);
  assert.ok(cast(r));
  r.lv = 18;
  tick(r, 60);
  assert.equal(r.tralha.granted, 0);
  assert.equal(r.aurora.charges, 1);
  mob(r, 40);
  assert.equal(cast(r), false);
  r.time = 50;
  assert.ok(cast(r));
  r.time = 409;
  r.special.grant(r);
  assert.equal(r.aurora.charges, 0);
  const q = stage(4);
  q.time = 251;
  q.lv = 5;
  q.special.grant(q);
  assert.equal(q.aurora.charges, 1);
  q.time = 280.999;
  q.special.grant(q);
  assert.equal(q.aurora.charges, 1);
  q.time = 281;
  q.special.grant(q);
  assert.equal(q.aurora.charges, 2);
});
test("Aurora • Guardião, ritual, Ceifador, virada de ciclo e morte", () => {
  for (const flag of ["boss", "reaper", "ritual"]) {
    const r = stage();
    mob(r, 12);
    r[flag] = {};
    assert.equal(cast(r), false);
    assert.equal(r.aurora.charges, 1);
  }
  const r = stage();
  r.time = 539.05;
  mob(r, 28);
  assert.equal(cast(r), false);
  r.time = 20;
  assert.ok(cast(r));
  r.summon();
  assert.equal(r.aurora.cast, undefined);
  const l = stage();
  l.startInfinite();
  l.time = l.infinite.cycle + 239.1;
  mob(l, 22);
  assert.equal(cast(l), false);
  for (const revive of [true, false]) {
    const q = stage();
    mob(q, 14);
    cast(q);
    q.hp = 1;
    q.inv = 0;
    q.build.blessings = revive ? [9] : [];
    q.hurt(50, "area");
    assert.equal(q.revived, revive);
    assert.equal(q.aurora.cast, undefined);
    assert.equal(q.aurora.charges, 0);
  }
});
test("Aurora • atlas direcional alinhado, alpha binário, poses distintas", () => {
  assert.equal(poses.length, 13);
  const gate = PNG.sync.read(
    readFileSync(new URL("../src/aurora-gate.png", import.meta.url)),
  );
  const dust = PNG.sync.read(
    readFileSync(new URL("../src/aurora-dust.png", import.meta.url)),
  );
  for (const p of [gate, dust]) {
    assert.equal(p.width, 1024);
    assert.equal(p.height, p === gate ? 2304 : 384);
    for (let view = 0; view < (p === gate ? 16 : 8); view++) {
      const drawings = new Set();
      for (let i = 0; i < (p === gate ? 12 : 4); i++) {
        const cell = new PNG({ width: 128, height: 96 });
        PNG.bitblt(
          p,
          cell,
          p === gate ? ((i % 4) + 4 * (view >> 3)) * 128 : view * 128,
          p === gate ? ((view % 8) * 3 + (i >> 2)) * 96 : i * 96,
          128,
          96,
          0,
          0,
        );
        for (let j = 3; j < cell.data.length; j += 4) {
          const alpha = cell.data[j];
          if (!alpha) continue;
          const x = (j >> 2) % 128,
            y = Math.floor(j / 512);
          assert.ok(x > 0 && x < 127 && y > 0 && y < 95 && alpha === 255);
        }
        drawings.add(cell.data.toString("base64"));
      }
      if (p === gate) assert.equal(drawings.size, 12);
    }
  }
});
test("Aurora • inimigo cruza a frente entre dois passos e o escudo pessoal preserva a guarda", () => {
  const r = stage(),
    e = mob(r, 34, 6);
  assert.ok(cast(r));
  r.time += 0.26;
  r.aurora.step(r);
  assert.equal(r.aurora.swept, 0);
  e.x -= 4;
  r.time += 0.02;
  r.aurora.step(r);
  assert.equal(r.aurora.swept, 1);
  shot(r, e, 12);
  tick(r, 1);
  assert.equal(r.talent.defenses, 0);
  assert.equal(r.shots.length, 0);
});
test("Aurora • marco de quatro minutos, chefe, reabertura e ciclo infinito", () => {
  const r = stage();
  r.time = 239.99;
  r.aurora.grant(r);
  assert.equal(r.aurora.charges, 1);
  r.time = 240;
  r.boss = mob(r, 84, 0, false, 8);
  r.aurora.grant(r);
  assert.equal(r.aurora.charges, 1);
  r.boss = undefined;
  r.aurora.grant(r);
  assert.equal(r.aurora.charges, 2);
  mob(r, 25);
  cast(r);
  r.startInfinite();
  r.aurora.grant(r);
  assert.equal(r.aurora.charges, 1);
});
