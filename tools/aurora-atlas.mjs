import { deflateSync, crc32 } from "node:zlib";
// Portão da Aurora. Native pixel drawings. Each row is authored in the palette of heroArt.ts.
import fs from "node:fs";
import { PNG } from "pngjs";
const P = {
  k: "1a1129",
  s: "30203e",
  d: "393963",
  b: "566596",
  l: "8aa8d4",
  a: "c6e8fc",
  w: "fffce7",
  y: "ffe987",
  g: "f7ad48",
  o: "ac5440",
  n: "623044",
  r: "aa2444",
  v: "ee4450",
  p: "ff9769",
  t: "47fff1",
  u: "2082a3",
  h: "ffcf64",
  m: "ce762b",
  c: "262a52",
  i: "434c7e",
  e: "704132",
  f: "18827d",
  j: "59eaca",
};
const palettes = [
  P,
  {
    ...P,
    v: "42dfd0",
    r: "19778c",
    p: "acfff1",
    b: "53618a",
    i: "484074",
    l: "c48654",
    a: "ffcd72",
    g: "feb440",
    o: "aa4931",
  },
];
const W = 128,
  H = 96,
  cx = 64,
  cy = 66,
  png = (width, height) => new PNG({ width, height });
const round = Math.round;
const layers = [png(W * 4, H * 3 * 8 * 2), png(W * 4, H * 3 * 8 * 2)];
let dst, ox, oy, pal, view, alt;
function pixel(x, y, k) {
  if (!k || k === ".") return;
  x = round(x);
  y = round(y);
  if (Math.abs(x) >= 63 || y > 28 || y < -65) throw Error([x, y]);
  const i = ((oy + y) * dst.width + ox + x) * 4;
  if (!pal[k]) throw Error("Ink " + k);
  dst.data.writeUInt32BE(parseInt(pal[k] + "ff", 16), i);
}
function stamp(x, y, rows, sign = 1, ink = pixel) {
  rows.split("/").forEach((line, j) =>
    [...line].forEach((c, i) => {
      if (c !== ".") ink(x + i * sign, y + j, c);
    }),
  );
}
// Solar mask, 15 high. The brows carry a second, darker plane below the forehead.
const mask = [
  ".....kkkkk.....",
  "...koywwwygk...",
  "..khgghhggmok..",
  ".kygyyyhhggmok.",
  ".kgommgggmmook.",
  "kooghhgyghhgmok",
  "kmnkkogygo kknmk".replace(" ", ""),
  "kgojtkyhgktjuok",
  "kmgokkymykkogmk",
  ".kgymhooomggok.",
  ".komgokkkommok.",
  "..komgyhhgmok..",
  "...knmgggmok...",
  ".....koook.....",
  "......kkk......",
].join("/");
const reverse =
  "....kkk..../..koyhgok../.koomgmmok./komkkkkkomk/koklahblkok/kgkabbddkgk/kmklddsskmk/kookkkkkook/.komgggmok./..knooonk../....kkk....";
const hinges =
  "..kk../.kygk./kgygm k/kgomok/kgygok/knnnnk/.kgok./..kk..".replace(" ", "");
const shoe =
  "..kkkk.../.kgygmk../.koomnk../kkabbdbk./klbkalkdk/kdsksbkdk/kk.kdk.kk/...kk....";
const tower =
  "....k..../...kyk.../...kwk.../..kyhgk../..koook../...kgk.../.kkkykkk./kgyygygok/knooknomk/.klbbbdk./.kabkbik./.klbkcik./.klbkcik./.klbkcik./.kllbidk./.kgyggmk./..kookk..";
