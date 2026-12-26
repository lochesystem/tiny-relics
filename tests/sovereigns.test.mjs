import test from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";
import { insignia } from "../src/sovereignArt.ts";
function setup(kind, move, phase = 2) {
  const r = new Run(0, fresh(), [], undefined, kind + 2);
  r.summon();
  r.inv = 100;
  const z = r.ritual;
  z.phase = r.phase = phase;
  z.lastBell = 0;
  z.special = true;
  z.body.hp = z.body.max * (phase === 2 ? 0.47 : 1);
  z.prepare(r, move);
  return {
    r,
    z,
    tick(n) {
      for (let i = 0; i < n; i++) z.step(r, 1 / 60);
    },
  };
}
test("Geleira e Campanário • o sprite anunciado acompanha cada projétil após o lançamento", () => {
  for (const [kind, move, id, n] of [
    [1, 1, 1, 20],
    [1, 4, 4, 18],
    [2, 1, 7, 28],
  ]) {
    const { r, z, tick } = setup(kind, move);
    const waves = z.knives.map((k) => ({ ...k }));
    assert.equal(waves.length, n);
    tick(34);
    assert.equal(r.shots.length, 0);
    tick(60);
    assert.equal(r.shots.length, n);
    assert.ok(
      r.shots.every(
        (b) =>
          b.insignia === id &&
          waves.some((k) => k.x === b.x && k.y === b.y && k.angle === b.a),
      ),
    );
    if (kind === 1)
      assert.ok(Math.hypot(z.body.x - z.from.x, z.body.y - z.from.y) > 40);
    z.clear(r);
    assert.ok(r.shots.every((b) => b.life === 0));
  }
});
test("Pêndulo • o retorno só acontece na segunda fase", () => {
  for (const phase of [1, 2]) {
    const { r, z, tick } = setup(2, 2, phase);
    z.perform(r);
    const h = z.dangers[0];
    assert.equal(h.kind, "pendulum");
    const start = { ...h.b };
    tick(Math.floor((h.wait + h.life) * 60) - 1);
    const d = Math.hypot(h.b.x - start.x, h.b.y - start.y);
    assert.ok(phase === 1 ? d > 140 : d < 5);
  }
});
test("Voo rasante e Martelada • a guarda abre quando o golpe alcança o alvo", () => {
  for (let kind of [1, 2]) {
    const { z, r, tick } = setup(kind, 0, 1);
    z.target = { ...r.p };
    z.perform(r);
    tick(2);
    assert.equal(z.opened, false);
    tick(13);
    assert.equal(z.exposed, true);
    assert.equal(z.dangers.length, 0);
  }
});
test("Contrapesos • a dissipação fica visível sem manter a colisão", () => {
  const { z, tick } = setup(2, 3);
  tick(71);
  assert.ok(z.debris.length);
  assert.ok(z.dangers.length < 3);
  tick(58);
  assert.equal(z.debris.length, 0);
});
test("12 ataques • 144 células com cor, limites, animação e reuso de quadros", () => {
  const original = globalThis.document;
  globalThis.document = {
    createElement() {
      const el = { ops: [] };
      el.getContext = () => ({
        canvas: el,
        translate() {},
        save() {},
        restore() {},
        scale() {},
        fillRect(x, y, w, h) {
          assert.ok(
            x >= -40 && x + w <= 40 && y >= -40 && y + h <= 40,
            [x, y, w, h].join(),
          );
          el.ops.push([x, y, w, h, this.fillStyle]);
        },
      });
      return el;
    },
  };
  try {
    const cells = new Set(),
      designs = new Set();
    let frame;
    const g = {
      save() {},
      restore() {},
      translate() {},
      drawImage(c) {
        frame = c;
        cells.add(c);
      },
    };
    for (let id = 0; id < 12; id++) {
      const poses = new Set();
      for (let f = 0; f < 12; f++) {
        insignia(g, id, 0, 0, (f + 0.5) / 12);
        const before = frame;
        insignia(g, id, 0, 0, (f + 0.5) / 12);
        assert.equal(before, frame);
        const signature = JSON.stringify(frame.ops);
        poses.add(signature);
        if (f === 5) designs.add(signature);
        assert.ok(new Set(frame.ops.map((v) => v[4])).size >= 5);
      }
      assert.ok(poses.size >= 3, String(id));
    }
    assert.equal(cells.size, 144);
    assert.equal(designs.size, 12);
  } finally {
    globalThis.document = original;
  }
});
