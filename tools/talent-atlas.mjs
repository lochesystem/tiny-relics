// Bake the animated motifs at 1:1. Each cell has a shared origin and a transparent gutter.
import { PNG } from "pngjs";
import { writeFileSync } from "node:fs";
const W = 144,
  N = 12,
  rows = 17;
const png = new PNG({ width: W * N, height: W * rows });
const { sin, cos, PI, round, max, min } = Math;
const colors = [
  "4d224d 983865 e66169 ffad5a ffe792 fffce1",
  "5d2c38 a94a2a ef802b ffba36 fff381 fffff1",
  "311855 6f37b6 ba58ff f28fff ffdcff ffffff",
  "154251 157e72 36cf91 91f760 e7ff9b fffff4",
  "173874 157bb8 15c8d9 60f7eb a6ffff ffffff",
  "4f1434 991543 e52051 ff5c62 ffc096 fff7dc",
  "1a2057 2546ab 197ed2 25e9e5 93ffff ffffff",
].map((r) => [0, ...r.split(" ").map((x) => parseInt(x, 16))]);
const wh = "...4.../...5.../..363../3456543/..363../...5.../...4...";
const rune =
  "....2..../...252.../..25452../.254.452./254...452/.254.452./..25452../...252.../....2....";
const feather =
  ".........12/.......1342/......14532/....124542./...134642../.1235532.../..1542...../.142......./12.........";
const heart =
  ".22...22./2452.2452/256434542/244444432/.2344432./..23332../...232.../....2....";
const drop =
  "...2.../...42../..343../..4532./.35432./2564432/2554432/2343321/.12321.";
const paw =
  "..34..43../.565..565./.44.33.44./...4554.../..456654../.35555553./.34433443./..22..22..";
const bell =
  "....33..../...3553.../..244442../..256532../.24554332./.24554332./2455554432/1566666651/...2442.../....33....";
const crest =
  "......3....../....35553..../..355666553../3556644466553/3644325234463/3543256523453/3542325232453/.35233433253./.35423532453./..354232453../...3543453.../....35553..../.....353...../......3......";
