import { test } from "node:test";
import assert from "node:assert/strict";
import { profileKey, seedProfile, testProfile } from "../src/validation.ts";
import { Run } from "../src/run.ts";
import { unlocked } from "../src/data.ts";
test("Perfis de validação exigem flag e preservam as chaves reais", () => {
  assert.equal(testProfile(""), null);
  assert.equal(testProfile("?teste=outro"), null);
  assert.equal(testProfile("", true), "mapas");
  assert.equal(testProfile("?teste=ceifador"), "ceifador");
  assert.equal(testProfile("?teste=mapas"), "mapas");
  assert.equal(
    new Set([
      profileKey("mapas"),
      profileKey("ceifador"),
      "twin.tiny.v1",
      "twin.tiny.dunes.preview",
    ]).size,
    4,
  );
});
test("Mapas sem sinos • Vésper antes das Ruínas concede apenas o quinto sino", () => {
  const s = seedProfile("mapas");
  assert.equal(s.sinos, 0);
  const r = new Run(16, s, [], undefined, 4);
  r.time = 540;
  r.summon();
  r.ritual.set("walk", 1);
  r.boss.hp = 1;
  r.hit(r.boss, 300);
  assert.equal(s.sinos, 16);
  assert.equal(s.soulWins, 0);
  r.continueRun();
  r.arrive();
  assert.equal(r.ritual.duel, false);
});
test("Duelo direto • recompensas apenas após a vitória", () => {
  const s = seedProfile("ceifador");
  assert.equal(s.sinos, 31);
  assert.equal(s.soulWins, 0);
  assert.deepEqual(unlocked(s).slice(20), [false, false, false]);
  const r = new Run(16, s, []);
  r.time = 900;
  r.cleared = true;
  r.arrive();
  assert(r.ritual.duel && r.ritual.rescue && r.ritual.locked);
  r.ritual.opened = true;
  r.ritual.set("open", 4);
  r.boss.hp = 1;
  r.hit(r.boss, 300);
  assert.equal(s.soulWins, 1);
  assert.deepEqual(unlocked(s).slice(20), [true, true, false]);
  assert.equal(s.wins, 5);
  assert.equal(seedProfile("ceifador").soulWins, 0);
});
