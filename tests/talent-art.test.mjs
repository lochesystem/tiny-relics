import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PNG } from "pngjs";
import { body } from "../src/heroBodies.ts";
test("Talentos • 17 sequências, 12 células visíveis e margem por quadro", () => {
  const { width, height, data } = PNG.sync.read(
    readFileSync(new URL("../src/talentFx.png", import.meta.url)),
  );
  assert.equal(width, 144 * 12);
  assert.equal(height, 144 * 17);
  for (let r = 0; r < 17; r++) {
    const unique = new Set();
    for (let f = 0; f < 12; f++) {
      let pixels = "";
      for (let y = 0; y < 144; y++)
        for (let x = 0; x < 144; x++) {
          const offset = ((y + 144 * r) * width + x + 144 * f) * 4;
          if (!data[offset + 3]) continue;
          assert.ok(
            Math.abs(x - 72) < (r === 6 ? 72 : 36) &&
              Math.abs(y - 72) < (r === 6 ? 72 : 36),
          );
          pixels += x + "," + y + ":" + data.readUInt32BE(offset) + "/";
        }
      assert.ok(pixels.length > 15);
      unique.add(pixels);
    }
    assert.ok(unique.size >= 8, "linha " + r);
  }
});
test("Heróis • poses e trajes dentro da célula, dois pés com centro de apoio estável", () => {
  for (let id = 2; id <= 6; id++)
    for (let row = 0; row < 4; row++)
      for (let f = 0; f < 8; f++)
        for (let alt of [false, true]) {
          const feet = [];
          body(
            (x, y, s) =>
              s.split("\n").forEach((l, j) =>
                [...l].forEach((c, i) => {
                  if (c === ".") return;
                  assert.ok(
                    x + i >= 0 && x + i < 24 && y + j >= 0 && y + j <= 29,
                    [id, row, f, x + i, y + j].join(),
                  );
                  if (y + j === 29) feet.push(x + i);
                }),
              ),
            id,
            row,
            f,
            alt,
          );
          assert.ok(feet.length >= 4);
          if (row === 3)
            assert.ok(
              Math.abs((Math.min(...feet) + Math.max(...feet)) / 2 - 11.5) <=
                0.5,
            );
        }
});
