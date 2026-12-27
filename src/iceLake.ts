import { surfaceGrid, way, seals, type SnowTravel } from "./snow.ts";
import { pixels, ramp, type Ctx } from "./pixels.ts";
const { round: R, sin, cos, PI } = Math;
const slate = ramp("131c3b 18284a 22395b 304b70 45658a 6489a7 89b8cc");
const bronze = ramp("594353 84615c b4835d d6ae77");
const frost = ramp("273f6b 385882 4e779d 6495b7 83b6cf a8d8e4");

// A foreshortened pavement assembled from individual copper-edged stones.
function sanctuary(g: Ctx, x: number, y: number, r: number) {
  const { oval, line, poly, path, box } = pixels(g);
  const ring = (d: number, c: string) => oval(0, 0, d, d * 0.72, c);
  g.save();
  g.translate(x, y);
  oval(0, 4, r + 3, r * 0.72, slate[0]);
  for (let i = 0; i < 5; i++) ring(r + 2 - i, slate[[4, 2, 1, 5, 1][i]]);
  ring(r - 3, slate[3]);
  const polar = (a: number, d: number): [number, number] => [
    cos(a) * d,
    sin(a) * d * 0.72,
  ];
  for (let i = 0; i < 32; i++) {
    const a = (i * PI) / 16;
    line(...polar(a, r - 2), ...polar(a, r - 13), slate[1]);
    line(...polar(a + 0.02, r - 3), ...polar(a + 0.02, r - 11), slate[4]);
    const [u, v] = polar(a + PI / 32, r - 7);
    if (i % 4 === 0) {
      poly(slate[0], u - 5, v, u, v - 4, u + 5, v, u, v + 4);
      poly(bronze[2], u - 3, v, u, v - 3, u + 3, v, u, v + 3);
      box(u - 1, v - 1, 2, 2, "#9de9e5");
    } else line(...polar(a + 0.08, r - 5), ...polar(a + 0.12, r - 9), slate[5]);
  }
  ring(r - 12, slate[1]);
  ring(r - 13, bronze[1]);
  ring(r - 14, slate[1]);
  ring(r - 16, slate[2]);
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8,
      d = r - 17;
    poly(
      i % 2 ? slate[3] : slate[1],
      0,
      0,
      ...polar(a, d),
      ...polar(a + 0.18, d - 4),
      ...polar(a + 0.38, d),
    );
  }
  if (r < 70) {
    for (let j = 0; j < 6; j++) {
      const a = (j * PI) / 3,
        d = r - 20;
      line(0, 0, ...polar(a, d), slate[5], 2);
      for (let k of [-1, 1])
        line(
          ...polar(a, d * 0.56),
          ...polar(a + k * 0.31, d * 0.83),
          slate[5],
          2,
        );
    }
    ring(8, slate[1]);
    ring(6, bronze[2]);
    ring(4, slate[5]);
    g.restore();
    return;
  }
  // Iria's ivory mask, extended primary feathers and copper crown.
  for (let side of [-1, 1]) {
    g.save();
    g.scale(side, 1);
    const s = (r - 15) / 71;
    const tile = (color: string, ...v: number[]) =>
      poly(color, ...v.map((n) => R(n * s)));
    for (let i = 0; i < 5; i++) {
      const u = 66 - i * 6,
        v = -16 + i * 10;
      tile(slate[0], 10, -6 + i * 4, u, v, u - 9, v + 10, 9, 9 + i * 4);
      tile(
        slate[4],
        12,
        -5 + i * 4,
        u - 3,
        v + 2,
        u - 10,
        v + 8,
        10,
        7 + i * 4,
      );
      tile(slate[5], u - 6, v + 3, u - 10, v + 6, 15, 2 + i * 5);
    }
    tile(slate[0], 0, -19, 31, -30, 22, 5, 0, 31);
    tile(slate[4], 0, -15, 27, -26, 18, 4, 0, 26);
    tile(slate[1], 0, -7, 19, -12, 15, 3, 0, 15);
    tile(bronze[2], 5, -4, 16, -8, 12, 0, 7, 0);
    tile(slate[5], 0, -15, 27, -26, 4, -7, 0, -9);
    tile(bronze[2], 0, -23, 14, -35, 10, -24, 0, -19);
    for (let j = 0; j < 3; j++)
      tile(slate[5], 1, 25 + j * 6, 13 - j * 3, 20 + j * 6, 1, 29 + j * 6);
    g.restore();
  }
  poly(bronze[2], -4, 2, 0, -3, 4, 2, 0, 10);
  poly(slate[5], -4, -r * 0.38, 0, -r * 0.48, 4, -r * 0.38, 0, -r * 0.31);
  g.restore();
}
export function* lake(g: Ctx) {
  const { line, box, poly, path } = pixels(g);
  let seed = 921;
  const n = (m: number) =>
    Math.floor(
      ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296) * m,
    );
  // Long blue veins beneath the lake. Keep the contrast below the enemies.
  const blue = ramp("172440 1c2d52 20365f 233e69 294976 305580 35638b 397593");
  for (let y = 0; y < 1440; y += 2) {
    if (y % 32 === 0) yield;
    let last = 0,
      start = 0;
    for (let x = 0; x < 1080; x += 2) {
      const k =
        3.6 +
        1.4 * sin(x * 0.016 + y * 0.019 + sin(y * 0.04)) +
        0.9 * cos(y * 0.031 - x * 0.007) +
        0.62 * sin(x * 0.032 + y * 0.06) +
        0.35 * sin(x * 0.085 - y * 0.13);
      const c = Math.max(0, Math.min(7, Math.floor(k)));
      if (c !== last) {
        if (x > start) box(start, y, x - start, 2, blue[last]);
        start = x;
        last = c;
      }
    }
    box(start, y, 1080 - start, 2, blue[last]);
  }
  for (const [x, y] of [
    [275, 437],
    [755, 799],
    [520, 1200],
    [841, 307],
  ]) {
    g.save();
    g.translate(x, y);
    g.globalAlpha = 0.42;
    poly(
      "#101b40",
      -90,
      16,
      -56,
      8,
      -19,
      -13,
      7,
      -18,
      30,
      -14,
      49,
      -3,
      48,
      6,
      21,
      13,
      -9,
      11,
      -54,
      12,
      -77,
      26,
      -75,
      18,
    );
    poly("#101b40", 8, 7, -7, 23, -26, 27, -11, 8);
    path("#65bcce", 1, -55, 9, -12, -9, 13, -10, 33, -5);
    for (let i = 0; i < 6; i++) line(9 + i * 4, 5, 14 + i * 4, 9, "#4188a2");
    box(28, -2, 3, 2, "#9ae1eb");
    g.restore();
  }
  for (let i = 0; i < 340; i++) {
    if (i % 40 === 0) yield;
    let x = n(1080),
      y = n(1440),
      a = n(6);
    const deep = i % 8 === 0;
    for (let j = 0; j < 6; j++) {
      const u = R(x + cos(a) * (8 + n(28))),
        v = R(y + sin(a) * (7 + n(14)));
      if (deep) {
        poly("#142449ab", x, y, u, v, u, v + 3, x, y + 5);
        line(x, y + 5, u, v + 3, "#50cbd480");
      }
      line(x, y + 1, u, v + 1, deep ? "#65e9ef88" : "#8bdbff35");
      line(x, y, u, v, "#0d245479");
      if (j === 2) path("#94dfea55", 1, x, y, x - 7, y - 9, x - 19, y - 11);
      x = u;
      y = v;
      a += (n(8) - 3.5) * 0.32;
    }
  }
  for (let i = 0; i < 4400; i++) {
    let x = n(1080),
      y = n(1440);
    box(x, y, 1 + n(14), 1, i % 3 ? "#a9ffff21" : "#10265142");
    if (i % 9 === 0) box(x + 6, y - 2, 4, 1, "#81e3f64a");
  }
  // Drowned procession way with missing stones and inlaid borders.
  for (let y = 65; y < 1440; y += 17) {
    if ((y - 65) % 51 === 0) yield;
    const x = way(y);
    for (let j = -2; j <= 2; j++) {
      if (n(10) < 3) continue;
      const u = x + j * 22 + (y % 2 ? 4 : -4);
      box(u - 10, y, 21, 16, "#14224371");
      box(u - 9, y + 1, 19, 14, "#53638760");
      box(u - 9, y + 1, 17, 1, "#96dcea38");
      box(u - 8, y + 2, 1, 9, "#96dcea38");
      if (Math.abs(j) === 2)
        path("#cea87680", 1, u, y, u + 4 * j, y + 8, u, y + 15);
    }
  }
  const grid = surfaceGrid();
  const snow = ramp("476285 59779c 6e90b2 7ea1c1 90b4cd a3c9da badbe7");
  for (let y = 0; y < 1440; y += 2) {
    if (y % 40 === 0) yield;
    let start = 0,
      last = -1;
    for (let x = 0; x <= 1080; x += 2) {
      const i = (y >> 1) * 540 + (x >> 1);
      let k = -1;
      if (x < 1080 && grid[i] === 1) {
        const fold =
          sin(y / 9 + sin(x / 23)) +
          cos((x - y) / 27) +
          0.45 * sin(y / 4 + x / 17);
        k =
          grid[i + 540] !== 1
            ? 0
            : grid[i + 1080] !== 1
              ? 1
              : grid[i - 540] !== 1
                ? 6
                : Math.max(2, Math.min(5, Math.floor(3.85 + fold * 0.69)));
      }
      if (k !== last) {
        if (last >= 0) box(start, y, x - start, 2, snow[last]);
        last = k;
        start = x;
      }
    }
  }
  for (let j = 0; j < 10100; j++) {
    const x = n(1080),
      y = n(1440);
    if (grid[(y >> 1) * 540 + (x >> 1)] === 1) {
      box(x, y, n(7) + 1, 1, j % 3 ? "#def7ff55" : "#46639561");
      if (j % 7 === 0) box(x - 3, y + 2, 3, 1, "#e2f8ff88");
    }
  }
  // Tall shelves along the rim, fractured where the ice meets dark water.
  for (const side of [-1, 1]) {
    g.save();
    if (side < 0) {
      g.translate(1080, 0);
      g.scale(-1, 1);
    }
    for (let y = 60; y < 1440; y += 160) {
      yield;
      let x = R(22 + sin(y * 0.022) * 15);
      for (let k = 0; k < 10; k++) {
        const v = y + 16 * k,
          u = R(22 + sin((v + 16) * 0.022) * 15) + (k === 9 ? 0 : n(12));
        poly("#112140", 0, v, x, v, u, v + 16, 0, v + 16);
        poly("#1d5e80", x, v, x + 7, v, u + 6, v + 16, u, v + 16);
        line(x + 8, v, u + 7, v + 16, "#6bc5d6");
        line(x + 12, v, u + 11, v + 16, "#4498af");
        x = u;
      }
      for (let j = 0; j < 5; j++) {
        let u = n(23),
          v = y + n(155),
          d = n(8) + 3;
        poly(
          "#33749c",
          u - d,
          v,
          u,
          v - 4,
          u + d,
          v - 1,
          u + 3,
          v + 5,
          u - d,
          v + 2,
        );
        poly("#8bb8d2", u - d, v, u, v - 4, u + d, v - 1, u + 3, v + 2);
      }
    }
    g.restore();
  }
  for (const [x, y, r] of seals) {
    yield;
    sanctuary(g, x, y, r);
  }
}
export function drift(
  g: Ctx,
  x: number,
  y: number,
  w: number,
  n: (m: number) => number,
  alpha: number,
) {
  const { box, poly } = pixels(g);
  g.save();
  g.globalAlpha = alpha;
  for (let j = 0; j < 6; j++) {
    const u = x + n(w) - w / 2,
      v = y + n(18) - 9,
      d = 6 + n(18);
    for (let k = 0; k < 4; k++) {
      const z = v - k * 2;
      poly(
        frost[k + 1],
        u - d,
        z,
        u - d / 2,
        z - 4,
        u + 4,
        z - 5,
        u + d,
        z - 2,
        u + d - 5,
        z + 2,
        u - 4,
        z + 3,
      );
    }
    box(u - 4, v - 11, 8, 1, "#ceebf6");
    box(u + d - 4, v + 4, n(10) + 2, 1, frost[4]);
  }
  g.restore();
}
// Draw packed powder first, then alternating heel and toe marks above it.
export function snowPath(
  g: Ctx,
  snow: SnowTravel,
  l: number,
  top: number,
  w: number,
  h: number,
  t: number,
  detailed: boolean,
) {
  const { box, oval } = pixels(g);
  g.save();
  for (let pass = 0; pass < 2; pass++) {
    for (const m of snow.marks) {
      const age = t - m.time;
      if (
        age > 22 ||
        m.x < l - 9 ||
        m.x > l + w + 9 ||
        m.y < top - 9 ||
        m.y > top + h + 9
      )
        continue;
      g.globalAlpha = Math.min(1, (22 - age) / 12);
      if (!pass) {
        oval(m.x, m.y, 6, 4, "#93afc970");
        oval(m.x, m.y, 5, 3, "#5378999c");
        if (detailed && m.side)
          box(
            m.x - m.dy * 5 * m.side,
            m.y + m.dx * 4 * m.side,
            2,
            1,
            "#c9f0ff",
          );
      } else if (m.side) {
        const x = m.x - m.dy * m.side * 2.5,
          y = m.y + m.dx * m.side * 2.5;
        box(x - 1, y, 3, 2, "#a5cde0");
        box(x - 1, y - 1, 3, 2, "#21395b");
        box(x - 1 + m.dx * 2, y - 1 + m.dy * 2, 3, 2, "#2b4264");
        if (detailed && age < 0.28) {
          const u = x - m.dy * m.side * (3 + age * 17),
            v = y + m.dx * m.side * 4 - 4 * sin(age * 11);
          box(u, v, 2, 2, "#e2faff");
          box(u - 3, v + 1, 1, 1, "#c7e6fa");
        }
      }
    }
  }
  g.restore();
}
