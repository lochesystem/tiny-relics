// Original oak marquetry. Coordinates are in native texels. No filtering or resampling.
import { PNG } from "pngjs";
import fs from "node:fs";
const palette = {
  K: "1a1026",
  D: "321629",
  B: "582031",
  b: "803232",
  r: "a84329",
  R: "d75825",
  o: "ef7425",
  O: "ff9b32",
  g: "ffbe43",
  Y: "ffdf74",
  I: "fff4b5",
  W: "ffffec",
  s: "462038",
  c: "783739",
  m: "ac5534",
  l: "cf7841",
  a: "f39c52",
  i: "ffd88d",
  w: "ffedbb",
  v: "ffbd78",
  u: "d78866",
  d: "844054",
  h: "aa2542",
  f: "fa4840",
  t: "ff9161",
  L: "a21e40",
  P: "fd5152",
  n: "18162a",
  p: "362036",
  q: "513346",
  j: "865060",
  N: "273348",
  T: "17636d",
  E: "18beb2",
  C: "8bffda",
  A: "acedff",
};
const colors = Object.fromEntries(
  Object.entries(palette).map(([k, v]) => [k, parseInt(v + "ff", 16)]),
);
const size = 192,
  side = 96;
const png = (w, h) => new PNG({ width: w, height: h }),
  back = png(768, 576),
  front = png(768, 576),
  flecks = png(768, 576),
  icon = png(32, 32);
let dst,
  ox,
  oy,
  to = (x, y) => [x, y],
  f;
