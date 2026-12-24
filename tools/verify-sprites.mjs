// Flags clipping, misplaced feet, resizing, missing frames, antialiasing,
// or unintended divergence between the published sheet and in-game atlas.
import fs from "node:fs";
import assert from "node:assert/strict";
import { PNG } from "pngjs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../public", import.meta.url)));

function check(filename, cols, rows, cellWidth, cellHeight, unit, hero) {
  const image = PNG.sync.read(fs.readFileSync(filename));
  assert.equal(image.width, cols * cellWidth);
  assert.equal(image.height, rows * cellHeight);
  for (let row = 0; row < rows; row++) {
    const all = new Set();
    let baseHeight;
    for (let column = 0; column < cols; column++) {
      let left = Infinity,
        right = -1,
        top = Infinity,
        bottom = -1,
        key = "";
      for (let y = 0; y < cellHeight; y++) {
        for (let x = 0; x < cellWidth; x++) {
          const index =
            ((row * cellHeight + y) * image.width + column * cellWidth + x) * 4;
          const alpha = image.data[index + 3];
          assert(alpha === 0 || alpha === 255, "Pixels semitransparentes");
          if (alpha) {
            left = Math.min(left, x);
            right = Math.max(right, x);
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
            if (x % unit === 0 && y % unit === 0)
              key += x + "," + y + ":" + image.data.readUInt32BE(index) + "/";
          }
        }
      }
      const tag = filename + " [" + (row + 1) + "," + (column + 1) + "]";
      assert(right >= left && bottom >= top, tag + " vazio");
      assert(left > 0 && right < cellWidth - 1, tag + " corte lateral");
      assert.equal(bottom, cellHeight - unit * 2 - 1, tag + " desalinhado");
      const height = bottom - top + 1;
      if (hero) {
        baseHeight ??= height;
        assert.equal(height, baseHeight, tag + " escala inconsistente");
        assert.equal(height, 25 * unit, tag + " altura inconsistente");
        assert(
          top > 0 && right - left + 1 <= 21 * unit,
          tag + " fora dos limites",
        );
      }
      assert(!all.has(key), tag + " repetido");
      all.add(key);
    }
  }
  console.log(
    filename +
      " — " +
      cols * rows +
      " quadros, " +
      image.width +
      "×" +
      image.height +
      ", transparência e pés verificados.",
  );
  return image;
}
const native = check("hero-small.png", 8, 4, 24, 32, 1, true);
const sheet = check("hero.png", 8, 4, 192, 256, 8, true);
for (let y = 0; y < sheet.height; y++)
  for (let x = 0; x < sheet.width; x++) {
    const a = 4 * ((y >> 3) * native.width + (x >> 3));
    const b = 4 * (y * sheet.width + x);
    assert.equal(
      native.data.readUInt32BE(a),
      sheet.data.readUInt32BE(b),
      "Divergência na ampliação",
    );
  }
check("enemies.png", 4, 9, 32, 32, 1, false);
