import test from "node:test";
import assert from "node:assert/strict";
import { art } from "../src/relicArt.ts";
import { mist } from "../src/mist.ts";
import { sovereign, deathArt, bell } from "../src/bellArt.ts";
import { surface } from "../src/pixels.ts";
// Exercise the drawing commands at native resolution even on builders without a DOM.
test("Badalada • quadros válidos e cache das armas, evoluções, fusões e criaturas", () => {
  const old = globalThis.document;
  globalThis.document = {
    createElement() {
      return {
        pixels: 0,
        getContext() {
          return {
            canvas: this,
            rotate(a) {
              assert(Number.isFinite(a));
            },
            translate(x, y) {
              assert(Number.isFinite(x + y));
            },
            scale() {},
            save() {},
            restore() {},
            drawImage(c) {
              assert(c.pixels > 30);
              this.canvas.pixels += c.pixels;
            },
            fillRect(...p) {
              assert.match(
                this.fillStyle,
                /^#(?:[a-f0-9]{3}|[a-f0-9]{6}|[a-f0-9]{8})$/i,
              );
              assert(p.every(Number.isFinite));
              this.canvas.pixels++;
            },
          };
        },
      };
    },
  };
  try {
    const atlas = new Set();
    for (const kind of ["weapon", "evolution", "fusion"])
      for (
        let i = kind === "fusion" ? 15 : 16;
        i < (kind === "fusion" ? 24 : 23);
        i++
      )
        for (let f = 0; f < 8; f++) {
          const c = art(kind, i, f);
          assert(c.pixels > 40);
          assert.equal(c.width, 32);
          assert.equal(c.height, 32);
          assert.equal(c, art(kind, i, f + 8));
          atlas.add(c);
        }
    assert.equal(atlas.size, 184);
    for (let f = 0; f < 8; f++)
      for (let z = 3; z <= 4; z++)
        for (let k = 0; k < 11; k++)
          for (let a of [0, 0.1, 1]) {
            const g = surface(64);
            mist(g, z, k < 8 ? k : [1, 6, 5][k - 8], k >= 8, (f + 0.1) / 11, a);
            assert(g.canvas.pixels > 40);
          }
    for (let i = 0; i < 12; i++) {
      const g = surface(200);
      for (let phase = 1; phase < 4; phase++) {
        deathArt(g, 100, 100, i / 8, phase, i / 12, 1 - i / 12, i === 11);
        if (phase < 3)
          for (let k = 1; k < 3; k++)
            sovereign(
              g,
              k,
              100,
              100,
              i / 8,
              phase,
              i / 12,
              1 - i / 12,
              i === 11,
            );
      }
      for (let k = 0; k <= 5; k++) bell(g, 100, 100, k, i / 8);
      assert(g.canvas.pixels > 800);
    }
  } finally {
    globalThis.document = old;
  }
});
