import test from "node:test";
import assert from "node:assert/strict";
import { belfryMob } from "../src/belfryMobs.ts";
import { belfryElite } from "../src/belfryElites.ts";
test("Campanário • sprites conectados e animados dentro do atlas", () => {
  for (let i = 0; i < 11; i++) {
    const k = i < 8 ? i : [1, 6, 5][i - 8];
    const poses = new Set();
    for (const act of [0, 1, 2]) {
      const frames = new Set();
      for (let f = 0; f < 8; f++) {
        const grid = new Map();
        (i < 8 ? belfryMob : belfryElite)(
          {
            fillRect(x, y, w, h) {
              assert(
                Number.isInteger(x) &&
                  Number.isInteger(y) &&
                  w === 1 &&
                  h === 1,
              );
              assert(Math.abs(x) < 31 && y >= -52 && y < 8);
              assert.match(this.fillStyle, /^#[0-9a-f]{6}$/);
              grid.set(x + 64 * y, this.fillStyle);
            },
          },
          k,
          f,
          act,
        );
        frames.add(JSON.stringify([...grid].sort()));
        assert(grid.size > 90);
        const queue = [grid.keys().next().value];
        for (const i of queue)
          if (grid.delete(i))
            for (const d of [-65, -64, -63, -1, 1, 63, 64, 65])
              if (grid.has(i + d)) queue.push(i + d);
        assert.equal(grid.size, 0, `peça solta em ${k}/${act}/${f}`);
      }
      assert(frames.size >= 3, `movimento ${k}/${act}`);
      poses.add([...frames][0]);
    }
    if (i >= 8 || k === 3 || k === 7) assert.equal(poses.size, 3);
  }
});