const R = Math.round;
function point(k, x, y) {
  x += ox;
  y += oy;
  if (x < 0 || x >= dst.width || y < 0 || y >= dst.height)
    throw Error("clipped");
  if (!colors[k]) throw Error("no ink " + k);
  dst.data.writeUInt32BE(colors[k], (y * dst.width + x) * 4);
}
function at(x, y) {
  let [u, v] = to(x, y);
  return [R(u), R(v)];
}
function pen(k, x, y) {
  point(k, ...at(x, y));
}
function stroke(k, x, y, u, v) {
  const n = Math.max(Math.abs(x - u), Math.abs(y - v), 1);
  for (let i = 0; i <= n; i++)
    point(k, R(x + ((u - x) * i) / n), R(y + ((v - y) * i) / n));
}
function path(k, ...ps) {
  let p = at(ps[0], ps[1]);
  for (let i = 2; i < ps.length; i += 2) {
    let q = at(ps[i], ps[i + 1]);
    stroke(k, ...p, ...q);
    p = q;
  }
}
function poly(k, ...ps) {
  const a = [];
  for (let i = 0; i < ps.length; i += 2) a.push(at(ps[i], ps[i + 1]));
  const ys = a.map((p) => p[1]);
  let b = a.at(-1);
  for (let p of a) {
    stroke(k, ...p, ...b);
    b = p;
  }
  for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
    let xs = [];
    for (let p of a) {
      if (p[1] > y != b[1] > y)
        xs.push(p[0] + ((b[0] - p[0]) * (y - p[1])) / (b[1] - p[1]));
      b = p;
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length; i += 2)
      for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) point(k, x, y);
  }
}
function stamp(x, y, ...rows) {
  rows.forEach((row, v) =>
    [...row].forEach((k, u) => {
      if (k !== ".") pen(k, x + u, y + v);
    }),
  );
}
function space(fn, draw) {
  let old = to;
  to = (x, y) => old(...fn(x, y));
  draw();
  to = old;
}
function both(draw) {
  for (let d of [-1, 1])
    space(
      (x, y) => [x * d, y],
      () => draw(d),
    );
}
function shift(x, y, draw) {
  space((u, v) => [u + x, v + y], draw);
}
function rivet(x, y) {
  stamp(x - 2, y - 2, ".KKK.", "KIYgK", "KYgmK", "KombK", ".KKK.");
}
function buckle(x, y) {
  stamp(
    x - 3,
    y - 3,
    ".KKKKK.",
    "KIYYggK",
    "KYcDDmK",
    "KgDbDmK",
    "KgDYDmK",
    "KomlmcK",
    ".KKKKK.",
  );
}
function horn(d, up) {
  // individually broken left incisor
  poly("K", 5, -1, 11, -1, 11, 3, 9, 7, 6, up, 5, up - 1);
  poly("u", 6, 0, 10, 0, 10, 3, 7, up - 2, 6, up - 1);
  poly("w", 6, 1, 9, 1, 8, 4, 6, up - 2);
  path("W", 6, 1, 6, up - 3);
  if (d < 0) {
    poly("K", 5, 6, 6, 7, 7, 6, 8, 7, 5, 9);
    pen("v", 7, 4);
  }
}
function ear(d) {
  poly("K", 10, -12, 15, -19, 24, -20, 27, -17, 27, -10, 24, -6, 18, -4);
  poly("m", 12, -12, 16, -18, 23, -19, 26, -16, 26, -11, 22, -7, 17, -6);
  poly("g", 13, -13, 16, -18, 22, -18, 25, -16, 21, -16, 17, -15, 14, -11);
  path("I", 16, -17, 19, -18, 22, -18);
  poly("D", 15, -12, 19, -15, 24, -15, 24, -11, 21, -8, 16, -7);
  path("r", 19, -12, 22, -13, 21, -11);
  if (d > 0) stamp(22, -10, ".KKK.", "KYYoK", "Kg.KK", "KggmK", ".KKK.");
}
function head(op, lean = 0) {
  // Frame of alternating carved, lacquered tufts. Asymmetric silhouette at the tips.
  both((d) => {
    poly(
      "K",
      0,
      -18,
      7,
      -21,
      13,
      -20,
      11,
      -17,
      19,
      -16,
      23,
      -11,
      30,
      -9,
      27,
      -6,
      32,
      0,
      28,
      1,
      32,
      8,
      25,
      7,
      27,
      15,
      21,
      13,
      19,
      20,
      13,
      17,
      6,
      23,
      0,
      23,
    );
    poly(
      "B",
      0,
      -16,
      10,
      -19,
      8,
      -16,
      18,
      -14,
      21,
      -9,
      27,
      -8,
      24,
      -5,
      29,
      -1,
      25,
      0,
      29,
      6,
      23,
      5,
      25,
      12,
      19,
      10,
      18,
      18,
      12,
      15,
      5,
      21,
      0,
      21,
    );
    poly("r", 15, -8, 22, -5, 28, -2, 23, -2, 29, 5, 18, 1);
    poly("R", 16, 0, 23, 3, 24, 10, 20, 7, 16, 9, 18, 16, 11, 12);
    path("O", 18, 1, 22, 4, 23, 7);
    path("o", 24, 1, 27, 4);
    path("r", 12, 12, 10, 16, 6, 19);
    path("b", 13, 13, 17, 17);
    if (d < 0) path("m", 17, 9, 18, 12);
    ear(d);
  });
  // Hinged jaw with separate shadows, carved chin, mouth and tongue.
  shift(lean, 0, () => {
    both((d) => {
      poly(
        "K",
        0,
        3,
        14,
        1,
        16,
        7,
        13,
        10 + op,
        9,
        14 + op,
        3,
        16 + op,
        0,
        15 + op,
      );
      poly("m", 0, 6, 14, 4, 12, 9 + op, 9, 12 + op, 3, 14 + op, 0, 13 + op);
      poly("a", 0, 7 + op, 12, 6 + op, 9, 10 + op, 3, 12 + op, 0, 11 + op);
      poly("D", 0, 1, 13, 2, 11, 7 + op, 8, 9 + op, 0, 10 + op);
      poly("K", 0, 3, 11, 2, 9, 5 + op, 7, 7 + op, 0, 8 + op);
      if (op < 3) {
        poly("u", 0, 6, 9, 5, 8, 9, 3, 10, 0, 10);
        path("w", 0, 8, 7, 7);
      }
      if (op >= 3) {
        poly("L", 0, 4 + op, 4, 3 + op, 7, 5 + op, 5, 8 + op, 0, 8 + op);
        path("P", 0, 5 + op, 3, 4 + op, 5, 5 + op);
        poly("w", 7, 8 + op, 9, 4 + op, 10, 7 + op, 9, 8 + op);
        pen("I", 8, 7 + op);
      }
      path("g", 2, 12 + op, 7, 11 + op);
      path("b", 1, 14 + op, 3, 13 + op, 5, 13 + op);
    });
  });
  both((d) => {
    // Oak temples with relief cuts
    poly(
      "K",
      0,
      -18,
      9,
      -18,
      12,
      -15,
      17,
      -14,
      21,
      -10,
      20,
      -5,
      25,
      -2,
      21,
      0,
      22,
      5,
      18,
      4,
      16,
      11,
      12,
      7,
      0,
      4,
    );
    poly(
      "m",
      0,
      -16,
      8,
      -16,
      12,
      -13,
      17,
      -12,
      19,
      -9,
      18,
      -5,
      22,
      -2,
      19,
      0,
      20,
      3,
      17,
      2,
      15,
      8,
      11,
      5,
      0,
      2,
    );
    poly(
      "O",
      0,
      -15,
      8,
      -15,
      13,
      -11,
      16,
      -10,
      15,
      -5,
      19,
      -2,
      15,
      2,
      13,
      4,
      0,
      0,
    );
    path("g", 17, -4, 20, -2, 17, -2, 16, 1);
    path("r", 17, 0, 16, 3, 15, 5);
    path("B", 17, -9, 16, -5, 13, -1, 16, 2);
    // Brows and inlaid eye sockets
    poly("K", 1, -5, 10, -11, 17, -10, 15, -7, 14, -3, 10, 0, 5, 0);
    poly("r", 4, -5, 12, -8, 13, -6, 10, -3, 6, -2);
    poly(op > 3 ? "I" : "Y", 5, -4, 12, -7, 11, -4, 9, -2, 6, -2);
    if (op <= 3) path("K", 8, -5, 8, -3);
    else {
      pen("W", 8, -4);
      pen("W", 9, -4);
      pen("W", 10, -5);
    }
    path("b", 13, -2, 11, 0, 9, 1);
    poly("B", 1, -10, 8, -15, 16, -13, 13, -12, 18, -11, 11, -9, 4, -5, 2, -6);
    poly("g", 2, -10, 7, -14, 14, -13, 11, -11, 15, -11, 10, -10, 4, -7);
    path("Y", 3, -10, 8, -13, 12, -13);
    path("I", 6, -12, 9, -13);
    path("o", 5, -9, 9, -11);
    // cheek whiskers and split ivory pads
    shift(0, -(op > 6 ? 1 : 0), () => {
      if (op >= 3) shift(0, 5, () => horn(d, d < 0 ? 8 : 11));
      poly(
        "K",
        0,
        0,
        5,
        -1,
        9,
        0,
        11,
        2,
        15,
        2,
        13,
        5,
        15,
        6,
        10,
        8,
        5,
        8,
        0,
        5,
      );
      poly("u", 0, 1, 6, 0, 10, 2, 13, 3, 11, 5, 12, 6, 6, 7, 0, 4);
      poly("v", 0, 1, 6, 0, 10, 2, 9, 5, 6, 6, 0, 4);
      poly("w", 1, 1, 6, 0, 9, 2, 12, 3, 8, 3, 8, 5, 4, 5, 1, 3);
      path("W", 5, 1, 7, 1, 9, 2);
      pen("c", 6, 3);
      pen("m", 8, 2);
      pen("m", 7, 4);
    });
  });
  // Inset forehead clasp, brass around turquoise stone
  stamp(
    -5,
    -20,
    "....KKK....",
    "...KgIgK...",
    "..KgYIYoK..",
    ".KgmKEKmgK.",
    "KogKECEKgoK",
    ".KmKEETKmK.",
    "..KgKTKgK..",
    "...KogoK...",
    "....KoK....",
    ".....K.....",
  );
  stamp(
    -4,
    -4,
    "...gYg...",
    "..gYYgg..",
    ".aagYgaO.",
    "KKKKKKKKK",
    "KjjqqqqqK",
    "KjpnqnpqK",
    ".KpnnnpK.",
    "..KnnnK..",
    "...KKK...",
    "....K....",
  );
}
// A tapered oak flight seen in perspective. Its underside pivots away while folding.
function flight(len, large, frontFan, twist) {
  const a = len;
  space(
    (x, y) => [x, y * (large ? 1 : 0.72) + (twist * x) / len],
    () => {
      poly(
        "K",
        -2,
        0,
        2,
        -6,
        12,
        -9,
        a - 8,
        -10,
        a - 10,
        -7,
        a,
        -8,
        a - 1,
        -2,
        a - 5,
        3,
        a - 11,
        7,
        a - 19,
        9,
        6,
        8,
        1,
        6,
      );
      poly(
        "B",
        0,
        0,
        3,
        -5,
        12,
        -7,
        a - 10,
        -9,
        a - 12,
        -5,
        a - 2,
        -7,
        a - 3,
        -2,
        a - 9,
        4,
        a - 18,
        8,
        5,
        6,
      );
      poly(
        "r",
        1,
        0,
        5,
        -5,
        14,
        -7,
        a - 11,
        -8,
        a - 14,
        -4,
        a - 2,
        -6,
        a - 5,
        0,
        a - 11,
        3,
        a - 22,
        5,
        6,
        4,
      );
      poly("m", 5, -1, 12, -6, a - 17, -6, a - 5, -3, a - 10, 1, 12, 4);
      poly(
        "l",
        6,
        -3,
        17,
        -6,
        a - 13,
        -6,
        a - 20,
        -3,
        a - 5,
        -4,
        a - 11,
        -1,
        13,
        1,
      );
      path("a", 10, -5, a - 11, -8, a - 14, -5);
      path("i", a - 16, -7, a - 11, -8);
      path("c", a - 11, 2, 18, 4, 11, 3);
      path("b", a - 8, -3, a - 15, -2, a - 19, 0, a - 24, 0);
      path("a", 14, -3, 17, -4, 23, -4);
      path("c", 14, 0, 17, -2, 20, -2, 22, -1, 17, 0);
      path("o", 15, 2, 20, 2, 26, 1);
      path("K", a - 10, -5, a - 11, -1, a - 9, 4);
      path("Y", a - 9, -5, a - 3, -6);
      poly("O", a - 8, -4, a - 2, -6, a - 4, -1, a - 8, 1);
      path("I", a - 5, -5, a - 2, -6);
      path("g", a - 8, -3, a - 5, -3);
      if (large) {
        path("D", 12, -6, 10, -1, 11, 6);
        path("g", 13, -6, 11, -1, 12, 5);
        pen("Y", 12, -3);
      }
      poly("D", -2, -1, 3, -7, 8, -5, 9, 2, 6, 7, 0, 4);
      poly("m", -1, 0, 2, -5, 7, -4, 8, 2, 5, 5, 0, 3);
      rivet(4, 0);
      if (frontFan) path("Y", a - 9, 2, a - 6, 0);
    },
  );
}
function fan(quadrant, open, fold) {
  // Four independently hinged brass braces. Rear folding leads the front pair.
  let h = quadrant < 2 ? -1 : 1,
    v = quadrant % 2 === 0 ? -1 : 1;
  let base = v < 0 ? [24, -29] : [23, 21],
    offset = 1 - open;
  space(
    (x, y) => [x * h, y],
    () => {
      const X = base[0] * open + 10 * offset,
        Y = base[1] * open - 19 * offset;
      if (open > 0.32 && v < 0) {
        poly(
          "K",
          13,
          -16,
          X - 5,
          Y - 5,
          X + 4,
          Y - 7,
          X + 10,
          Y - 1,
          X + 6,
          Y + 6,
          X - 4,
          Y + 6,
          11,
          -9,
        );
        poly(
          "D",
          15,
          -14,
          X - 4,
          Y - 3,
          X + 4,
          Y - 5,
          X + 8,
          Y - 1,
          X + 5,
          Y + 4,
          X - 3,
          Y + 4,
          13,
          -10,
        );
        path("m", 14, -12, X - 3, Y + 1);
        path("B", 18, -4, X, Y - 4);
        path("g", 15, -13, X - 3, Y);
        path("Y", 16, -12, 17, -10);
      }
      const angles = v > 0 ? [85, 57, 30, 5] : [65, 43, 22, 0];
      for (let j = 0; j < 4; j++) {
        const deg = angles[j],
          a = ((deg + fold * (j - 1.5) + offset * 31) * Math.PI) / 180;
        const dx = Math.cos(a),
          dy = Math.sin(a) * v;
        let len = R((v < 0 ? [37, 40, 38, 43] : [45, 43, 43, 46])[j]);
        const ht = open > 0.9 ? 1 : open * 0.69 + 0.31;
        space(
          (x, y) => [
            X + dx * x * open - dy * y * ht,
            Y + dy * x * open + dx * y * ht,
          ],
          () => flight(len, j % 2 === 1, v > 0, j === 0 ? 1 : 2),
        );
      }
      if (open > 0.34) {
        shift(X, Y, () => {
          poly("K", -8, 0, -4, -7, 3, -8, 9, -3, 9, 4, 3, 8, -5, 6);
          poly("o", -7, 0, -3, -6, 3, -7, 8, -2, 7, 3, 2, 7, -4, 5);
          poly("B", -4, 0, -1, -5, 4, -5, 6, 0, 4, 4, -1, 5);
          path("Y", -6, -1, -3, -5, 2, -6);
          rivet(1, 0);
        });
      }
    },
  );
}
function paw(d, x, y, tilt) {
  space(
    (u, v) => [x + u + tilt * v, y + v],
    () => {
      poly(
        "K",
        -9,
        -8,
        -2,
        -13,
        5,
        -12,
        10,
        -5,
        12,
        3,
        10,
        7,
        6,
        9,
        -7,
        8,
        -11,
        5,
      );
      poly("r", -8, -7, -1, -12, 4, -10, 9, -5, 10, 2, 6, 7, -7, 7, -10, 4);
      poly("D", -9, -7, -3, -10, 6, -9, 9, -5, 5, -2, -5, -1, -9, -3);
      path("Y", -8, -6, -2, -8, 4, -8, 7, -6);
      path("o", -8, -4, 3, -5, 7, -4);
      rivet(-1, -6);
      for (let i = 1; i >= -1; i--) {
        shift(i * 6, i == 0 ? 1 : 0, () => {
          stamp(
            -4,
            -3,
            "..KKKK...",
            ".KgggoK..",
            "KgooommK.",
            "KgomrrmK.",
            "KorrbrrK.",
            "KrrbbbDK.",
            "KmbDDDDK.",
            ".BDwwBK..",
            ".KwIvK...",
            ".KIvK....",
            ".KvK.....",
            ".KK......",
          );
        });
      }
    },
  );
}
function stream(d, n) {
  // pinned end follows the shoulder. Split pennants use the actual costume colours.
  const [dark, red, lite] = ["h", "f", "t"];
  poly(
    "K",
    11,
    -15,
    24,
    -22,
    32,
    -20,
    39,
    -24 + n,
    48,
    -22 + n,
    42,
    -17 + n,
    46,
    -13 + n,
    35,
    -12 + n,
    29,
    -14,
    19,
    -10,
  );
  poly(
    dark,
    14,
    -15,
    24,
    -21,
    32,
    -19,
    40,
    -23 + n,
    46,
    -22 + n,
    40,
    -17 + n,
    44,
    -14 + n,
    35,
    -13 + n,
    26,
    -16,
    19,
    -11,
  );
  poly(
    red,
    26,
    -20,
    33,
    -18,
    39,
    -22 + n,
    44,
    -22 + n,
    39,
    -18 + n,
    36,
    -15 + n,
    32,
    -15,
  );
  path(lite, 34, -18, 40, -21 + n, 42, -21 + n);
  path("D", 26, -18, 32, -16);
}
function small(snarl, angle) {
  stamp(
    -11,
    -9,
    "...KKK....KKK...KKKK...",
    "..KgYgKKKKgIgKKKYggK...",
    "..KgDrogggYgYgggoDrK...",
    "..KobDgYYoKEKogYoDrK...",
    "...KboYYggDKDggYYoK....",
    "..KroKKKKYgogYKKKooK...",
    ".KrrmKwwKKgggKKwwKmrK..",
    "KbrooDYYwKoooKwYYDorbK.",
    ".KrmloooowKKKwoooomrK..",
    "KbmDallwwKjpnKwwllaDmK.",
    ".KrobbwwvDKKKDvwwbboK..",
    "..KrbDKKvwwDwwvKKDbrK..",
    "...KDbbKIKKKKKIKbbDK...",
    "....KrbKIKhhhKIKbrK....",
    ".....KmbKKfffKKbmK.....",
    "......KommgggmmoK......",
    ".......KKKKKKKKK.......",
  );
  if (!snarl) stamp(-4, 3, "DwwvDvwwD", "KbvwwwvbK", ".KollaoK.", "..KKKKK..");
  if (angle) stamp(5, -11, ".KKKK.", "KgYYgK", "KoBDmK", ".KDDK.");
}
function pack(n) {
  stamp(
    -9,
    -5,
    "...KKKKKKKKKKKKK...",
    "..KmaaaaaalllmlmK..",
    ".KlaBmmmmmmmmBlaK..",
    "KlmDbrrcccccrbDmK..",
    "KmDBBBBBBBBBBBBDBK.",
    "KmggooommmmmooggmK.",
    "KmbbrrrccccrrrbbDK.",
    ".KBommmrrrrmmmoBK..",
    ".KboBrrrrrrrrBobK..",
    "..KcDmmmmmmmmDcK...",
    "...KKKKKKKKKKKKK...",
  );
  if (n > 0) buckle(n - 1, 2);
}
function tip(s) {
  stamp(
    -5,
    -5,
    "..KKKKKKK..",
    ".KggYYgggK.",
    "KgbDDDbroK.",
    "KgDKKKDboK.",
    "KoDKbbDrrK.",
    "KmbBbbrrrK.",
    ".KmmmrbbK..",
    "..KKKKKK...",
  );
  if (s) path("Y", 0, -2, 3, -3);
}
// Foliate flame motif, cut into the wood, not a post-process glow.
function scroll(d, stretch) {
  const S = stretch;
  space(
    (x, y) => [x * S + 16 * (1 - S), y * S - (1 - S) * 15],
    () => {
      // back of the opening. Carved red sections close around the hinges.
      poly(
        "K",
        13,
        -28,
        29,
        -35,
        51,
        -23,
        61,
        -20,
        70,
        -12,
        63,
        -12,
        74,
        -5,
        70,
        5,
        59,
        13,
        65,
        14,
        54,
        24,
        40,
        26,
        35,
        22,
        29,
        31,
        20,
        21,
        17,
        7,
        23,
        10,
        19,
        -2,
        13,
        -5,
      );
      poly(
        "D",
        17,
        -24,
        37,
        -30,
        53,
        -22,
        67,
        -14,
        56,
        -14,
        72,
        -4,
        67,
        4,
        55,
        13,
        61,
        15,
        45,
        24,
        37,
        18,
        31,
        24,
        22,
        21,
        20,
        11,
        28,
        15,
        24,
        1,
        15,
        -6,
      );
      poly(
        "r",
        24,
        -12,
        42,
        -21,
        61,
        -14,
        50,
        -15,
        69,
        -5,
        59,
        0,
        64,
        0,
        55,
        8,
        45,
        12,
        55,
        15,
        36,
        18,
        26,
        10,
        31,
        11,
        26,
        -1,
      );
      poly("o", 35, -18, 48, -20, 65, -14, 51, -16, 58, -12, 48, -14);
      poly(
        "R",
        30,
        0,
        39,
        -12,
        53,
        -10,
        66,
        -6,
        59,
        -6,
        62,
        -4,
        49,
        2,
        38,
        2,
        43,
        7,
        34,
        4,
      );
      poly("g", 40, -12, 49, -10, 68, -5, 63, -5, 53, -6, 56, -4, 47, -5);
      path("Y", 46, -10, 61, -7, 68, -5);
      poly("m", 26, -3, 39, -1, 35, 0, 41, 4, 36, 5, 29, 2);
      path("B", 39, 0, 46, 0, 53, -3);
      path("a", 30, 2, 34, 6, 38, 8, 48, 8, 53, 5);
      path("o", 25, 3, 30, 9, 37, 12, 44, 11);
      path("R", 47, 10, 52, 9, 61, 3, 57, 4);
      path("g", 66, 2, 62, 8, 59, 9);
      poly(
        "B",
        21,
        -16,
        30,
        -14,
        26,
        -5,
        29,
        3,
        34,
        10,
        40,
        13,
        29,
        15,
        23,
        6,
        18,
        0,
      );
      path("Y", 22, -7, 25, 4, 29, 9, 34, 11);
      path("O", 20, -5, 22, 3, 27, 11, 32, 13);
      // A recurved engraved scroll from each lower corner with a split tip
      poly(
        "K",
        25,
        22,
        41,
        36,
        37,
        55,
        22,
        68,
        14,
        69,
        19,
        62,
        12,
        70,
        3,
        74,
        6,
        66,
        5,
        57,
        11,
        44,
        17,
        40,
        12,
        50,
        16,
        48,
        16,
        39,
        21,
        31,
      );
      poly(
        "B",
        24,
        24,
        38,
        37,
        34,
        54,
        23,
        64,
        18,
        66,
        24,
        55,
        11,
        69,
        5,
        72,
        8,
        64,
        7,
        56,
        13,
        45,
        12,
        52,
        17,
        49,
        19,
        36,
      );
      poly(
        "R",
        26,
        30,
        34,
        39,
        30,
        53,
        21,
        62,
        26,
        51,
        14,
        64,
        6,
        70,
        11,
        60,
        8,
        55,
        12,
        49,
        11,
        55,
        19,
        48,
        24,
        35,
      );
      poly("O", 22, 47, 14, 56, 15, 53, 10, 58, 13, 60, 8, 68, 16, 61, 14, 62);
      path("Y", 6, 71, 13, 63, 17, 56);
      path("r", 24, 41, 19, 54, 24, 49);
      path("g", 24, 46, 19, 56, 24, 52, 21, 61);
      path("m", 18, 41, 20, 37, 20, 43, 18, 47);
    },
  );
}
function cuff(d, S) {
  space(
    (x, y) => [x * S + 16 * (1 - S), y * S - (1 - S) * 15],
    () => {
      poly(
        "K",
        16,
        20,
        21,
        14,
        32,
        15,
        38,
        20,
        39,
        26,
        35,
        31,
        41,
        32,
        34,
        36,
        27,
        34,
        24,
        42,
        21,
        38,
        17,
        42,
        16,
        35,
        19,
        28,
      );
      poly(
        "m",
        18,
        20,
        23,
        16,
        32,
        17,
        36,
        21,
        37,
        25,
        32,
        31,
        37,
        32,
        33,
        34,
        26,
        31,
        23,
        38,
        21,
        35,
        18,
        39,
        18,
        35,
        21,
        28,
      );
      path("g", 20, 27, 22, 30, 20, 35);
      path("O", 28, 29, 34, 32);
      poly("K", 18, 20, 23, 15, 30, 17, 34, 23, 32, 28, 26, 31, 20, 28);
      poly("O", 19, 20, 23, 16, 29, 18, 32, 23, 31, 27, 26, 29, 21, 27);
      poly("D", 21, 21, 24, 18, 29, 20, 30, 24, 26, 28, 23, 26);
      path("Y", 20, 22, 21, 19, 24, 17, 27, 18);
      stamp(23, 20, ".KKKK.", "KKCCEK", "KCETTK", "KETTNK", ".KTNK.", "..KK..");
    },
  );
}