const tapes = [
  "krrk/kvnk/kgok/krk/kk",
  "..kkk/kkpvrk/kvrgnk/krvnk./knrk../.kk...",
  "...kkkkk../.kkpvvvrk./kvvvggrrnk/krrgnrnnk./.knrvnk.../..krnk..../..knk...../..kk......",
  "......kkkkkkk.../...kkkpvvvvvrkk./.kkpvvrgghhrrrnk/kvvrghggrrrnkkk./krrgnrrnkkk...../.knvrrnk......../.krrnkk........./knrkk.........../kk..............",
  "............kkkkk../.....kkkkkkkpvvrrk./..kkkpvvvvvvrghhrnk/.kpvvrrggghhgnrrnk./krrrgggnrrnnnkkk.../knnnrrrnnkkk......./.kkknnnk.........../...knkk............/..kkk..............",
  "............kkkkkkk../....kkkkk..kpvvrrrnk./.kkkpvvvrkkvghhrrnk../kpvvrgghhvvggrrnk..../kvvggrrrrggnnkk....../knrrnkknrrnk........./.knk...kkkk........../..k..................",
  ".......kkkkkk......./..kkkkkpvvvrrkkk..../.kpvvvrgghhggrrrkk../kvrgghgrrrrrnvvrvrk./krgrrnknnnnkkrrrggrk/knrnk..kkkk..knnrrnk/.knk..........knnnk./..k............kkk..",
  "..kkkk.........../.kpvvrkkk......../kvvgrrvvrkk....../krrrgggrvrrkkkk../knnrrrggghhvvvrk./.kknnrrrrrrgggrnk/...kknnnrkkrrrnk./.....kkknk.knnk../........kk..kk...",
  "..kkk......../.kpvrk......./kvvggrk....../krrrggvkk..../knnrrggvrkkk./.kknrrrvvvrnk/...knnnrrrnk./....kkkrnnk../......knkk.../......kk.....",
  ".kkk...../kpvrk..../kvgrrk.../krrgvk.../knrrgrkk./.knrrvvnk/..knrrnk./...knnk../....kk...",
  "kkk../kvrk./kgrk./krvnk/knrk./.knk./..k..",
  "kk/kr/kk",
];
const small = [
  "...kkk.../.kkwyggkk/kwwgggook/kygbdbdgk/kglladdok/kgdlyddok/kgddgddok/.kybddok./.kgybok../..kgok.../...kk....",
  ".....kkk...../...kkwyhkk.../.kkwyhgggmkk./kggmcagcdmgok/kgbcbygycibok/kycgglyggdcok/kgdbgyhybcdok/koicbmgmdcimk/.kgicboidbok./..kgdbgbdok../...kgggmok.../....kgmok..../.....kkk.....",
  "......kkk....../....kkwyhkk..../..kkwyhgyggkk../.kyhmmibbbmmgk./kyobcclglccimok/kgcbggbybggcbok/kgcibomhmobicok/kgcymktytkmycok/kgcibomhmobicok/kgcbggbybggcbok/.kogcilglicgok./..kgdcbgbcdok../...kgdcgcimk.../....kgbybok..../.....kgmok...../......kkk......",
];
const gauntlet = "..kkk../.kalbk./kalbbdk/kbkkbsk/.kyggk./.koook./..kkk..";

