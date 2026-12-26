import {
  surface,
  pixels,
  ramp,
  brass as gold,
  jade,
  ink,
  type Ctx,
} from "./pixels.ts";
import { Frost } from "./glacier.ts";
const { sin, cos, PI, round: R, floor: F } = Math;
const metal = ramp("19142e 342039 623342 a25843 ce8050 f2b964 ffe4a0");
const night = ramp("16152b 26213e 393056 53426f 776098 9985b5 bbb5e0");
const grape = ramp("1e1530 382038 602443 872c49 af4353 d57363 ffc779");
const palettes = [night, grape, metal, jade];
const shades: Record<string, string> = {
  k: "191329",
  a: "28223e",
  b: "493555",
  c: "6c5476",
  d: "937497",
  e: "c6aed0",
  f: "ffedf1",
  h: "512338",
  m: "813741",
  n: "b05b38",
  o: "e18a45",
  p: "ffc95e",
  q: "ffe7a0",
  w: "fffbe0",
  u: "135060",
  i: "18918c",
  j: "55dbc7",
  l: "a8fff0",
};
const layouts = [
  [93, 172, 0],
  [85, 328, 1],
  [100, 526, 4],
  [106, 693, 2],
  [96, 850, 3],
  [108, 1029, 4],
  [85, 1190, 1],
  [251, 184, 3],
  [251, 340, 2],
  [252, 500, 1],
  [236, 690, 0],
  [237, 1026, 2],
  [251, 1209, 3],
  [246, 1362, 4],
  [396, 185, 4],
  [385, 507, 2],
  [410, 674, 3],
  [408, 870, 1],
  [404, 1185, 2],
  [668, 159, 2],
  [662, 521, 0],
  [674, 696, 3],
  [688, 849, 4],
  [664, 1016, 2],
  [674, 1361, 1],
  [835, 172, 1],
  [835, 338, 3],
  [853, 676, 2],
  [835, 838, 0],
  [851, 1200, 4],
  [848, 1356, 3],
  [985, 183, 4],
  [958, 515, 0],
  [965, 683, 1],
  [984, 866, 2],
  [977, 1021, 3],
  [981, 1197, 1],
  [966, 1380, 0],
  [428, 292, 0],
  [644, 313, 1],
  [535, 125, 3],
  [698, 210, 4],
];
const faces = [
  [540, 240, 83],
  [291, 611, 64],
  [843, 516, 52],
  [580, 863, 96],
  [233, 1157, 56],
  [823, 1240, 77],
];
// A fluted column with five different working mechanisms, drawn on a 72 x 92 grid.
function architecture(type: number, phase: number) {
  const g = surface(72, 92);
  g.translate(36, 84);
  const { box, oval, line, path, poly, dot, gem } = pixels(g);
  const s = new Frost(),
    stamp = (x: number, y: number, r: string) =>
      s.stamp(x, y, r.trim().replaceAll("\n", "/"));
  const dark = night[0],
    wave = [0, 1, 2, 2, 1, 0, -1, -2, -2, -1][phase];
  function lip(y: number, w: number) {
    box(-w - 1, y - 1, w * 2 + 3, 6, dark);
    box(-w, y, w * 2 + 1, 4, metal[2]);
    box(-w, y, w * 2, 1, metal[5]);
    box(-w + 2, y + 1, w * 2 - 4, 1, metal[4]);
    for (let x = -w + 3; x < w; x += 6) dot(x, y + 3, metal[3]);
  }
  oval(0, 0, 22, 5, "#110e2855");
  lip(-4, 16);
  lip(-9, 14);
  const level = [-25, -21, -27, -24, -18][type];
  box(-12, level, 25, -level - 10, dark);
  for (const z of [-1, 1]) {
    box(z * 9 - 2, level, 5, -level - 10, night[2]);
    line(z * 9 - 2, level, z * 9 - 2, -11, night[4]);
    path(metal[3], 1, z * 6, level, z * 6, -15, z * 3, -12);
  }
  gem(0, level / 2 - 5, 3, 5, palettes[(type + 1) % 4]);
  lip(level - 4, 16);
  const top = level - 5;
  if (type === 0) {
    // Suspended bronze bell, with the clapper following the swing.
    for (const z of [-1, 1]) {
      box(z * 15 - 2, -60, 5, 31, dark);
      box(z * 15 - 1, -58, 2, 29, metal[3]);
      for (const y of [-60, -36]) box(z * 15 - 3, y, 7, 3, metal[4]);
    }
    poly(dark, -21, -58, -12, -65, 0, -81, 12, -65, 21, -58);
    for (let i = 0; i < 5; i++) {
      const y = -78 + i * 4,
        w = 2 + i * 3;
      box(-w, y, w * 2 + 1, 4, night[2]);
      box(-w, y, w, 2, night[4]);
      line(-w, y + 3, w, y + 3, night[1]);
    }
    path(metal[5], 1, -20, -59, -10, -66, 0, -80, 10, -66, 20, -59);
    gem(0, -70, 3, 5, jade);
    lip(-60, 19);
    line(0, -57, wave, -51, metal[4], 3);
    stamp(
      wave * 2 - 10,
      -52,
      `
........mpqpm
.......mqphopm
......mnpqpponm
.....nopqwqpponm
....npqwqponmmonn
....opwppomnmmnno
...mpqpoomnnnmnnon
...npwponnomponnom
...opqponmopqponom
...oppponmnpqonomm
..mppponnmmopomnnmm
..npqponommmomnnnno
..opqpppooooooooopn
.npwwqqpppppppqqppon
mqpoonmmmmhhmmnnnoopm
hmmmmhhhhhahhhhhmmmmm
`,
    );
    oval(wave * 3, -35, 3, 3, metal[3]);
    dot(wave * 3 - 1, -36, gold[5], 2);
  } else if (type === 1) {
    for (const [x, base, i] of [
      [-11, -45, 1],
      [0, -57, 0],
      [10, -41, 4],
    ]) {
      const h = top - base;
      box(x - 4, base, 9, h, dark);
      box(x - 3, base, 7, h, "#c57252");
      box(x - 3, base, 5, h, "#f5b868");
      box(x - 2, base, 2, h - 2, "#ffe1a3");
      stamp(
        x - 4,
        base - 1,
        ".qqwwwqp/qqwwqqqpo/wqwqpqqpo/.wpp.pqo/.qp..pq/.q...pq/.....p",
      );
      line(x, base - 2, x, base, ink);
      const a = (phase + i) % 10,
        d = [0, 1, 1, 2, 0, -1, -2, -1, 0, 1][a],
        v = [0, -1, -3, 0, 1, -1, 0, -2, -1, 0][a];
      poly(
        "#f55432",
        x - 3,
        base - 3,
        x - 3,
        base - 7,
        x + d,
        base - 13 + v,
        x + d + 1,
        base - 9,
        x + 3,
        base - 6,
        x + 3,
        base - 2,
      );
      oval(x, base - 5, 2, 4, "#ffac33");
      line(x, base - 5, x + d, base - 10 + v, "#ffcc45");
      oval(x, base - 4, 1, 2, "#fffac6");
      dot(x + d, base - 7, "#fff8ab");
    }
  } else if (type === 2) {
    // Pipe organ with alternating brass and black keys.
    for (let i = -3; i <= 3; i++) {
      const x = i * 5,
        y = -71 + Math.abs(i) * 6;
      box(x - 2, y, 5, -36 - y, dark);
      box(x - 1, y, 3, -36 - y, metal[3]);
      line(x - 1, y, x - 1, -38, metal[5]);
      box(x - 2, y, 5, 2, metal[4]);
      box(x - 1, y + 3, 3, 4, ink);
      box(x - 1, y + 7, 3, 1, metal[5]);
    }
    lip(-41, 19);
    for (let i = -5; i <= 5; i++) {
      box(3 * i, -37, 2, 5, phase === i + 5 ? gold[3] : gold[5]);
      if (i % 3) box(3 * i + 1, -37, 2, 3, ink);
    }
  } else if (type === 3) {
    // Twin Tails owl, wings wrapped around a lantern.
    stamp(
      -13,
      -58,
      `
m........................m
noo........pppp........oon
noppo....mpqwwqpm....oppon
.mopponmnopponnoponmnopom
..nopqqponomhahmonopqqpon
..monopqpppnommonpppqponm
..abmmmnoppqqqqpponmmmbba
..abcaaakkmnppnmkkaaaacba
..abcdakkkammomakkkadcbaa
...abccdaakknnkkkaadccba
....aabbcckappakccbbbaa
....cabbbbakqqkabbbbbac
...bcdecbbaann aabbcedcb
..abccdebcbbaabbcbdeccba
..bcbbcdcbcbccbc bcdcb bcb
.acdcabcbaappppaabcbacdca
.bedcbabbnpqwwqpnbbab cdeb
.bdcdbbaanpouuopnaabbcdcb
.bcccbcaamoujjuomaacbcccb
.abccbbcamplwwlp macbbccba
..abccbaamnljjlnmaabccba
...abcbaamnoii onmaabcba
....abbabmnoooonmbabba
......aaabnoooonbaaa
.......mbaammmmaabm
......mopmnaaa anmpom
......nponm....mnopn
`.replaceAll(" ", ""),
    );
    for (let i of [-7, 6])
      stamp(i - 1, -51, phase === 6 ? "iii" : "ijj/llj/uju");
  } else {
    for (const z of [-1, 1]) {
      box(z * 11 - 2, -57, 5, 35, dark);
      box(z * 11 - 1, -56, 3, 32, metal[4]);
      line(z * 11, -55, z * 11, -24, metal[5]);
    }
    lip(-60, 15);
    lip(-25, 15);
    for (let j = 0; j < 14; j++)
      for (let z of [-1, 1]) {
        const w = Math.min(8, 1 + F(j * 0.68)),
          y = -41 + z * j;
        box(-w, y, 2 * w + 1, 1, "#313960");
        dot(-w, y, "#83a8bc");
        dot(w, y, "#556b89");
        if (
          (z < 0 && j > 3 && j < 12 - F(phase / 2)) ||
          (z > 0 && j > 10 - F(phase / 2))
        )
          box(-w + 1, y, w * 2 - 1, 1, metal[4]);
      }
    line(0, -45, 0, -33, gold[4]);
    dot(0, -40 + (phase % 5), gold[6]);
  }
  s.paint(g, shades);
  return g.canvas;
}
function halo(color: string) {
  const g = surface(144);
  const light = g.createRadialGradient(72, 72, 1, 72, 72, 72);
  light.addColorStop(0, color + "99");
  light.addColorStop(0.35, color + "45");
  light.addColorStop(1, color + "00");
  g.fillStyle = light;
  g.fillRect(0, 0, 144, 144);
  return g.canvas;
}
export function* belfry() {
  const g = surface(1080, 1440),
    floor = g.canvas;
  const { box, line, path, oval, poly, star, dot } = pixels(g);
  let seed = 924;
  const n = (m: number) =>
    F(
      ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) * m) / 4294967296,
    );
  const obstacles = layouts.map(([x, y]) => ({ x, y, r: 15 })),
    props = new Map(layouts.map(([x, y, k]) => [y * 1080 + x, k]));
  const atlas = new Map<number, HTMLCanvasElement>();
  const warm = halo("#ff8830"),
    cold = halo("#3ebdd8");
  const stone = [
    "29243c 332942 40314b 4a364f 523951 684659",
    "242039 2b2944 36324f 393956 414361 5d5875",
    "311e34 3e253d 502c42 583246 613549 774553",
    "211c34 292338 302944 362f4b 3f3652 504461",
  ].map(ramp);
  box(0, 0, 1080, 1440, night[0]);
  for (let y = 0; y < 1440; y += 18) {
    if (y % 90 === 0) yield;
    const p = stone[F(y / 360)];
    for (let x = -n(42); x < 1080;) {
      const w = 34 + n(24),
        c = n(3) + 2;
      box(x, y, w - 1, 18, p[1]);
      box(x + 1, y + 1, w - 2, 15, p[c]);
      box(x + 1, y + 1, w - 5, 1, p[5]);
      box(x + 2, y + 15, w - 4, 1, p[2]);
      for (let i = 0; i < 6; i++)
        box(x + 2 + n(w - 9), y + 2 + n(12), 1 + n(7), 1, p[2 + n(3)]);
      if (n(7) === 0)
        path(p[1], 1, x + 9, y, x + 15, y + 5, x + 12, y + 7, x + 17, y + 11);
      x += w;
    }
  }
  for (let i = 0; i < 38; i++) {
    const x = n(1080),
      y = n(1440);
    g.globalAlpha = 0.33;
    g.drawImage(i % 3 ? cold : warm, x - 155, y - 150, 310, 300);
  }
  g.globalAlpha = 1;
  // Runners stop at the crossing, with gilded hems and worn tassels.
  for (const [x, y, h] of [
    [540, 70, 104],
    [540, 308, 279],
    [292, 403, 164],
    [843, 573, 240],
    [580, 952, 400],
    [235, 1226, 185],
    [826, 850, 327],
  ]) {
    for (let j = 0; j < 80; j++) {
      const d = Math.abs(j - 40);
      box(
        x - 40 + j,
        y,
        1,
        h + n(6),
        d >= 38
          ? night[0]
          : d === 36 || d === 32
            ? metal[3]
            : d > 31
              ? grape[1]
              : grape[n(6) ? 2 : 1],
      );
      if (j % 3 === 0) box(x - 40 + j, y + h + 2, 1, 2 + n(5), metal[4]);
    }
    for (let z = y + 22; z < y + h - 16; z += 42) {
      for (let k of [-1, 1]) {
        path(grape[3], 2, x, z - 15, x + 13 * k, z, x, z + 15);
        path(
          metal[3],
          1,
          x + 24 * k,
          z - 17,
          x + 17 * k,
          z - 10,
          x + 25 * k,
          z,
          x + 17 * k,
          z + 10,
          x + 24 * k,
          z + 17,
        );
      }
      star(x, z, grape[3], 3);
    }
    box(x - 40, y + h - 4, 80, 2, metal[3]);
  }
  for (const y of [78, 379, 722, 1080, 1412]) {
    box(0, y, 1080, 11, night[0]);
    box(0, y + 1, 1080, 1, metal[3]);
    box(0, y + 8, 1080, 1, metal[3]);
    for (let x = 2; x < 1080; x += 26) {
      box(x, y + 3, 22, 4, night[2]);
      box(x + 1, y + 3, 21, 1, night[3]);
      dot(x + 1, y + 5, metal[4]);
      dot(x + 20, y + 5, metal[4]);
    }
  }
  for (const x of [0, 1017]) {
    for (let y = 0; y < 1440; y += 9)
      for (let j = 0; j < 5; j++) {
        const u = x + j * 13 - (y % 2) * 5;
        box(u, y, 12, 10, night[1]);
        box(u + 1, y, 10, 7, night[2]);
        box(u + 2, y + 7, 8, 1, night[3]);
      }
    const u = x ? 1012 : 60;
    box(u, 0, 10, 1440, night[0]);
    box(u + 2, 0, 5, 1440, metal[3]);
    box(u + 3, 0, 1, 1440, metal[5]);
    for (let y = 25; y < 1440; y += 54) {
      box(u - 2, y, 14, 7, metal[2]);
      box(u, y + 2, 10, 2, metal[4]);
    }
  }
  yield;
  // The nave dial, rosettes of cut glass and the four-point compass in the crypt.
  for (const [i, [x, y, d]] of faces.entries()) {
    g.save();
    g.translate(x, y);
    const p = [
      ["272339", "4a394d", "835150", "bf7855"],
      ["242541", "3f456a", "3a6979", "729499"],
      ["38223e", "553355", "8a4863", "bc725e"],
    ][i % 3].map((c) => "#" + c);
    for (const [j, c] of [night[0], p[2], p[1], p[0], p[2], p[0]].entries()) {
      const r = d - [0, 2, 3, 6, 14, 16][j];
      oval(0, 0, r, R(r * 0.74), c);
    }
    const N = [12, 8, 6, 16, 4, 10][i];
    function point(a: number, r: number) {
      return [R(cos(a) * r), R(sin(a) * r * 0.74)] as const;
    }
    for (let k = 0; k < N; k++) {
      const a = (k * 2 * PI) / N - PI / 2,
        b = PI / N,
        r = (d - 19) * (k % 2 ? 0.72 : 1);
      const u = point(a, r),
        v = point(a - b * 0.87, r * 0.46),
        w = point(a + b * 0.87, r * 0.46);
      poly(p[1], 0, 0, ...v, ...u, ...w);
      poly(p[2] + "88", 0, 0, ...v, ...u);
      path(p[2], 1, ...v, ...u, ...w);
      const [cx, cy] = point(a, d - 10);
      line(cx - 2, cy, cx + 2, cy, p[3]);
      line(cx, cy - 3, cx, cy + 3, p[3]);
      for (let j = 1; j < 5; j++)
        line(
          ...point(a + j * b * 0.4, d - 12),
          ...point(a + j * b * 0.4, d - 9),
          p[2],
        );
    }
    oval(0, 0, d * 0.22, d * 0.16, p[2]);
    oval(0, 0, d * 0.2, d * 0.14, p[0]);
    g.restore();
    yield;
  }
  // Ivy and fallen leaves hug the bases and cracked seams.
  // Sagging chains with alternating ribbons and keys, set into the floor layer.
  g.save();
  g.globalAlpha = 0.72;
  for (const [x, y, u, v, sag] of [
    [93, 156, 251, 168, 41],
    [251, 168, 396, 169, 32],
    [428, 276, 251, 324, 22],
    [644, 297, 835, 322, 43],
    [958, 499, 835, 322, 52],
    [100, 510, 252, 484, 28],
    [410, 658, 236, 674, 49],
    [674, 680, 853, 660, 36],
    [96, 834, 408, 854, 61],
    [688, 833, 835, 822, 39],
    [835, 822, 984, 850, 26],
    [108, 1013, 237, 1010, 30],
    [404, 1169, 251, 1193, 50],
    [851, 1184, 981, 1181, 59],
    [674, 1345, 848, 1340, 36],
  ]) {
    const count = R(Math.hypot(x - u, y - v) / 3);
    for (let k = 0; k < count; k++) {
      const t = k / count,
        a = R(x + (u - x) * t),
        b = R(y + (v - y) * t + 4 * sag * t * (1 - t));
      box(a - 1, b, 4, 3, night[0]);
      box(a - 1, b, 3, k % 2 ? 1 : 2, metal[3]);
      dot(a, b, metal[4]);
      if (k === F(count / 2)) {
        oval(a, b, 6, 6, night[0]);
        oval(a, b, 5, 5, metal[3]);
        oval(a, b, 4, 4, night[1]);
        star(a, b, metal[5], 2);
        line(a, b + 6, a, b + 12, night[0], 3);
        line(a, b + 6, a, b + 11, metal[4]);
        box(a, b + 9, 3, 2, metal[4]);
      } else if (k === R(count * 0.31) || k === R(count * 0.69)) {
        poly(
          night[0],
          a - 5,
          b,
          a + 5,
          b,
          a + 5,
          b + 11,
          a,
          b + 16,
          a - 5,
          b + 11,
        );
        poly(
          grape[3],
          a - 4,
          b,
          a + 4,
          b,
          a + 4,
          b + 10,
          a,
          b + 14,
          a - 4,
          b + 10,
        );
        box(a - 3, b, 1, 10, grape[4]);
        star(a, b + 6, metal[4], 2);
      }
    }
  }
  g.restore();
  // Tracery in the light cast through the high windows.
  const rays = surface(210, 330);
  const glass = pixels(rays);
  for (let i = 0; i < 5; i++) {
    const x = 110 + i * 19;
    for (let j = 0; j < 4; j++) {
      const y = 20 + j * 72,
        a = x - j * 24;
      glass.poly(
        i % 2 ? "#ae9aff0c" : "#78dbff0e",
        a,
        y,
        a + 16,
        y,
        a - 7,
        y + 68,
        a - 23,
        y + 68,
      );
    }
  }
  for (const [x, y, type] of layouts) {
    poly(
      "#160e2e51",
      x - 15,
      y - 2,
      x - 47,
      y + 21,
      x - 27,
      y + 25,
      x + 14,
      y + 1,
    );
    for (let j = 0; j < 2; j++) {
      let u = x + (j ? 13 : -12),
        v = y + 1;
      for (let k = 0; k < 6 + n(7); k++) {
        const a = u + (j ? 1 : -1) * (1 + n(5)),
          b = v + n(7) - 3;
        line(u, v, a, b, night[0], 2);
        u = a;
        v = b;
        if (n(3)) {
          const z = n(2) ? 1 : -1;
          poly(
            "#172137",
            u,
            v,
            u - 4,
            v + z * 4,
            u - 3,
            v + z * 7,
            u + 2,
            v + z * 5,
          );
          line(u - 2, v + z * 5, u, v + z, "#26605b", 2);
          dot(u - 2, v + z * 5, "#539171");
        } else box(u, v, 2, 2, metal[4]);
      }
    }
    if (type === 1)
      for (let i = 0; i < 6; i++) {
        let u = x + n(39) - 22,
          v = y + 4 + n(7);
        oval(u, v, 2 + n(3), 1, metal[3]);
        line(u - 1, v - 1, u + 1, v - 1, metal[5]);
      }
  }
  for (let j = 0; j < 64; j++) {
    const x = n(1080),
      y = n(1440);
    for (let i = 0; i < 9; i++) {
      const u = x + n(52),
        v = y + n(20);
      box(u, v, 4, 2, night[1]);
      line(u, v, u + 2, v - 1, n(3) ? night[3] : metal[3]);
    }
  }
  const works = [
    [462, 295, 18],
    [611, 187, 16],
    [742, 358, 30],
    [784, 380, 15],
    [310, 793, 28],
    [577, 1168, 43],
    [823, 1363, 27],
    [372, 542, 17],
    [416, 568, 32],
    [713, 959, 28],
  ];
  for (const [x, y, r] of works) {
    oval(x, y, r + 4, (r + 4) * 0.76, metal[3]);
    oval(x, y, r + 3, (r + 3) * 0.76, night[0]);
  }
  yield;
  return {
    floor,
    obstacles,
    drawGround(
      c: Ctx,
      l: number,
      top: number,
      w: number,
      h: number,
      t: number,
    ) {
      const { line, oval, dot } = pixels(c);
      c.save();
      c.globalCompositeOperation = "lighter";
      for (const [x, y] of [
        [300, 120],
        [707, 392],
        [93, 610],
        [542, 777],
        [790, 1042],
        [210, 1140],
      ]) {
        if (x > l + w || x + 210 < l || y > top + h || y + 330 < top) continue;
        c.globalAlpha = 0.72 + 0.24 * sin(t * 0.73 + x);
        c.drawImage(rays.canvas, x, y);
      }
      c.restore();
      for (const [x, y, r] of works) {
        if (x < l - r || x > l + w + r || y < top - r || y > top + h + r)
          continue;
        const a = ((r > 22 ? 0.43 : -0.73) * F(t * 12)) / 12;
        oval(x, y, r - 2, (r - 2) * 0.76, metal[2]);
        oval(x, y, r - 5, (r - 5) * 0.76, night[1]);
        for (let k = 0; k < 12; k++) {
          const b = a + (k * PI) / 6,
            dx = cos(b),
            dy = 0.76 * sin(b);
          line(
            x + dx * (r - 3),
            y + dy * (r - 3),
            x + dx * r,
            y + dy * r,
            metal[3],
            4,
          );
          if (k % 2 === 0)
            line(x, y, x + dx * (r - 3), y + dy * (r - 3), metal[3], 2);
        }
        oval(x, y, 5, 4, metal[2]);
        dot(x - 1, y - 2, metal[4], 3);
      }
      for (const [i, [x, y, d]] of faces.entries()) {
        if (x < l - d || x > l + w + d || y < top - d || y > top + h + d)
          continue;
        const a = (F(t) * PI) / 30 + i - 0.92;
        if (i % 3 === 0)
          for (const [b, r] of [
            [a, d * 0.74],
            [a / 12 + 3.75, d * 0.48],
          ]) {
            const u = x + cos(b) * r,
              v = y + sin(b) * r * 0.74;
            line(x, y, u, v, night[0], 5);
            line(x, y, u, v, metal[4], 2);
            dot(u, v, metal[5], 2);
          }
        oval(x, y, 6, 5, metal[2]);
        oval(x, y, 4, 3, metal[4]);
        dot(x - 1, y - 2, gold[5], 2);
      }
    },
    drawFront(c: Ctx, x: number, y: number, t = 0) {
      const type = props.get(y * 1080 + x);
      if (type === undefined) return;
      const phase = F(t * [3, 11, 4, 2, 2][type] + x * 0.23) % 10,
        key = type * 10 + phase;
      let img = atlas.get(key);
      if (!img) {
        img = architecture(type, phase);
        atlas.set(key, img);
      }
      c.drawImage(img, x - 36, y - 84);
    },
    draw(c: Ctx, l: number, top: number, w: number, h: number, t: number) {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (const [x, y, k] of layouts) {
        if (x < l - 86 || x > l + w + 86 || y < top - 30 || y > top + h + 144)
          continue;
        const a = t * 4 + x,
          lit = k === 1,
          z = y - [48, 56, 47, 40, 42][k];
        const r = R(
          (lit ? 62 : k === 3 ? 40 : 26) + 3 * sin(a) + 2 * cos(a * 2.7),
        );
        c.globalAlpha = lit ? 0.75 + 0.08 * sin(a) : 0.34 + 0.08 * cos(a);
        c.drawImage(
          k === 3 || k === 4 ? cold : warm,
          x - r,
          z - r,
          r * 2,
          r * 2,
        );
        if (lit)
          for (let j = 0; j < 5; j++) {
            const u = (t * 0.65 + j * 0.2 + x) % 1;
            c.globalAlpha = (1 - u) * 0.9;
            c.fillStyle = "#ffa645";
            c.fillRect(
              x + R(10 * sin(j * 8 + x + u * 3)),
              z - 1 - R(30 * u),
              1,
              2,
            );
          }
      }
      c.globalAlpha = 0.5;
      c.fillStyle = "#ffc477";
      for (let i = 0; i < 32; i++)
        c.fillRect(
          l + R((w * 5 + 141 * i - l * 0.35 + sin(t + i) * 9) % w),
          top + R((h * 500 + 113 * i - top * 0.5 - t * (5 + (i % 7))) % h),
          1,
          1,
        );
      c.restore();
    },
  };
}
