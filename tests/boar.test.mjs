import { test } from "node:test";
import assert from "node:assert/strict";
import { boarRow, paintBoar } from "../src/boar.ts";
test("Javali mantém 24 quadros dentro das células do atlas e o índice do Livro", () => {
  assert.equal(boarRow(false, 0), 7);
  const rows = new Set();
  for (const elite of [false, true])
    for (const pose of [0, 1, 2]) {
      rows.add(boarRow(elite, pose));
      const poses = new Set();
      for (let f = 0; f < 4; f++) {
        const pixels = [];
        const ctx = {
          fillRect(x, y, w, h) {
            assert(x >= 0 && y >= 0 && x + w <= 32 && y + h <= 32);
            pixels.push([this.fillStyle, x, y, w, h]);
          },
        };
        paintBoar(ctx, 0, 0, f, elite, pose);
        assert(pixels.length > 300);
        poses.add(JSON.stringify(pixels));
      }
      assert(poses.size >= 3);
    }
  assert.deepEqual([...rows], [7, 10, 11, 12, 13, 14]);
});