// Width of the exposed leaves, loaded height, side cant, foot extension, lift and buckling.
const poses = [
  [0, 0, 0, 0, 0],
  [2, 6, 0, 0, 2],
  [8, 18, 2, 0, 4],
  [13, 29, 3, 1, 0],
  [15, 33, 5, 2, 0],
  [17, 35, 4, 2, 1],
  [17, 35, 6, 3, 1],
  [16, 32, 3, 3, 0],
  [10, 28, 1, 1, 3],
  [5, 20, 0, 0, 4],
  [1, 9, 0, 0, 2],
  [0, 0, 0, 0, 0],
];
const half = [
  2, 4, 6, 8, 10, 12, 14, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15,
  15, 15, 15, 15, 15, 14, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0,
];
function escutcheon(i, put, rear) {
  const dusk = i === 3 || i === 8;
  // Hand-stepped shoulders and chamfered tip. Right rim has the smith's notch.
  for (let j = 0; j < half.length; j++)
    for (let x = -half[j]; x <= half[j]; x++) {
      const y = j - 40,
        a = Math.abs(x),
        r = half[j] - a;
      let c =
        r === 0 || j === 0
          ? "k"
          : r === 1
            ? x < 0
              ? "y"
              : "m"
            : r === 2
              ? "g"
              : r === 3
                ? "n"
                : r === 4
                  ? "s"
                  : j < 12
                    ? "i"
                    : x < 0
                      ? "c"
                      : "d";
      if (j < 8 && j > 0 && r > 0)
        c = r < 3 ? (x < 0 ? "w" : "h") : r < 5 ? "g" : r < 7 ? "n" : "c";
      if (
        a < half[j] - 4 &&
        j > 9 &&
        j < 25 &&
        ((x + j) % 17 === 0 || (x + j) % 17 === 1)
      )
        c = "i";
      if (j === 14 && x >= 13) c = "k";
      if (j === 15 && x === 14) c = "n";
      put(x, y, c);
    }
  for (const s of [-1, 1]) {
    stamp(6 * s, -12, "y/o", 1, put);
    stamp(4 * s, -11, "g/o", 1, put);
    for (const [a, b] of [
      [12, -32],
      [13, -24],
      [13, -17],
      [8, -10],
      [4, -6],
    ])
      stamp(s * a - 1, b - 1, "yg/on", 1, put);
    stamp(5 * s, -34, ".....no/...nogy/..ogy../.ohk.../ohk....", s, put);
    // Lower bevel in cold reflected light
    stamp(11 * s, -16, "a/l/b", s, put);
  }
  stamp(-2, -39, "..w../.yny./ygogy/.ogo./..n..", 1, put);
  if (rear) {
    for (const s of [-1, 1]) {
      stamp(
        3 * s,
        -33,
        "..knnk../.kggmok./kmoongok/knk..kmk/kk...kok/.....knk/....kmok/...kmok./..kmok../.kmok.../kmok..../nok...../ok......",
        s,
        put,
      );
      stamp(
        5 * s,
        -21,
        "..kkk../.kpmok./.kmnnk./kpnkk../konk.../kok..../knk..../kk.....",
        s,
        put,
      );
    }
    stamp(-5, -28, reverse, 1, put);
    if (alt) stamp(-2, -25, "..y../.gjg./gjwjg/.gjg./..y..", 1, put);
    stamp(-1, -17, "ygy/ogo/ono/ogo/ono/ogo/ono/ogo/.g.", 1, put);
  } else {
    for (const s of [-1, 1]) {
      stamp(s * 6, -32, "....g/...gh/..gyo/.gyo./gyo../yo...", s, put);
      stamp(s * 6, -19, "go.../.yo../.gho./..gm./...go/....o", s, put);
      stamp(s * 7, -25, "..ogy/gyyyo/gmoo.", s, put);
      stamp(s * 5, -30, "..go/.go./go..", s, put);
      stamp(s * 4, -17, "go./.yo/.mo/..o", s, put);
    }
    stamp(-1, -36, ".g./.y./.y./gyo/gyo/hym", 1, put);
    if (alt) stamp(-2, -35, "..y../.gfg./gjtjg/.gjg./..o..", 1, put);
    stamp(-1, -16, "gho/gyo/gyo/gyo/gyo/gyo/.h./.g./.o.", 1, put);
    stamp(
      -7,
      -30,
      mask
        .replaceAll("j", dusk ? "u" : "j")
        .replaceAll("t", i === 5 ? "w" : "t"),
      1,
      put,
    );
    for (const sign of [-1, 1]) {
      stamp(
        7 * sign,
        -23,
        i === 5 ? "..wyy/yggho/mmno." : "..gyg/gygmo/mmno.",
        sign,
        put,
      );
      stamp(sign * 3, -8, "g/o", 1, put);
    }
    if (i === 3 || i === 4 || i === 8)
      for (let y = -35; y < -7; y++)
        if (y < -30 || y > -18) put(0, y, i === 4 ? "m" : "s");
  }
}
const lancet =
  ".....kkk...../....kygok..../...kygggok.../..kyokkkgok../.kyo.kbk.gok./kyok.kdk.kgok/kgo.kyggk.ogk/kg.kyokgok.gk/kgkgok.kgokgk/kgkgk...kgkgk/kgkgk...kgkgk/kgkgk...kgkgk/kgkgk...kgkgk/kgkgk...kgkgk/kgkgk...kgkgk";

