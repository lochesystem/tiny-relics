import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "../src/data.ts";
import { preference, rehearsal, liveLesson, hintFor } from "../src/guide.ts";
import { Run } from "../src/run.ts";
import { slot } from "../src/progression.ts";
import { breakdown } from "../src/score.ts";
test("Convite • progresso antigo, recusa, dados incompletos e tópicos persistentes", () => {
  const save = fresh();
  assert.equal(preference(save, null).mode, "ask");
  for (const key of ["runs", "wins", "sinos", "kills", "coins", "best"])
    assert.equal(preference({ ...save, [key]: 1 }, "?").mode, "off");
  const g = { v: 1, mode: "off", done: ["move"] };
  assert.deepEqual(preference(save, JSON.stringify(g)), g);
  assert.equal(preference(save, '{"v":2}').mode, "ask");
});
test("Dicas • ação, prioridade, recusa e alvo de carta real", () => {
  const r = new Run(0, fresh(), []),
    g = { v: 1, mode: "on", done: [] };
  assert.equal(liveLesson(r, g, "touch").key, "move");
  r.walk(1 / 60, 1, 0);
  assert.equal(r.time, 0);
  assert(r.p.x > 540);
  g.done.push("move");
  assert.equal(liveLesson(r, g, "pad").target, "mainWeapon");
  r.drops.push({ x: 1, y: 2, value: 3 });
  assert.equal(liveLesson(r, g, "pad").point, r.drops[0]);
  r.xp = 1;
  assert.equal(liveLesson(r, g, "pad").target, "exp");
  r.mode = "level";
  r.offers = [
    { kind: "coins", id: 0 },
    { kind: "passive", id: 0 },
  ];
  assert.equal(liveLesson(r, g, "touch"), undefined);
  assert.deepEqual([hintFor(r, g).key, hintFor(r, g).index], ["pair", 1]);
  g.done.push("pair");
  assert(!hintFor(r, g));
  g.mode = "off";
  r.mode = "play";
  assert(!liveLesson(r, g, "touch"));
});
test("Treino • caminhos alternativos isolados, baú normal e receita incompleta", () => {
  const save = fresh(),
    r = new Run(0, save, []),
    snapshot = JSON.stringify(r);
  const a = rehearsal(0, "evolution"),
    b = rehearsal(0, "fusion");
  for (let i = 0; i < 150; i++) {
    a.stepGame(1 / 60);
    b.stepGame(1 / 60);
  }
  assert(a.damage > 0 && b.damage > 0);
  assert.equal(JSON.stringify(r), snapshot);
  assert.equal(a.build.slots.length, 2);
  assert(a.build.slots[0].evolved);
  assert.equal(b.build.slots.length, 1);
  assert.equal(b.build.slots[0].fusion, 0);
  assert(!a.build.upgrades(true).some((o) => o.kind === "fusion"));
  r.build.slots = [slot(0), slot(1)];
  r.build.slots[0].level = 8;
  r.build.slots[1].level = 7;
  assert.deepEqual(r.build.upgrades(true), []);
  r.build.passives[0] = 1;
  r.build.slots[1].level++;
  assert.deepEqual(
    r.build.upgrades(false).map((o) => o.kind),
    ["evolution"],
  );
  assert.deepEqual(
    r.build.upgrades(true).map((o) => o.kind),
    ["fusion", "evolution"],
  );
  r.pacts.id = 3;
  assert.equal(r.pacts.limit, 2);
});
test("Dano • origem anterior à fusão, sobrevida, reflexo, slime e infinito", () => {
  const r = new Run(0, fresh(), []);
  const w = r.strike();
  r.build.slots[0].fusion = 0;
  for (const hit of [
    w,
    r.strike(),
    { ...w, sourceId: 301 },
    { ...w, sourceId: 500 },
  ]) {
    const e = r.spawn(0);
    e.hp = 3;
    r.hit(e, 10, false, hit);
    r.hit(e, 10, false, hit);
  }
  assert.equal(r.damage, 12);
  assert.equal(r.dealt.size, 4);
  r.startInfinite(1);
  const rows = breakdown(r.dealt, r.damage);
  assert.equal(
    rows.reduce((n, r) => n + r.amount, 0),
    r.damage,
  );
  assert.equal(
    rows.reduce((n, r) => n + r.share, 0),
    100,
  );
  assert.deepEqual(breakdown(new Map(), 0), []);
});
test("Dano • fontes de todas as prévias fecham com o total", () => {
  for (let k = 0; k < 23; k++) {
    const r = rehearsal(k);
    for (let i = 0; i < 180; i++) r.stepGame(1 / 60);
    const rows = breakdown(r.dealt, r.damage);
    assert.equal(
      rows.reduce((v, x) => v + x.amount, 0),
      r.damage,
    );
    assert(rows.every((x) => x.name !== "Outros"));
  }
});
