import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { SandTrail, sandAt, water } from "../src/sandTrail.ts";
import { imprints } from "../src/sandArt.ts";
import { dunes } from "../src/dunes.ts";
test("Dunas • passos alternados, curvas, repouso e saltos", () => {
  const a = new SandTrail();
  for (let i = 0; i < 100; i++) a.walk(400 + i, 350, 401 + i, 350, i / 84);
  const b = new SandTrail();
  for (let i = 0; i < 100; i += 5) b.walk(400 + i, 350, 405 + i, 350, i / 84);
  const coords = (t) => t.marks.map(({ x, y }) => [x, y]);
  assert.deepEqual(coords(a), coords(b));
  assert.equal(a.marks.length, 9);
  assert.deepEqual(coords(a).slice(0, 2), [
    [405, 353],
    [416, 348],
  ]);
  a.walk(500, 350, 500, 350, 2);
  a.walk(500, 350, 730, 700, 3);
  assert.equal(a.marks.length, 9);
  a.walk(500, 350, 500, 362, 4);
  assert.equal(a.marks.at(-1).a, Math.PI / 2);
  for (let i = 0; i < 200; i++) a.walk(500, 350, 512, 350, 5 + i / 10);
  assert.equal(a.marks.length, 42);
  let hits = 0;
  const g = {
    save() {},
    restore() {},
    fillRect() {
      hits++;
    },
  };
  imprints(g, 25, a, false);
  assert.ok(hits > 0);
  hits = 0;
  imprints(g, 29, a);
  assert.equal(hits, 0);
});
test("Dunas • oásis, fósseis e bússolas sem pegadas", () => {
  assert.ok(water(182, 955));
  for (const [x, y] of [
    [182, 955],
    [490, 1180],
    [921, 1335],
    [163, 392],
    [547, 247],
    [284, 779],
    [834, 1174],
  ])
    assert.equal(sandAt(x, y), false);
  assert.ok(sandAt(430, 350));
});
test("Dunas • obstáculos e animações", () => {
  const canvas = () => {
    const el = { getContext: () => c };
    const c = new Proxy({ canvas: el }, { get: (o, k) => o[k] ?? (() => {}) });
    return el;
  };
  globalThis.document = { createElement: canvas };
  try {
    const gen = dunes();
    let a = gen.next();
    while (!a.done) a = gen.next();
    const m = a.value;
    assert.equal(m.obstacles.length, 68);
    assert.equal(
      createHash("sha256").update(JSON.stringify(m.obstacles)).digest("hex"),
      "95a3f58a1975492ca59b9bac03d352a20562c61a01a8cca134d97f9efe216e41",
    );
    const c = canvas().getContext();
    const atlas = new Set();
    c.drawImage = (img) => atlas.add(img);
    for (let i = 0; i < 16; i++) m.drawFront(c, 393, 260, i / 6);
    assert.equal(atlas.size, 9);
    for (const { x, y } of m.obstacles) m.drawFront(c, x, y, 2);
    m.drawGround(c, 0, 800, 480, 270, 3, { x: 182, y: 955 });
  } finally {
    delete globalThis.document;
  }
});
