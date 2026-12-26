import test from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";
import { archery, bowCel } from "../src/bowArt.ts";
import { guardCel } from "../src/oldGuard.ts";
import { contactCel } from "../src/contactArt.ts";
import { pairs } from "../src/catalog.ts";
test("Arco • orientação do primeiro projétil e pose nas oito direções", () => {
  for (let h = 0; h < 7; h++)
    for (let i = 0; i < 8; i++)
      for (let tier = 0; tier < 3; tier++) {
        const save = fresh();
        save.hero = h;
        const r = new Run(2, save, []),
          w = r.build.slots[0],
          a = (i * Math.PI) / 4;
        Object.assign(w, {
          level: tier ? 8 : 1,
          evolved: tier === 1,
          fusion: tier === 2 ? 3 : -1,
          cooldown: 0.015,
        });
        Object.assign(r.spawn(0), {
          x: r.p.x + 62 * Math.cos(a),
          y: r.p.y + 62 * Math.sin(a),
        });
        let pose = archery(r, w, 2, -1);
        assert.ok(Math.cos(pose.aim - a) > 0.999 && pose.pull > 3);
        w.cooldown = 0;
        r.attack();
        pose = archery(r, w, 2, -1);
        const shot = r.shots.find((b) => b.k === 2);
        assert.ok(
          shot && pose.release && Math.abs(shot.a - pose.aim) < 0.00001,
          [i, tier, shot?.a, pose.aim].join(),
        );
        assert.equal(pose.tier, tier);
        assert.equal(shot.bowStart, r.time);
        r.time += 0.14;
        assert.equal(archery(r, w, 2, 1).release, false);
        r.spareShots.push(shot);
        r.shots.length = 0;
        r.shoot(r.p, -1, 0, 1, 1);
        assert.equal(r.shots[0].bowStart, undefined);
      }
});
test("Contato apenas ao acertar e dissipação pelo bioma da criatura", () => {
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 12; k++) {
      const r = new Run(k, fresh(), [], undefined, j);
      const e = r.spawn(0);
      const w = r.strike();
      r.hit(e, 0, true, w);
      assert.equal(r.fx.length, 0);
      e.hp = 1;
      r.hit(e, 1, true, w, 1.25);
      assert.ok(r.fx.some((f) => f.style === 100 + k && f.a === 1.25));
      assert.ok(r.fx.some((f) => f.style === 200 + j));
    }
});
test("Quadros de contato, arqueiros e elites • cache, variação e limites", () => {
  const original = globalThis.document;
  let label = "";
  globalThis.document = {
    createElement() {
      const canvas = { ops: [] };
      let a = 0,
        b = 0,
        c = 1,
        d = 0;
      const stack = [];
      canvas.getContext = () => ({
        canvas,
        save() {
          stack.push([a, b, c, d]);
        },
        restore() {
          [a, b, c, d] = stack.pop();
        },
        translate(x, y) {
          a += c * x - d * y;
          b += c * y + d * x;
        },
        rotate(t) {
          c = Math.cos(t);
          d = Math.sin(t);
        },
        fillRect(x, y, w, h) {
          for (const u of [x, x + w])
            for (const v of [y, y + h]) {
              const X = a + u * c - v * d,
                Y = b + u * d + v * c;
              assert.ok(
                X >= 0 && Y >= 0 && X <= canvas.width && Y <= canvas.height,
                [label, X, Y].join(),
              );
            }
          canvas.ops.push([x, y, w, h, this.fillStyle, a, b, c, d]);
        },
      });
      return canvas;
    },
  };
  try {
    function series(n, get, min) {
      const poses = new Set();
      for (let i = 0; i < n; i++) {
        let cel = get(i);
        assert.equal(cel, get(i));
        assert.ok(cel.ops.length);
        poses.add(JSON.stringify(cel.ops));
      }
      assert.ok(poses.size >= min, label + " " + poses.size);
    }
    for (const id of [
      ...Array.from({ length: 24 }, (_, i) => 100 + i),
      ...pairs.slice(0, 5).map(([k]) => 124 + k),
      200,
      201,
      202,
      203,
      204,
    ]) {
      label = "contact " + id;
      series(12, (i) => contactCel(id, i), 10);
    }
    for (let j = 0; j < 3; j++) {
      label = "bow " + j;
      series(6, (i) => bowCel(j, i, false), 6);
      bowCel(j, 0, true);
      for (let k = 0; k < 3; k++) {
        label = "elite " + j + " " + k;
        series(4, (i) => guardCel(j, i, k), 3);
      }
    }
  } finally {
    globalThis.document = original;
  }
});

test("Punho • a flecha sai à altura da mão e converge para a trajetória física", async () => {
  const { bowOffset } = await import("../src/bowArt.ts");
  for (const flip of [-1, 1]) {
    const start = bowOffset(-Math.PI / 2, flip, 0);
    assert.equal(start.x, 10 * flip);
    assert.equal(start.y, -8);
    const end = bowOffset(-Math.PI / 2, flip, 0.13);
    assert.equal(Math.hypot(end.x, end.y), 0);
  }
});
