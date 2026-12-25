// Deterministic headless simulation, no artwork or GPU. Tests the same Run
// update called by Phaser. Optional --stress fast-forwards complete builds.
let seed = 42;
Math.random = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const { Run, dist, angle } = await import("../src/run.ts");
const { fresh, weapons } = await import("../src/data.ts");
const { segment } = await import("../src/tide.ts");
const { slot } = await import("../src/progression.ts");
function prepare(k, stress) {
  const save = fresh();
  if (k || stress)
    Object.assign(save, {
      lv: 30,
      kills: 1000,
      wins: 2,
      forestWins: 1,
      elites: 15,
      best: 900,
    });
  const r = new Run(
    k,
    save,
    [],
    undefined,
    process.argv.includes("--dunes") ? 2 : process.argv.includes("--forest"),
  );
  if (stress) {
    r.time = 710;
    r.nextWave = 750;
    r.nextChest = 740;
    r.nextElite = 735;
    r.cleared = true;
    r.lv = 32;
    r.need = 269;
    r.stats[0] = 64;
    r.stats[1] = 60;
    r.stats[10] = 30;
    r.build.slots = [1, 3, 10, 11].map((id) => ({
      ...slot(id),
      level: 8,
      evolved: true,
    }));
    r.build.blessings = [1, 8, 11];
    r.inv = 9999;
    r.build.slime = 6;
    r.build.morphed = true;
    for (let i = 0; i < 204; i++)
      r.spawn(i % 8, false, 40 + Math.random() * 148);
  }
  return r;
}
function pick(r) {
  const b = r.build;
  if (r.mode === "win") r.continueRun();
  if (
    r.mode === "play" &&
    b.blessings.length <
      (r.cleared ? 3 : r.time >= 360 ? 2 : r.time >= 180 ? 1 : 0)
  )
    b.bless(r);
  if (r.mode === "play") return;
  const score = (o) => {
    const existing = b.slots.find((s) => s.id === o.id);
    if (o.kind === "weapon")
      return existing ? 8 + existing.level * 0.4 : b.slots.length < 3 ? 13 : 8;
    if (o.kind === "passive")
      return [11, 10, 4, 5, 9, 4, 9, 5, 7, 8, 4, 9][o.id];
    if (o.kind === "element") return o.id === 10 ? 9 : 7;
    return 15;
  };
  const choices = r.offers.map(score);
  r.choose(choices.indexOf(Math.max(...choices)));
}
function avoid(r) {
  const p = r.p;
  const nearest = (arr) =>
    arr.reduce((b, c) => (!b || dist(p, c) < dist(p, b) ? c : b), null);
  const target =
    nearest(r.chests) || nearest(r.drops) || r.boss || nearest(r.enemies);
  let a = target ? angle(p, target) : r.time;
  if (target?.hp && dist(p, target) < Math.min(r.range * 0.7, 72)) a += 1.77;
  let best = 1e6,
    chosen = a;
  for (let i = 0; i < 12; i++) {
    const dir = a + (i * Math.PI) / 6,
      probe = { x: p.x + Math.cos(dir) * 31, y: p.y + Math.sin(dir) * 31 };
    let risk = 1 - Math.cos(dir - a);
    if (probe.x < 44 || probe.x > 1036 || probe.y < 86 || probe.y > 1393)
      risk += 20;
    for (const e of r.enemies)
      if (Math.abs(e.x - probe.x) < 45 && Math.abs(e.y - probe.y) < 45)
        risk += Math.max(0, e.r + 19 - dist(e, probe)) * 0.4;
    for (const m of r.sea.marks) {
      if (m.age - m.wait < -0.5 || m.age > m.wait + 0.42 || !m.power) continue;
      const reach = m.width + 12;
      risk += Math.max(0, reach - segment(probe, m.a, m.b)) * 0.53;
    }
    for (const e of r.zones)
      risk += Math.max(0, e.r + 10 - dist(e, probe)) * 0.6;
    for (const e of r.shots)
      if (e.k < 0) risk += Math.max(0, 18 - dist(e, probe)) * 0.35;
    if (risk < best) {
      best = risk;
      chosen = dir;
    }
  }
  return chosen;
}
const stress = process.argv.includes("--stress");
const ids = process.argv.filter((v) => /^\d+$/.test(v)).map(Number);
for (const k of stress
  ? [1]
  : ids.length
    ? ids
    : Array.from({ length: weapons.length }, (_, i) => i)) {
  for (const moving of stress ? [true] : [false, true]) {
    seed = 21946 + k;
    const r = prepare(k, stress);
    const hits = {};
    const hurt = r.hurt.bind(r);
    r.hurt = (power, type = "contact") => {
      const prev = r.hp;
      hurt(power, type);
      if (prev > r.hp) hits[type] = (hits[type] || 0) + Math.round(prev - r.hp);
    };
    if (process.argv.includes("--perks")) {
      r.max = r.hp = 125;
      r.stats[0] = 20;
      r.stats[3] = 30;
    }
    let n = 0,
      a = 0,
      peak = 0,
      maxShots = 0,
      lv9 = null;
    const start = performance.now();
    while (r.mode !== "loss" && n++ < (stress ? 1800 : 66000)) {
      pick(r);
      if (moving && n % 8 === 1) a = avoid(r);
      r.camera = {
        left: Math.max(0, Math.min(810, r.p.x - 135)),
        top: Math.max(0, Math.min(960, r.p.y - 240)),
        width: 270,
        height: 480,
      };
      r.stepGame(1 / 60, moving ? Math.cos(a) : 0, moving ? Math.sin(a) : 0);
      peak = Math.max(peak, r.enemies.length);
      maxShots = Math.max(maxShots, r.shots.length);
      if (!lv9 && r.time >= 540) lv9 = r.lv;
    }
    const ms = (performance.now() - start) / n;
    console.log(
      JSON.stringify({
        k,
        region: r.region,
        hits,
        slots: r.build.slots.map((s) => [s.id, s.level, s.fusion]),
        moving,
        seconds: Math.round(r.time),
        kills: r.kills,
        lv: r.lv,
        lv9,
        blessings: r.build.blessings.length,
        cleared: r.cleared,
        dps: Math.round(r.damage / (r.time - (stress ? 710 : 0))),
        peak,
        maxShots,
        msPerStep: +ms.toFixed(3),
      }),
    );
  }
}
