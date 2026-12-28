import test from "node:test";
import assert from "node:assert/strict";
import {
  board,
  score,
  stamp,
  periodKey,
  retain,
  localRows,
  enqueue,
} from "../src/legends.ts";
const mark = {
  id: "a",
  hero: 4,
  mode: 0,
  cycles: 0,
  survival: 420000,
  ms: 299990,
  at: Date.UTC(2026, 11, 28, 12),
};
test("Somente um ciclo fechado libera os cinco minutos", () => {
  assert.deepEqual(
    [0, 9, 299990, 300000, 420000].map((n) => score(0, n)),
    [0, 0, 299990, 299990, 299990],
  );
  assert.equal(score(1, 0), 300000);
  assert.equal(stamp(score(8, 60009)), "41:00,00");
  assert.equal(stamp(score(12, 32999)), "01:00:32,99");
  for (const n of [-1, NaN, Infinity, 0.2, Number.MAX_SAFE_INTEGER])
    assert.throws(() => score(n, 0));
});
test("Placar geral e sete personagens por modalidade", () => {
  const ids = Array.from({ length: 16 }, (_, i) => board(i >> 3, (i % 8) - 1));
  assert.equal(new Set(ids).size, 16);
  assert.equal(ids[13], "carry_domador");
  assert.throws(() => board(0, 7));
});
test("Recompensa e saída não duplicam a partida", () => {
  const a = retain([], mark);
  assert.equal(retain(a, mark), a);
  const b = retain(a, { ...mark, ms: 300000, cycles: 1 });
  assert.equal(b.length, 1);
  assert.equal(b[0].ms, 300000);
  assert.equal(localRows(b, 1, -1, 2).length, 0);
  assert.equal(localRows(b, 0, 5, 2).length, 0);
});
test("Virada semanal no domingo e preservação do histórico", () => {
  const t = Date.UTC(2026, 11, 27, 7);
  for (const p of [0, 1]) assert.notEqual(periodKey(t - 1, p), periodKey(t, p));
  let rows = [];
  for (let i = 1; i <= 8; i++)
    rows = retain(rows, { ...mark, id: String(i), at: t - 1, ms: i * 10 });
  rows = retain(rows, { ...mark, at: t, ms: 10 });
  assert.equal(localRows(rows, 0, -1, 0, t)[0].id, "a");
  assert.deepEqual(
    localRows(rows, 0, -1, 2, t).map((x) => x.ms),
    [80, 70, 60, 50, 40],
  );
});
test("Fila por destino, conta e dia", () => {
  assert.equal(enqueue([], mark, "").length, 0);
  const q = enqueue([], mark, "A");
  assert.deepEqual(
    q.map((x) => x.target),
    [-1, 4],
  );
  const more = enqueue(q, { ...mark, hero: 1, ms: 10 }, "A");
  assert.equal(more.length, 3);
  assert.equal(more[0].ms, 299990);
  assert.equal(enqueue(more, mark, "B").length, 5);
  assert.equal(
    enqueue(more, { ...mark, at: mark.at + 86400000 }, "A").length,
    2,
  );
});
