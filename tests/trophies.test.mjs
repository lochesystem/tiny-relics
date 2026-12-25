import test from "node:test";
import assert from "node:assert/strict";
import { fresh, unlocked } from "../src/data.ts";
import { trophies, goblet } from "../src/trophies.ts";
test("Troféus • mantém as seis conquistas e lê o perfil sem modificá-lo", () => {
  for (const s of [
    fresh(),
    { ...fresh(), runs: 2, kills: 99, best: 179.9, lv: 9 },
    { ...fresh(), runs: 3, kills: 100, best: 180, lv: 10, elites: 1, wins: 1 },
  ]) {
    const copy = structuredClone(s),
      a = trophies(s);
    assert.deepEqual(
      a.slice(0, 6).map((t) => t.earned),
      [s.runs > 0, ...unlocked(s).slice(1, 6)],
    );
    assert.deepEqual(s, copy);
  }
});
test("Troféus • platina exige todos os 15 objetivos, inclusive o ciclo", () => {
  const s = {
    ...fresh(),
    runs: 12,
    kills: 1500,
    elites: 25,
    best: 920,
    lv: 30,
    wins: 5,
    forestWins: 1,
    duneWins: 1,
    iceWins: 1,
    towerWins: 1,
    soulWins: 1,
    sinos: 31,
    duneElites: 7,
  };
  assert.equal(trophies(s).at(-1).progress, "14 / 15");
  s.cycles = 1;
  assert.equal(trophies(s).filter((t) => t.earned).length, 16);
  for (const k of [
    "sinos",
    "duneElites",
    "soulWins",
    "kills",
    "runs",
    "iceWins",
    "towerWins",
    "best",
    "elites",
    "lv",
    "forestWins",
    "duneWins",
    "wins",
  ])
    assert.equal(trophies({ ...s, [k]: 0 }).at(-1).earned, false, k);
  assert.equal(new Set([0, 1, 2, 3].map(goblet)).size, 4);
});
