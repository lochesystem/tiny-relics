// Twelve crests of compressed air. Coordinates in native pixel units, front at multiples of 16.
import { PNG } from "pngjs";
import fs from "node:fs";
const tile = 416,
  atlas = new PNG({ width: tile * 4, height: tile * 3 });
const colors = {
  k: 0x263151b0,
  b: 0x226f98c0,
  m: 0x42d2e6ed,
  t: 0x92fff6ff,
  w: 0xfffee2ff,
  o: 0xee9244ff,
  g: 0xffdd78ff,
  v: 0xb05e54ff,
  f: 0x5be7fa66,
  h: 0x96fffc44,
};
const curl = [
  "...........tttttttttt.......",
  ".......ttwwwwwwwwwwwwttt....",
  "....ttwwwtttmmmmmmmmttwwtt..",
  "..ttwwttmmmbbb.....bbmttwt..",
  ".twttmmbb............bmttwt.",
  "ttmmbb.........mtttm..bmttt.",
  "mbb...........twwwwtt..mmmt.",
  ".............twtmbmtt..bmm..",
  ".............ttmb..mt..bmt..",
  ".............mmmt....bmtt...",
  "..............bmmttttttm....",
  "................bbmmmmb.....",
];
const feather = [
  "...........w....",
  "..........gwo...",
  "........ggwgo...",
  ".....gggwwgo....",
  "..ggwwwggov.....",
  ".gwhgggoo.......",
  "goooov..........",
];
const grit = ["..g..", ".gwg.", "gwwwg", ".gwg.", "..g.."];
const tau = Math.PI * 2;
for (let i = 1; i <= 12; i++) {
  const radius = i * 16,
    centerX = (((i - 1) % 4) + 0.5) * tile,
    centerY = (((i - 1) >> 2) + 0.5) * tile;
  const ink = (x, y, c) => {
    if (!c || c === ".") return;
    if (Math.abs(x) >= 207 || Math.abs(y) >= 207) throw Error("tile overflow");
    atlas.data.writeUInt32BE(
      colors[c],
      ((centerY + Math.round(y)) * atlas.width + centerX + Math.round(x)) * 4,
    );
  };
  // Point samples on the crest. Use a new cut of the spray at each beat.
  for (let y = -radius - 5; y <= radius + 5; y++)
    for (let x = -radius - 5; x <= radius + 5; x++) {
      const d = Math.hypot(x, y),
        a = Math.atan2(y, x),
        f = Math.sin(a * 12 + 0.33 * i),
        r = Math.sin(a * 7 - 0.21 * i),
        s = Math.sin(a * 31 - 0.36 * i);
      const j = Math.round(radius - d + f * 1.4 + r * 1.1 + s * 0.6);
      const depth = 4 + Math.round(2 * f + 2 * s);
      if (j < 0 || j > 16) continue;
      const cut = Math.cos(a * 9 + 0.14 * i) + s * 0.35;
      const fade = Math.max(0, i - 9) * 0.19;
      if (j === 0 && cut > -0.5 + fade) ink(x, y, "t");
      else if (j === 1) ink(x, y, cut < -0.84 ? "m" : "w");
      else if (j <= depth && cut > -0.91 + fade)
        ink(x, y, j <= 2 ? "t" : j < depth - 1 ? "m" : "b");
      else if (j < depth + 5 + 3 * r && j > depth) ink(x, y, "f");
      else if (j === Math.round(12 + 2 * f + r) && s > 0.25 && i > 2)
        ink(x, y, "t");
      else if (j === Math.round(14 + 2 * f + r) && s > 0.34 && i > 2)
        ink(x, y, "h");
    }
  // Hand-painted gusts, amber quills and flecks laid tangent to the moving rim.
  function stamp(rows, a, r, flip) {
    const u = Math.sin(a),
      v = Math.cos(a);
    for (let y = 0; y < rows.length; y++)
      for (let x = 0; x < rows[y].length; x++) {
        const j = (x - rows[0].length * 0.5) * flip,
          k = r - y;
        ink(k * v - j * u, k * u + j * v, rows[y][x]);
      }
  }
  for (let k = 0; k < 12; k++) {
    const a = (tau * k) / 12;
    if (i > 2 && (i > 5 || k % 2 === 0))
      stamp(
        curl,
        a + 0.022 * i,
        radius + 2 + Math.round(2 * Math.sin(k * 4 + i * 0.61)),
        k % 2 ? -1 : 1,
      );
    if (i > 1 && (i > 3 || k % 2))
      stamp(feather, a + 0.239 - 0.012 * i, radius + 5, k % 2 ? 1 : -1);
    if (i > 2 && i < 12) {
      stamp(
        grit,
        a + 0.16 + 0.023 * (i % 3),
        radius + 6 + Math.round(4 * Math.sin(k + 2 * i)),
        1,
      );
      for (let j = 0; j < 4; j++) {
        const b = a + 0.09 * j + 0.01 * i,
          d = radius - 13 - ((i * 3 + j * 11 + k * 7) % 26);
        ink(Math.cos(b) * d, Math.sin(b) * d, j % 2 ? "t" : "g");
      }
    }
  }
}
fs.writeFileSync(
  "src/force-wave.png",
  PNG.sync.write(atlas, { deflateLevel: 9 }),
);