function clasp(n) {
  // The leather pack flips to the free side and snaps shut in three beats.
  const x = [-9, -12, -12, 0, 0, 0, 0, 0, -10, -10, -11, -9][n],
    y = [-8, -13, -20, 0, 0, 0, 0, 0, -20, -16, -11, -7][n];
  shift(x, y, () => {
    if (n === 1 || n === 9 || n === 10) {
      const h = n === 10 ? 10 : 13;
      poly("K", -7, 1, -9, -h, -6, -h - 2, 5, -h - 3, 9, -h, 9, 2);
      poly("b", -6, 0, -8, -h, -6, -h - 1, 5, -h - 2, 8, -h, 8, 0);
      path("l", -6, -h, 6, -h - 1);
      path("D", -6, -h + 2, 6, -h + 1);
      poly("K", -6, -5, -4, -9, 6, -9, 8, -2);
      path("m", -4, -7, 4, -7);
    }
    pack(0);
    if (n === 0 || n === 11 || n === 10) buckle(n === 0 ? -1 : 0, 0);
    if (n === 1 || n === 9) path("Y", -7, -4, 6, -4);
  });
}
function splints(n) {
  if (n < 2 || n > 8) return;
  const j = n - 3;
  if (n === 2) {
    for (const d of [-1, 1]) {
      path("O", d * 14, -48, d * 20, -56);
      path("I", d * 14, -47, d * 17, -52);
      pen("Y", d * 23, -58);
    }
    return;
  }
  // Bright sap chips and little brass shavings. Their spacing changes on each exposure.
  for (let i = 0; i < 19; i++) {
    const a = ((i * 19 + 3 + j * 1.2) * Math.PI) / 180;
    const r = 70 + j * (3 + (i % 2)) + (i % 4);
    const X = R(Math.cos(a) * r),
      Y = R(Math.sin(a) * r) + R(j * j * 0.36);
    if (Math.abs(Y) > 90 || Math.abs(X) > 90) continue;
    if (i % 3 === 0 && j < 3) {
      const size = 4 - j;
      path("o", X - size, Y, X + size, Y);
      path("g", X, Y - size - 1, X, Y + size + 1);
      stamp(X - 1, Y - 1, ".I.", "IWI", ".I.");
    } else if (j <= (i % 4) + 2) {
      if (j <= 1) {
        const dx = R(Math.cos(a) * (9 - 3 * j)),
          dy = R(Math.sin(a) * (9 - 3 * j));
        path("R", X - dx, Y - dy, X + dx, Y + dy);
        path("Y", X, Y, X + dx, Y + dy);
        path("I", X + 1, Y, X + dx, Y + dy);
      } else if (i % 2) stamp(X - 2, Y - 2, "..gm.", ".aom.", "gmrr.", "mr...");
      else stamp(X, Y, "og", "m.");
    }
  }
}

