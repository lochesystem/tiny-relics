import { test } from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";
import { poses } from "../src/tralha.ts";
import { PNG } from "pngjs";
import { readFileSync } from "node:fs";

function prepare(region = 0, level = 5) {
  const r = new Run(
    0,
    fresh(),
    [],
    () => {},
    region,
    () => 0.3131,
  );
  r.lv = level;
  r.enemies = [];
  r.time = 10;
  r.build.slots[0].cooldown = 200;
  r.nextWave = r.nextElite = r.nextChest = r.spawnIn = 1000;
  r.tralha.grant(r);
  return r;
}
const add = (r, x = 20, y = 0, elite = false, k = 0) =>
  Object.assign(r.spawn(k, elite), {
    x: r.p.x + x,
    y: r.p.y + y,
    stun: 2,
    v: 0,
  });
const at = (r, x, y = 0) => ({ x: r.p.x + x, y: r.p.y + y });
const fire = (r, e, d) => Object.assign(r.shoot(e, -1, 0, 0, 4), at(r, d));
const press = (r) => r.tralha.request(r);
function advance(r, n, fps = 60) {
  for (let i = 0; i < n; i++) r.stepGame(1 / fps);
}
const totals = (r) => [
  r.hp,
  r.kills,
  r.elites,
  r.damage,
  r.coins,
  r.xp,
  r.save.kills,
  r.save.coins,
  r.save.seals[0],
  r.talent.earned,
  r.talent.charge,
  r.talent.swapped,
  r.drops.length,
  r.chests.length,
  r.fields.length,
  r.build.slime,
  r.slime.form,
];
test("Preço, área inclusiva e ausência completa de recompensa", () => {
  const r = prepare(),
    s = r.tralha;
  r.kills = 23;
  r.hp = 47;
  r.slime.form = r.build.slime = 4;
  const one = add(r, 75),
    two = add(r, -76, 0, false, 3),
    out = add(r, 0, 77),
    elite = add(r, 0, 46, true, 7);
  r.target = two;
  const shots = [
    fire(r, one, 75),
    fire(r, two, 76),
    fire(r, out, 77),
    fire(r, elite, 32),
  ];
  const item = { ...at(r, 66), value: 3 };
  r.drops.push(item);
  r.chests.push(at(r, 65));
  const before = totals(r);
  assert.equal(press(r), true);
  assert.equal(s.charges, 0);
  assert.equal(s.spent, 0);
  advance(r, 7);
  assert.equal(s.frame(r.time), 2);
  assert.equal(r.enemies.length, 4);
  advance(r, 1);
  assert.equal(s.frame(r.time), 3);
  assert.equal(s.spent, 1);
  assert.equal(s.lastClear, 2);
  assert.deepEqual(r.enemies, [out, elite]);
  assert.deepEqual(r.shots, shots.slice(2));
  assert.equal(r.target, undefined);
  assert.deepEqual(totals(r), before);
  assert.equal(r.drops[0], item);
  for (const g of r.grid.values())
    assert.ok(g.every((e) => e !== one && e !== two));
  assert.equal(press(r), false);
});
for (const fps of [30, 60, 120])
  test("Movimento, contato único e quadro de impacto a " + fps + " Hz", () => {
    const r = prepare(),
      s = r.tralha;
    add(r, 20);
    add(r, 84);
    const behind = add(r, -72);
    assert.ok(press(r));
    const n = Math.ceil(0.12 * fps);
    for (let i = 0; i < n; i++) {
      assert.equal(s.spent, 0);
      r.stepGame(1 / fps, 1, 0);
    }
    assert.equal(s.spent, 1);
    assert.deepEqual(r.enemies, [behind]);
    assert.equal(s.cast.origin.x, r.p.x);
    const x = r.p.x,
      after = add(r, 25);
    for (let i = n; i < fps; i++) r.stepGame(1 / fps, 1, 0);
    assert.equal(s.cast, undefined);
    assert.equal(s.spent, 1);
    assert.ok(r.enemies.includes(after));
    assert.ok(r.p.x > x + 60);
  });
