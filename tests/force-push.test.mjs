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

for (const hz of [20, 30, 60, 120])
  test(
    "Domador • 5 s líquidos, origem fixa e uma única onda a " + hz + " Hz",
    () => {
      const r = stage(5, 4),
        s = r.colo,
        events = [];
      r.sound = (k) => events.push(k);
      const victim = mob(r, 38),
        ring = mob(r, 0, 192),
        out = mob(r, -193),
        elite = mob(r, -26, 0, true, 7);
      r.drops.push(pt(r, 250));
      const hp = elite.hp;
      assert.equal(r.special, s);
      assert.ok(s.request(r));
      assert.ok(!s.request(r));
      tick(r, hz, hz);
      assert.equal(victim.hp, 0);
      assert.equal(s.lastClear, 1);
      assert.equal(s.lastPush, 1);
      assert.equal(elite.hp, hp);
      assert.equal(out.x, 347);
      assert.ok(ring.y > 932);
      assert.deepEqual([r.coins, r.xp, r.kills, r.drops.length], [0, 0, 0, 1]);
      check(s.remaining(r.time), 4.48);
      r.mode = "level";
      tick(r, hz, hz);
      check(s.remaining(r.time), 4.48);
      r.mode = "play";
      tick(r, hz, hz, 1, 0);
      assert.deepEqual(s.wave.origin, { x: 540, y: 740 });
      check(r.p.x, 624);
      tick(r, 4 * hz, hz);
      assert.equal(s.spent, 1);
      assert.ok(!s.cast);
      assert.deepEqual(
        events.filter((e) =>
          ["bolha", "estica", "palmas", "impulso", "gotas"].includes(e),
        ),
        ["bolha", "estica", "palmas", "impulso", "gotas"],
      );
    },
  );
test("Domador • contagem só após a transformação, saída e tiros rápidos", () => {
  const r = stage(5, 4),
    s = r.colo,
    e = mob(r, 49),
    elite = mob(r, -50, 0, true);
  assert.ok(s.request(r));
  assert.ok(s.contact(r.time, e));
  assert.ok(!s.contact(r.time, elite));
  for (const [ms, left, n] of [
    [319, 5, 4],
    [320, 5, 5],
    [480, 5, 7],
    [5079, 0.401, 7],
    [5080, 0.4, 7],
    [5479, 0.001, 7],
    [5480, 0, 8],
    [5640, 0, 10],
    [5840, 0, -1],
  ]) {
    r.time = 20 + ms / 1000;
    s.step(r);
    check(s.remaining(r.time), left);
    assert.equal(s.frame(r.time, false), n);
    assert.equal(s.contact(r.time, e), ms < 5480);
    if (ms === 480) {
      const shot = { ...pt(r, 100, -13), k: -1, source: e },
        from = pt(r, -100, -13);
      for (const delta of [
        { source: elite },
        { k: -3 },
        { source: { k: 8 } },
        { insignia: 0 },
        { source: undefined },
      ])
        assert.ok(!s.intercept(r, { ...shot, ...delta }, from));
      assert.ok(s.intercept(r, shot, from));
      assert.equal(s.blocked, 1);
      assert.ok(s.intercept(r, { ...shot, k: -2 }, from));
    }
  }
});
test("Domador • ameaça, recarga e cancelamento na entrada do ritual", () => {
  const r = stage(18, 4),
    s = r.colo;
  const e = mob(r, 52.01);
  assert.ok(!s.request(r));
  e.x -= 0.01;
  assert.ok(s.request(r));
  e.hp = 0;
  r.time += 0.33;
  s.step(r);
  assert.equal(s.charges, 2);
  r.time += 0.41;
  e.hp = 1;
  assert.ok(s.request(r));
  s.contact(r.time, e);
  e.hp = 0;
  r.time += 0.33;
  s.step(r);
  assert.equal(s.spent, 1);
  r.ritual = {};
  s.step(r);
  assert.ok(!s.wave && !s.cast && !s.contact(r.time, e));
  r.ritual = undefined;
  e.hp = 1;
  assert.ok(!s.request(r));
  r.time = 534.16;
  assert.ok(!s.request(r));
  r.time = 100;
  r.reaper = {};
  assert.ok(!s.request(r));
  r.reaper = undefined;
  r.boss = {};
  assert.ok(!s.request(r));
});
test("Domador • parede e desembarque limitado em canto ocupado", () => {
  const r = stage(5, 4),
    s = r.colo;
  r.obstacles.push({ ...pt(r, 17), r: 7 });
  const e = mob(r, 34);
  mob(r, -30);
  assert.ok(s.request(r));
  r.time += 0.32;
  s.step(r);
  assert.ok(e.hp > 0);
  assert.equal(s.lastClear, 1);
  const p = { ...r.p };
  mob(r, 0, 0, true).r = 60;
  r.time += 5.16;
  s.step(r);
  assert.deepEqual(r.p, p);
});
for (const hit of [true, false])
  test(
    "Domador • salto " +
      (hit ? "já resolvido" : "ainda no ar") +
      " e quinto cristal",
    () => {
      const r = stage(5, 4),
        s = r.colo,
        h = r.talent,
        e = mob(r, 40);
      Object.assign(r.slime, pt(r, -15));
      h.count = 1;
      h.volleys = [{ to: e, hit }];
      h.jump = pt(r, 14, -24);
      assert.ok(s.request(r));
      assert.equal(r.slime.x, 554);
      assert.equal(r.slime.y, 716);
      assert.ok(!h.jump && !h.volleys.length);
      assert.equal(h.count, +hit);
      assert.equal(h.charge, hit ? 0 : 5);
      h.charge = 5;
      tick(r, 180);
      assert.equal(h.charge, 5);
      assert.ok(!h.jump);
      mob(r, -65);
      tick(r, 175);
      assert.equal(h.count, +hit + 1);
    },
  );
