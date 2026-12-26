import { test } from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";

function duel(phase, move) {
  const r = new Run(0, fresh(), []);
  r.time = 900;
  r.save.sinos = 31;
  r.cleared = true;
  r.arrive();
  r.inv = 999;
  const z = r.ritual;
  z.phase = r.phase = phase;
  r.boss.hp = r.boss.max * [0, 1, 0.6, 0.25][phase];
  z.lastBell = 0;
  z.prepare(r, move);
  return {
    z,
    r,
    tick(n) {
      for (let i = 0; i < n; i++) z.step(r, 1 / 60);
    },
  };
}
test("Ceifador • coroa tem duas saídas opostas e duas ondas distintas", () => {
  const { r, z, tick } = duel(2, 1);
  assert.equal(r.boss.max, 24000);
  assert.equal(z.knives.length, 24);
  const first = z.knives.slice(0, 12);
  for (const k of first) assert.ok(Math.abs(Math.sin(k.angle - z.angle)) > 0.4);
  tick(38);
  assert.equal(r.shots.length, 0);
  tick(5);
  assert.equal(r.shots.length, 12);
  assert.ok(
    r.shots.every((b) => b.k === -1 && b.v === 142 && b.source === r.boss),
  );
  tick(24);
  assert.equal(r.shots.length, 24);
  z.clear(r);
  assert.ok(r.shots.every((b) => b.life === 0));
});
test("Ceifador • leque final em três salvas, interrompido ao quebrar a guarda", () => {
  const { r, z, tick } = duel(3, 6);
  assert.equal(z.knives.length, 24);
  tick(56);
  assert.equal(r.shots.length, 8);
  tick(17);
  assert.equal(r.shots.length, 16);
  z.target = { ...r.p };
  z.chime(r);
  tick(25);
  assert.equal(z.knives.length, 0);
  assert.equal(r.shots.length, 16);
  assert.ok(r.shots.every((b) => b.life === 0));
});
test("Ceifador • recolhe a foice, sinaliza o destino e reaparece do outro lado", () => {
  const { r, z, tick } = duel(2, 2);
  tick(42);
  const back = z.dangers.find((h) => h.kind === "return");
  tick(63);
  assert.equal(z.pose, "veil");
  assert.ok(Math.hypot(back.b.x - r.boss.x, back.b.y - r.boss.y) < 2);
  const { x, y } = z.goal;
  tick(11);
  assert.ok(Math.hypot(x - r.boss.x, y - r.boss.y) > 40);
  tick(3);
  assert.equal(r.boss.x, x);
  assert.equal(r.boss.y, y);
  tick(12);
  assert.equal(z.pose, "wind");
});
