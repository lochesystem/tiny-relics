import test from "node:test";
import assert from "node:assert/strict";
import { FieldLesson } from "../src/fieldLesson.ts";
test("Treino • espera o movimento e usa o combate, os cristais e os baús reais", () => {
  const f = new FieldLesson(() => {});
  const r = f.r;
  for (let n = 0; n < 600; n++) f.tick(1 / 60, 0, 0);
  assert.equal(f.step, 0);
  for (let i = 0; i < 11; i++) {
    assert.equal(f.step, i);
    if (i === 2) assert.equal(r.kills, 1);
    if (i === 3) assert.equal(r.lv, 2);
    if (i === 4) assert.equal(r.build.slots[1].id, 1);
    if (i === 6) assert.equal(r.stats[0], 18);
    if (i === 8) {
      assert(r.build.slots[0].evolved);
      assert.equal(r.build.slots.length, 2);
    }
    if (f.choice || f.demo) f.advance();
    else
      for (let t = 0; t < 180 && f.step === i; t++)
        f.tick(
          1 / 60,
          Math.sign(f.target.x - r.p.x),
          Math.sign(f.target.y - r.p.y),
        );
  }
  assert.equal(f.step, 11);
  assert.equal(r.build.slots.length, 1);
  assert.equal(r.build.slots[0].fusion, 0);
});
test("Treino • pular etapas mantém as duas receitas válidas", () => {
  const f = new FieldLesson(() => {});
  for (let i = 0; i < 11; i++) f.advance();
  assert.equal(f.r.build.slots[0].fusion, 0);
  assert.equal(f.r.save.coins, 0);
});