test("Domador • as sete formas têm camadas completas e palmas compactadas", () => {
  for (const [name, w, h] of [
    ["back", 480, 2240],
    ["front", 480, 2240],
    ["warn", 648, 140],
    ["icon", 32, 32],
  ]) {
    const png = PNG.sync.read(readFileSync("src/colo-" + name + ".png"));
    assert.deepEqual([png.width, png.height], [w, h]);
  }
});

import { poses as wolfPoses } from "../src/fera.ts";
for (const hz of [20, 30, 60, 120])
  test("Fera • impulso único, fronteiras e abrigo a " + hz + " Hz", () => {
    const r = stage(5, 5),
      s = r.fera,
      sounds = [];
    r.sound = (id) => sounds.push(id);
    assert.equal(s, r.special);
    const dead = mob(r, 46),
      outside = mob(r, -46.01),
      edge = mob(r, 0, 192),
      far = mob(r, 0, -192.01),
      elite = mob(r, 0, 21, true, 7);
    const hp = elite.hp;
    assert.ok(s.request(r));
    assert.ok(!s.request(r));
    tick(r, Math.floor(hz * 0.37), hz);
    assert.equal(s.spent, 0);
    assert.ok(dead.hp > 0);
    tick(r, Math.ceil(0.4 * hz) - Math.floor(0.37 * hz), hz);
    assert.equal(s.spent, 1);
    assert.equal(s.lastClear, 1);
    assert.equal(dead.hp, 0);
    const origin = { ...s.wave.origin };
    r.mode = "level";
    const t = r.time;
    tick(r, hz, hz);
    check(r.time, t);
    r.mode = "play";
    tick(r, Math.floor(0.68 * hz), hz, 1, 0);
    assert.deepEqual(s.wave.origin, origin);
    assert.equal(s.lastPush, 2);
    assert.ok(outside.x < r.p.x - 150 && edge.y > 1000);
    check(far.y, 740 - 192.01);
    assert.equal(elite.hp, hp);
    tick(r, 6 * hz, hz);
    assert.ok(!s.cast && !s.wave);
    assert.equal(s.lastPush, 2);
    assert.deepEqual(
      sounds.filter((x) =>
        ["bainha", "folego", "uivo", "impulso", "fivela"].includes(x),
      ),
      ["bainha", "folego", "uivo", "impulso", "fivela"],
    );
  });
