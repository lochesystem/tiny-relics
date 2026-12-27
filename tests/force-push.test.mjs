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

import { poses as beats, duration as flightTime } from "../src/rasante.ts";
test("Rasante • varredura contínua, contato tangente, origem fixa no pouso e onda única", () => {
  for (const hz of [15, 30, 60, 120]) {
    const r = stage(5, 3),
      sound = [];
    r.sound = (k) => sound.push(k);
    const a = mob(r, 20),
      b = mob(r, 72, 16),
      end = mob(r, 112),
      back = mob(r, -40),
      side = mob(r, 77, -25),
      edge = mob(r, 112, 192),
      outside = mob(r, 112, 193),
      elite = mob(r, 111, 67, true, 7);
    const charge = (r.talent.charge = 75);
    assert.ok(r.special.request(r));
    assert.ok(!r.special.request(r));
    const update = (t) => {
      r.time = 20 + t;
      r.special.step(r);
    };
    for (let i = 1; i / hz < 0.42; i++) {
      update(i / hz);
      assert.ok(!r.special.wave);
    }
    update(0.42);
    check(r.special.wave.origin.x, 652);
    check(r.special.wave.origin.y, 740);
    assert.equal(r.rasante.lastClear, 3);
    for (const e of [a, b, end]) assert.ok(!r.enemies.includes(e));
    assert.equal(r.kills + r.coins + r.xp + r.drops.length, 0);
    assert.equal(r.talent.charge, charge);
    r.p.y += 83;
    for (let i = 1; i / hz < 0.66; i++) update(0.42 + i / hz);
    update(flightTime);
    assert.ok(back.x < 500 - 140 && side.y < 715 - 70 && edge.y >= 932 + 143);
    assert.equal(outside.y, 933);
    assert.equal(elite.y, 807);
    assert.equal(r.special.lastPush, 3);
    assert.equal(r.special.cast, undefined);
    assert.equal(r.special.spent, 1);
    assert.deepEqual(sound, ["assobio", "luva", "asas", "impulso"]);
  }
});
test("Rasante • saída bloqueada, chegada curta e elite entrando no voo", () => {
  const r = stage(5, 3);
  assert.equal(r.special.request(r), false);
  mob(r, 24);
  r.obstacles.push({ ...pt(r, 54), r: 9 });
  assert.equal(r.special.request(r), false);
  assert.equal(r.special.charges, 1);
  r.obstacles = [];
  assert.ok(r.special.request(r));
  r.obstacles = [{ ...pt(r, 39), r: 9 }];
  tick(r, 10);
  assert.equal(r.special.charges, 1);
  assert.equal(r.special.wave, undefined);
  r.obstacles = [];
  r.time++;
  assert.ok(r.special.request(r));
  r.time += 0.22;
  r.special.step(r);
  const blocker = mob(r, 32, 0, true, 7),
    behind = mob(r, 53);
  const stop = blocker.x - blocker.r - r.p.r;
  r.time += 0.21;
  r.special.step(r);
  check(r.p.x, stop);
  check(r.special.wave.origin.x, stop);
  assert.ok(behind.hp > 0);
});
test("Rasante • pausa, cancelamento, transições e tiros protegidos", () => {
  for (const target of ["ritual", "boss", "reaper", "encounter", "hp"]) {
    const r = stage(5, 3),
      e = mob(r, 20);
    assert.ok(r.special.request(r));
    tick(r, 17);
    assert.equal(r.rasante.frame(r.time), 5);
    const x = r.p.x;
    r.mode = "pause";
    tick(r, 80);
    assert.equal(r.p.x, x);
    assert.ok(r.rasante.intercept(r.time, { k: -1, source: e }));
    assert.ok(!r.rasante.intercept(r.time, { k: -1, source: { elite: true } }));
    assert.ok(!r.rasante.intercept(r.time, { k: -1, insignia: 0, source: e }));
    r.mode = "play";
    r[target] = target === "hp" ? 0 : {};
    r.special.step(r);
    assert.equal(r.special.cast, undefined);
    assert.ok(!r.special.wave);
    assert.ok(!r.special.request(r));
  }
  const r = stage(5, 3);
  mob(r, 15);
  r.time = 540 - flightTime;
  assert.ok(!r.special.request(r));
});
test("Rasante • direção diagonal, paredes, gelo e retomada sem impulso residual", () => {
  const r = stage(5, 3);
  mob(r, 12, 12);
  assert.ok(r.special.request(r, 1, 1));
  tick(r, 26, 60, -1, 0);
  check(r.p.x, 540 + 112 / Math.SQRT2);
  check(r.p.y, 740 + 112 / Math.SQRT2);
  assert.equal(r.talent.charge, 0);
  tick(r, 1, 60, -1, 0);
  assert.ok(r.p.x < 540 + 112 / Math.SQRT2);
  const ice = stage(5, 3);
  ice.region = 3;
  ice.p.x = 340;
  ice.p.y = 240;
  ice.walk(0.016, 1, 0);
  mob(ice, 12);
  assert.ok(ice.special.request(ice, 1, 0));
  tick(ice, 26);
  const xs = ice.p.x;
  tick(ice, 12);
  assert.equal(ice.p.x, xs);
  assert.equal(ice.snow.vx, 0);
  const b = stage(5, 3);
  b.p.x = 1010;
  mob(b, -32);
  assert.equal(b.special.request(b, 1, 0), false);
});
test("Rasante • economia da segunda carga, tempo, ameaça perdida e direção anterior", () => {
  const r = stage(4, 3);
  const e = mob(r, 12);
  assert.ok(!r.special.request(r));
  r.lv = 5;
  r.time = 250;
  r.special.grant(r);
  assert.equal(r.special.secondAt, 280);
  assert.ok(r.special.request(r));
  e.x += 300;
  tick(r, 11);
  assert.equal(r.special.charges, 1);
  assert.ok(!r.special.wave);
  r.time = 280;
  r.special.grant(r);
  assert.equal(r.special.charges, 2);
  mob(r, -30);
  r.talent.dx = -1;
  r.talent.dy = 0;
  assert.ok(r.special.request(r));
  tick(r, 68);
  check(r.p.x, 428);
  mob(r, -12);
  assert.ok(!r.special.request(r));
  r.time += 30;
  assert.ok(r.special.request(r));
  tick(r, 70);
  assert.equal(r.special.spent, 2);
  assert.equal(r.special.charges, 0);
});
test("Rasante • doze poses nas três vistas com margem, silhuetas e ritmo próprios", () => {
  const sheets = ["rasante", "rasante-grip", "rasante-down"].map((s) =>
    PNG.sync.read(readFileSync("src/" + s + ".png")),
  );
  assert.equal(beats.length, 13);
  for (const dir of [0, 1, 2]) {
    const seen = new Set();
    for (let n = 0; n < 12; n++) {
      let ink = "";
      for (let y = 0; y < 112; y++)
        for (let x = 0; x < 112; x++) {
          for (const image of sheets) {
            const row = image === sheets[2] ? 0 : dir;
            const i =
              4 *
              ((row * 336 + 112 * (n >> 2) + y) * image.width +
                (n % 4) * 112 +
                x);
            if (!image.data[i + 3]) continue;
            assert.ok(x > 0 && x < 111 && y > 0 && y < 111);
            ink += x + "," + y + "|";
          }
        }
      assert.ok(ink.length > 40);
      seen.add(ink);
    }
    assert.equal(seen.size, 12);
  }
});

test("Rasante • a passagem não abre baú nem atrai cristais, o slime continua coletando", () => {
  const r = stage(5, 3);
  mob(r, 16);
  const gem = { ...pt(r, 86), value: 3 };
  r.drops = [gem];
  r.chests = [pt(r, 56)];
  r.slime.x = r.p.x - 25;
  r.slime.y = r.p.y;
  r.special.request(r);
  tick(r, 14);
  assert.equal(r.mode, "play");
  assert.equal(r.coins, 0);
  assert.equal(r.xp, 0);
  assert.equal(r.chests.length, 1);
  assert.equal(gem.x, 626);
  r.drops.push({ x: r.slime.x, y: r.slime.y, value: 2 });
  tick(r, 1);
  assert.equal(r.xp, 2);
  assert.equal(r.drops.length, 1);
});