const buckle = "kkk/kwhk/kggk/kook/kkk";
// Profile has a dedicated silhouette. Two towers overlap vertically, behind a pointed ram.
function profile(i, s, reach, high, lift, particles) {
  const h = high + 3;
  const draw = (x, y, k) => pixel(s * x, y - lift, k);
  for (const near of [false, true]) {
    const back = near ? 0 : -4,
      y = near ? 11 : -10,
      x = -reach + back;
    stamp(x - 1, y - h - 4, tapes[i], -1, draw);
    stamp(x - 4, y - h - 8, tower, 1, draw);
    for (let j = 0; j < reach; j++) {
      let top = -h + 4 + round(j * 0.53),
        bottom = -5 - round(j * 0.58);
      for (let a = top; a <= bottom; a++) {
        let c =
          a === top || a === bottom
            ? "k"
            : a === top + 1
              ? "a"
              : a === top + 2 || a === bottom - 1
                ? "b"
                : j % 5 === 1
                  ? "g"
                  : j % 5 === 2
                    ? "n"
                    : a > bottom - 6
                      ? "i"
                      : "c";
        if (a === bottom - 5) c = "l";
        if (a === top + 4 && j % 5 === 3) c = "y";
        draw(x + j, y + a, c);
      }
    }
    for (let a = 9 - h; a < 0; a++) stamp(x - 2, y + a, "klbdk", 1, draw);
    if (near) {
      stamp(
        x + 3,
        y - h + 11,
        "....kkk..../...kygok.../..kyokgok../.kyok.kgok./kyok...kgok/kgo....kgok/kgo....kgok/kgo....kgok/kgo....kgok/kgo....kgok/kgo....kgok/kgo....kgok/kgo....kgok",
        1,
        draw,
      );
      stamp(
        x + 3,
        y - 12,
        "klabblbkl/kbidbbddk/kdkgygkkk/kk.kgk.../...kkk...",
        1,
        draw,
      );
    }
    stamp(x - 4, y - 6, shoe, 1, draw);
    stamp(x - 2, y - 12, hinges, 1, draw);
    if (particles && near && [3, 4, 5, 7].includes(i))
      stamp(x - 6, y - 3, "...y..h...o/..gy...on../g..o....n..", -1, draw);
    if (near) break;
    for (let a = -h; a <= 0; a++) {
      const w = Math.min(10, 2 + Math.min(a + h, -a));
      for (let j = -w; j <= w; j++) {
        const edge = w - Math.abs(j);
        draw(
          j,
          a,
          !edge
            ? "k"
            : edge === 1
              ? j > 0
                ? "y"
                : "o"
              : edge === 2
                ? "m"
                : j < -4
                  ? "b"
                  : j < 0
                    ? "c"
                    : "d",
        );
      }
    }
    stamp(-8, -h + 7, "...ygy/..gog./.gog../gog.../og....", 1, draw);
    stamp(-7, -h + 13, hinges, 1, draw);
    stamp(-6, -13, hinges, 1, draw);
    stamp(1, -h + 6, "...y/...y/..yg/..yg/.hyg/.hym/.hym", 1, draw);
    stamp(
      0,
      -h + 12,
      "..kkkkk..../.kywwygk.../kgyhhggmk../kgyyyhhgok./kmggmmmmgk./kmgoyyyhgok/kogmknnnmok/kgoykjtkkgk/koogmonmggk/kgoymoyyhhgk/kongggmnnok/.komggygok./..knomook../...knnnk...",
      1,
      draw,
    );
    stamp(2, -h + 25, "gyo/gyo/.yo/.ho/.go/.g.", 1, draw);
    if (alt) stamp(2, -h + 8, ".y./gjg/jwj/gjg/.y.", 1, draw);
  }
}