test("Fera • todos os marcos e inversão súbita sem trocar o chifre", () => {
  const r = stage(5, 5),
    s = r.fera;
  r.dir = 2;
  r.face = -1;
  const e = mob(r, 50);
  assert.ok(s.request(r));
  for (let i = 0; i < 12; i++) {
    r.time = 20 + wolfPoses[i] / 1000;
    r.face = -r.face;
    s.step(r);
    assert.equal(s.frame(r.time), i);
    assert.equal(s.cast.face, -1);
    assert.equal(s.contact(r.time, e), i < 9);
    assert.equal(s.frame(20 + (wolfPoses[i + 1] - 0.01) / 1000), i);
  }
  r.time = 26.74;
  s.step(r);
  assert.ok(!s.cast);
  assert.equal(s.frame(r.time), -1);
});
test("Fera • giro no impacto fixa o centro real e respeita parede e esquina", () => {
  const r = stage(5, 5),
    s = r.fera,
    e = mob(r, 44),
    q = mob(r, 0, 44),
    d = mob(r, -27);
  r.obstacles.push({ ...pt(r, 21), r: 6 }, { ...pt(r, 0, 20), r: 6 });
  assert.ok(s.request(r));
  r.p.x -= 1;
  r.time += 0.38;
  s.step(r);
  assert.equal(d.hp, 0);
  assert.ok(e.hp && q.hp);
  assert.deepEqual(s.wave.origin, { x: 539, y: 740 });
  assert.equal(s.lastClear, 1);
});
test("Fera • ameaça e cancelamento com ou sem contato", () => {
  for (const saved of [false, true]) {
    const r = stage(18, 5),
      s = r.fera,
      e = mob(r, 54.1);
    assert.ok(!s.request(r));
    e.x = r.p.x + 54;
    assert.ok(s.request(r));
    if (saved) assert.ok(s.contact(r.time, e));
    e.hp = 0;
    r.time += 0.38;
    s.step(r);
    assert.equal(s.spent, +saved);
    assert.equal(s.charges, 2 - Number(saved));
    assert.equal(!!s.wave, saved);
  }
});
test("Fera • projéteis comuns rápidos, perigo especial, elite, chefe e fim do abrigo", () => {
  const r = stage(5, 5),
    s = r.fera,
    e = mob(r, 18),
    boss = { k: 8 },
    elite = mob(r, -20, 0, true);
  assert.ok(s.request(r));
  assert.ok(!s.contact(r.time, elite));
  const shot = { ...pt(r, 77), source: e, k: -1 },
    from = pt(r, -70);
  for (const patch of [
    { source: elite },
    { source: boss },
    { source: undefined },
    { k: -3 },
    { insignia: 0 },
    { k: 0 },
  ])
    assert.ok(!s.intercept(r, { ...shot, ...patch }, from));
  assert.ok(!s.intercept(r, { ...shot, ...pt(r, 77, -30) }, pt(r, -70, -30)));
  for (const k of [-1, -2]) assert.ok(s.intercept(r, { ...shot, k }, from));
  r.time += 0.71;
  assert.ok(!s.intercept(r, shot, from));
  assert.equal(s.blocked, 2);
});
test("Fera • bloqueio antes do chefe, infinito, ritual, morte e Ceifador", () => {
  for (const patch of [
    { time: 538.72 },
    { infinite: { cycle: 0 }, time: 239 },
    { ritual: {} },
    { reaper: {} },
    { boss: {} },
    { hp: 0 },
  ]) {
    const r = stage(5, 5),
      s = r.fera;
    mob(r, 32);
    Object.assign(r, patch);
    assert.ok(!s.request(r));
    assert.equal(s.charges, 1);
  }
  for (const patch of [{ ritual: {} }, { hp: 0 }, { boss: {} }]) {
    const r = stage(5, 5),
      s = r.fera;
    mob(r, 32);
    assert.ok(s.request(r));
    r.time += 0.38;
    s.step(r);
    Object.assign(r, patch);
    s.step(r);
    assert.ok(!s.wave && !s.cast);
  }
});
test("Fera • duas cargas e trava de 30 segundos", () => {
  const r = stage(4, 5),
    s = r.fera;
  mob(r, 30);
  assert.equal(s.charges, 0);
  r.lv = 5;
  s.grant(r);
  assert.equal(s.charges, 1);
  assert.ok(s.request(r));
  r.time += 0.4;
  s.step(r);
  r.time += 6.5;
  s.step(r);
  r.lv = 18;
  s.grant(r);
  mob(r, 30);
  assert.equal(s.charges, 1);
  r.time = 49.99;
  assert.ok(!s.request(r));
  r.time = 50;
  assert.ok(s.request(r));
  r.time += 0.4;
  s.step(r);
  r.time = 260;
  s.step(r);
  assert.equal(s.charges, 0);
  assert.equal(s.spent, 2);
});
for (const fraction of [0.49, 0.5, 0.51])
  test(
    "Fera • eliminação sem cura, saque ou progresso a " + fraction * 100 + "%",
    () => {
      const r = stage(5, 5),
        s = r.fera;
      r.hp = r.max * fraction;
      const h = r.talent;
      const stats = () =>
        JSON.stringify([
          r.hp,
          h.healed,
          h.drains,
          h.impacts,
          r.save.seals,
          r.kills,
          r.xp,
          r.coins,
          r.chests,
          r.drops,
          r.damage,
          r.save.kills,
        ]);
      r.drops.push({ ...pt(r, 200), value: 1 });
      const before = stats();
      mob(r, 30);
      mob(r, -31);
      mob(r, 0, -40);
      mob(r, 0, 78);
      assert.ok(s.request(r));
      tick(r, 80);
      assert.equal(s.lastClear, 3);
      assert.equal(s.lastPush, 1);
      assert.equal(stats(), before);
    },
  );
