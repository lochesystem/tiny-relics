import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { heights } from "../src/heights.ts";
test("Campanário preserves every collision and reuses animation frames", () => {
  globalThis.document = {
    createElement() {
      const canvas = { getContext: () => ctx };
      const ctx = new Proxy(
        { canvas, createRadialGradient: () => ({ addColorStop() {} }) },
        { get: (o, k) => o[k] ?? (() => {}) },
      );
      return canvas;
    },
  };
  try {
    const gen = heights(false);
    let result = gen.next();
    while (!result.done) result = gen.next();
    const map = result.value;
    assert.equal(map.obstacles.length, 42);
    assert.equal(
      createHash("sha256").update(JSON.stringify(map.obstacles)).digest("hex"),
      "4c2e60e2c818429ccc670539803c6f6f0595b4642a8cbb04b22a74bfd5261fd8",
    );
    const stamps = new Set(),
      g = { drawImage: (img) => stamps.add(img) };
    for (const { x, y } of map.obstacles)
      for (let i = 0; i < 150; i++) map.drawFront(g, x, y, i / 25);
    assert.equal(stamps.size, 50);
    const paint = (t) => {
      const ctx = document.createElement().getContext();
      const pixels = [];
      ctx.fillRect = (...p) => pixels.push(p);
      map.drawGround(ctx, 260, 100, 512, 256, t);
      return pixels;
    };
    assert.notDeepEqual(paint(0), paint(1));
  } finally {
    delete globalThis.document;
  }
});
