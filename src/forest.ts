import { groveProp } from "./moonGrove.ts";
import { pixels, surface, type Ctx } from "./pixels.ts";
import type { Body } from "./run";
const { sin, cos, round, abs, sqrt } = Math;
export function* forest() {
  let seed = 38593;
  const rnd = (n: number) =>
    Math.floor(
      ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296) * n,
    );
  const W = 1080,
    H = 1440;
  const floor = document.createElement("canvas");
  floor.width = W;
  floor.height = H;
  // Preserve the original collision order independently of the decorative RNG.
  const obstacles: Body[] = [
    { x: 475, y: 166, r: 12 },
    { x: 436, y: 213, r: 13 },
    { x: 441, y: 352, r: 13 },
    { x: 433, y: 115, r: 13 },
    { x: 493, y: 108, r: 10 },
    { x: 605, y: 166, r: 12 },
    { x: 644, y: 213, r: 13 },
    { x: 639, y: 352, r: 13 },
    { x: 647, y: 115, r: 13 },
    { x: 587, y: 108, r: 10 },
    { x: 378, y: 679, r: 13 },
    { x: 793, y: 945, r: 9 },
    { x: 794, y: 1104, r: 10 },
    { x: 400, y: 848, r: 12 },
    { x: 906, y: 583, r: 9 },
    { x: 991, y: 825, r: 10 },
    { x: 795, y: 457, r: 12 },
    { x: 259, y: 752, r: 10 },
    { x: 770, y: 393, r: 10 },
    { x: 61, y: 1181, r: 12 },
    { x: 469, y: 552, r: 13 },
    { x: 215, y: 1034, r: 13 },
    { x: 278, y: 1179, r: 13 },
    { x: 605, y: 1223, r: 12 },
    { x: 701, y: 1241, r: 12 },
    { x: 136, y: 211, r: 12 },
    { x: 93, y: 115, r: 13 },
    { x: 320, y: 309, r: 13 },
    { x: 579, y: 658, r: 12 },
    { x: 636, y: 983, r: 10 },
    { x: 473, y: 1348, r: 13 },
    { x: 984, y: 1258, r: 10 },
    { x: 1011, y: 416, r: 10 },
    { x: 69, y: 397, r: 10 },
    { x: 435, y: 606, r: 13 },
    { x: 258, y: 875, r: 9 },
    { x: 937, y: 695, r: 13 },
    { x: 621, y: 759, r: 9 },
    { x: 643, y: 815, r: 13 },
    { x: 988, y: 663, r: 10 },
    { x: 333, y: 442, r: 13 },
    { x: 897, y: 1120, r: 12 },
    { x: 476, y: 653, r: 10 },
    { x: 1006, y: 214, r: 12 },
    { x: 465, y: 471, r: 13 },
    { x: 933, y: 525, r: 13 },
    { x: 449, y: 902, r: 13 },
    { x: 991, y: 919, r: 13 },
    { x: 276, y: 618, r: 13 },
    { x: 1010, y: 1045, r: 13 },
    { x: 111, y: 565, r: 10 },
    { x: 788, y: 659, r: 12 },
    { x: 1026, y: 1175, r: 13 },
    { x: 640, y: 1171, r: 13 },
    { x: 314, y: 720, r: 13 },
    { x: 786, y: 854, r: 9 },
    { x: 771, y: 547, r: 13 },
    { x: 728, y: 150, r: 12 },
    { x: 803, y: 773, r: 12 },
    { x: 634, y: 1077, r: 12 },
    { x: 60, y: 891, r: 13 },
    { x: 1025, y: 742, r: 12 },
    { x: 834, y: 174, r: 10 },
    { x: 883, y: 898, r: 13 },
    { x: 802, y: 1371, r: 12 },
    { x: 115, y: 661, r: 13 },
    { x: 73, y: 227, r: 10 },
    { x: 117, y: 1130, r: 13 },
    { x: 402, y: 1108, r: 13 },
    { x: 611, y: 531, r: 13 },
    { x: 694, y: 1009, r: 12 },
    { x: 66, y: 1277, r: 13 },
    { x: 701, y: 665, r: 13 },
    { x: 362, y: 395, r: 13 },
    { x: 614, y: 1339, r: 10 },
    { x: 765, y: 1299, r: 9 },
    { x: 168, y: 818, r: 13 },
    { x: 340, y: 1139, r: 13 },
    { x: 396, y: 516, r: 13 },
    { x: 1017, y: 1116, r: 13 },
    { x: 321, y: 1291, r: 12 },
  ];
  const stamps = new Map<number, ReturnType<typeof groveProp>>();
  const lights: { x: number; y: number; c: string }[] = [];
  const g = floor.getContext("2d")!;

  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    g.fillStyle = c;
    g.fillRect(round(x), round(y), round(w), round(h));
  };
  const ellipse = (x: number, y: number, w: number, h: number, c: string) => {
    for (let i = -h; i <= h; i++) {
      const half = round(w * sqrt(1 - (i * i) / (h + 0.5) ** 2));
      rect(x - half, y + i, 2 * half + 1, 1, c);
    }
  };
  const ink = "#112137",
    moss = ["#11283a", "#133b41", "#16504b", "#23715c", "#439568", "#7caf78"];
  function tuft(x: number, y: number, col: string) {
    rect(x, y, 4, 1, col);
    rect(x - 1, y - 2, 1, 2, col);
    rect(x + 2, y - 3, 1, 3, col);
    rect(x + 4, y - 1, 1, 1, col);
  }
  function cluster(x: number, y: number, w: number, h: number, p: number) {
    ellipse(x, y, w, h, moss[p]);
    for (let j = 0; j < w * 2; j++) {
      const dx = rnd(w * 2) - w,
        dy = round(sqrt(1 - (dx * dx) / (w * w)) * (rnd(h * 2) - h));
      const tone = p + Number(dy < 2) + Number(dy < -h * 0.45);
      rect(x + dx, y + dy, 2 + rnd(4), 2 + rnd(2), moss[tone]);
      if (rnd(5) === 0) rect(x + dx, y + dy - 1, 2, 1, moss[tone + 1]);
    }
  }
  function trunk(x: number, y: number) {
    ellipse(x, y - 1, 17, 4, ink);
    for (let i = 0; i < 41; i++) {
      const w = i < 8 ? 14 - i : 6 + (i > 25 ? round((i - 25) / 2) : 0),
        dx = round(2 * sin(i * 0.2));
      rect(x - w + dx, y - i, w * 2, 1, ink);
      rect(x - w + dx + 2, y - i, w * 2 - 4, 1, "#433144");
      rect(x - w + dx + 3, y - i, 2, 1, "#815562");
      rect(x + dx, y - i, 2, 1, "#5b4050");
    }
    for (const d of [-1, 1])
      for (let i = 0; i < 13; i++) {
        rect(x + d * (4 + i), y - i - 18, 4, 5, "#342b40");
        rect(x + d * (3 + i), y - i - 19, 2, 2, "#795262");
      }
    for (let i = 0; i < 5; i++) rect(x - 10 + i * 4, y - rnd(4), 3, 2, moss[3]);
  }
  function tree(x: number, y: number) {
    trunk(x, y);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      cluster(x + round(15 * cos(a)), y - 39 + round(9 * sin(a)), 13, 10, 0);
    }
    for (let i = 0; i < 4; i++)
      cluster(x - 16 + i * 10, y - 43 - rnd(10), 11, 9, 1);
    cluster(x - 5, y - 56, 13, 9, 2);
    for (let i = 0; i < 4; i++) {
      let xx = x + rnd(43) - 22,
        yy = y - 40 + rnd(12);
      rect(xx, yy, 1, 11, moss[2]);
      for (let j = 0; j < 5; j++)
        rect(xx + (j % 2 ? 0 : -2), yy + j * 2, 3, 2, moss[2 + rnd(2)]);
    }
  }
  function mushroom(x: number, y: number) {
    rect(x - 1, y - 5, 3, 6, "#927692");
    rect(x - 1, y - 5, 1, 5, "#d6e7dc");
    ellipse(x, y - 6, 5, 3, "#27183d");
    ellipse(x, y - 7, 4, 2, "#bd528b");
    rect(x - 2, y - 9, 4, 1, "#ff9394");
    rect(x - 3, y - 8, 2, 2, "#ffeeb0");
    rect(x + 2, y - 7, 1, 1, "#ffedc8");
  }
  rect(0, 0, W, H, "#20504b");
  const path = (x: number, y: number) =>
    Math.min(
      abs(x - 540 - 29 * sin((y - 240) / 91) - 13 * sin((y - 240) / 48)),
      abs(y - 287 - 30 * sin((x - 540) / 100)),
      abs(y - 973 + 38 * sin(x / 80)),
      abs(x - 189 + 27 * sin(y / 72)),
      abs(x - 891 + 44 * cos(y / 93)),
    );
  const soil = ["#4a4a55", "#545057", "#585861", "#635b60"],
    grass = ["#1c4649", "#20504b", "#23554e", "#295e50", "#2b6555"];
  for (let y = 0; y < H; y += 4)
    for (let x = 0; x < W; x += 4) {
      if (x === 0 && y % 32 === 0) yield;
      const d = path(x, y) + rnd(12) + 3 * sin(x / 7 + y / 8);
      const n =
        sin(x * 0.04 + y * 0.03) +
        sin(x * 0.018 - y * 0.015) +
        sin(x * 0.09) * sin(y * 0.14);
      rect(
        x,
        y,
        4,
        4,
        d < 33
          ? soil[1 + rnd(2)]
          : d < 39
            ? "#3c5753"
            : grass[
                Math.max(0, Math.min(4, round(1.9 + n * 0.6 + rnd(2) - 0.5)))
              ],
      );
    }
  for (let i = 0; i < 33500; i++) {
    if (i % 1000 === 0) yield;
    const x = rnd(W),
      y = rnd(H);
    if (path(x, y) < 28) {
      rect(x, y, 2 + rnd(5), 1, rnd(2) ? "#39344657" : "#ae958944");
      if (!rnd(18)) {
        ellipse(x, y, 4, 2, "#3e4051");
        ellipse(x, y - 1, 3, 1, "#817579");
      }
      continue;
    }
    if (rnd(4)) rect(x, y, rnd(4) + 2, 1, rnd(2) ? "#98e58422" : "#10233444");
    else {
      tuft(x, y, rnd(2) ? "#40745b" : "#163b40");
      if (!rnd(15)) {
        const col = ["#ffb771", "#ff8fa3", "#92d7ff", "#c59aff"][rnd(4)];
        rect(x, y - 4, 2, 2, col);
        rect(x + 4, y - 3, 1, 1, col);
      }
    }
  }
  for (let x = 0; x < W + 20; x += 32) {
    yield;
    for (const y of [42, 64, H + 20]) tree(x, y + rnd(8));
  }
  for (let y = 90; y < H; y += 39) {
    yield;
    for (const x of [7, W - 7]) tree(x, y + rnd(9));
  }
  for (let i = 0; i < 620; i++) {
    if (i % 20 === 0) yield;
    const x = rnd(W),
      y = rnd(H);
    if (path(x, y) > 42) {
      cluster(x, y, 4 + rnd(5), 3, 1);
      if (!rnd(7)) mushroom(x + 6, y);
    }
  }

  // Two shallow reaches, traversable along their entire length.
  const { line, box, oval, star } = pixels(g);
  const ripples: number[][] = [];
  const span = (x: number, k: number) =>
    round(
      (k ? 1072 : 418) +
        21 * sin(x / 80 + k) +
        10 * cos(x / 36) +
        6 * sin(x / 110),
    );
  const crossings = [
    [205, 566, 912],
    [168, 558, 879],
  ];
  for (const [k, bridges] of crossings.entries()) {
    for (let x = 15; x < 1065; x++) {
      if (x % 150 === 0) yield;
      const y = span(x, k),
        w = round(23 + 6 * sin(0.047 * x) + 4 * cos(x * 0.026));
      for (const [i, col] of [
        "#10253b",
        "#304752",
        "#538578",
        "#1b3b51",
        "#296175",
        "#247882",
        "#258c91",
        "#297d8b",
        "#28637c",
        "#23516f",
      ].entries()) {
        const r = w - [0, 2, 4, 6, 7, 8, 10, 12, 14, 17][i] + rnd(3);
        if (r > 0) box(x, y - r, 1, r * 2, col);
      }
      if (!rnd(3))
        box(
          x,
          y + rnd(w) - w / 2,
          rnd(8) + 3,
          1,
          rnd(2) ? "#97f2d328" : "#13234044",
        );
      if (x % 9 === 0 && !bridges.some((b) => abs(x - b) < 42))
        ripples.push([x, y + rnd(12) - 6, rnd(40)]);
    }
    for (let i = 0; i < 190; i++) {
      const x = 24 + rnd(1032),
        y = span(x, k),
        d = rnd(2) ? 1 : -1,
        v =
          y + d * round(21 + 6 * sin(0.047 * x) + 4 * cos(x * 0.026) + rnd(9));
      if (i % 3 === 0) {
        oval(x, v, 6, 3, "#142b41");
        oval(x - 1, v - 2, 5, 3, "#425769");
        oval(x - 2, v - 4, 3, 1, "#77938c");
      } else {
        for (let a = -3; a < 4; a++) {
          const h = rnd(9) + 4;
          line(x + a, v, x + a * 2, v - h, "#103040", 2);
          line(x + a, v - 1, x + a * 2, v - h + 1, "#398767");
          if (a === 1) {
            box(x + 1, v - h - 4, 2, 5, "#af6040");
            box(x + 1, v - h - 4, 1, 2, "#e5a966");
          }
        }
      }
    }
    for (let i = 0; i < 33; i++) {
      const x = 36 + rnd(1008),
        y = span(x, k) + rnd(16) - 8;
      oval(x, y + 1, 7, 4, "#163654");
      oval(x, y, 7, 4, "#257060");
      oval(x - 1, y - 1, 6, 3, "#439773");
      line(x, y, x + 6, y + 1, "#235570");
      if (i % 3) continue;
      for (let a = -1; a <= 1; a++) {
        line(x, y - 2, x + a * 4, y - 5, "#9e4978", 3);
        line(x, y - 3, x + a * 4, y - 6, "#ff93ae", 2);
      }
      box(x - 1, y - 4, 3, 2, "#ffdf9c");
    }
    for (const x of bridges) {
      const y = span(x, k),
        start = y - 44;
      box(x - 25, start, 51, 91, "#12133288");
      for (let j = 0; j < 11; j++) {
        const u = x - 24 + rnd(3),
          v = start + 8 * j;
        box(u, v, 48, 9, "#221d33");
        box(u + 1, v + 1, 46, 6, j % 3 ? "#69434a" : "#794e4d");
        box(u + 1, v + 1, 45, 1, "#b07757");
        box(u + 1, v + 6, 45, 1, "#462b3a");
        for (let f = 0; f < 6; f++)
          box(
            u + 3 + rnd(30),
            v + 2 + rnd(4),
            4 + rnd(9),
            1,
            rnd(2) ? "#955954" : "#523242",
          );
      }
      for (const d of [-1, 1]) {
        const a = x + d * 21;
        box(a - 2, start, 5, 88, "#2b2036");
        box(a - 1, start, 2, 88, "#a96e50");
        for (const offset of [0, 42, 86]) {
          const b = start + offset;
          box(a - 4, b - 10, 9, 13, ink);
          box(a - 3, b - 9, 6, 10, "#6f4144");
          box(a - 3, b - 4, 7, 2, "#ca8b50");
          oval(a, b - 10, 5, 3, ink);
          oval(a, b - 10, 4, 2, "#d78a54");
          oval(a, b - 10, 2, 1, "#995345");
        }
      }
    }
  }
  // Fern beds along the paths, petals below the flowering trees.
  for (const { x, y, r } of obstacles) {
    if (r === 13)
      for (let j = 0; j < 32; j++) {
        const u = x + rnd(94) - 47,
          v = y + rnd(31) - 8;
        line(
          u,
          v,
          u + 2,
          v - 1,
          y > 800 || x === 436 ? "#d07a5ea8" : "#77b89788",
        );
      }
    for (const d of [-1, 1]) {
      const u = x + d * (10 + rnd(14)),
        v = y + rnd(6);
      for (let j = -2; j <= 2; j++) {
        const h = 11 - abs(j) * 3 + rnd(4);
        line(u, v, u + 5 * j, v - h, ink, 3);
        line(u, v - 1, u + 5 * j, v - h, "#359369");
        for (let k = 1; k < 4; k++) {
          const a = u + j * k,
            b = v - (h * k) / 5;
          line(a - 2, b - 2, a + 2, b + 1, k > 2 ? "#619d61" : "#236a58", 2);
        }
      }
    }
  }
  const beams = surface(220, 280),
    ray = pixels(beams);
  for (const [u, a] of [
    [130, 28],
    [164, 9],
    [182, 3],
    [191, 15],
  ]) {
    for (let j = 0; j < 280; j++) {
      const v = u - round(j * 0.45);
      beams.globalAlpha = 0.095 * sin((j * Math.PI) / 280);
      ray.box(v, j, a + round(j * 0.026), 1, "#92dfff");
    }
  }
  const glades = [
    [310, 70],
    [538, 186],
    [678, 310],
    [157, 482],
    [483, 683],
    [774, 730],
    [227, 843],
    [30, 1089],
    [590, 1138],
  ];
  const drift = Array.from({ length: 145 }, () => [rnd(W), rnd(H), rnd(63)]);
  function drawGround(
    c: Ctx,
    l: number,
    top: number,
    w: number,
    h: number,
    t: number,
    feet?: { x: number; y: number },
  ) {
    const q = pixels(c);
    c.save();
    for (const [x, y, phase] of ripples) {
      if (x < l - 24 || x > l + w + 24 || y < top - 6 || y > top + h + 6)
        continue;
      const a = phase + 2 * t,
        v = y + round(2 * sin(a)),
        u = x + round(5 * sin(a * 0.65));
      c.globalAlpha = 0.4 + 0.32 * cos(a);
      q.box(u, v, 5 + round(4 * sin(a)), 1, "#a3f9ed");
      q.box(u - 4, v + 2, 3, 1, "#69d9da");
    }
    if (feet) {
      const { x, y } = feet;
      const k = y > 750 ? 1 : 0;
      const depth = round(17 + 6 * sin(0.047 * x) + 4 * cos(x * 0.026));
      if (
        abs(y - span(x, k)) < depth &&
        !crossings[k].some((b) => abs(x - b) < 25)
      ) {
        for (const d of [-1, 1]) {
          const f = (t * 1.6 + (d === 1 ? 0.5 : 0)) % 1;
          c.globalAlpha = 0.75 * (1 - f);
          q.path(
            "#b4fff3",
            1,
            x + d * 4,
            y + 3 + f * 3,
            x + d * (9 + f * 4),
            y + 2,
            x + d * (10 + f * 5),
            y - 1,
            x + d * 7,
            y - 3 - f,
          );
        }
      }
    }
    c.globalCompositeOperation = "lighter";
    for (const [x, y] of glades) {
      if (x < l - 220 || x > l + w || y < top - 280 || y > top + h) continue;
      c.globalAlpha = 0.62 + 0.24 * sin(t * 0.9 + y);
      c.drawImage(beams.canvas, x + round(sin(t * 0.5 + x) * 4), y);
    }
    c.restore();
  }
  // Four moon phases in weathered, leaf-inlaid stone.
  for (const [i, [x, y]] of [
    [540, 240],
    [188, 977],
    [873, 305],
    [540, 965],
  ].entries()) {
    const trim = ["#82c8b5", "#84a2d0", "#ce91ad", "#d39c69"][i];
    for (const [j, col] of [
      "#142840",
      "#536973",
      "#283947",
      "#405760",
      "#1e3547",
      "#354959",
    ].entries()) {
      const a = [59, 57, 55, 50, 45, 42][j];
      ellipse(x, y, a, round(a * 0.67), col);
    }
    for (let j = 0; j < 32; j++) {
      const a = (j * Math.PI) / 16,
        dx = cos(a),
        dy = sin(a) * 0.67;
      line(x + dx * 47, y + dy * 47, x + dx * 56, y + dy * 56, "#1a3043", 2);
      if (j % 4 === 0) star(x + dx * 51, y + dy * 51, trim, 3);
      else line(x + dx * 49, y + dy * 49, x + dx * 52, y + dy * 52, trim);
    }
    for (let j = 0; j < 24; j++) {
      const a = (j * Math.PI) / 12;
      box(x + round(cos(a) * 36), y + round(sin(a) * 23), 2, 1, "#7fa8a3");
    }
    oval(x, y, 18, 15, trim);
    if (i === 0 || i === 2) oval(x + (i ? -7 : 7), y - 4, 16, 14, "#354959");
    if (i === 3) {
      oval(x, y, 15, 12, "#354959");
      for (const d of [-1, 1]) {
        const X = (i: number) => x + i * d;
        line(x, y + 7, X(3), y - 2, trim, 3);
        line(x, y - 1, X(6), y - 4, trim, 2);
        line(X(2), y - 2, X(6), y - 9, trim, 2);
        line(X(5), y - 7, X(10), y - 9, trim);
        line(X(6), y - 8, X(6), y - 11, trim);
      }
    }
    if (i === 1)
      for (let j = 0; j < 8; j++)
        oval(x + rnd(21) - 10, y + rnd(14) - 7, 2, 1, "#7095bb");
    for (let j = 0; j < 5; j++)
      star(x + 24 * (j % 2 ? -1 : 1), y - 12 + j * 6, trim, j === 2 ? 2 : 1);
    for (let j = 0; j < 12; j++)
      tuft(x + rnd(66) - 33, y + 32 + rnd(7), moss[3]);
  }
  const bugs = Array.from({ length: 370 }, () => ({
    x: rnd(W),
    y: rnd(H),
    phase: rnd(100),
  }));
  function draw(
    c: CanvasRenderingContext2D,
    l: number,
    top: number,
    w: number,
    h: number,
    t: number,
    detailed = true,
  ) {
    c.save();
    c.globalCompositeOperation = "lighter";
    const on = (x: number, y: number) =>
      x > l - 50 && x < l + w + 50 && y > top - 52 && y < top + h + 52;
    for (const { x, y, c: col } of lights)
      if (on(x, y)) {
        const a = c.createRadialGradient(x, y, 1, x, y, 42);
        a.addColorStop(0, col + "88");
        a.addColorStop(1, col + "00");
        c.globalAlpha = 0.49 + 0.14 * sin(t * 2 + x);
        c.fillStyle = a;
        c.fillRect(x - 42, y - 42, 84, 84);
      }
    if (detailed)
      for (const b of bugs)
        if (on(b.x, b.y)) {
          const x = round(b.x + 9 * sin(t * 0.8 + b.phase)),
            y = round(b.y + 7 * cos(t + b.phase));
          c.globalAlpha = 0.5 + 0.45 * sin(t * 2 + b.phase);
          c.fillStyle = "#ffc83826";
          c.fillRect(x - 3, y - 3, 8, 8);
          c.fillStyle = "#ffdc64";
          c.fillRect(x, y, 2, 2);
        }
    c.restore();
    c.save();
    if (detailed) {
      // Moths stay near flowers and do not cross the HUD or enemy silhouettes.
      for (const { x, y, r } of obstacles) {
        if ((r !== 9 && r !== 10) || !on(x, y)) continue;
        const a = t * 1.4 + y,
          u = x + round(18 * sin(a)),
          v = y - 34 + round(6 * cos(a * 2));
        const width = round(2 + 1.6 * cos(t * 14 + x));
        c.fillStyle = "#24203e";
        c.fillRect(u, v - 1, 1, 4);
        for (const d of [-1, 1]) {
          c.fillStyle = "#58d5c5";
          c.fillRect(u + (d < 0 ? -width : 1), v - 1, width, 2);
          c.fillStyle = "#d7ffda";
          c.fillRect(u + d * width, v - 2, 1, 2);
          c.fillStyle = "#5597b2";
          c.fillRect(u + d, v + 1, d * 2, 1);
        }
      }
      for (const [u, v, a] of drift) {
        if (u < l - 40 || u > l + w + 40 || v < top - 75 || v > top + h + 10)
          continue;
        const f = (t * 0.18 + a * 0.32) % 1;
        const x = u + round(16 * sin(t + a) + 18 * f),
          y = v + round(65 * f);
        c.globalAlpha = 0.83 * sin(f * Math.PI);
        c.fillStyle =
          v < 470 || v > 1080 ? "#ffaba8" : v > 800 ? "#ffc373" : "#9ce0c3";
        c.fillRect(x, y, 3, 1);
        c.fillRect(x + round(2 * cos(t * 4 + a)), y - 1, 2, 1);
      }
    }
    c.restore();
  }
  for (const [i, { x, y, r }] of obstacles.entries()) {
    if (i % 4 === 0) yield;
    ellipse(x, y, 24, 8, "#0a1e3550");
    ellipse(x, y, 15, 5, "#0b162f70");
    const stamp = groveProp(x, y, r);
    stamps.set(x + y * W, stamp);
    const [dx, dy, c] = stamp.light;
    lights.push({ x: x + dx, y: y + dy, c });
  }
  function drawFront(c: Ctx, x: number, y: number, t = 0) {
    stamps.get(x + y * W)?.draw(c, t);
  }
  return { floor, obstacles, drawGround, drawFront, draw };
}
