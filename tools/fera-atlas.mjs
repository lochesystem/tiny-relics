// A point in this drawing is a native pixel. The neck knot is at (0,-13).
import { PNG } from "pngjs";
import fs from "node:fs";
const colors = {
  k: "170f26",
  s: "30203e",
  d: "41355d",
  b: "655c87",
  l: "8aa8d4",
  a: "c6e8fc",
  w: "fffce7",
  y: "ffe987",
  g: "f7ad48",
  o: "ac5440",
  n: "591d39",
  r: "9c1c43",
  v: "e6364b",
  p: "ff896d",
  q: "ffce95",
  t: "331329",
  z: "180c1a",
  h: "ffe1bc",
  f: "ef935e",
  u: "a34ddd",
  m: "fda9ff",
};
const plate = () => new PNG({ width: 512, height: 112 * 3 * 2 * 3 });
let sheet, ink, ox, oy;
function pixel(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (!ink[c]) throw Error(c);
  if (x < -62 || x > 61 || y < -86 || y > 21) throw Error([x, y, c]);
  sheet.data.writeUInt32BE(ink[c], 4 * ((oy + y) * sheet.width + ox + x));
}
function stamp(x, y, rows, s = 1) {
  rows.split("/").forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c !== ".") pixel(x + s * i, y + j, c);
    }),
  );
}
// Cross sections of the heavy folds. The edges can turn independently.
function cloth(x, y, path, palette, sign = 1) {
  for (let j = 1; j < path.length; j++) {
    const [a, l, r] = path[j - 1],
      [b, u, v] = path[j];
    for (let i = a; i <= b; i++) {
      let k = (i - a) / (b - a),
        left = Math.round(l + (u - l) * k),
        right = Math.round(r + (v - r) * k);
      for (let q = left; q <= right; q++) {
        const t = (q - left) / (right - left || 1);
        pixel(
          x + sign * q,
          y + i,
          q === left || q === right || i === path[0][0] || i === path.at(-1)[0]
            ? "k"
            : palette[Math.floor(t * palette.length)],
        );
      }
    }
  }
}
const fang =
  "kkkkkkk/kahhwwk/kbqhwwk/.kbqwwk/.kbqwwk/..kbqwk/..kbqwk/...kbwk/....kwk/.....kk";
const horn =
  "........kk/.......klk/......kalk/.....kalbk/....kalbdk/...klbbdk../..kldddbk../..kdbllbk../.kallbddk../.klbddsbk../klddsbbbk../kbbllbddk../kllbddsdk../kbbddssdk../.kksssdk.../...kkkk....";
const eye =
  "........kk/......kkpk/....kkvwwk/..kkvwwyvk/kkvwyyrkrk/.kvyyyrkkk/..kkrrkk../....kk....";
const brow =
  "...........kkkkkk/.......kkkkrrvk../....kkkrrrvvpk.../..kkrrvvvpprk..../.kvvvppprrrkkk.../kvpprrrrnkk...... /krrnnkkk........./knkkk............".replaceAll(
    " ",
    "",
  );
const snout =
  "....kkkkkkkkk..../..kkpqqqqqpprkk../.kqppvrrrvvvpppk./kppvrrrrnrrrvvppk/kvrrnkkkkkkknrrvk/krrnkbbllbbdknrrk/knnkldddsssdkknnk/.knkkzzsszzkkknk./..krrkkzzkkrrrk../...kvrrkkrrrvk.../....kppkkpppk..../.....kk..kkk.....";
const tuft =
  "............k/..........krk/........krvvk/......krrppvk/....knrvvprk./..knrvvpprk../.knrrvprrnk../knnvrrrnnk.../knrrrnnktk.../knnnnktk...../kttkkk......./kk...........";
const whisker =
  "..............kk/...........kkppk/........kkvpvvk./.....kkrvvrrnk../...knrvrrrnkk.../..knrvrrnkk...../.knrrnnkk......./knnnnkk........./ktkkk.........../kk..............";
const ruff =
  ".........kk/........kvk/......kkprk/....kkvpvnk/..kkvppvrnk/..kvppvrnk./.kvvpvrrtk./kvrvrnnktk./krvrntkk.../krnnktk..../knnkk....../kk.........";
