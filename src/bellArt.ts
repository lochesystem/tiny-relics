import {
  type Ctx,
  pixels,
  brass as b,
  jade as j,
  iris as v,
  steel as s,
  ruby as r,
  ink,
  salt,
  copper as c,
  ramp,
} from "./pixels.ts";
const { sin, cos, PI, round: R, max, min } = Math,
  black = "#100d21",
  robe = ramp("0d0b1f 19142e 271e47 413467 615193 9986be d6caff");
const snow = ramp("171945 203765 37579a 6697db 94cef3 cbf4fc fffef2");
export function sovereign(
  g: Ctx,
  kind: number,
  x: number,
  y: number,
  t: number,
  phase: number,
  wind: number,
  hit: number,
  open = false,
  face = 1,
) {
  g.save();
  g.translate(R(x), R(y));
  g.scale(face, 1);
  const { line, poly, box, oval, gem, path, dot, star, orb } = pixels(g),
    a = phase > 1 ? v : snow,
    h = phase > 1 ? r : c;
  const mirror = (fn: (k: number) => void) => {
    for (let k of [-1, 1]) {
      g.save();
      g.scale(k, 1);
      fn(k);
      g.restore();
    }
  };
  oval(0, 19, 27, 6, "#1c103e66");
  if (kind === 1) {
    const beat = sin(t * 5),
      arc = R(8 * beat - 14 * wind + 17 * hit);
    g.translate(0, R((open ? 9 : 0) + 4 * beat - 7 * wind + 5 * hit));
    mirror(() => {
      // Three rows of overlapping flight feathers, lighter at the tips.
      for (let n = 6; n >= 0; n--) {
        let u = R(59 - n * 5 - 11 * hit),
          y = R(-11 + arc + n * 4),
          z = R(arc * 0.4 - 17 + n * 2);
        poly(
          ink,
          6,
          -14,
          22,
          z - 6,
          u - 6,
          y - 5,
          u,
          y - 5,
          u - 3,
          y + 2,
          u - 13,
          y + 7,
          12,
          y + 3,
        );
        poly(
          a[3],
          8,
          -13,
          24,
          z - 4,
          u - 1,
          y - 4,
          u - 5,
          y + 2,
          u - 14,
          y + 5,
          10,
          y + 1,
        );
        poly(a[5], u - 1, y - 4, u - 7, y + 1, u - 15, y + 1, u - 21, y - 2);
        path(a[6], 1, u - 13, y + 3, u - 5, y + 1, u - 2, y - 3);
        line(u - 13, y, u - 8, y - 2, a[2], 2);
      }
      poly(
        a[4],
        8,
        -15,
        22,
        arc * 0.5 - 23,
        48,
        arc - 15,
        38,
        arc - 10,
        35,
        arc - 4,
        28,
        arc * 0.6 - 10,
        21,
        arc * 0.4 - 4,
        8,
        -1,
      );
      path(salt, 2, 9, -17, 21, arc * 0.5 - 23, 38, arc - 19, 48, arc - 15);
      for (let n = 0; n < 3; n++)
        gem(20 + n * 7, arc * (0.41 + n * 0.21) - 14, 2, 3, phase > 1 ? j : b);
      path(ink, 6, 6, 2, 9, 10, 13, 13);
      path(b[4], 4, 6, 2, 9, 10, 13, 13);
      for (let n = 0; n < 3; n++) {
        let u = 7 + 4 * n;
        path(ink, 3, u, 11, u + 1, 15 + hit * 3, u - 1, 17 + hit * 3);
        path(b[5], 1, u, 11, u + 1, 15 + hit * 3, u - 1, 17 + hit * 3);
      }
    });
    orb(0, -4, 16, 18, a);
    for (let y = 0; y < 3; y++)
      for (let u = -2 + y; u <= 2 - y; u++)
        path(a[3], 2, u * 5 - 2, y * 4, u * 5, y * 4 + 2, u * 5 + 2, y * 4);
    g.translate(0, R(3 * hit + 2 * wind));
    mirror(() => {
      poly(ink, 1, -27, 9, -32, 22, -38, 18, -22, 21, -20, 15, -9, 4, -7);
      poly(a[4], 1, -26, 10, -31, 20, -35, 16, -21, 19, -20, 12, -10, 4, -9);
      poly(a[6], 6, -26, 19, -34, 14, -25, 4, -16);
      orb(8, -18, 11, 11, a);
      oval(8, -17, 9, 9, a[5]);
      oval(8, -17, 7, 7, ink);
      if (!open) {
        oval(7, -17, 5, 6, phase > 1 ? j[4] : b[4]);
        oval(6, -17, 3, 5, black);
        dot(8, -20, salt, 2);
      } else line(3, -17, 12, -17, b[5], 2);
      path(a[2], 3, 1, -18, 8, -23, 17, -26);
      path(a[6], 2, 1, -20, 8, -25, 18, -28);
      path(b[4], 2, 0, -4, 10, -6, 15, -9);
    });
    poly(ink, -4, -16, 0, -19, 4, -16, 0, -8);
    poly(b[4], -2, -16, 0, -18, 3, -16, 0, -10);
    gem(0, -28, 4, 6, phase > 1 ? b : j);
    gem(0, -3, 4, 5, open ? b : j);
    if (phase > 1)
      mirror(() => {
        for (let k = 0; k < 3; k++)
          star(22 + k * 11, arc - 24 + sin(t * 6 + k) * 5, j[5], 2);
      });
  } else {
    g.translate(0, R(2 * sin(t * 3) + hit * 3 + Number(open) * 4));
    mirror((k) => {
      poly(ink, 0, -12, 18, -21, 24, 13, 15, 9, 17, 16, 5, 10, 0, 15);
      poly(h[2], 0, -11, 16, -17, 22, 10, 12, 5, 16, 14, 6, 8, 0, 12);
      path(h[4], 2, 13, -10, 18, 7, 10, 3, 14, 10);
      orb(10, 10, 7, 7, s);
      box(5, 13, 14, 6, ink);
      box(6, 14, 12, 3, s[3]);
      box(7, 14, 10, 1, b[4]);
    });
    orb(0, -5, 14, 15, s);
    gem(0, 1, 6, 8, open ? b : h);
    const u = 29 + 7 * hit + 6 * wind,
      z = R(-8 - 24 * wind + 18 * hit + 2 * sin(t * 5));
    mirror((k) => {
      let q = k === 1 ? u : 21,
        w = k === 1 ? z : 3;
      path(ink, 10, 13, -10, 21, -6, q, w);
      path(s[3], 8, 13, -10, 21, -6, q, w);
      orb(17, -13, 10, 8, b);
      path(b[2], 2, 10, -14, 17, -11, 25, -14);
      gem(18, -13, 3, 3, h);
      orb(q, w, 6, 6, c);
      for (let i = 0; i < 3; i++)
        line(q - 3 + i * 3, w - 2, q - 3 + i * 3, w + 2, ink);
    });
    for (let i = 0; i <= 10; i++) {
      let m = i / 10;
      oval(
        -20 + (u + 20) * m,
        3 + (z - 3) * m + sin(m * PI) * (13 - 10 * wind),
        2,
        2,
        ink,
      );
      dot(
        -21 + (u + 20) * m,
        2 + (z - 3) * m + sin(m * PI) * (13 - 10 * wind),
        b[4],
        2,
      );
    }
    g.save();
    g.translate(u, z);
    g.rotate(0.15 - 0.23 * wind + 1.22 * hit);
    line(0, 9, 0, -19, ink, 6);
    line(0, 8, 0, -18, b[3], 3);
    box(-13, -24, 27, 15, ink);
    box(-12, -23, 25, 12, s[2]);
    box(-11, -22, 23, 4, s[4]);
    for (let k of [-10, 7]) {
      box(k, -25, 4, 16, b[3]);
      box(k, -24, 2, 14, b[5]);
    }
    gem(0, -17, 4, 5, h);
    g.restore();
    g.translate(0, open ? 4 : 0);
    poly(
      ink,
      -21,
      -13,
      -15,
      -20,
      -14,
      -33,
      -8,
      -41,
      6,
      -42,
      14,
      -34,
      15,
      -20,
      21,
      -13,
      11,
      -7,
      -10,
      -7,
    );
    poly(
      b[2],
      -18,
      -13,
      -13,
      -20,
      -12,
      -32,
      -7,
      -39,
      6,
      -40,
      12,
      -33,
      13,
      -20,
      18,
      -13,
    );
    poly(b[4], -16, -15, -12, -21, -11, -32, -6, -38, 1, -39, -3, -16);
    path(b[5], 2, -13, -20, -10, -33, -6, -38, 3, -39);
    oval(0, -12, 19, 5, b[4]);
    oval(0, -11, 17, 4, black);
    box(-12, -26, 25, 7, ink);
    box(-11, -25, 23, 2, h[4]);
    box(1, -27, 3, 10, b[4]);
    for (let k of [-9, -6, 6, 9]) box(k, -21, 1, 4, b[4]);
    gem(0, -35, 4, 5, h);
    orb(0, -8, 4, 4, b);
    if (phase > 1) {
      path(ink, 3, -3, -39, -7, -31, -4, -28, -9, -19, -4, -14);
      path(r[5], 1, -3, -39, -7, -31, -4, -28, -9, -19, -4, -14);
      for (let k = 0; k < 4; k++) {
        let u = cos(t * 2 + k * 1.57) * 33;
        gem(u, -25 + sin(t * 2 + k * 1.57) * 10, 3, 5, c);
      }
    }
  }
  g.restore();
}
export function bell(
  g: Ctx,
  x: number,
  y: number,
  id: number,
  t = 0,
  lit = true,
) {
  g.save();
  g.translate(R(x), R(y));
  const { box, oval, gem, line, dot, path, poly, star } = pixels(g),
    a = [c, v, j, s, b, b][id],
    swing = sin(t * 6) * 2;
  if (!lit) g.globalAlpha *= 0.4;
  oval(0, -8, 3, 4, black);
  oval(0, -8, 2, 3, b[4]);
  oval(0, -8, 1, 2, ink);
  for (let k of [-1, 1]) {
    g.save();
    g.scale(k, 1);
    if (id === 1) {
      path(ink, 4, 4, -3, 9, -7, 8, -11);
      path(b[4], 2, 4, -3, 9, -7, 8, -11);
      path(b[5], 1, 8, -7, 12, -8, 13, -11);
      line(6, -5, 5, -10, b[4], 2);
    }
    if (id === 3 || (id === 2 && k === 1)) {
      poly(ink, 3, 2, 6, -5, 12, -9, 10, -2, 11, -2, 7, 3);
      poly(a[4], 5, 0, 7, -5, 11, -7, 9, -3, 6, 2);
      line(7, -3, 10, -6, salt);
    }
    g.restore();
  }
  poly(
    black,
    -9,
    6,
    -9,
    3,
    -6,
    0,
    -5,
    -6,
    -2,
    -8,
    2,
    -8,
    5,
    -6,
    6,
    0,
    9,
    3,
    9,
    6,
  );
  poly(
    id === 4 ? robe[2] : a[2],
    -8,
    4,
    -5,
    0,
    -4,
    -5,
    -2,
    -7,
    2,
    -7,
    4,
    -5,
    5,
    0,
    8,
    4,
  );
  poly(id === 4 ? robe[4] : a[4], -6, 3, -4, -2, -3, -5, 0, -6, 1, 1, 3, 3);
  path(a[5], 1, -5, 1, -3, -4, -1, -5);
  box(-7, 2, 15, 2, b[4]);
  box(-6, 2, 8, 1, salt);
  oval(0, 5, 8, 2, black);
  line(-6, 5, 6, 5, a[2]);
  if (id !== 4) {
    line(0, 5, swing, 8, b[4], 2);
    gem(swing, 8, 2, 2, b);
  }
  if (id === 0)
    poly(c[4], -4, -5, -6, -9, -3, -8, -1, -13, 1, -8, 4, -9, 3, -5);
  if (id === 0 || id >= 4)
    path(id === 0 ? "#ff9f3d" : b[5], 1, 2, -7, 0, -3, 2, -2, -1, 3);
  else gem(0, -1, 2, 3, id === 2 ? j : b);
  if (lit) star(-4, -4, a[6], 1);
  g.restore();
}
export function blade(
  g: Ctx,
  x: number,
  y: number,
  angle: number,
  a = r,
  hero = false,
) {
  const { poly, path, line, gem, star } = pixels(g);
  g.save();
  g.translate(R(x), R(y));
  g.rotate(angle);
  if (hero) {
    poly(
      black,
      -6,
      -2,
      -3,
      -8,
      8,
      -9,
      20,
      -6,
      31,
      2,
      37,
      13,
      39,
      23,
      31,
      15,
      20,
      9,
      7,
      5,
      -4,
      4,
    );
    poly(
      a[3],
      -4,
      0,
      -1,
      -6,
      8,
      -7,
      20,
      -4,
      30,
      4,
      36,
      17,
      27,
      10,
      17,
      6,
      4,
      3,
    );
    poly(a[5], 0, -3, 12, -5, 22, -1, 31, 8, 16, 3, 5, 1);
    path(salt, 2, 2, -7, 12, -7, 24, -2, 33, 7, 37, 17);
    path(b[4], 2, -6, 0, 1, -9, 8, 1);
    gem(0, -2, 4, 5, b);
    gem(0, -2, 2, 3, a);
    g.restore();
    return;
  }
  poly(
    black,
    -6,
    -2,
    -3,
    -8,
    6,
    -8,
    16,
    -6,
    26,
    -1,
    32,
    5,
    37,
    14,
    39,
    23,
    33,
    15,
    26,
    10,
    18,
    8,
    19,
    5,
    11,
    6,
    12,
    3,
    3,
    4,
  );
  poly(
    a[2],
    -4,
    -2,
    -1,
    -6,
    7,
    -6,
    18,
    -3,
    27,
    2,
    33,
    9,
    37,
    18,
    29,
    9,
    18,
    6,
    20,
    3,
    11,
    4,
    13,
    1,
    2,
    3,
  );
  poly(
    a[4],
    4,
    -5,
    16,
    -3,
    25,
    1,
    32,
    8,
    36,
    16,
    29,
    8,
    22,
    5,
    24,
    3,
    15,
    2,
    16,
    0,
    8,
    0,
  );
  path(a[6], 2, 6, -6, 15, -4, 24, 0, 31, 6, 35, 13);
  path(a[5], 1, 12, 3, 20, 2, 18, 6, 26, 8, 33, 13);
  path(b[4], 2, -6, 0, 0, -9, 5, -4, 9, 3);
  gem(0, -2, 4, 5, b);
  gem(0, -2, 2, 3, a);
  star(15, -4, salt, 2);
  g.restore();
}
export function deathArt(
  g: Ctx,
  x: number,
  y: number,
  t: number,
  phase = 1,
  wind = 0,
  swing = 0,
  open = false,
  face = 1,
  thrown = false,
  phantom = false,
) {
  const { poly, path, line, gem, oval, box, dot, star } = pixels(g),
    w = robe,
    a = phase === 3 ? r : j;
  g.save();
  g.translate(R(x), R(y));
  g.scale(face, 1);
  if (!phantom) oval(0, 21, 19, 4, "#110c258f");
  const lean = R(8 * swing - 4 * wind),
    bob = R(2 * sin(t * 3) + 4 * swing + 4 * +open);
  g.translate(lean, bob);
  if (phase >= 2)
    for (let k = 0; k < 48; k++) {
      let u = (k * PI) / 24 + t * 0.24,
        d = 23 + (k % 4 === 0 ? 3 : 0);
      line(
        cos(u) * 22,
        -15 + sin(u) * 22,
        cos(u) * d,
        -15 + sin(u) * d,
        k % 4 ? a[3] : b[5],
        k % 4 ? 1 : 2,
      );
      if (k % 12 === 0) star(cos(u) * 26, -15 + sin(u) * 26, b[5]);
    }
  for (let k = 0; k < 9; k++) {
    let d = k * 4 - 17,
      p = sin(t * 3 + k * 1.8),
      end = d * 1.2 - 6 + 5 * p - lean,
      h = R(18 + 4 * cos(k * 2 + t * 2) - bob);
    poly(
      w[0],
      d * 0.61,
      -10,
      d + 4,
      5,
      end + 4,
      h - 3,
      end - 2,
      h + 4,
      end,
      h - 3,
      d - 4,
      8,
    );
    poly(
      w[k % 2 ? 2 : 3],
      d * 0.61,
      -9,
      d + 2,
      6,
      end + 2,
      h - 3,
      end,
      h + 1,
      end - 1,
      h - 6,
      d - 3,
      7,
    );
    if (k % 2 === 0) path(w[4], 1, d - 2, 4, end - 2, h - 8, end - 1, h - 5);
    path(a[3], 1, end - 2, h + 2, end + 2, h - 2, end + 3, h - 5);
    dot(end + 1, h + 5 + p * 3, a[5], 2);
  }
  poly(w[0], -17, -11, -9, -17, 9, -17, 17, -8, 10, 2, 7, 13, -9, 15, -12, 1);
  for (let k of [-1, 1]) {
    g.save();
    g.scale(k, 1);
    poly(w[3], 7, -13, 16, -14, 21, -6, 15, -7, 17, 1, 11, -4, 9, 6);
    path(b[2], 3, 6, -11, 12, -14, 18, -11, 20, -7);
    path(b[5], 1, 6, -12, 12, -15, 18, -12, 20, -8);
    if (phase > 1 || open)
      for (let h = 0; h < 4; h++)
        path(s[4], 2, 9, -5 + h * 4, 7, -3 + h * 4, 2, -4 + h * 4);
    else path(w[4], 2, 10, -6, 9, 4, 4, 14);
    g.restore();
  }
  if (open || phase > 1) {
    bell(g, 0, 2, 5, t);
    if (open) star(0, 1, salt, 6);
  } else {
    path(b[4], 1, -13, -9, -5, -4, 3, -2, 11, -8);
    gem(0, -3, 3, 5, j);
  }
  const f = R(4 * sin(t * 4));
  poly(
    black,
    -4,
    -13,
    -16,
    -16,
    -25,
    -14 + f,
    -35,
    -19 + f,
    -31,
    -13 + f,
    -39,
    -11 + f,
    -26,
    -7 + f,
    -16,
    -10,
    -10,
    -6,
  );
  poly(
    r[3],
    -6,
    -13,
    -16,
    -15,
    -26,
    -13 + f,
    -33,
    -17 + f,
    -29,
    -12 + f,
    -36,
    -11 + f,
    -26,
    -9 + f,
    -16,
    -12,
    -10,
    -7,
  );
  path(r[5], 1, -11, -14, -16, -15, -26, -13 + f, -32, -16 + f);
  g.save();
  g.translate(R(lean * 0.28), open ? 4 : 0);
  poly(
    black,
    -15,
    -11,
    -12,
    -23,
    -7,
    -30,
    3,
    -35,
    9,
    -32,
    14,
    -25,
    16,
    -14,
    11,
    -9,
    4,
    -7,
    -8,
    -8,
  );
  poly(
    w[3],
    -14,
    -12,
    -11,
    -23,
    -6,
    -29,
    3,
    -33,
    9,
    -30,
    13,
    -24,
    14,
    -15,
    10,
    -11,
    4,
    -9,
    -7,
    -10,
  );
  poly(w[4], -13, -14, -10, -23, -5, -29, 3, -32, 8, -29, 1, -29, -6, -22);
  path(w[5], 1, -11, -22, -6, -29, 3, -33, 8, -30);
  poly(
    w[1],
    -13,
    -12,
    -6,
    -18,
    -9,
    -14,
    -4,
    -16,
    1,
    -25,
    6,
    -29,
    11,
    -24,
    14,
    -14,
    7,
    -9,
    0,
    -9,
  );
  poly(black, -7, -13, -5, -20, 4, -27, 9, -24, 13, -15, 8, -10, 1, -9);
  path(b[3], 2, -9, -12, -5, -21, 4, -28, 10, -23, 14, -14);
  path(b[5], 1, -10, -12, -6, -21, 4, -29, 10, -24, 14, -15);
  if (!open) {
    for (let k of [-1, 1]) {
      let u = k < 0 ? -1 : 9;
      line(u - k * 2, -17, u + k * 2, -19, a[3], 3);
      line(u - k, -17, u + k, -18, a[5], 1);
      dot(u, -18, salt);
    }
  }
  path(r[2], 4, -11, -11, -3, -8, 5, -7, 12, -11);
  path(r[4], 2, -11, -12, -3, -9, 5, -8, 11, -11);
  gem(-10, -11, 3, 3, b);
  g.restore();
  let ang = 0.12 - 1.44 * wind + 1.11 * swing + 0.17 * +open,
    dx = sin(ang),
    dy = -cos(ang),
    hx = 16 + swing - 9 * wind,
    hy = 5 - 7 * wind;
  const grip = (l: number) => [hx + dx * l, hy + dy * l];
  for (let k of [-1, 1]) {
    let [u, z] = grip(k * 10),
      el = k < 0 ? -8 : 20;
    path(w[0], 7, 13 * k, -5, el, 3, u, z);
    path(w[3], 5, 13 * k, -5, el, 3, u, z);
    path(w[5], 1, 13 * k, -6, el, 2, u, z - 2);
    line(el, 3, u, z, w[4], 3);
    line(el, 2, u, z - 1, w[5]);
    line((u * 3 + el) * 0.25, (z * 3 + 3) * 0.25, u, z, b[4], 4);
  }
  if (!thrown) {
    let [u, z] = grip(34),
      [h, l] = grip(-23);
    line(h, l, u, z, black, 5);
    line(h - 1, l, u - 1, z, b[4]);
    line(h, l, u, z, b[2], 2);
    for (let m of [-21, -16, -5, 0, 5, 18, 25, 29]) {
      let [i, o] = grip(m);
      line(i + dy * 2, o - dx * 2, i - dy * 2, o + dx * 2, b[5]);
    }
    gem(h, l, 2, 3, b);
    blade(g, u, z, ang);
  }
  for (let k of [-1, 1]) {
    let [u, z] = grip(k * 10);
    oval(u, z, 4, 4, black);
    for (let m = -2; m <= 2; m += 2)
      line(
        u + dy * 2 + dx * m,
        z - dx * 2 + dy * m,
        u - dy * 2 + dx * m,
        z + dx * 2 + dy * m,
        s[5],
      );
    dot(u - 3, z - 2, salt, 2);
  }
  g.restore();
}
