import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PNG } from "pngjs";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";
function stage(lv = 5, id = 2) {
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
import { frames } from "../src/eclipseFrames.ts";
import { poses, radius, impact, duration } from "../src/eclipse.ts";
import { flight, waveDuration } from "../src/forcePush.ts";
import { createHash } from "node:crypto";
const sounds = [
  "fechos",
  "folhas",
  "invocar",
  "iris",
  "ruptura",
  "impulso",
  "cristais",
];
for (const hz of [30, 60, 120])
  test(
    "Eclipse • contato, limites, trajetória e tempos a " + hz + " Hz",
    () => {
      const r = stage(),
        s = r.eclipse,
        p = { ...r.p },
        events = [];
      assert.equal(r.special, s);
      r.sound = (k) => events.push(k);
      const a = mob(r, radius),
        b = mob(r, -85),
        c = mob(r, 0, 85.01),
        d = mob(r, 0, -192),
        e = mob(r, 193),
        elite = mob(r, 12, 0, true, 7),
        boss = mob(r, -27, 0, false, 8);
      const health = [c, d, e, elite, boss].map((x) => x.hp);
      assert.ok(s.request(r));
      assert.equal(s.charges, 0);
      const start = r.time;
      for (let j = 0; j < 12; j++)
        assert.equal(s.frame(start + poses[j] / 1000), j);
      tick(r, Math.floor(hz * impact), hz);
      assert.ok(a.hp > 0 && b.hp > 0 && !s.wave);
      assert.equal(s.frame(r.time), 7);
      tick(r, 1, hz);
      assert.equal(s.frame(r.time), 8);
      assert.equal(s.lastClear, 2);
      assert.ok(!r.enemies.includes(a) && !r.enemies.includes(b));
      assert.equal(a.hp + b.hp + r.xp + r.kills + r.coins + r.drops.length, 0);
      assert.equal(s.spent, 1);
      assert.deepEqual(s.wave.origin, { x: p.x, y: p.y });
      tick(r, Math.floor(0.37 * hz), hz, 1, 0);
      assert.ok(r.p.x > p.x && s.wave && s.frame(r.time) === -1);
      const time = r.time,
        y = c.y;
      r.mode = "level";
      tick(r, hz, hz);
      check(r.time, time);
      check(c.y, y);
      r.mode = "play";
      tick(r, hz * 0.4, hz);
      assert.equal(s.lastPush, 2);
      check(c.y, p.y + 229.01);
      check(d.y, p.y - 336);
      check(e.x, p.x + 193);
      check(elite.x, p.x + 12);
      check(boss.x, p.x - 27);
      assert.deepEqual(
        [c, d, e, elite, boss].map((x) => x.hp),
        health,
      );
      assert.equal(s.cast, undefined);
      assert.equal(s.wave, undefined);
      assert.deepEqual(
        events.filter((x) => sounds.includes(x)),
        sounds,
      );
    },
  );
test("Eclipse • custo, desbloqueio e Selo Arcano durante a leitura", () => {
  const r = stage(4),
    s = r.eclipse;
  mob(r, -35);
  assert.equal(s.request(r), false);
  r.lv = 5;
  s.grant(r);
  r.talent.seal = { ...r.p, progress: 0.38, until: r.time + 2 };
  assert.ok(s.request(r));
  tick(r, 36);
  assert.equal(r.talent.seal, undefined);
  assert.equal(r.talent.count, 1);
  assert.equal(s.spent, 1);
  assert.equal(s.charges, 0);
  r.lv = 18;
  s.grant(r);
  tick(r, 56);
  mob(r, 32);
  assert.equal(s.request(r), false);
  r.time = s.readyAt;
  assert.ok(s.request(r));
  tick(r, 80);
  assert.equal(s.spent, 2);
  assert.equal(s.charges, 0);
  assert.equal(r.tralha.granted + r.aurora.granted, 0);
  const q = stage();
  q.time = 240;
  q.special.grant(q);
  assert.equal(q.special.granted, 2);
});
test("Eclipse • conserva a carga sem alvo e bloqueia chefes e transições", () => {
  const r = stage(),
    s = r.eclipse;
  assert.ok(!s.request(r));
  mob(r, 33, 0, true, 7);
  assert.ok(!s.request(r));
  const e = mob(r, 22);
  assert.ok(s.request(r));
  e.x += 260;
  tick(r, 45);
  assert.equal(s.charges, 1);
  assert.ok(!s.wave && !s.cast);
  r.time = 539;
  e.x -= 260;
  assert.ok(!s.request(r));
  r.time = 50;
  assert.ok(s.request(r));
  r.boss = { hp: 1 };
  s.step(r);
  assert.ok(!s.cast && !s.wave && e.hp > 0);
  assert.ok(!s.request(r));
  assert.equal(s.charges, 1);
});
test("Eclipse • posição no impacto, proteção seletiva e obstáculo", () => {
  const r = stage(),
    s = r.eclipse,
    p = { ...r.p };
  const e = mob(r, 100),
    behind = mob(r, -72);
  r.obstacles = [{ ...pt(r, -123), r: 8 }];
  assert.ok(s.request(r));
  assert.ok(s.intercept(r.time, { source: e, k: -1 }));
  assert.ok(!s.intercept(r.time, { source: e, k: -1, insignia: 2 }));
  assert.ok(!s.contact(r.time, mob(r, 55, 39, true, 7)));
  assert.ok(!s.contact(r.time + 0.88, e));
  tick(r, 34, 60, 1, 0);
  assert.equal(e.hp, 0);
  assert.ok(s.wave.origin.x > p.x + 20);
  tick(r, 60);
  check(behind.x, p.x - 123 + 8 + behind.r);
  assert.equal(s.lastPush, 1);
});
test("Eclipse • 12 células distintas por traje, canal alfa binário, margens e cronologia", () => {
  const pages = ["book", "hands", "eye", "shards", "veil", "sky"].map((k) =>
    PNG.sync.read(readFileSync("src/eclipse-" + k + ".png")),
  );
  assert.ok(duration >= impact + waveDuration + flight);
  assert.deepEqual(
    poses,
    [0, 50, 100, 160, 220, 290, 360, 440, 530, 580, 660, 760, 880],
  );
  for (const [idx, img] of pages.entries())
    assert.deepEqual(
      [img.width, img.height],
      [frames[idx][0] * 4, frames[idx][1] * 6],
    );
  for (const skin of [0, 1]) {
    const hashes = new Set();
    for (let i = 0; i < 12; i++) {
      let n = 0,
        hash = createHash("sha256");
      for (const [idx, img] of pages.entries()) {
        const [w, h, left, top] = frames[idx];
        for (let y = 0; y < h; y++) {
          const at =
            ((skin * 3 * h + Math.floor(i / 4) * h + y) * img.width +
              (i % 4) * w) *
            4;
          const row = img.data.subarray(at, at + w * 4);
          hash.update(row);
          for (let x = 0; x < w; x++) {
            if (!row[x * 4 + 3]) continue;
            if (
              row[x * 4 + 3] !== 255 ||
              x === 0 ||
              x === 191 ||
              y === 0 ||
              y === 191
            )
              assert.fail([skin, i, x, y].join("/"));
            n++;
          }
        }
      }
      assert.ok(n > 12);
      hashes.add(hash.digest("hex"));
    }
    assert.equal(hashes.size, 12);
  }
  for (const k of sounds)
    assert.ok(readFileSync("public/audio/" + k + ".mp3").length > 1000);
});
test("Eclipse • a troca de arena cancela a onda, mas conserva gastos e intervalo", () => {
  const r = stage(18),
    s = r.eclipse;
  mob(r, 30);
  mob(r, 135);
  assert.ok(s.request(r));
  tick(r, 40);
  const ready = s.readyAt;
  assert.ok(s.wave);
  r.clearArena();
  assert.equal(s.cast, undefined);
  assert.equal(s.wave, undefined);
  assert.equal(s.charges, 1);
  assert.equal(s.readyAt, ready);
  mob(r, 30);
  assert.equal(s.request(r), false);
  r.time = ready;
  assert.ok(s.request(r));
  tick(r, 20);
  r.summon();
  assert.equal(s.cast, undefined);
  assert.equal(s.wave, undefined);
  assert.equal(s.spent, 1);
  assert.equal(s.charges, 1);
});
