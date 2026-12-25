import test from "node:test";
import assert from "node:assert/strict";
import { glacierMob } from "../src/glacierMobs.ts";
import { iria } from "../src/glacier.ts";
function raster() {
  const pixels = new Map();
  return {
    pixels,
    translate() {},
    fillRect(x, y, w, h) {
      assert.equal(w * h, 1);
      assert.match(this.fillStyle, /^#[0-9a-f]{6}$/i);
      pixels.set(256 * y + x, this.fillStyle);
    },
  };
}
function check(g, label, left, top, right, bottom) {
  const pending = new Set(g.pixels.keys());
  assert(new Set(g.pixels.values()).size >= 9, label);
  const queue = [pending.values().next().value];
  while (queue.length) {
    const n = queue.pop();
    if (!pending.delete(n)) continue;
    const y = Math.floor((n + 128) / 256),
      x = n - 256 * y;
    assert(
      x >= left && x <= right && y >= top && y <= bottom,
      label + " " + x + "," + y,
    );
    for (const d of [-257, -256, -255, -1, 1, 255, 256, 257])
      if (pending.has(n + d)) queue.push(n + d);
  }
  assert.equal(pending.size, 0, label + " pixels soltos");
}
test("Geleira • 264 quadros das criaturas inteiros e dentro do atlas", () => {
  for (const [i, k] of [0, 1, 2, 3, 4, 5, 6, 7, 1, 6, 5].entries()) {
    const frames = new Set();
    for (let act = 0; act < 3; act++)
      for (let f = 0; f < 8; f++) {
        const g = raster();
        glacierMob(g, k, i >= 8, f, act);
        check(g, [i, act, f].join("/"), -31, -53, 30, 8);
        frames.add(JSON.stringify([...g.pixels]));
      }
    assert(frames.size >= 3, String(i));
  }
});
test("Iria • asas e garras nas duas fases, preparo, mergulho e guarda aberta", () => {
  const old = globalThis.document;
  globalThis.document = {
    createElement() {
      const g = raster();
      return {
        g,
        getContext() {
          g.canvas = this;
          return g;
        },
      };
    },
  };
  try {
    const poses = new Set();
    for (const phase of [1, 2])
      for (const t of [-0.31, 0, 0.31])
        for (const [wind, hit, open] of [
          [0, 0, false],
          [1, 0, false],
          [0, 1, false],
          [0, 0, true],
        ]) {
          iria(
            {
              drawImage(c) {
                check(
                  c.g,
                  [phase, t, wind, hit, open].join("/"),
                  -74,
                  -99,
                  73,
                  58,
                );
                poses.add(c);
              },
            },
            t,
            phase,
            wind,
            hit,
            open,
          );
        }
    assert(poses.size >= 18);
  } finally {
    globalThis.document = old;
  }
});
