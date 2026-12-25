import test from "node:test";
import assert from "node:assert/strict";
import {
  surf,
  bloom,
  missile,
  seal,
  sigil,
  lens,
  aegis,
} from "../src/surfArt.ts";
test("Dunas • cores, coordenadas e isolamento dos sprites de combate", () => {
  const old = globalThis.document;
  globalThis.document = {
    createElement() {
      return {
        n: 0,
        getContext() {
          return {
            canvas: this,
            translate() {},
            drawImage(c) {
              assert.ok(c.n);
            },
            fillRect(...coords) {
              assert.match(this.fillStyle, /^#[a-f0-9]{6}([a-f0-9]{2})?$/i);
              assert.ok(coords.every(Number.isInteger));
              this.canvas.n++;
            },
          };
        },
      };
    },
  };
  try {
    const atlas = new Set();
    for (const [paint, size, ids] of [
      [surf, 112, [0, 1, 3, 4, 5, 7, 8, 10, 12, 13, 14, 15, 17]],
      [bloom, 64, Array.from({ length: 18 }, (_, i) => i)],
      [missile, 32, [7, 8, 10, 13, 14, 17]],
      [seal, 32, [0, 1, 2, 3, 4, 5, 6, 7]],
      [sigil, 96, [0, 1, 2, 3, 4, 5, 6, 7]],
      [lens, 48, [2, 6, 9, 11, 16]],
      [aegis, 32, [1, 5, 8, 10, 14, 15]],
    ]) {
      for (const id of ids)
        for (let f = 0; f < 12; f++) {
          const c = paint(id, f);
          assert.equal(c.width, size);
          assert.equal(c.height, size);
          assert.equal(c, paint(id, f));
          assert.ok(!atlas.has(c));
          atlas.add(c);
          if (f < 7) assert.ok(c.n, paint.name + " " + id + " " + f);
        }
    }
  } finally {
    globalThis.document = old;
  }
});
