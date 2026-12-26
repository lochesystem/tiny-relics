import { test } from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";
import { rehearsal } from "../src/guide.ts";

test("Flecha de brasa • faíscas na saída e estilhaços no quadro do dano", () => {
  const r = new Run(0, fresh(), []);
  r.enemies = [];
  r.need = r.nextElite = r.nextWave = r.nextChest = r.spawnIn = 1e6;
  Object.assign(r.spawn(3), { x: r.p.x + 86, y: r.p.y - 7, cd: 0.6, v: 0 });
  r.build.slots[0].cooldown = 15;
  const hp = r.hp;
  let launch = false;
  for (let i = 0; i < 130; i++) {
    r.stepGame(1 / 60);
    if (r.fx.some((f) => f.kind === "release")) {
      launch = true;
      assert.equal(r.shots[0].v, 79);
    }
    assert.equal(
      r.fx.some((f) => f.kind === "impact"),
      r.hp < hp,
    );
    if (r.hp < hp) break;
  }
  assert.ok(launch);
  assert.equal(hp - r.hp, 8);
});
test("Arsenal • ensaio mantém a proteção em um ciclo completo", () => {
  const r = rehearsal(0),
    hp = r.hp;
  for (let i = 0; i < 360; i++) r.stepGame(1 / 60);
  assert.ok(r.inv > 0);
  assert.equal(r.hp, hp);
});