test("Um único passo que salta o contato ainda resolve uma vez", () => {
  const r = prepare();
  for (let j = 0; j < 175; j++) add(r, j % 65);
  press(r);
  r.stepGame(0.25);
  assert.equal(r.tralha.lastClear, 175);
  assert.equal(r.kills, 0);
  add(r);
  r.stepGame(0.25);
  assert.equal(r.enemies.length, 1);
});
test("Disparo amigo, mira removida e morte normal no mesmo instante", () => {
  const r = prepare(),
    e = add(r, 19);
  e.hp = 1;
  const good = r.shoot(r.p, 1, 0, 15, 3, e);
  r.talent.volleys.push({
    from: r.p,
    to: e,
    start: 10,
    duration: 1,
    hit: false,
    power: 10,
  });
  r.magic.marks.set(e.id, 2);
  r.build.slots[0].cooldown = 0.12;
  press(r);
  advance(r, 8);
  assert.equal(r.kills, 0);
  assert.equal(r.damage, 0);
  assert.equal(r.drops.length, 0);
  assert.equal(r.talent.volleys.length, 0);
  assert.equal(r.magic.marks.has(e.id), false);
  assert.equal(good.home, undefined);
  assert.ok(r.shots.includes(good));
  const survivor = add(r, 52);
  survivor.hp = 1;
  r.hit(survivor, 1, false, r.strike());
  assert.equal(r.kills, 1);
  assert.equal(r.drops.length, 1);
});
test("Sem alvo, retorno da reserva e proteção sem abuso", () => {
  const r = prepare(),
    s = r.tralha;
  assert.equal(press(r), false);
  assert.equal(r.toast, "Sem ameaça próxima");
  add(r, 10, 0, true, 7);
  assert.equal(press(r), false);
  const victim = add(r);
  press(r);
  victim.x += 100;
  advance(r, 8);
  assert.equal(s.charges, 1);
  assert.equal(s.cast, undefined);
  add(r);
  assert.equal(press(r), false);
  advance(r, 51);
  assert.ok(press(r));
});
test("Tiro sozinho, defesa imediata e gasto se a defesa já foi usada", () => {
  const r = prepare();
  const e = add(r, 95, 0, false, 3);
  fire(r, e, 3);
  assert.ok(press(r));
  advance(r, 8);
  assert.equal(r.hp, 100);
  assert.ok(r.inv <= 0);
  assert.equal(r.tralha.spent, 1);
  fire(r, e, 4);
  advance(r, 1);
  assert.equal(r.hp, 100);
  advance(r, 31);
  fire(r, e, 3);
  advance(r, 1);
  assert.ok(r.hp < 100);
});
test("Proteção vale até 649 ms, sem invulnerabilidade global, elite e área atravessam", () => {
  for (const kind of ["elite", "area", "bullet", "ordinary"]) {
    const r = prepare(),
      e = add(r, 2);
    e.stun = 0;
    e.cd = 10;
    const elite = add(r, 65, 0, true, 7);
    press(r);
    if (kind === "elite") {
      elite.x = r.p.x;
      elite.stun = 0;
      elite.cd = 10;
    }
    if (kind === "area")
      r.zones.push({ ...r.p, r: 22, ttl: 0.01, duration: 0.01 });
    if (kind === "bullet") fire(r, elite, 2);
    advance(r, 1);
    if (kind === "ordinary") {
      assert.equal(r.hp, 100);
      assert.ok(r.inv <= 0);
      assert.equal(r.tralha.contact(10.649, e), true);
      assert.equal(r.tralha.contact(10.65, e), false);
    } else assert.ok(r.hp < 100, kind);
  }
});
test("Níveis, escolha pendente, tempo parado, concessão única e intervalo", () => {
  const r = prepare(0, 4),
    s = r.tralha;
  add(r);
  r.xp = r.need;
  advance(r, 1);
  assert.equal(r.mode, "level");
  assert.equal(r.lv, 5);
  assert.equal(s.granted, 0);
  assert.equal(press(r), false);
  r.choose(0);
  assert.equal(s.granted, 1);
  const t = r.time;
  assert.ok(press(r));
  r.mode = "chest";
  advance(r, 80);
  assert.equal(r.time, t);
  assert.equal(s.spent, 0);
  r.mode = "play";
  advance(r, 8);
  r.lv = 18;
  advance(r, 60);
  assert.equal(s.granted, 2);
  add(r);
  r.time = t + 29.99;
  assert.equal(press(r), false);
  r.time = t + 30;
  assert.ok(press(r));
  advance(r, 8);
  r.time = 240;
  advance(r, 1);
  assert.equal(s.spent, 2);
  assert.equal(s.charges, 0);
  r.startInfinite();
  r.mode = "cycle";
  r.nextCycle(1);
  assert.equal(s.charges, 0);
  r.build.blessings.push(9);
  r.inv = 0;
  r.hurt(1000);
  assert.equal(r.revived, true);
  assert.equal(s.charges, 0);
});
test("Quatro minutos, nível 5 atrasado e concessão após o chefe", () => {
  const a = prepare();
  a.time = 240;
  a.tralha.grant(a);
  assert.equal(a.tralha.charges, 2);
  const r = prepare(0, 3);
  r.time = 253;
  r.lv = 5;
  r.tralha.grant(r);
  assert.equal(r.tralha.charges, 1);
  r.time = 282.99;
  r.tralha.grant(r);
  assert.equal(r.tralha.charges, 1);
  r.time = 283;
  r.tralha.grant(r);
  assert.equal(r.tralha.charges, 2);
  const q = prepare();
  q.summon();
  q.time = 541;
  q.tralha.grant(q);
  assert.equal(q.tralha.charges, 1);
  q.cleared = true;
  q.mode = "win";
  q.continueRun();
  q.tralha.grant(q);
  assert.equal(q.tralha.charges, 2);
});
test("Trocas de combate inesperadas aos 119 ms cancelam a proteção", () => {
  const r = prepare();
  add(r);
  press(r);
  r.stepGame(0.119);
  r.summon();
  assert.equal(r.tralha.cast, undefined);
  assert.equal(r.tralha.charges, 1);
  assert.equal(press(r), false);
  for (const time of [539.1, 899.1]) {
    const q = prepare();
    q.time = time;
    q.cleared = time > 800;
    add(q);
    assert.equal(press(q), false);
  }
  const z = prepare();
  z.startInfinite();
  z.time = z.infinite.cycle + 239.2;
  add(z);
  assert.equal(press(z), false);
});
for (const region of [0, 1, 2, 3, 4, 5, 6])
  test(
    "Chefe " + region + " • mesmo estado em 120 passos com ou sem comando",
    () => {
      const simulate = (use) => {
        let seed = 41;
        Math.random = () =>
          (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
        const r = prepare(region % 5);
        if (region < 5) r.summon();
        else r.arrive(region === 5);
        r.inv = 1;
        for (let i = 0; i < 120; i++) {
          if (use && i % 17 === 0) assert.equal(press(r), false);
          r.stepGame(1 / 60, 1, 0.07);
        }
        return JSON.stringify([
          r.time,
          r.hp,
          r.boss,
          r.reaper,
          r.ritual?.pose,
          r.encounter?.pose,
          r.p,
          r.tralha,
          r.shots,
          r.enemies,
          r.zones,
          r.inv,
          r.damage,
        ]);
      };
      const old = Math.random;
      try {
        assert.equal(simulate(true), simulate(false));
      } finally {
        Math.random = old;
      }
    },
  );
test("Habilidade exclusiva do Aventureiro", () => {
  for (let id = 1; id <= 6; id++) {
    const s = fresh();
    s.hero = id;
    const r = new Run(0, s, []);
    r.lv = 18;
    add(r);
    advance(r, 1);
    assert.equal(r.tralha.granted, 0);
    assert.equal(press(r), false);
  }
});
test("Atlas • pixels opacos, margens, poses e 12 tempos", () => {
  const combined = Array(12).fill("");
  for (const layer of ["back", "front", "flecks"]) {
    const im = PNG.sync.read(
      readFileSync(new URL("../src/tralha-" + layer + ".png", import.meta.url)),
    );
    assert.equal(im.width, 768);
    assert.equal(im.height, 576);
    for (let f = 0; f < 12; f++) {
      for (let y = 0; y < 192; y++)
        for (let x = 0; x < 192; x++) {
          const i =
            ((Math.floor(f / 4) * 192 + y) * 768 + (f % 4) * 192 + x) * 4;
          if (!im.data[i + 3]) continue;
          assert.equal(im.data[i + 3], 255);
          assert.ok(x >= 2 && x < 190 && y >= 2 && y < 190);
          if (layer !== "flecks")
            combined[f] += x + "," + y + "#" + im.data.readUInt32BE(i) + ";";
        }
    }
  }
  assert.equal(new Set(combined).size, 12);
  assert.ok(combined.every((s) => s.length));
  assert.equal(poses.length, 13);
  assert.equal(poses[3], 120);
  assert.equal(poses.at(-1), 940);
});
test("Tiros de elite e oficiais permanecem, inclusive nas Dunas, Geleira e Campanário", () => {
  for (let region = 0; region < 5; region++) {
    const r = prepare(region),
      protectedEnemy = add(r, 44, 0, true, 1),
      e = add(r, -60, 0, false, 1);
    const kept = fire(r, protectedEnemy, 52),
      outside = fire(r, e, 80);
    fire(r, e, 63);
    assert.ok(press(r));
    advance(r, 8);
    assert.deepEqual(r.enemies, [protectedEnemy]);
    assert.deepEqual(r.shots, [kept, outside]);
    assert.equal(r.tralha.lastClear, 1);
  }
});
test("Comando não cruza troca de cartas, baú, fim, morte ou menu de ciclo", () => {
  const r = prepare();
  add(r);
  for (const mode of [
    "level",
    "chest",
    "win",
    "loss",
    "escaped",
    "crowned",
    "cycle",
  ]) {
    r.mode = mode;
    assert.equal(press(r), false);
    assert.equal(r.tralha.charges, 1);
  }
  r.mode = "play";
  r.hp = 0;
  assert.equal(press(r), false);
});
test("Morte por elite antes do contato encerra o efeito, sem limpeza posterior", () => {
  const r = prepare();
  add(r);
  r.hp = 1;
  assert.ok(press(r));
  r.hurt(50, "touch");
  assert.equal(r.mode, "loss");
  assert.equal(r.tralha.cast, undefined);
  advance(r, 20);
  assert.equal(r.tralha.spent, 0);
  assert.equal(r.enemies.length, 1);
});
test("Dois comandos durante a animação consomem apenas a reserva inicial", () => {
  const r = prepare(0, 18);
  add(r);
  assert.equal(r.tralha.charges, 2);
  assert.ok(press(r));
  for (let i = 0; i < 55; i++) {
    assert.equal(press(r), false);
    advance(r, 1);
  }
  assert.equal(r.tralha.charges, 1);
  assert.equal(r.tralha.spent, 1);
});
test("A sequência tem início, impacto e fim exatos entre passos de simulação", () => {
  const r = prepare();
  add(r);
  press(r);
  for (let i = 0; i < 12; i++) {
    assert.equal(r.tralha.frame(10 + poses[i] / 1000), i);
    assert.equal(r.tralha.frame(10 + (poses[i + 1] - 0.05) / 1000), i);
  }
  assert.equal(r.tralha.frame(10.94), -1);
});
test("Talento, cura, XP e progresso permanecem no limiar de bônus por abates", () => {
  for (const kills of [3, 23, 63]) {
    const r = prepare();
    r.kills = kills;
    r.hp = 15;
    r.slime.form = r.build.slime = 4;
    r.talent.swapped = true;
    for (let i = 0; i < 12; i++) add(r, 34, 3 * i);
    const before = totals(r);
    press(r);
    advance(r, 9);
    assert.deepEqual(totals(r), before);
    assert.equal(r.build.slots[0].level, 1);
  }
});