test("Fera • 72 células por camada, 12 poses únicas e margem de dois pixels", () => {
  for (const layer of ["front", "back"]) {
    const { width, height, data } = PNG.sync.read(
      readFileSync("src/fera-" + layer + ".png"),
    );
    assert.deepEqual([width, height], [512, 2016]);
    for (let group = 0; group < 6; group++) {
      const unique = new Set();
      for (let n = 0; n < 12; n++) {
        const pixels = [];
        for (let y = 0; y < 112; y++)
          for (let x = 0; x < 128; x++) {
            const index =
              4 *
              ((group * 336 + Math.floor(n / 4) * 112 + y) * width +
                (n % 4) * 128 +
                x);
            if (!data[index + 3]) continue;
            assert.ok(x >= 2 && x <= 125 && y >= 2 && y <= 109);
            pixels.push(x, y, data[index], data[index + 1]);
          }
        if (layer === "back") assert.ok(pixels.length > 50);
        unique.add(pixels.join(","));
      }
      if (layer === "back") assert.equal(unique.size, 12);
    }
  }
});

for (const hz of [20, 30, 60, 120])
  test("Herdeiro • seis badaladas, exaustão e retomada a " + hz + " Hz", () => {
    const r = stage(18, 6),
      s = r.requiem,
      sounds = [];
    r.sound = (k) => sounds.push(k);
    const elite = mob(r, 75, 10, true, 3),
      hp = r.hp;
    mob(r, 34);
    assert.ok(s.request(r));
    assert.equal(s.charges, 1);
    assert.equal(s.request(r), false);
    tick(r, hz, hz);
    assert.equal(s.lastPush, 1);
    for (let i = 1; i <= 6; i++) {
      const target = mob(r, 370);
      tick(r, (i === 1 ? 4 : 5) * hz - 1, hz);
      assert.ok(r.enemies.includes(target));
      assert.equal(s.toll, i - 1);
      r.hurt(999, "area");
      assert.equal(r.hp, hp);
      tick(r, 1, hz);
      assert.equal(s.toll, i);
      assert.ok(!r.enemies.includes(target));
      assert.ok(r.enemies.includes(elite));
    }
    assert.deepEqual(
      sounds.filter((k) => k.startsWith("sino")),
      Array.from({ length: 6 }, (_, i) => "sino" + i),
    );
    assert.equal(sounds.filter((k) => k === "impulso").length, 1);
    assert.equal(s.cast, undefined);
    assert.equal(
      r.xp + r.drops.reduce((sum, d) => sum + d.value, 0),
      s.cleared,
    );
    assert.equal(r.kills, s.cleared);
    assert.equal(r.chests.length, 0);
    r.inv = 0;
    r.hurt(8);
    assert.ok(r.hp < hp);
    const e = mob(r, 35);
    const life = e.hp,
      x = r.p.x;
    tick(r, hz, hz, 1);
    assert.notEqual(r.p.x, x);
    r.hit(e, 5);
    assert.equal(e.hp, life);
    assert.equal(s.request(r), false);
    tick(r, 4 * hz, hz);
    assert.equal(s.exhausted(r.time), false);
    r.hit(e, 5);
    assert.ok(e.hp < life);
  });
