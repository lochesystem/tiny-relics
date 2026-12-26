import { surface, pixels, ramp, type Ctx } from "./pixels.ts";
const { round: R, sin, cos, abs } = Math;
const ink = "#15172f";
const foliage = [
  ramp("101c33 163043 145054 177264 309578 74bb84 b8d888"),
  ramp("231e3e 472341 793056 ab4360 d66872 f49b8a ffd0a4"),
  ramp("191d39 2d2c57 41417a 5d56a0 8577c8 b899da ffd2ec"),
  ramp("201b35 472637 7d353b b45037 dd7739 eea846 ffda78"),
  ramp("121e36 17334b 165268 1a7682 349899 68c4ac b6ebbf"),
];
const bark = ramp("1a162b 352039 593043 824455 b56859 efa76b");
const glow = ramp("26162d 752640 bb483f f88c44 ffce62 fff4af");
const stone = ramp("13172f 262643 3e4263 5a6780 8597a0 a8c6ba e7ebcd");
function palette(x: number, y: number) {
  return foliage[
    y < 450
      ? x === 436 || x > 770
        ? 1
        : x === 644
          ? 4
          : 0
      : y < 800
        ? x < 490
          ? 4
          : 2
        : y < 1100
          ? x < 400
            ? 0
            : 3
          : x > 600
            ? 1
            : 2
  ];
}
function lantern(c: Ctx, x: number, y: number) {
  const { box, oval, dot } = pixels(c);
  box(x - 3, y - 6, 7, 13, ink);
  oval(x, y, 5, 5, ink);
  oval(x, y, 4, 4, glow[2]);
  oval(x, y - 1, 3, 3, glow[3]);
  box(x - 1, y - 3, 3, 6, glow[4]);
  box(x - 1, y - 2, 1, 3, glow[5]);
  box(x - 3, y - 5, 7, 1, bark[4]);
  box(x - 2, y + 5, 5, 1, glow[4]);
  box(x - 1, y + 7, 2, 4, glow[2]);
  dot(x, y + 7, glow[4]);
}
function guardian(c: Ctx, x: number, y: number, blink: boolean) {
  const { box, oval, line, path, poly, dot } = pixels(c);
  for (const d of [-1, 1]) {
    c.save();
    c.translate(x, y);
    c.scale(d, 1);
    poly(ink, 0, 0, 14, 0, 18, -5, 17, -14, 12, -20, 12, -12, 6, -9, 0, -14);
    poly(stone[2], 7, -2, 14, -2, 16, -6, 16, -13, 13, -16, 13, -10, 7, -7);
    path(stone[4], 2, 14, -14, 14, -9, 11, -6);
    poly(ink, 0, -1, 10, -1, 8, -11, 5, -20, 0, -20);
    poly(stone[3], 0, -3, 8, -3, 4, -16, 0, -16);
    box(2, -11, 3, 10, stone[5]);
    box(2, -3, 5, 2, stone[4]);
    dot(3, -3, stone[6]);
    c.restore();
  }
  oval(x, y - 19, 12, 5, ink);
  oval(x, y - 19, 11, 4, glow[1]);
  oval(x, y - 20, 11, 3, glow[2]);
  for (const d of [-1, 1]) {
    c.save();
    c.translate(x, y);
    for (let j = 0; j < 2; j++) {
      c.save();
      if (d === -1) c.translate(-1, 0);
      c.scale(d, 1);
      if (!j) {
        poly(
          ink,
          0,
          -18,
          5,
          -19,
          14,
          -26,
          11,
          -27,
          12,
          -42,
          9,
          -42,
          3,
          -34,
          0,
          -35,
        );
        poly(
          stone[4],
          0,
          -20,
          4,
          -21,
          12,
          -26,
          9,
          -27,
          10,
          -39,
          4,
          -32,
          0,
          -33,
        );
        poly(stone[2], 6, -32, 9, -37, 8, -30);
        poly(stone[5], 0, -21, 5, -23, 10, -26, 5, -26, 2, -30, 0, -30);
        line(3, -29, 6, -31, stone[6], 1);
        path(ink, 2, 3, -26, 7, -27, 9, -29);
        if (!blink) line(4, -26, 6, -27, "#99fff0");
      } else {
        line(1, -32, 1, -30, glow[4]);
        dot(1, -16, glow[5], 2);
      }
      c.restore();
    }
    c.restore();
  }
  box(x - 2, y - 24, 4, 2, ink);
  box(x - 1, y - 33, 2, 5, glow[3]);
  dot(x - 1, y - 31, glow[5], 2);
}
export function groveProp(x: number, y: number, r: number) {
  const base = surface(88, 92),
    crown = surface(88, 92);
  let seed = x * 117 + y;
  const n = (k: number) =>
    Math.floor(
      ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) * k) / 4294967296,
    );
  const p = palette(x, y);
  const { box, line, path, oval, dot, star } = pixels(base);
  base.translate(44, 82);
  crown.translate(44, 82);
  const a = pixels(crown);
  function branch(d: number) {
    base.save();
    base.scale(d, 1);
    for (const [i, w] of [9, 6, 3, 1].entries()) {
      const v = i * 0.9;
      path(
        [ink, bark[1], bark[2], bark[4]][i],
        w,
        18,
        -1 - v,
        7,
        -4 - v,
        2,
        -13 - v,
        1,
        -24 - v,
        13,
        -30 - v,
        19,
        -40 - v,
      );
    }
    path(bark[3], 2, 10, 2, 4, -2, 3, -8);
    path(ink, 1, 8, 3, 2, -1, 1, -7);
    base.restore();
  }
  function bough(x: number, y: number, size: number, lit: number) {
    const blobs = Array.from({ length: 10 }, (_, i) => [
      x + R(cos(i * 0.628) * size * 0.68),
      y + R(sin(i * 0.628) * size * 0.36) + n(3),
      4 + n(4),
    ]);
    for (let k = 0; k < 3; k++) {
      for (const [u, v, w] of blobs)
        a.oval(u, v - k * 2, w - k, Math.ceil(w * 0.8) - k, p[lit + k]);
      a.oval(x, y - 2 * k, size, Math.ceil(size * 0.57), p[lit + k]);
    }
    for (let k = 0; k < size * 2; k++) {
      const u = n(size * 2) - size,
        v = y - n(6) - R(Math.sqrt(size * size - u * u) * 0.42);
      const col = p[lit + 2 + n(2)];
      a.line(x + u, v + 1, x + u + 3, v - 1, col, 2);
      if (n(4) === 0) a.box(x + u, v - 1, 2, 1, p[lit + 4]);
    }
  }
  const fox = r === 12 && (y === 166 || x % 2 === 1),
    house = r === 13 && (x === 644 || x % 5 === 0);
  if (r === 13) {
    branch(-1);
    branch(1);
    for (let i = -6; i <= 6; i++) {
      const dx = i + n(4) - 2;
      path(
        [bark[2], bark[3], bark[1]][n(3)],
        2,
        i,
        -4,
        i + 2,
        -15,
        dx,
        -24,
        i,
        -36,
      );
    }
    if (house) {
      oval(0, -10, 8, 10, ink);
      box(-8, -10, 17, 10, ink);
      oval(0, -10, 6, 8, bark[3]);
      box(-6, -10, 13, 9, bark[3]);
      for (let i = -4; i <= 4; i += 4) line(i, -14, i, -2, bark[1]);
      oval(0, -11, 5, 5, ink);
      oval(0, -11, 4, 4, glow[3]);
      oval(-1, -12, 3, 3, glow[4]);
      box(-4, -11, 9, 1, bark[1]);
      box(0, -15, 1, 9, bark[1]);
      dot(4, -5, glow[5], 2);
      for (let i = 0; i < 3; i++) {
        box(-7 - i, -1 + i * 2, 15 + 2 * i, 2, ink);
        box(-6 - i, -1 + i * 2, 13 + 2 * i, 1, stone[3]);
      }
    } else {
      path(ink, 2, -4, -4, -2, -12, -5, -18, -4, -23);
      oval(1, -17, 4, 6, ink);
      oval(1, -18, 3, 4, bark[1]);
      box(-1, -18, 1, 2, glow[4]);
      box(2, -18, 1, 2, glow[4]);
    }
    for (const d of [-1, 1])
      for (let j = 0; j < 9; j++) {
        const u = d * (9 + n(10)),
          v = -n(5);
        line(u, v, u + 2 * d, v - 3, p[1], 2);
        line(u, v - 1, u + 2 * d, v - 4, p[4]);
      }
    const fir = (x % 4 === 1 || x === 640 || x === 340) && y > 240;
    const willow = !fir && (x === 644 || x % 3 === 0 || y > 1100);
    if (fir) {
      // Fir boughs droop at the tips. Each tier overlaps the one below.
      for (let k = 0; k < 5; k++) {
        const z = -32 - k * 9,
          w = 25 - 4 * k;
        for (const d of [-1, 1]) {
          for (let i = 0; i <= w; i++) {
            const v = z + R(i * 0.45 + sin(i * 0.62 + k) * 1.2 + n(3));
            const h = R((w - i) * 0.45) + 4;
            a.box(d * i, v - h, 1, h + 3, p[0]);
            a.box(d * i, v - h, 1, h, p[1 + (k % 2)]);
            a.box(d * i, v - h, 1, Math.max(1, h - 3), p[2 + (k % 2)]);
            if (i % 3 === 0)
              a.line(d * i, v - h, d * (i + 3), v - h + 4, p[3 + n(2)], 2);
            if (i % 4 === 0) a.box(d * i, v - h + 1, 2, 1, p[5]);
            if (i % 3 === 1) {
              const z = v - h + 2 + n(4);
              a.line(d * i, z, d * (i + 4), z + 5, p[3 + n(2)], 2);
              a.line(d * i, z + 1, d * (i + 2), z + 5, p[2]);
              if (k > 1) a.box(d * i, z, 2, 1, p[5]);
            }
          }
        }
      }
    } else {
      for (let j = 0; j < 7; j++) {
        const u = n(54) - 27;
        for (let k = 0; k < 6 + n(10); k++)
          a.box(
            u + R(2 * sin(k * 0.5)),
            -41 + k * 2,
            2 + (k % 2),
            3,
            p[1 + n(3)],
          );
      }
      bough(-17, willow ? -42 : -39, 13, 0);
      bough(17, willow ? -43 : -40, 14, 0);
      bough(0, -36, 12, 0);
      bough(-12, -51, 14, 1);
      bough(13, -52, 12, 1);
      bough(n(10) - 5, -63, willow ? 16 : 12, 2);
      // Trailing racemes and curls break up the broad crown in silhouette.
      for (let i = 0; i < 19; i++) {
        const u = n(57) - 28,
          v = -34 - n(12) - R(7 * cos(u * 0.15));
        for (let j = 0; j < 4 + n(7); j++) {
          const dx = u + R(1.5 * sin(j * 0.44 + i)),
            dy = v + j * 2;
          a.box(dx, dy, 1, 3, p[1]);
          a.line(dx, dy, dx + (j % 2 ? 2 : -2), dy + 2, p[1 + n(3)], 2);
        }
      }
      for (let j = 0; j < 80; j++) {
        const u = n(57) - 28,
          v = -36 - n(20) + R(abs(u) * 0.32);
        const l = n(3) + 1;
        a.line(u, v, u + 3, v - 2, p[l], 2);
        a.box(u + 2, v - 3, 3, 1, p[l + 1]);
        if (n(9) === 0) a.dot(u, v, p[5], 2);
      }
      for (let j = 0; j < 32; j++) {
        const u = n(29) - 14,
          v = -63 + R(abs(u) * 0.4) - n(7);
        a.line(u, v, u + 3, v - 2, p[3 + n(2)], 2);
        if (n(3) === 0) a.box(u, v, 2, 1, p[5]);
      }
      if (willow)
        for (const d of [-1, 1])
          for (let i = 0; i < 8; i++) {
            const u = d * (17 + i * 2),
              v = -44 + n(6);
            const count = 7 + n(9);
            for (let k = 0; k < count; k++) {
              const dx = u + R(sin(k * 0.4 + i) * 1.6),
                dy = v + k * 2;
              a.box(dx, dy, 2, 3, p[1]);
              a.line(
                dx,
                dy,
                dx + d * 2,
                dy + 2,
                p[k === count - 1 ? 5 : 2 + n(3)],
                2,
              );
            }
          }
    }
    if (!house) {
      line(17, -33, 17, -19, bark[4]);
      lantern(base, 17, -16);
    }
  } else if (r === 12) {
    for (const [i, w] of [19, 16, 13, 16].entries()) {
      const h = -i * 5;
      box(-w, h - 5, w * 2 + 1, 6, ink);
      box(-w + 2, h - 4, w * 2 - 3, 4, stone[2]);
      box(-w + 1, h - 4, w * 2 - 1, 2, stone[4]);
      box(-w + 3, h - 4, w - 1, 1, stone[5]);
      for (let j = 0; j < 4; j++) dot(n(w * 2) - w, h - 2, stone[3]);
    }
    for (const d of [-1, 1])
      for (let j = 0; j < 6; j++)
        box(d * (14 + n(4)), -20 + n(6), 2, 3, foliage[0][2 + n(3)]);
    star(0, -10, glow[4], 3);
    if (!fox) {
      for (const d of [-1, 1]) {
        box(d * 10 - 2, -44, 5, 25, ink);
        box(d * 10 - 1, -44, 2, 25, bark[4]);
      }
      for (let k = 0; k < 17; k++) {
        const w = 18 - R(k * 0.8 + sin(k * 0.31) * 2);
        box(-w, -43 - k, w * 2, 1, ink);
        box(
          -w + 1,
          -43 - k,
          w * 2 - 2,
          1,
          [stone[2], stone[3], stone[2], stone[4]][k % 4],
        );
      }
      path(glow[4], 1, -18, -46, -14, -43, 14, -43, 18, -46);
      star(0, -60, glow[4], 3);
      lantern(base, 0, -33);
    }
  } else {
    const cols = r === 10 ? foliage[2] : foliage[1];
    for (const [u, v, w] of [
      [1, -5, 12],
      [-10, -3, 6],
      [10, -2, 7],
    ]) {
      oval(u, v, w, w * 0.67, ink);
      oval(u, v - 1, w - 1, w * 0.56, stone[2]);
      oval(u - 1, v - 3, w - 3, w * 0.36, stone[3]);
      oval(u - 1, v - 5, w - 3, 2, foliage[0][3]);
    }
    for (const [u, v, w] of [
      [3, -24, 10],
      [-9, -15, 6],
      [11, -10, 5],
    ]) {
      path(ink, 5, u, v, u - 2, v + 6, u, -5);
      path(stone[5], 3, u, v, u - 2, v + 6, u, -6);
      a.oval(u, v, w + 1, w * 0.65, ink);
      a.oval(u, v, w, w * 0.5, cols[2]);
      a.oval(u, v + 1, w - 1, 2, cols[5]);
      a.oval(u, v - 2, w, w * 0.44, cols[3]);
      a.oval(u - 1, v - 4, w * 0.7, w * 0.29, cols[4]);
      a.box(u - 3, v - 6, 3, 2, "#fff2bb");
      a.dot(u + 2, v - 3, "#ffeacc", 2);
      a.dot(u - 5, v - 3, "#fffabc");
    }
  }
  const open = fox ? surface(88, 92) : null,
    closed = fox ? surface(88, 92) : null;
  if (open && closed) {
    guardian(open, 44, 62, false);
    guardian(closed, 44, 62, true);
  }
  const light: [number, number, string] =
    r === 13
      ? [house ? 0 : 17, house ? -11 : -16, "#ff8239"]
      : r === 12
        ? [0, fox ? -46 : -33, fox ? "#40f7cf" : "#ff8428"]
        : [3, -24, "#b760ff"];
  return {
    light,
    draw(c: Ctx, t: number) {
      const phase = t * 1.9 + x * 0.17 + y;
      c.drawImage(base.canvas, x - 44, y - 82);
      if (open && closed)
        c.drawImage((phase % 9 < 0.38 ? closed : open).canvas, x - 44, y - 82);
      if (r !== 12)
        c.drawImage(
          crown.canvas,
          x - 44 + R(sin(phase) * (r === 13 ? 1.5 : 0.65)),
          y - 82 + R(cos(phase) * 0.68),
        );
    },
  };
}