const ear =
  "kk.............../kpk............../kvvkk............/krppvkk........../knrvppvkk......../knnrvvppvkk....../.kntrrrrvvvkk..../.krntttnnrppvkk../.kvrnksstnnrrvvkk/..kprnkdssnnrrrvk/..kvrnkkbbsnnrrk./..krnnnsdbdsnkk../...knrnntsddk..../...krvrnntkk...../....krrnkk......./.....kkk.........";
const plateMoon =
  "......kk..../....kkak..../..kkaalk..../.kalbkk...../kallk......./kwal k......./kwalbk.....k/klwalbkk..ka/.klwwaalkkal/..kklaaaallk/....kkllbkk./......kkk...".replaceAll(
    " ",
    "",
  );
const buckle =
  "...kkk.../..kawk.../.kawalk../kawllblk./klbdqdbk./.klbak.../..klbk.../...kk....";
const knot = "..kkk../.kgwgk./kgwqqok/.kgogk./..kkk..";
const seam = "..pp..../pp..y..y";
const hand = "...kkk../..kwwvk./.kvpvrrk/kvwpvrnk/krvrnrnk/.knrrnk./..kkkk..";
// Per pose: muzzle baseline, cheek reach, jaw opening, ear reach, sweep, end height, hand x, hand y.
const keys = [
  [-16, 5, 0, 0, 15, -11, 5, -14],
  [-18, 8, 0, 0, 19, -9, 9, -12],
  [-23, 14, 0, 0, 23, -13, 12, -13],
  [-30, 19, 2, 18, 27, -17, 15, -14],
  [-40, 25, 4, 25, 32, -24, 17, -16],
  [-39, 29, 1, 31, 37, -26, 18, -17],
  [-54, 34, 20, 37, 47, 0, 20, -12],
  [-52, 36, 19, 39, 52, -4, 21, -11],
  [-47, 32, 12, 33, 44, -9, 18, -11],
  [-38, 25, 1, 27, 32, -15, 12, -13],
  [-24, 15, 0, 0, 22, -14, 8, -14],
  [-16, 6, 0, 0, 18, -10, 5, -14],
];
function scarf(s, reach, tip, n, alt) {
  const wave = [2, -1, -4, -5, -2, 2, 0, -3, 4, 1, -3, 2][n];
  const end = reach - 3,
    dy = tip + 13;
  for (let i = 0; i <= end; i++) {
    const u = i / end;
    const y = Math.round(
      -13 +
        dy * u +
        Math.sin(u * Math.PI) * (n === 6 ? -8 : wave + s * 2) +
        Math.sin(u * 6.28) * s * 2,
    );
    const h = Math.round(
      (n === 6 || n === 7 ? 5 : 3) +
        Math.sin(u * Math.PI) * 3 -
        (u > 0.7 ? (u - 0.7) * 10 : 0),
    );
    for (let j = -h; j <= h; j++) {
      if (i > end - 6 && j > 0 && j < 3 && end - i < j * 2) continue;
      const fold = Math.round(Math.sin(u * 10 + s) * h * 0.44);
      const c =
        j === -h || j === h || i === end
          ? "k"
          : j === -h + 1
            ? "p"
            : j === h - 1 && i % 5 < 3
              ? "g"
              : j === fold + 1
                ? "v"
                : j === fold && u > 0.36 && u < 0.7
                  ? "p"
                  : j < -h / 2
                    ? "v"
                    : j < fold
                      ? "r"
                      : j < h * 0.61
                        ? "n"
                        : "t";
      pixel(s * (3 + i), y + j, c);
    }
    if (n >= 5 && n <= 8 && i === end - 14) {
      stamp(s * (i + 1), y - 5, "...kkk/..kpvk/.kvrk./krrk../knk...", s);
    }
    if (i === end - 4 && n >= 4 && n < 10) {
      stamp(
        s * (i - 3),
        y - 6,
        "......kkk/....kkvvk/...kvvpvk/.kkvpprrk/kvpprrnkk/ppvrrnkk./rrnnkk.../nnkk.....",
        s,
      );
      stamp(
        s * (i - 1),
        y + 2,
        "vrnk..../nvrnk.../krvrkk../.knrvvk./..kknrvk/....kkkk",
        s,
      );
    }
    if (i === end - 2) stamp(s * (i + 3), y - 1, "vkk/rnrk/..kk", s);
  }
}
function head(n, alt, dir) {
  const [Y, W, J, E, R, T] = keys[n],
    side = dir === 2,
    back = dir === 1;
  const X = side ? Math.round(W * 0.35) : back ? -Math.round(W * 0.3) : 0;
  for (const s of [-1, 1]) {
    if ((n < 2 || n === 11) && s > 0) continue;
    scarf(
      s,
      R - (s === 1 && n < 5 ? 7 : 0),
      T + (s > 0 && n !== 6 ? 3 : 0),
      n,
      alt,
    );
  }
  if (n === 1 || n === 11)
    stamp(
      -16,
      -17,
      "...kkkkk/...kvvrk/..kvppvk/.kvprrnk/krrnnnk./knnkkk../kkk.....",
    );
  if (n < 2 || n === 11) return;
  if (n === 2 || n === 10) {
    cloth(
      -16,
      Y - 6,
      [
        [0, 7, 13],
        [2, 2, 19],
        [7, 0, 28],
        [12, 5, 25],
        [16, 9, 17],
      ],
      "nrvrrnntrrvn",
    );
    stamp(
      -21,
      Y - 8,
      ".....kkkkkkkkk../...kkrvvpppvvrk./..krvpprrrrrrnk./.krpprnnkkkkkkk./kvvnnnkkwwyvvnk./krrnkkvwwyrrnk../knnkvwyyrvnkk.../knnrkkkkkknnk.../krrrnnttntnk..../.kppvrnnnk....../..kkvrrnk......./....kkkk........",
    );
    if (n === 10)
      stamp(
        -18,
        Y - 5,
        "..krrrrrrrrrk/.knnnnntttkk./kvvvpppvvnk../.krrrnnnkk.../..kkkttk...../.....kk......",
      );
    if (n === 2)
      stamp(
        13,
        Y - 6,
        "..kkkkkk/kkrrvvvrk/krnnrrrvvk/knnvwwrrnk/krrryvnntk/.krnnnntk/..kkkkkk",
        -1,
      );
    stamp(-9, Y + 5, seam);
    return;
  }
  const top = Y - (n === 3 ? 12 : 16);
  const high = -12 - top;
  for (const s of [-1, 1]) {
    const e = E - (side && s === 1 ? 6 : 0);
    if (n === 3)
      stamp(
        s * 21,
        top + 1,
        ".....kkkkkk/....kvpprrr/...kvrrnvvr/..krvnnntnn/.kvrnnttntn/kvrrntsstnn/krrntsssdnn/knntssddnnn/kktsdbbrnnn",
        -s,
      );
    if (n > 3) {
      const yy =
        top -
        (n === 6 ? 13 : n === 7 ? 9 : n === 5 ? 3 : 7) +
        (s === 1 ? 2 : 0);
      stamp(s * e, yy, ear, -s);
      cloth(
        0,
        yy + 6,
        [
          [0, e - 10, e - 8],
          [4, e - 14, e - 4],
          [9, e - 19, e - 3],
          [14, e - 21, e - 8],
          [18, e - 17, e - 12],
        ],
        "nnrvvrsbd",
        s,
      );
      stamp(
        s * (e - 4),
        yy + 8,
        "...ktnnrr/..ktsnnrvv/.ktssdbnrvr/ktssdbbbnnr/ksddbblddnn/kddblldbdsn/kkbllbbdssn/.kbllbsstnn/..kdbstnnrr/...ktsnnrrv",
        -s,
      );
      if (s === 1) stamp(e - 4, yy + 6, "kkkn/..kk/..kk/.krk/.kvk/kvrk", 1);
    }
    cloth(
      0,
      top,
      [
        [0, -1, 5],
        [2, -1, 12],
        [6, -1, W - 6],
        [11, -1, W],
        [high - 10, -1, 13],
        [high, -1, 3],
      ],
      "rrnnntsnr",
      s,
    );
    for (let j = 0; j < 3; j++) {
      let w = W - j * 4,
        y = top + 5 + j * 6;
      const h = Math.max(8, Math.floor((-9 - y) * 0.74));
      cloth(
        0,
        y,
        [
          [0, 7, w - 6],
          [3, 5, w - 1],
          [6, 7, w + 2],
          [h - 3, 8, Math.max(10, w - 10)],
          [h, 9, Math.max(10, w - 13)],
        ],
        j === 0 ? "nrrrvvvpnrrn" : "tnnnrrvrrnt",
        s,
      );
      stamp(
        s * (w - 4),
        y + 3,
        "vpqpk/rvvppk/nnrrvvk/..nnrrk/...nnnk/.....nk",
        s,
      );
    }
  }
  if (n > 3) {
    for (const s of [-1, 1]) {
      const off = (side && s === 1) || (back && s === -1) ? 3 : 0;
      const jolt = n === 7 ? 2 : n === 6 ? 1 : 0;
      stamp(s * (W - 11 - off), top + 7 - jolt, tuft, s);
      stamp(s * (W - 10 - off), top + 13 - jolt, whisker, s);
      stamp(s * (W - 12 - off), top + 19 - jolt, tuft, s);
      if (n >= 5 && n < 9) {
        stamp(s * (W - 16 - off), top + 25, ruff, s);
        stamp(s * (W - 21 - off), top + 28, ruff, s);
      }
      stamp(
        s * (W - 8),
        top + 4,
        "...kkk/.kkvppk/kvppvrk/krvrnk./krnnk../knkk.../kk.....",
        s,
      );
    }
    stamp(
      -7,
      top - 3,
      ".......kkk....k/....kkkvvkk..kr/..kkvvrrrvrkkvr/.kvpvrrnnrrrvrr/kvvrrnnnntnrrnn/rrnnttttsstnnrr/nnnttssddsstnrr/nttsdbbbdddstnr/tsdbbddsnnnnntt/ssddssnrrrnnntt",
    );
    for (const s of alt ? [-1, 1] : [-1]) {
      const root = Math.round(W * 0.34);
      stamp(
        s * root,
        top - 5,
        "...kkk...../..kbbbk..../.kllbbdk.../kallbdddk../klbbddssdk./kddssnnsdk./kssnnrnnsk./.knrvvrrnk./..kvvpvrnk./...kkrrnk..",
        s,
      );
      stamp(s * root, top - (n === 6 ? 15 : n === 7 ? 13 : 10), horn, s);
    }
  }
  if (back && n > 3) {
    for (let j = 0; j < 3; j++) stamp(W - 15 - j * 5, top + j * 6, tuft, 1);
    cloth(
      0,
      top + 3,
      [
        [0, 1, 5],
        [5, 3, W - 8],
        [11, 6, W - 5],
        [high - 9, 12, W - 12],
        [high - 4, 9, 12],
      ],
      "nrvrnnnt",
    );
    for (let j = 0; j < 3; j++) stamp(W - 17 - j * 4, top + 9 + j * 7, ruff, 1);
  }
  const x = X,
    y = Y;
  if (n > 3) {
    const b = J + 3;
    for (const s of [-1, 1]) {
      cloth(
        x,
        y,
        [
          [0, -1, 13],
          [3, -1, 16],
          [b - 1, -1, 12],
          [b + 2, -1, 8],
          [b + 3, -1, 3],
        ],
        "zzzzzztnrv",
        s,
      );
    }
    if (J > 7) {
      for (const s of [-1, 1]) {
        stamp(
          x + 14 * s,
          y + 3,
          "..rnnt/..nrrnk/.knprnk/.knprnk/knnrrnk/knnrrnk/knrrnk./knrrnk./krvnk../krvnk../kvnk.../krnk.../knk....",
          s,
        );
        stamp(
          x + 2 * s,
          y + J + 2,
          "nnrrrvvvrrrkk/rrrrvppvrnk../vvvvppvrnk.../vppvvrrnk..../rrrnnnkk...../nnnkkk......./kkk..........",
          s,
        );
      }
      stamp(
        x - 7,
        y + 6,
        "...ttttttttt.../..ttnnnnnnntt../.tnrrnnnnnrrnt./.tnnttzzzttnnt./ttntzzzzzzztnnt/tttzzzzzzzzzttt",
      );
      stamp(
        x - 9,
        y + J - 6,
        ".....rrrrrrrrr...../...rrvpvvvvvpvrr.../..rvpqppvrvvppvvr../.rvpppvvvrvvvvpvrn./nrvvvvvvrrrvvvvvrnn/nnrrrvvrrnrrvvrrrnn",
      );

      for (const s of [-1, 1]) {
        stamp(
          x + 9 * s,
          y + J - 6,
          "...k../..kwk./.kqwk./.khwk./kqhwk./kqwqkk/kkkkkk",
          s,
        );
        stamp(x + s, y + J - 1, "kkkkkkkk/kwwkhwqk/kqqkqqkk/kkkkkkk.", s);
        stamp(x + 14 * s, y + 1, fang, -s);
        stamp(x + 16 * s, y + 3, "kkk/kwwk/kqqk/.kqk/..kk", -s);
      }
    }
    for (const s of [-1, 1])
      stamp(x + s, y + 3, "kwwkqwkk/kqkkhwk./.k..kk..", s);
  }
  for (const s of [-1, 1]) {
    const d = (side && s === 1) || (back && s === -1) ? 3 : 6;
    stamp(
      x + s * d,
      y - 10,
      n === 5
        ? "........kk/....kkkkvk/..kkvvyyk./kkpppyykk./.kkrrkk.../..kkk....."
        : eye,
      s,
    );
    stamp(x + s * 2, y - (n === 5 ? 12 : 16), brow, s);
    if (n > 3)
      stamp(
        x + s * 12,
        y - 3,
        "...rppvrr/..vqvpnrk/.rvvrrnk./rrrnnkk../rnkkk..../k........",
        s,
      );
    if (alt && n > 3) {
      stamp(s * (W - 10), y - 11, buckle, s);
      stamp(
        s * (W - 10),
        y - 4,
        "..kaak./.kalk../kalbk../klbk.../kbk..../kk.....",
        s,
      );
    }
    if (n > 3)
      stamp(
        x + s * 5,
        y - 4,
        "...kkrrvpppqk/..krvppqqppvk/.krppqqqvvvk./krpqqqppvrk../kpqppvvrnk.../kvvrrnnkk..../krrnnkk....../kkk..........",
        s,
      );
  }
  stamp(x - 8 + (side ? 2 : back ? -2 : 0), y - 6, snout);
  if (n > 3) {
    for (const s of [-1, 1]) {
      stamp(x + s * 17, y + 1, "...yrv/..prk./.yrk../.vk.../yrk.../kk....", s);
      stamp(x + s * 9, y - 5, "..q.../...y../.v..p.", s);
    }
  }
  if (n === 4 || n === 9 || n === 5)
    for (const s of [-1, 1]) {
      stamp(x + s * 11, y + 2, "kqwkk/kqqwk/.kqwk/..kkk", -s);
      stamp(x + s * 2, y + 4, "rrvvrvvrk/nrnnnrnk./.nnnnkk../.kkkk....", s);
    }
  if (alt && n > 3) stamp(x - 5, top - 6, plateMoon);
  if (n === 3) stamp(-6, y + 5, seam);
  if (J > 7) {
    stamp(
      x - 3,
      y + J + 2,
      "rrrnnrr/ppvvvpp/vrrprrv/rnrvnnr/nrnnrnn/nnkkknn/kk...kk",
    );
    if (n === 7)
      stamp(
        x - 7,
        y + J - 7,
        "...rrvvvvrr..../.rvppppvvvrrr../rvpqqppvrvvvvr./vpqpvvvrrvvrrrv/ppvvvrrnnnrvrrr",
      );
  }
  if (n > 3)
    for (const s of [-1, 1]) {
      const far = (side && s === 1) || (back && s === -1);
      if (n !== 5)
        stamp(
          x + s * (far ? 4 : 7),
          y - 9,
          "....kkk/..kkwwk/.kwyyvk/kyyvkrk/kvrkkk./kkk....",
          s,
        );
      if (n >= 6 && n < 9)
        stamp(x + s * 11, y + J - 2, "...rk/..vrk/.pvk./vrk../rk...", s);
    }
  if (alt && (n === 3 || n === 9))
    for (const s of [-1, 1]) stamp(s * 11, y + 3, buckle, s);
}
function front(n, alt, dir) {
  const [, , , , , , x, y] = keys[n];
  if (n === 11) return;
  if (x > 10)
    stamp(
      -x + 2,
      y - 1,
      "....kkkkkkk../..kkbbllbbkk./.klddbbbddbbk/kbddddssddsbb/kddssssssddds/kksssssssssdd/..kkkkkkkkkkk",
    );
  const elbow = Math.max(8, Math.round((x + 7) / 2));
  const lift = [0, 2, 2, 2, 3, 3, 0, 0, 1, 2, 1][n];
  const ey = -11 + lift;
  for (let j = 0; j <= Math.abs(x - 6); j++) {
    const k = 6 + Math.sign(x - 6) * j,
      u = j / (Math.abs(x - 6) || 1);
    let cy = Math.round(ey * (1 - u) + (y + 1) * u + Math.sin(u * Math.PI) * 2);
    stamp(-k, cy - 3, "k/l/b/d/s/k");
  }
  stamp(-elbow - 2, ey - 2, "..kkk./.klbbk/kbbdlk/kddsbk/.kssdk/..kkk.");
  if (n < 3 || n >= 9)
    stamp(
      -9,
      ey - 2,
      "..kkk../.klbbk./kbdsdk./kbsdddk/ksssbk./.ksdk../..kk...",
    );

  stamp(-x - 2, y - 2, hand);
  if (n > 1 && n < 10)
    stamp(-x + 4, y - 2, "..kkk./.kbbbk/kllddk/kbbsk./kdkk../kk....");
  if (n < 3 || n > 8) stamp(-3, -14, alt ? buckle : knot);
  if (alt && n >= 3 && n <= 8)
    stamp(-3, -14, "..kkk../.kdbdk./klsnskk/.kdddk./..kkk..");
  if (alt && n === 2) for (const i of [-1, 1]) stamp(6 * i, -19, buckle, i);
  if (n === 6 || n === 7)
    stamp(-15, -9, "...kkk./..kvprk/.kvrrnk/.krnnk./..kkk..");
}
function save(name) {
  fs.writeFileSync(
    "src/fera-" + name + ".png",
    PNG.sync.write(sheet, {
      filterType: 0,
      deflateStrategy: 0,
      deflateLevel: 9,
    }),
  );
}
for (const layer of ["back", "front"]) {
  sheet = plate();
  for (let a = 0; a < 2; a++)
    for (let d = 0; d < 3; d++)
      for (let n = 0; n < 12; n++) {
        ink = Object.fromEntries(
          Object.entries({
            ...colors,
            ...(a
              ? { n: "542052", r: "981b63", v: "e73e76", p: "ff99b6" }
              : {}),
          }).map(([k, v]) => [k, parseInt(v + "ff", 16)]),
        );
        ox = (n % 4) * 128 + 64;
        oy = ((a * 3 + d) * 3 + Math.floor(n / 4)) * 112 + 88;
        (layer === "back" ? head : front)(n, a, d);
      }
  save(layer);
}
sheet = new PNG({ width: 32, height: 32 });
ox = 16;
oy = 16;
ink = Object.fromEntries(
  Object.entries(colors).map(([k, v]) => [k, parseInt(v + "ff", 16)]),
);
stamp(
  -13,
  -9,
  ".............kkkkkkkkkkk/.........kkkkrrrvvvvvvk/.....kkkkvvvvppppvvrkk/..kkkrrrvppppvvvvrrk../.kvvvpppvrrrrnnnnnk.../kvpprrrnnnntttttkk..../krrnnnttttzzzzkk....../knntttzzzzzzkk......../kttzzzzzzzzk........../.kkzzzzzzzk.........../..kkkkkkkk............",
);
stamp(
  -11,
  -3,
  "..kkktttttttttkkkkkkk/..kttnnntttzzzznnrrrk/.knnrrrvvvvvrrrvppvkk/krrvvpqqqqppppvvvrnk./knnrppvvvvvvvvrrnk.../.knnnnnnnrrrnnnkk..../..kkkkkkkkkkkkk......",
);
stamp(-10, -6, eye);
stamp(2, -3, fang);
stamp(-12, 4, seam);
stamp(1, -7, "...kkkkkk/.kppvvvvk/kvrppprk./rrrnnnk../nnkkkk...");
stamp(-3, 4, "rrvvpprkk../nnnrppvvrkk/tknnrvppprk/.kktnnnrvpk/...kkkkkkkk");
stamp(10, -6, "..kkk/.kprk/kvvk./krk../kk...");
save("icon");