for (let row = 0; row < rows; row++)
  for (let f = 0; f < 12; f++) {
    let pal = colors[[0, 1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6, 1, 2, 4, 5][row]],
      u = f / 11;
    function dot(x, y, k, a = 1) {
      x = round(x);
      y = round(y);
      if (k <= 0 || a <= 0) return;
      if (Math.abs(x) > 70 || Math.abs(y) > 70) throw Error([row, f, x, y]);
      let o = 4 * ((row * W + 72 + y) * png.width + f * W + 72 + x);
      png.data.writeUInt32BE(((pal[k] << 8) | round(255 * min(1, a))) >>> 0, o);
    }
    function ink(x, y, s, a = 1, flip = 1) {
      const lines = s.split("/");
      lines.forEach((l, j) =>
        [...l].forEach((k, i) => {
          if (+k)
            dot(
              x + (i - (l.length >> 1)) * flip,
              y + j - (lines.length >> 1),
              +k,
              a,
            );
        }),
      );
    }
    function line(x, y, X, Y, k, a = 1) {
      let d = max(1, Math.ceil(max(Math.abs(X - x), Math.abs(Y - y))));
      for (let z = 0; z <= d; z++)
        dot(x + ((X - x) * z) / d, y + ((Y - y) * z) / d, k, a);
    }
    function flare(n, d, squash = 1) {
      for (let i = 0; i < n; i++) {
        let h = i * 2.4 + 0.35,
          r = (d - (i % 3) * 3) * (1 - (1 - u) ** 3),
          x = r * cos(h),
          y = r * sin(h) * squash;
        if (f < 7) line(x, y, x * 0.62, y * 0.62, 3, 0.75);
        if ((i + f) % 4 === 0 && f < 10) ink(x, y, wh, 1 - u * 0.7);
        else dot(x, y, 5, 1 - u * 0.75);
      }
    }
    if (row === 0) {
      // Hand of cards. A wax seal turns into a red silk bookmark.
      for (const sign of [-1, 1]) {
        for (let x = 0; x < 27; x++) {
          const y = sin(x * 0.16 - u * 6) * 4 + 6 - u * 7;
          for (let j = 0; j < 6; j++)
            if (x < 23 + Math.abs(3 - j))
              dot(
                sign * x,
                y + j,
                j === 0 ? 5 : j === 1 ? 4 : j === 5 ? 1 : 2,
                0.95,
              );
        }
      }
      const scale = [8, 7, 5, 2, 1, 3, 6, 8, 8, 8, 8, 8][f];
      for (let j of [-1, 1, 0]) {
        let X = j * (5 + 7 * sin(u * PI)),
          Y = j ? 0 : -3;
        for (let y = -11; y <= 11; y++)
          for (let x = -scale; x <= scale; x++) {
            let t = min(scale - Math.abs(x), 11 - Math.abs(y));
            if (t === 0 && Math.abs(y) === 11) continue;
            dot(
              X + x + j * y * 0.19,
              Y + y,
              t === 0 ? 1 : t === 1 ? 5 : t === 2 ? 4 : j ? 2 : 3,
            );
          }
        if (!j && scale > 4) ink(X, Y, f < 6 ? rune : wh);
      }
      if (f >= 5) for (let s of [-1, 1]) ink(s * (9 + f), -f, wh);
    }
    if (row === 1) {
      // Hinged panels, a bright V and individual brass feathers
      const open = [0, 1, 3, 5, 7, 9, 10, 12, 13, 15, 16, 18][f],
        a = f < 6 ? 1 : (12 - f) / 6;
      for (const s of [-1, 1]) {
        for (let l = 0; l < 4; l++) {
          let X = open * 0.7 - l * 2,
            Y = s * (8 + l * 2 + open * 0.54);
          for (let i = 0; i < 12 - l; i++)
            for (let m = 0; m < max(1, 5 - i * 0.43); m++)
              dot(
                X - i,
                Y + s * (i * 0.54 + m),
                m === 0 ? 6 : m === 1 ? 5 : m === 2 ? 4 : 2,
                a,
              );
        }
        for (let y = 0; y <= 16; y++)
          for (let w = 0; w < 5; w++)
            dot(open - y * 0.47 - w, s * y, [6, 5, 4, 3, 1][w], a);
      }
      ink(open - 3, 0, crest, a);
      if (f >= 2) flare(11, 27, 0.93);
    }
    if (row === 2) {
      // Three interwoven petals, rising charge, inset runes.
      const a = 0.84 + 0.13 * sin(u * PI);
      for (let k = 0; k < 3; k++) {
        let h = (k * PI * 2) / 3 - PI / 2 + u * 0.38;
        for (let i = 0; i <= 88; i++) {
          let q = i / 88,
            r = 3 + 22 * q;
          for (let s of [-1, 1]) {
            let z = h + s * 0.51 * sin(q * PI),
              x = r * cos(z),
              y = r * sin(z) * 0.63;
            dot(x, y + 1, 1, a);
            dot(x, y, q <= u ? 6 : 3, a);
            dot(0.83 * x, 0.83 * y, 4, 0.76);
          }
        }
        ink(25 * cos(h), 16 * sin(h), rune, k * 4 <= f ? 1 : 0.48);
      }
      for (let i = 0; i < 200; i++) {
        let h = (i * PI) / 100 - PI / 2;
        dot(24 * cos(h), 14 * sin(h), i / 200 <= u ? 6 : 2);
        if (i % 10 < 7) dot(27 * cos(h), 16 * sin(h), 4, 0.9);
      }
      ink(0, 0, wh);
    }
    if (row === 3 || row === 13) {
      const wind = row === 3;
      for (let s of [-1, 1])
        for (let i = 0; i < 33; i++) {
          let y = s * (2 + sin(i * 0.2 + u * PI * 2) * 2 + i * 0.095);
          dot(-i, y, 4, 1 - i / 38);
          dot(-i, y + s, 2, 1 - i / 38);
          if (i % 7 === f % 7) dot(-i, y + s * 3, 6);
        }
      for (let j = 0; j < 16; j++) line(-j, 0, -j, 1, 5);
      if (wind) {
        ink(
          -1,
          0,
          ".............12/..........12343/.......1234542./....123455643../.123455666432../345666666543.../.123455432...../...23432......./....12.........",
        );
        for (let i of [-10, -15]) ink(i, -3, feather, 0.94, -1);
      } else {
        ink(
          -2,
          0,
          ".....3...../....354..../...35453.../..3543453../.354565453./35666666653/.354565453./..3543453../...35453.../....354..../.....3.....",
        );
        ink(-12, 0, wh);
      }
    }
    if (row === 4 || row === 15) {
      if (row === 4) {
        let a = 1 - u * 0.88;
        for (let s of [-1, 1])
          for (let j = 0; j < 4; j++) {
            let len = [12, 19, 17, 9][j] * sin((0.12 + u * 0.85) * PI),
              v = (j + 1) * 0.24;
            for (let z = 0; z < len; z++) {
              let y = -z * (1 - v * 0.52),
                x = s * (3 + j * 3 + v * z);
              for (let w = 0; w < max(1, (1 - z / len) * 6); w++)
                dot(x + s * w, y, w === 0 ? 6 : w === 1 ? 5 : w < 4 ? 3 : 2, a);
            }
            ink(
              s * (4 + j * 3 + v * len),
              -len * (1 - v * 0.52) - 2,
              drop,
              a * 0.85,
            );
          }
        ink(0, -5 - f, paw, a);
        flare(13, 28, 0.45);
      } else {
        for (let i = 0; i < 4; i++) {
          let x = -6 - i * 5,
            y = sin(f * 0.5 - i) * 4 + 2;
          ink(x, y, i === 0 ? paw : i === 1 ? wh : "34/55", 1 - i * 0.21);
        }
      }
    }
    if (row === 5) {
      for (let s of [-1, 1]) {
        let offset = [10, 8, 6, 3, 0, 0, 1, 3, 5, 6, 8, 9][f],
          a = f < 6 ? 1 : (12 - f) / 6;
        for (let i = 0; i < 21; i++) {
          const y = s * (offset + 7 - (i - 10) ** 2 * 0.035);
          dot(i - 10, y, 3, a);
          dot(i - 10, y + s, 5, a);
        }
        for (let side of [-1, 1])
          for (let y = 0; y < 9; y++)
            for (let x = 0; x < 5 - y * 0.54; x++)
              dot(
                side * (7 - y * 0.24 - x),
                s * (offset + 6 - y),
                x === 0 ? 4 : x === 1 ? 6 : 5,
                a,
              );
      }
      if (f >= 4) {
        ink(0, 3 - f, heart);
        flare(9, 21);
      }
    }
    if (row === 6) {
      // Double-edged bell wave. The leading edge sweeps the same cone as the hit.
      const tip = [
        -0.67, -0.22, 0.36, 0.88, 1.22, 1.24, 1.25, 1.25, 1.25, 1.25, 1.25,
        1.25,
      ][f];
      const start = [
        -1.22, -1.22, -1.22, -1.22, -1.22, -1.05, -0.82, -0.53, -0.24, 0.2,
        0.58, 0.92,
      ][f];
      for (let z = 0; z <= 250; z++) {
        const k = z / 250,
          h = start + k * (tip - start),
          r = 56 + 5 * cos(h * 2),
          a = f < 6 ? 1 : (12 - f) / 6;
        let thick = sin(k * PI) ** 0.68 * 12;
        for (let w = 0; w <= thick; w++) {
          if (w > 5 && sin(h * 24 + f * 0.65) > 0.43) continue;
          dot(
            (r - w) * cos(h),
            (r - w) * sin(h),
            w < 2 ? 6 : w < 4 ? 5 : w < 7 ? 4 : 2,
            a,
          );
        }
        if (z % 57 < 43) dot((r - 16) * cos(h), (r - 16) * sin(h), 4, a);
        if (z % 57 === 21) ink((r - 16) * cos(h), (r - 16) * sin(h), wh, a);
      }
      ink(56 * cos(tip), 56 * sin(tip), wh, (12 - f) / 12);
    }
    if (row >= 7 && row <= 12) {
      const a = min(1, (12 - f) / 7);
      flare(10 + (row % 3), 21 + (row % 4));
      for (let s of [-1, 1]) {
        const x = s * (4 + f * 1.8);
        if (row === 9) ink(x, -f * 0.85, feather, a, s);
        if (row === 12) ink(x, -f * 0.85, rune, a);
        if (row === 10) ink(x, -f * 0.7, drop, a);
        if (row === 11) ink(x, -f * 0.74, heart, a);
        if (row === 8) ink(x, -f * 0.9, wh, a);
        if (row === 7) ink(x, -f * 0.8, crest, a);
      }
      ink(0, -f, [crest, rune, wh, paw, heart, bell][row - 7], a);
    }
    if (row === 14) {
      ink(0, 0, bell);
      for (let s of [-1, 1])
        for (let i = 0; i < 13; i++) {
          let y = 2 + sin(i * 0.27 + f * 0.55) * 2;
          dot(s * (i + 3), y, 4, 1 - i * 0.056);
          dot(s * (i + 3), y + 1, 2, 1 - i * 0.056);
        }
    }
    if (row === 16) {
      ink(0, 0, drop);
      for (let s of [-1, 1])
        for (let i = 0; i < 17; i++)
          dot(-i, s * sin(i * 0.32 + u * PI * 2) * 3, 4, 1 - i / 18);
    }
  }
writeFileSync("src/talentFx.png", PNG.sync.write(png));
