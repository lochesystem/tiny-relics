// Isolated nine-minute encounter harness. Test movement policies under equal conditions.
// Seed before importing Run because the combat RNG snapshots Math.random at load time.
let seed = 1;
Math.random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const { at, segment } = await import("../src/tide.ts");
const { Run, dist, angle } = await import("../src/run.ts");
const { fresh } = await import("../src/data.ts");
const { slot } = await import("../src/progression.ts");

function path(r, style) {
  const e = r.boss;
  const a =
    angle(r.p, e) + (dist(r.p, e) < (r.weapon === 0 ? 48 : 68) ? 1.65 : 0);
  if (style === "circle") return a;
  let best = a,
    low = Infinity;
  for (let i = 0; i < 12; i++) {
    const az = a + (i * Math.PI) / 6;
    let risk = 1 - Math.cos(az - a);
    for (const t of [0.13, 0.32]) {
      const pos = {
        x: r.p.x + Math.cos(az) * 84 * t,
        y: r.p.y + Math.sin(az) * 84 * t,
      };
      if (pos.x < 40 || pos.y < 80 || pos.x > 1040 || pos.y > 1400) risk += 50;
      for (const h of r.sea.marks) {
        if (
          !h.power ||
          h.age + t < h.wait - 0.09 ||
          h.age + t > h.wait + Math.min(0.55, h.life)
        )
          continue;
        risk += Math.max(0, h.width + 11 - segment(pos, h.a, h.b)) * 0.6;
      }
      for (const b of r.shots)
        if (b.k < 0)
          risk += Math.max(0, 16 - dist(pos, at(b, b.a, t * b.v))) * 0.64;
      risk += Math.max(0, 32 - dist(e, pos)) * 0.4;
    }
    if (risk < low) {
      low = risk;
      best = az;
    }
  }
  return best;
}
const dunes = 2;
for (const [label, ids, level, evo] of [
  ["melee", [0, 3, 4], 6, false],
  ["ranged", [2, 1, 8], 6, false],
  ["summon", [5, 6, 11], 7, false],
  ["evolved", [1, 2, 3, 4], 8, true],
  ["fusion", [0, 4, 3], 8, false],
  ["weak", [0, 1], 4, false],
  ["coral", [12, 13, 14, 15], 7, false],
  ["pact", [12, 14, 15, 13], 8, false],
])
  for (const style of ["circle", "avoid"]) {
    const times = [],
      lives = [],
      heals = [],
      dealt = [],
      locked = [],
      results = [];
    for (let j = 0; j < Number(process.argv[2] || 3); j++) {
      seed = 1993 + j;
      const r = new Run(ids[0], fresh(), [], undefined, dunes);
      r.time = 540;
      r.nextChest = r.nextElite = r.nextWave = 1000;
      r.lv = 25;
      r.stats[0] = label === "weak" ? 0 : 36;
      r.stats[1] = label === "weak" ? 0 : 28;
      r.build.slots = ids.map((id, i) => ({
        ...slot(id),
        level,
        evolved: evo,
        fusion: label === "fusion" ? i : -1,
      }));
      r.build.blessings = label === "weak" ? [5, 10] : [0, 4];
      if (label === "pact") {
        r.build.slots[0].fusion = 6;
        r.build.slots[1].fusion = 13;
        r.pacts.id = 0;
        r.max = r.hp = 45;
      }
      r.need = 1e6;
      r.enemies.length = 0;
      r.waves(0);
      let off = 0;
      const boss = r.boss;
      let n = 0,
        a = 0;
      while (r.mode === "play" && r.time < 760 && n++ < 15000) {
        if (
          r.encounter?.pose === "special" &&
          r.encounter.p * 6.5 >= 3.55 &&
          r.encounter.p * 6.5 < 4.2
        )
          off++;
        if (n % 6 === 1) a = path(r, style);
        r.stepGame(1 / 60, Math.cos(a), Math.sin(a));
      }
      results.push(r.mode);
      heals.push(Math.round(r.pacts.drained));
      dealt.push(boss.max - Math.max(0, boss.hp));
      locked.push((off / 60).toFixed(2));
      times.push(Math.round(r.time - 540));
      lives.push(Math.round(r.hp));
    }
    console.log(
      "Nauro",
      label,
      style,
      results.join("/"),
      times.join("/"),
      lives.join("/"),
      "drain",
      heals.join("/"),
      "damage",
      dealt.join("/"),
      "airborne",
      locked.join("/"),
    );
  }
