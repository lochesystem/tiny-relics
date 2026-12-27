import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PNG } from "pngjs";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";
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
  r.p.y = 740;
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
const tick = (r, count, hz = 60, x = 0, y = 0) => {
  for (let i = 0; i < count; i++) r.stepGame(1 / hz, x, y);
};
const check = (a, b) =>
  assert.ok(Math.abs(a - b) < 1e-5, JSON.stringify({ a, b }));
import { ForcePush, waveRadius } from "../src/forcePush.ts";
for (const id of [0, 1]) {
  const name = id ? "Cavaleiro" : "Aventureiro";
  for (const hz of [30, 60, 120])
    test(name + " • centro, limite e magnitude a " + hz + " Hz", () => {
      const r = stage(5, id),
        s = r.special,
        p = { ...r.p };
      const dead = mob(r, id ? 96 : 76),
        ring = [mob(r, -191), mob(r, 192), mob(r, 0, 100), mob(r, 0, -125)],
        out = mob(r, 0, 193),
        elite = mob(r, 30, 2, true, 7);
      const hp = ring.map((e) => e.hp);
      assert.ok(s.request(r, 1, 0));
      tick(r, Math.round(hz * 0.4), hz);
      if (!id) assert.equal(dead.hp, 0);
      assert.equal(s.lastPush, id ? 0 : 1);
      const origin = { ...s.wave.origin };
      assert.deepEqual(origin, { x: p.x, y: p.y });
      r.mode = "level";
      const before = r.time;
      tick(r, hz, hz);
      check(r.time, before);
      r.mode = "play";
      tick(r, Math.round(hz * 0.2), hz, 1, 0);
      assert.ok(r.p.x > p.x);
      assert.deepEqual(s.wave.origin, origin);
      tick(r, hz * 0.5, hz);
      assert.equal(s.lastPush, 4);
      assert.equal(dead.hp, 0);
      assert.equal(s.wave, undefined);
      assert.equal(r.kills + r.coins + r.xp + r.drops.length, 0);
      assert.deepEqual(
        ring.map((e) => e.hp),
        hp,
      );
      check(ring[0].x, p.x - 335);
      check(ring[1].x, p.x + 336);
      check(ring[2].y, p.y + 244);
      check(ring[3].y, p.y - 269);
      check(out.y, p.y + 193);
      check(elite.x, p.x + 30);
    });
  test(
    name + " • carga só com ameaça externa e cancelamento ao começar chefe",
    () => {
      const r = stage(5, id),
        s = r.special;
      mob(r, -193);
      assert.ok(!s.request(r, 1, 0));
      const e = mob(r, 0, 180);
      assert.ok(s.request(r, 1, 0));
      tick(r, 21);
      assert.ok(s.wave);
      r.boss = { hp: 1 };
      s.step(r);
      assert.ok(!s.wave && !s.cast);
      check(e.y, r.p.y + 180);
    },
  );
  test(name + " • obstáculo interrompe o voo", () => {
    const r = stage(5, id),
      e = mob(r, -98);
    r.obstacles.push({ ...pt(r, -148), r: 8 });
    assert.ok(r.special.request(r, 1, 0));
    tick(r, 62);
    check(e.x, r.p.x - 148 + 8 + e.r);
    assert.equal(r.special.lastPush, 1);
  });
}
test("Frente móvel • cruza entre dois passos, ignora quem nasce atrás e não repete", () => {
  const r = stage(),
    wave = new ForcePush(r.p, r.time),
    e = mob(r, 110);
  r.time += 0.24;
  wave.step(r, () => false);
  e.x = r.p.x + 98;
  const late = mob(r, -80);
  r.time += 0.03;
  wave.step(r, () => false);
  assert.equal(wave.hits, 1);
  r.time += 0.2;
  wave.step(r, () => false);
  check(late.x, r.p.x - 80);
  check(e.x, r.p.x + 242);
  assert.equal(wave.hits, 1);
});
test("Atlas da onda • 12 fases, sem cortes, centro livre e frente sincronizada", () => {
  const img = PNG.sync.read(readFileSync("src/force-wave.png"));
  assert.equal(img.width, 416 * 4);
  assert.equal(img.height, 416 * 3);
  for (let i = 0; i < 12; i++) {
    let reach = 0;
    for (let y = 0; y < 416; y++)
      for (let x = 0; x < 416; x++) {
        const j = (Math.floor(i / 4) * 416 + y) * img.width + (i % 4) * 416 + x;
        if (img.data[j * 4 + 3]) {
          assert.ok(x && y && x < 415 && y < 415);
          reach = Math.max(reach, Math.hypot(x - 208, y - 208));
        } else continue;
        assert.ok(Math.hypot(x - 208, y - 208) > 3);
      }
    assert.ok(Math.abs(reach - ((i + 1) * waveRadius) / 12) < 16);
  }
});
