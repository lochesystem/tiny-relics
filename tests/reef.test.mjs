import { reef } from "../src/reef.ts";
import test from "node:test";
import assert from "node:assert/strict";
// Minimal 1px stamp sink. Check every pose without requiring a browser.
test("Recife • 264 quadros dentro do atlas, sem partes soltas", () => {
  const old = globalThis.document;
  globalThis.document = {
    createElement() {
      const mask = new Set();
      return {
        mask,
        getContext() {
          return {
            canvas: this,
            fillRect(x, y, w, h) {
              assert.match(this.fillStyle, /^#[a-f0-9]{6}$/i);
              assert(
                Number.isInteger(x) &&
                  Number.isInteger(y) &&
                  x > 0 &&
                  x < 63 &&
                  y > 0 &&
                  y < 63,
              );
              assert(w === 1 && h === 1);
              mask.add(y * 64 + x);
            },
          };
        },
      };
    },
  };
  try {
    for (let i = 0; i < 11; i++)
      for (let j = 0; j < 24; j++) {
        const t = ((j % 8) + 0.1) / (j >= 16 ? 16 : 9);
        const { mask } = reef(i, t, j >= 8 && j < 16, j >= 16);
        assert(mask.size > 95);
        const todo = new Set(mask),
          q = [todo.values().next().value];
        while (q.length) {
          const u = q.pop();
          if (!todo.delete(u)) continue;
          for (const d of [-65, -64, -63, -1, 1, 63, 64, 65])
            if (todo.has(u + d)) q.push(u + d);
        }
        assert.equal(todo.size, 0, "criatura " + i + ", quadro " + j);
      }
  } finally {
    if (old) globalThis.document = old;
    else delete globalThis.document;
  }
});