function compose(i, v, skin, particles) {
  const [span, high, cant, foot, lift] = poses[i];
  const rear = v >= 3 && v <= 5,
    side = v === 2 || v === 6,
    diag = v % 2 === 1,
    turn = v > 4 ? -1 : 1,
    q = side ? 0.52 : diag ? 0.82 : 1;
  const z = [0, 0, 0, 0.78, 0.94, 1, 1, 0.96, 0.83, 0, 0, 0][i];
  if (side && z) return profile(i, turn, span, high, lift, particles);
  const slope = [0, -0.35, -0.61, -0.35, 0, 0.35, 0.61, 0.35][v];
  const tip = side ? 6 * turn : 0;
  const ground = (x) => round(x * slope);
  function metal(x, y, c) {
    if (side && x < 0) return;
    let X = side ? tip - round(x * 0.92) * turn : round(q * x);
    let Y = ground(x) + y - lift;
    pixel(X, Y, c);
  }
  if (i === 0 || i === 11) {
    stamp(-4, -11, small[0]);
    if (i === 0) stamp(-6, -9, "..kk/.kal/klbb/kddk/.kk.");
    return;
  }
  // A separate chain of folds for each door. The far leaf closes one beat earlier.
  function gate(s) {
    if (side && s < 0) return;
    let reach = span + (i === 8 ? s * 5 : i === 9 ? s * 3 : 0);
    if (i === 1 || i === 10) {
      if (i === 1) stamp(s * 4, -12 - lift, "..kk./kkgyk/kbook/kkko./..kk.", s);
      return;
    }
    const root = i === 2 || i === 9 ? 7 : round(14 * z);
    function door(x, y, c) {
      const a = root + x;
      const depth = round((cant * x) / reach);
      const X = side
        ? tip - turn * (round(root * 0.92) + depth + round(x * 0.69))
        : round(s * a * q);
      const Y = side
        ? round((a - 5) * 0.79) + y - lift
        : ground(s * a) + y - lift + (rear ? depth : -depth);
      pixel(X, Y, c);
    }
    // Each leaf is inked column by column, including the recessed grille.
    const rows = Array.from({ length: 48 }, () => Array(19).fill("."));
    const ink = (x, y, c) => {
      if (x >= 0 && x < 19 && y >= -47 && y <= 0) rows[47 + y][x] = c;
    };
    for (let x = 0; x <= 17; x++) {
      let top = -34 + Math.floor(x / 3),
        base = -5 - Math.floor(x / 6);
      for (let y = top; y <= base; y++) {
        const j = y - top;
        let col =
          !j || y === base || x === 0 || x === 17
            ? "k"
            : x === 16
              ? "g"
              : x === 15
                ? "n"
                : j === 1
                  ? "a"
                  : j === 2
                    ? "b"
                    : y === base - 1
                      ? "l"
                      : y <= -15
                        ? "c"
                        : "i";
        if (y === -14 || y === -15) col = y === -14 ? "s" : "l";
        if (x === 8 && y > -14) col = "c";
        ink(x, y, col);
      }
    }
    if (rear || (i === 6 && s === 1) || (i === 8 && s === -1)) {
      for (let a = 0; a < 12; a++) {
        stamp(2 + a, -26 + a, "knmok", 1, ink);
        stamp(13 - a, -26 + a, "knpgk", 1, ink);
      }
      stamp(7, -23, buckle, 1, ink);
      stamp(3, -29, "kallbblbbllbk/kbbddddibbbdk", 1, ink);
    } else {
      stamp(2, -30, lancet, 1, ink);
      if (skin) stamp(6, -28, "..y../.gyg./gjwjg/.gjg./..o..", 1, ink);
      for (let a = 0; a < 2; a++) stamp(3 + a * 6, -13, ".g./ygy/.o.", 1, ink);
    }
    for (let a = 0; a < 4; a++)
      stamp(2 + a * 4, -33 + round(a * 1.3), "w/o", 1, ink);
    for (let x = 0; x <= reach; x++) {
      const a = round((17 * x) / reach);
      for (let y = -high; y <= 0; y++)
        door(x, y, rows[47 + round((35 * y) / high)][a]);
    }
    let tx = reach - 2,
      ty = -high + 4;
    if (reach > 4) {
      const flagY = ty - 11;
      let X = side
        ? tip - turn * (round(root * 0.92) + cant + round(tx * 0.69))
        : round(s * (root + tx) * q);
      let Y = side
        ? round((root + tx - 5) * 0.79) - lift
        : ground(s * (root + tx)) - lift + (rear ? cant : -cant);
      const wind = side ? -turn : s;
      stamp(X + wind, Y + flagY, tapes[i], wind);
      for (let k = ty; k < -8; k++) stamp(X - 2, Y + k, "klbdk");
      stamp(X - 4, Y + ty - 15, tower);
      stamp(X - 2, Y - 12, "kkkkk/klabk/klbbk/kdbdk/kgogk/kbdbk/kbdsk/kkdkk");
      stamp(X - 4, Y - 7 + foot, shoe);
      if (i === 3 || i === 7)
        stamp(X - 6, Y + 1, "..knnk.kknk../.nobdk.nonnk./kkk..k...kkk.");
      if (particles && [3, 4, 5, 7].includes(i)) {
        const j = i === 3 ? 0 : i === 4 ? 1 : i === 5 ? 2 : 3;
        stamp(
          X + wind * 6,
          Y + 1,
          [
            ".ow..g/ogg.o./.nn...",
            "..hw...y/..g..mn./og..nn..",
            ".....y.....o/...g....p.../..n...om....",
            "...by..w/.ah...go/l..g...n",
          ][j],
          wind,
        );
        stamp(
          X + wind * (10 + j * 2),
          Y - 3 - j,
          [".y./ywy/.g.", "w...o/..y..", "g.....o", ".y./hwh/.m."][j],
          wind,
        );
      }
    }
    if (i === 2 || i === 9) {
      stamp(
        -1,
        -high + 1,
        "..kkkk../kklaabkk/kaabdbyg/kbbddnog/kdkknokk/kk..kk..",
        1,
        door,
      );
      stamp(-2, -10, "..kkkkkk/kkghgmok/kgoolknk/kkkbdkk./..kkk...", 1, door);
    }
    for (const y of [-high + 6, -12]) stamp(-2, y, hinges, 1, door);
  }
  gate(-1);
  gate(1);
  if (!z) {
    const k = i === 2 || i === 9 ? 2 : 1;
    stamp(-(k === 2 ? 7 : 6), -lift - (k === 2 ? 15 : 13), small[k]);
    if (i === 1) stamp(-9, -10, gauntlet);
    if (i === 10) {
      stamp(-8, -14, "..kkk../.kgygkk/kgonkyg/kook.ko/kkk..kn");
      stamp(4, -13, ".kk./kgyk/kook/kdbk/kdlk/kkk.");
      stamp(-4, -11, "..kkk../.kglak./kgallbk/kldbbdk/kbkbkbk/.kgogk./..kkk..");
    }
    if (i === 9)
      stamp(
        -9,
        -16,
        "..kgyk/.kgook/kkodyk/kblyok/kbdook/kobogk/.kogok/.kdbdk/.kbbik/.kggok/..kkk.",
      );
    if (i === 2 || i === 9) stamp(-2, -16 - lift, "..k../.kyk./kgygk/knnnk");
    return;
  }
  const core = Array.from({ length: 41 }, () => Array(31).fill("."));
  escutcheon(
    i,
    (x, y, c) => {
      core[y + 40][x + 15] = c;
    },
    rear,
  );
  const w = round(15 * z),
    h = round(40 * z);
  for (let x = -w; x <= w; x++)
    for (let y = -h; y <= 0; y++)
      metal(x, y, core[40 + round((y * 40) / h)][15 + round((x * 15) / w)]);
  for (let s of [-1, 1]) {
    if (side && s < 0) continue;
    for (const y of [-h + 8, -14]) stamp(s * (w - 1), y, hinges, s, metal);
  }
  if (side) {
    for (let y = -h + 5; y < -4; y++) stamp(tip, y - lift, "gyok", turn);
    stamp(tip - 2 * turn, -h + 1 - lift, "..kk/.kyg/kyyo/kgo./kn..", turn);
    stamp(tip - 1 * turn, -8 - lift, "gnk/go./ok./k..", turn);
  }
}
for (alt = 0; alt < 2; alt++)
  for (view = 0; view < 8; view++)
    for (let i = 0; i < 12; i++) {
      pal = palettes[alt];
      ox = cx + W * (i % 4);
      oy = cy + H * ((i >> 2) + (view + alt * 8) * 3);
      dst = layers[0];
      compose(i, view, alt, false);
      dst = layers[1];
      compose(i, view, alt, true);
      for (let y = oy - cy; y < oy - cy + H; y++)
        for (let x = ox - cx; x < ox - cx + W; x++) {
          const a = (y * dst.width + x) * 4;
          if (dst.data.readUInt32BE(a) === layers[0].data.readUInt32BE(a))
            dst.data.writeUInt32BE(0, a);
        }
    }