test("Réquiem • pausa, carga e fronteira do chefe", () => {
  const r = stage(5, 6),
    s = r.requiem;
  assert.equal(s.request(r), false);
  mob(r, 40);
  r.time = 511;
  assert.equal(s.request(r), false);
  assert.equal(s.charges, 1);
  r.time = 20;
  assert.ok(s.request(r));
  r.mode = "level";
  tick(r, 320);
  assert.equal(s.toll, 0);
  assert.equal(r.time, 20);
  r.mode = "play";
  r.summon();
  assert.equal(s.cast, undefined);
  assert.equal(s.immortal(r.time), false);
});
test("Réquiem • saque comum, bônus e baús já existentes", () => {
  const r = stage(5, 6),
    s = r.requiem;
  r.cleared = true;
  r.time = 600;
  r.kills = 63;
  r.activeElement = 4;
  r.build.blessings.push(10);
  r.random = () => 0.01;
  const before = r.coins;
  const a = mob(r, 30),
    b = mob(r, 250, 40, false, 7),
    elite = mob(r, 40, 50, true, 7);
  const boxes = [
    { ...pt(r, 80), legendary: true },
    { ...pt(r, -90), legendary: false },
  ];
  r.chests = boxes.slice();
  assert.ok(s.request(r));
  r.time += 5;
  s.step(r);
  assert.equal(r.kills, 65);
  assert.equal(r.coins, before + 3);
  assert.deepEqual(r.drops, [
    { x: a.x, y: a.y, value: 1 },
    { x: b.x, y: b.y, value: 3 },
  ]);
  assert.equal(r.fields.filter((f) => f.kind === "fruit").length, 1);
  assert.equal(r.fields.filter((f) => f.kind === "flower").length, 2);
  assert.deepEqual(r.enemies, [elite]);
  assert.deepEqual(r.chests, boxes);
  r.time += 5;
  s.step(r);
  assert.equal(r.kills, 65);
  assert.equal(r.drops.length, 2);
});
test("Réquiem • preserva XP ao alcançar o limite de cristais", () => {
  const r = stage(5, 6),
    s = r.requiem;
  r.drops = Array.from({ length: 450 }, () => ({ ...r.p, value: 2 }));
  mob(r, 30);
  mob(r, 310, 0, false, 7);
  assert.ok(s.request(r));
  r.time += 5;
  s.step(r);
  assert.equal(r.drops.length, 450);
  assert.equal(
    r.drops.reduce((n, d) => n + d.value, 0),
    904,
  );
  assert.equal(r.chests.length, 0);
});

