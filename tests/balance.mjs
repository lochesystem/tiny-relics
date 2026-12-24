let seed = Number(process.argv[2] || 42);
Math.random = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const { Run, dist, angle } = await import("../src/run.ts");
const { fresh } = await import("../src/data.ts");
for (let k = 0; k < 6; k++) {
  seed = Number(process.argv[2] || 42) + k * 10000;
  const r = new Run(k, fresh(), []);
  let levels = [];
  let n = 0,
    a = 0;
  while (r.time < 760 && !["loss", "win"].includes(r.mode) && n++ < 50000) {
    if (r.time >= (levels.length + 1) * 60) levels.push(r.lv);
    if (r.mode !== "play") {
      let scores = r.offers.map(
        (o) => [10, 9, 6, 5, 2, 7, 8, 10, 6, 2, 8, 3, 3, 12][o.idx] + o.tier,
      );
      r.choose(scores.indexOf(Math.max(...scores)));
    }
    if (n % 12 === 0) {
      const closest = (arr) =>
        arr.reduce((b, c) => (!b || dist(r.p, c) < dist(r.p, b) ? c : b), null);
      const aim =
        closest(r.chests) || r.boss || closest(r.drops) || closest(r.enemies);
      a = aim ? angle(r.p, aim) : n / 90;
      if (
        aim &&
        aim.hp &&
        dist(r.p, aim) < (k === 3 ? 39 : Math.min(94, r.range - 10))
      )
        a += Math.PI * 0.56;
    }
    r.stepGame(1 / 60, Math.cos(a) * 0.83, Math.sin(a) * 0.83);
  }
  console.log(
    k,
    r.mode,
    r.time | 0,
    r.lv,
    r.kills,
    r.elites,
    r.hp | 0,
    r.boss?.hp,
    levels.join(","),
  );
}