// Fold eight views down the sheet, with the solar costume beside the standard one.
// This keeps both edges below 4096 texels. Skip empty frames in the dust sheet.
const gatePNG = png(W * 8, H * 24),
  dustPNG = png(W * 8, H * 4);
for (let v = 0; v < 8; v++) {
  for (let suit = 0; suit < 2; suit++)
    PNG.bitblt(
      layers[0],
      gatePNG,
      0,
      (v + 8 * suit) * H * 3,
      W * 4,
      H * 3,
      suit * 4 * W,
      3 * v * H,
    );
  for (const [k, i] of [3, 4, 5, 7].entries())
    PNG.bitblt(
      layers[1],
      dustPNG,
      (i % 4) * W,
      (3 * v + (i >> 2)) * H,
      W,
      H,
      v * W,
      H * k,
    );
}
// A separate miniature with crenellated shoulders, split doors and a solar clasp.
const icon = png(32, 32);
dst = icon;
ox = 16;
oy = 16;
pal = P;
for (const s of [-1, 1]) {
  stamp(
    s * 6,
    -12,
    ".....k..../....kyk..../...kywgkk./..kgygyggk/.kggomongk/kggnkddkok/kgknkllkok/kgkablbgok/kgkygkgogk/kgkgkgkgok/kgkgklkgok/kgkgkbkgok/kgkgkdkgok/kgkakdkbok/kgklbbbgok/kgkdkkkook/kgkgmggogk/kgookkkokk/koookggkk./kkkkkkk...",
    s,
  );
}
for (let y = -14; y < 15; y++) {
  const w = Math.min(10, 2 + Math.min(y + 14, 14 - y));
  for (let x = -w; x <= w; x++) {
    const m = w - Math.abs(x);
    pixel(
      x,
      y,
      m === 0
        ? "k"
        : m === 1
          ? x < 0
            ? "y"
            : "g"
          : m === 2
            ? "o"
            : y < -3
              ? "b"
              : "c",
    );
  }
}
for (const sign of [-1, 1]) {
  stamp(sign * 4, -8, "....g/...go/..go./.go../go...", sign);
  stamp(sign * 4, 2, "go.../.go../..go./...go", sign);
  stamp(sign * 5, -2, "..yg/ggho", sign);
}
stamp(-1, -13, ".w./gyg/.y./.g./.g.");
stamp(-1, 6, "hyg/ghm/.g./.g./.o.");
stamp(-7, -8, mask);
// The three teeth of each shoe bite separately into the paving stones.
// Four drawn stages in a 16px cell, with separate horizontal and diagonal footprints.
const wear = png(64, 48);
dst = wear;
pal = P;
const bites = [
  [
    "...n.n..nn../..ok.kok.kn./.nsk.skk.ko./.kks.kkk.kk./.sbo.odd.os./..ml..b..gn./..og..o..y../...h..g....o/.g....y..g..",
    "..sn..s..ss./..kn.kk..kn./.okk.sk..ko./.nkk.kkk.kk./..ko.kkd.sk./.oon.ond.no./..g..go..o../..h.....mg../.......o....",
    "......s..s../..s..ks..k../..kk..k..s../..ks.skn.k../..sn..k..on./...n..n..o../......o.....",
    "......s...../...s..k..s../...k..s..s../...n.....n../......n.....",
  ],
  [
    ".......no.../......skg.../....nkk..m../..nskk..ko../..so..kk..n./.....ks..mo./....kk..ko../....s..kn.g./......kn..../.....ko...../....sg......",
    ".......s..../......kk..../.....kk..o../....kn..kn../...sn..ko.../......kn..o./.....ks..kn./....ok..ko../.......kn.../......ko....",
    ".......s..../......kk..../.....sn..s../........kn../.......ko.../......kn..../.....s...s../........kn../.......ks...",
    ".......s..../......s...../.........s../........ks../.......n..../............/.........s../........s...",
  ],
  [
    "...snkkkkon../...okksknng../......n..m.../..nsssskoog../..okkkkngg.../......n....y./...nkkksno.../..okkskoo....",
    "....skkkkn.../...skskonn.../.......n...../...skkkkno.../...kkkono..../............./...nsskkno.../....ksoo.....",
    ".....skkn..../....kssn...../............./....nskkn..../....skkn...../............./.....skkn....",
    "......ss...../............./............./.....skn...../............./............./......ss.....",
  ],
];
for (let row = 0; row < 3; row++)
  for (let i = 0; i < 4; i++) {
    ox = i * 16 + 1;
    oy = row * 16 + 2;
    stamp(0, 0, bites[row][i]);
  }