for (const hz of [20, 30, 60, 120])
  test("Pacto • seis segundos e punhos sem recompensa a " + hz + " Hz", () => {
    const r = stage(5, 5),
      s = r.fera,
      log = [];
    r.hp = r.max * 0.4;
    r.sound = (id) => log.push([id, r.time]);
    mob(r, 30);
    assert.ok(s.request(r));
    const at = (ms) => {
      r.time = 20 + ms / 1000;
      s.step(r);
    };
    at(380);
    check(s.remaining(r.time), 6);
    assert.deepEqual(
      log.filter(([id]) => ["uivo", "impulso"].includes(id)),
      [
        ["uivo", 20.38],
        ["impulso", 20.38],
      ],
    );
    at(1050);
    let e = mob(r, 135),
      next = mob(r, 137, 17),
      elite = mob(r, 129, 8, true, 7),
      far = mob(r, 137, -24),
      officer = mob(r, 135, 0, false, 8);
    const state = () => [
      r.hp,
      r.kills,
      r.coins,
      r.xp,
      r.talent.healed,
      r.drops.length,
      r.chests.length,
      elite.hp,
      officer.hp,
    ];
    const before = state();
    for (let i = 1; i <= hz * 0.75; i++) at(1050 + (i * 1000) / hz);
    assert.equal(e.hp + next.hp, 0);
    assert.ok(far.hp > 0);
    assert.equal(s.punches, 1);
    assert.equal(s.knocked, 2);
    assert.deepEqual(state(), before);
    at(6379);
    check(s.remaining(r.time), 0.001);
    at(6380);
    assert.equal(s.remaining(r.time), 0);
    assert.ok(!s.cast.hand && !s.cast.aiming);
    at(6740);
    assert.ok(!s.cast && !s.wave);
    assert.equal(log.filter(([id]) => id === "impulso").length, 1);
  });
test("Pacto • parede, alvo morto e entrada de chefe durante o voo", () => {
  const r = stage(5, 5),
    s = r.fera;
  mob(r, 26);
  s.request(r);
  const at = (age) => {
    r.time = 20 + age;
    s.step(r);
  };
  at(0.38);
  at(1.05);
  const e = mob(r, 120);
  r.obstacles.push({ ...pt(r, 50), r: 9 });
  at(1.1);
  assert.ok(!s.cast.aiming);
  r.obstacles = [];
  at(1.21);
  assert.ok(s.cast.aiming);
  e.hp = 0;
  at(1.4);
  assert.equal(s.punches, 0);
  const a = mob(r, 122);
  at(1.5);
  at(1.66);
  assert.ok(s.cast.hand);
  r.obstacles.push({ ...pt(r, 64), r: 10 });
  at(1.95);
  assert.ok(a.hp > 0);
  r.obstacles = [];
  at(2.3);
  at(2.46);
  assert.equal(s.punches, 2);
  r.boss = {};
  at(2.7);
  assert.ok(!s.cast && a.hp > 0);
});
test("Pacto • poses das duas roupas e separador entre queda e corrida", () => {
  const sheet = PNG.sync.read(readFileSync("src/pacto.png"));
  for (let i = 0; i < 192; i++) {
    if (i % 100 >= 92) continue;
    let count = 0;
    for (let y = 0; y < 100; y++)
      for (let x = 0; x < 100; x++)
        if (
          sheet.data[
            4 * ((Math.floor(i / 10) * 100 + y) * 1000 + (i % 10) * 100 + x) + 3
          ]
        )
          count++;
    if (i % 100 === 64) assert.equal(count, 0, "separador do GIF");
    else assert.ok(count > 100, "pose " + i);
  }
});
for (const variant of [0, 1])
  for (const motion of [true, false]) {
    test(
      "Pacto • " +
        (motion ? "32 poses com os pés fixos" : "24 poses da transformação") +
        " • traje " +
        variant,
      () => {
        const m = PNG.sync.read(
          readFileSync(
            "src/" + (motion ? "marcha" : "rito") + variant + ".png",
          ),
        );
        const w = motion ? 48 : 96,
          h = motion ? 64 : 96;
        assert.deepEqual([m.width, m.height], [w * 8, h * (motion ? 4 : 3)]);
        const count = motion ? 32 : 24,
          sequences = new Set();
        for (let i = 0; i < count; i++) {
          let low = 0,
            high = h,
            sequence = [];
          for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
              const p = m.data.readUInt32BE(
                4 * ((Math.floor(i / 8) * h + y) * m.width + (i % 8) * w + x),
              );
              if (!(p & 255)) continue;
              assert.equal(p & 255, 255);
              assert.ok(x > 0 && x < w - 1);
              low = Math.max(low, y);
              high = Math.min(high, y);
              sequence.push(x, y, p);
            }
          assert.equal(low, motion ? 59 : 79);
          if (motion) assert.equal(high, 15);
          sequences.add(sequence.join(","));
        }
        assert.equal(sequences.size, count);
      },
    );
  }
