let seed = 777;
Math.random = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const { Run } = await import("../src/run.ts"),
  { fresh } = await import("../src/data.ts"),
  { slot } = await import("../src/progression.ts");
const endurance = process.argv.includes("long");
for (const [idx, ids] of [
  [0],
  [1, 7, 10],
  [16, 13, 12, 17],
  [12, 13, 14, 17, 19, 16],
].entries()) {
  if (endurance && idx !== 3) continue;
  const r = new Run(ids[0], fresh(), []);
  r.save.sinos = 31;
  r.lv = idx * 9 + 3;
  r.need = 1e10;
  r.build.slots = ids.map((id) => ({
    ...slot(id),
    level: [2, 6, 8, 8][idx],
    evolved: idx > 1,
  }));
  r.stats[0] = [0, 15, 36, 120][idx];
  r.stats[1] = [0, 8, 28, 60][idx];
  if (endurance) {
    r.startInfinite();
    r.inv = 99999;
  } else {
    r.time = 900;
    r.arrive(true);
  }
  let n = 0,
    peak = [0, 0, 0],
    open = 0,
    old = 0;
  for (let frame = 0; frame < (endurance ? 240000 : 27000); frame++) {
    const z = r.ritual,
      p = r.p;
    let x = Math.cos(r.time * 1.33),
      y = Math.sin(r.time * 1.33);
    if (z && !process.argv.includes("idle")) {
      if (z.target && z.timer > 0.49) {
        x = (z.target.x - p.x) / 6;
        y = (z.target.y - p.y) / 6;
      } else if (z.pose === "wind" || z.pose === "attack") {
        x = -Math.sin(z.angle);
        y = Math.cos(z.angle);
      } else {
        x = 0;
        y = 0;
      }
      if (z.exposed && !old) open++;
      old = z.exposed;
    }
    if (process.argv.includes("idle")) x = y = 0;
    if (endurance) r.inv = 10000;
    r.stepGame(1 / 60, x, y);
    peak = [r.enemies.length, r.shots.length, r.fx.length].map((a, i) =>
      Math.max(a, peak[i]),
    );
    if (r.mode === "cycle") {
      console.log("cycle", r.infinite.stage, r.time.toFixed(2), peak);
      if (r.infinite.stage === 12) break;
      r.nextCycle(0);
    }
    if (r.mode === "level" || r.mode === "chest") {
      r.mode = "play";
    }
    if (r.mode !== "play") break;
  }
  console.log(
    idx,
    r.mode,
    (r.time - (endurance ? 0 : 900)).toFixed(2),
    r.cause,
    r.hp,
    Math.ceil(r.boss?.hp ?? 0),
    peak,
    open,
  );
}