// Lossless indexed PNG. Use the exact native RGBA palette including binary alpha.
function indexed(image) {
  const { width, height, data } = image;
  const colors = new Map([[0, 0]]);
  const bytes = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const rgba = data.readUInt32BE((x + y * width) * 4);
      if (!colors.has(rgba)) colors.set(rgba, colors.size);
      bytes[y * (width + 1) + 1 + x] = colors.get(rgba);
    }
  if (colors.size > 256) throw Error("Palette overflow");
  const table = Buffer.alloc(colors.size * 3);
  for (const [color, index] of colors)
    table.writeUIntBE(color >>> 8, index * 3, 3);
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head[8] = 8;
  head[9] = 3;
  const chunk = (tag, payload) => {
    const block = Buffer.alloc(12 + payload.length);
    block.writeUInt32BE(payload.length, 0);
    block.write(tag, 4);
    payload.copy(block, 8);
    block.writeUInt32BE(crc32(block.subarray(4, -4)), block.length - 4);
    return block;
  };
  const out = Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", head),
    chunk("PLTE", table),
    chunk("tRNS", Buffer.of(0)),
    chunk("IDAT", deflateSync(bytes, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  if (!PNG.sync.read(out).data.equals(data)) throw Error("Palette mismatch");
  return out;
}
for (const [name, p] of Object.entries({
  gate: gatePNG,
  dust: dustPNG,
  icon,
  wear,
}))
  fs.writeFileSync("src/aurora-" + name + ".png", indexed(p));
