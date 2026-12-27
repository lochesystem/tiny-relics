const { PNG } = require("pngjs"),
  fs = require("fs"),
  assert = require("node:assert/strict");
for (const a of [0, 1])
  for (const move of [true, false]) {
    let f =
      "../" +
      (a ? "Lua-de-Sangue" : "Amaldicoado") +
      (move ? "-Movimento" : "-Transformacao-24") +
      ".png";
    let m = PNG.sync.read(fs.readFileSync(f)),
      tiny = PNG.sync.read(
        fs.readFileSync("src/" + (move ? "marcha" : "rito") + a + ".png"),
      );
    assert.deepEqual(
      [m.width, m.height],
      [move ? 1536 : 3072, move ? 1024 : 768],
    );
    const w = m.width / 8,
      seen = new Set(),
      top = [],
      soles = [];
    for (let i = 0; i < (move ? 32 : 24); i++) {
      let min = 256,
        max = 0,
        pix = [];
      for (let y = 0; y < 256; y++)
        for (let x = 0; x < w; x++) {
          let u = x + (i % 8) * w,
            v = y + Math.floor(i / 8) * 256,
            h = m.data.readUInt32BE(4 * (v * m.width + u));
          assert.equal(
            h,
            tiny.data.readUInt32BE(
              4 *
                ((Math.floor(v / 4) +
                  (move ? 0 : 20 + 32 * Math.floor(i / 8))) *
                  tiny.width +
                  Math.floor(u / 4)),
            ),
          );
          if (!(h & 255)) continue;
          assert.equal(h & 255, 255);
          min = Math.min(min, y);
          max = Math.max(max, y);
          assert.ok(x > 0 && x < w - 1);
          if (!(x % 4 || y % 4)) pix.push(x, y, h);
        }
      top.push(min);
      soles.push(max);
      seen.add(pix.join(","));
    }
    console.log(f, seen.size, new Set(top), new Set(soles));
    assert.equal(seen.size, move ? 32 : 24);
    assert.deepEqual([...new Set(soles)], [239]);
    if (move) assert.deepEqual([...new Set(top)], [60]);
  }