function render(n) {
  f = n;
  ox = (n % 4) * size + side;
  oy = Math.floor(n / 4) * size + side;
  dst = back;
  const opening = [0, 0, 0, 1, 0.98, 0.91, 0.79, 0.61, 0.4, 0, 0, 0][f];
  if (opening) {
    both((d) => scroll(d, opening));
    for (let i = 0; i < 4; i++) {
      let front = i % 2,
        open = front
          ? opening
          : f < 6
            ? opening
            : f === 6
              ? 0.73
              : f === 7
                ? 0.37
                : 0.16;
      if (open > 0.2) fan(i, open, [0, 0, 0, 0, 4, 6, 8, 10, 13][f]);
    }
    both((d) => cuff(d, opening));
    if (f <= 6) both((d) => stream(d, [0, 0, 0, 3, -2, -5, 0, 5][f] + d));
  }
  if (f === 2)
    both((d) => {
      // Compressed stack before the main deployment, a glimpse of the rear hinges.
      for (let i = 0; i < 3; i++) {
        space(
          (u, v) => [
            15 + u * (0.44 + i * 0.05) + v * 0.52,
            -19 - u * (0.79 - i * 0.21) + v * 0.8,
          ],
          () => flight(34, i === 2, false, -2),
        );
      }
      path("o", 18, -28, 20, -31, 23, -32);
      rivet(24, -28);
    });
  if (f === 9)
    both((d) => {
      space(
        (u, v) => [10 + u * 0.43 + v * 0.44, -12 - u * 0.49 + v * 0.53],
        () => flight(28, true, false, -2),
      );
      rivet(12, -14);
    });
  if (f < 3 || f >= 9) clasp(n);
  if (f === 1 || f === 9)
    shift(f === 1 ? -11 : -12, f === 1 ? -24 : -27, () => small(false, 1));
  if (f === 2 || opening) {
    const [x, y, z, op] = [
      [],
      [],
      [-4, -37, 0.68, 2],
      [0, -54, 9 / 9, 9],
      [0, -55, 1.04, 11],
      [0, -51, 1.05, 7],
      [-1, -51, 1, 4],
      [2, -46, 0.91, 0],
      [3, -40, 0.77, 0],
    ][f];
    space(
      (u, v) => [
        x + u * z + (f === 6 ? 0.1 : f === 7 ? -0.12 : 0) * v,
        y + v * z,
      ],
      () => head(op, f === 6 ? -2 : f === 7 ? 1 : 0),
    );
    both((d) => {
      let x = f === 2 ? 15 : f === 8 ? 16 : 21;
      let y = [0, 0, -19, -20, -18, -16, -17, -21, -22][f];
      if (f === 6 && d < 0) {
        x += 5;
        y += 8;
      }
      if (f === 7 && d < 0) {
        x += 3;
        y += 5;
      }
      space(
        (u, v) => [
          u * (f === 2 || f === 8 ? 0.75 : 1) + x,
          v * (f === 2 || f === 8 ? 0.75 : 1) + y,
        ],
        () => paw(d, 0, 0, d < 0 && f === 6 ? 0.26 : -0.12),
      );
    });
  }
  if (f === 10) shift(-14, -22, () => tip(true));
  dst = front;
  // Buckle, gloved hand and latch on the free arm; the sword stays in the other hand.
  const X = [-8, -15, -12, -12, -13, -13, -12, -12, -10, -15, -13, -8][n];
  const Y = [-9, -17, -19, -14, -13, -12, -12, -13, -17, -22, -18, -10][n];
  dst = flecks;
  splints(n);
  dst = front;
  if (n === 0) {
    stamp(-13, -13, "..KKK.", ".KiwvK", "KwvvaK", "KvaaBK", ".KbbBK", ".KNNNK");
    path("D", -12, -8, -10, -8, -8, -9);
  }
  if (n === 11) {
    stamp(-11, -7, ".KKK.", "KYgmK", "KgDmK", "KgomK", ".KKK.");
  }
  if (n === 1 || n === 2)
    shift(n === 1 ? -24 : -26, n === 1 ? -19 : -28, () => buckle(0, 0));
  if (n > 0 && n < 11) {
    poly("K", -6, -7, X - 2, Y + 4, X - 2, Y, X + 1, Y, -6, -12);
    path("N", -7, -9, X, Y + 2, X, Y);
    path("q", -8, -9, X - 1, Y + 2);
    if (n >= 9 || n === 1) path("T", -9, -10, X, Y + 2);
    stamp(
      X - 2,
      Y - 3,
      "..KKK.",
      ".KwwvK",
      "KwvvaK",
      "KvaaBK",
      ".KbbBK",
      ".KNNNK",
      "..KKK.",
    );
  }
}
for (let n = 0; n < 12; n++) render(n);
dst = icon;
ox = oy = 16;
small(true, 0);
pen("K", -3, 5);
buckle(0, 10);
for (let [name, im] of Object.entries({ back, front, icon, flecks }))
  fs.writeFileSync("src/tralha-" + name + ".png", PNG.sync.write(im));
