import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { forest } from "../src/forest.ts";
test("Floresta • colisões originais, camadas em movimento e água rasa", () => {
  const canvas = () => {
    const el = { getContext: () => c };
    const c = new Proxy(
      { canvas: el, createRadialGradient: () => ({ addColorStop() {} }) },
      { get: (o, k) => o[k] ?? (() => {}) },
    );
    return el;
  };
  globalThis.document = { createElement: canvas };
  try {
    const gen = forest();
    let a = gen.next();
    while (!a.done) a = gen.next();
    const m = a.value;
    assert.equal(m.obstacles.length, 81);
    assert.equal(
      createHash("sha256").update(JSON.stringify(m.obstacles)).digest("hex"),
      "970f4cfe414d6983e5075e7a1975e9513da8fe188a2f664b44c25035b468d1f5",
    );
    const c = canvas().getContext();
    let frames = [];
    c.drawImage = (...args) => frames.push(args);
    for (const { x, y } of m.obstacles) {
      frames = [];
      m.drawFront(c, x, y, 0);
      assert.ok(frames.length);
    }
    frames = [];
    for (let i = 0; i < 10; i++) m.drawFront(c, 436, 213, i / 3);
    assert.equal(new Set(frames.map((f) => f[0])).size, 2);
    assert.ok(new Set(frames.map((f) => f[1])).size > 1);
    const paint = (t, feet) => {
      const marks = [];
      c.fillRect = (...args) => marks.push(args);
      m.drawGround(c, 300, 300, 512, 256, t, feet);
      return marks;
    };
    assert.notDeepEqual(paint(0), paint(1));
    assert.deepEqual(paint(0), paint(0, { x: 566, y: 420 }));
    assert.ok(paint(0, { x: 505, y: 414 }).length > paint(0).length);
    m.draw(c, 300, 300, 512, 256, 2, true);
    m.draw(c, 300, 300, 512, 256, 3, false);
  } finally {
    delete globalThis.document;
  }
});
