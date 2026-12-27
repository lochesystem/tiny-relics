// All poses are baked into native pixels. No effects depend on canvas filtering.
import { PNG } from "pngjs";
import fs from "node:fs";
const load = (n) =>
  PNG.sync.read(fs.readFileSync("tools/eclipse/" + n + ".png"));
const [cover, book, hand, moon] = ["cover", "book", "hand", "moon"].map(load);
const tile = 192;
const sheets = ["book", "hands", "eye", "shards", "veil", "sky"].map(
  () => new PNG({ width: tile * 4, height: tile * 6 }),
);
const icon = new PNG({ width: 64, height: 64 });
const { sin, cos, round, abs, floor, PI } = Math;
const colors = {
  k: "160e29",
  s: "41204f",
  d: "512263",
  b: "773586",
  v: "a447b8",
  p: "d864f6",
  l: "f5aafa",
  i: "d1a2ff",
  a: "edcbff",
  w: "fffcee",
  o: "914237",
  r: "c97532",
  g: "ec9b30",
  y: "ffc944",
  h: "ffe884",
  c: "fff6c7",
  n: "734339",
  t: "e7ad6b",
  f: "ffdaa0",
  e: "ffe6b4",
};
const lunar = {};
// leather, lavender skin, brass, silk and parchment use separate ramps
function ramp(input, output) {
  const dst = output.split(" ");
  input.split(" ").forEach((c, i) => (lunar[c] = dst[i]));
}
ramp(
  "160e29 2b123e 41204f 6c295c 512263 773586 a447b8 d864f6 f5aafa",
  "091226 132549 163361 215c84 143e79 175797 2484bc 2acada 81fff8",
);
ramp(
  "49216b 653591 8854b8 b77fe8 d1a2ff edcbff",
  "163673 235497 278bc1 60caff 8cf3ff dcffff",
);
ramp(
  "914237 c97532 ec9b30 ffc944 ffe884 fff6c7 fffcee",
  "354579 52649d 829fd0 aecff2 d6eeff e7fffe ffffff",
);
ramp(
  "734339 9b6040 c3834d e7ad6b f3c483 ffdaa0 ffe6b4 831d40 bd203a f04435",
  "394570 51578a 7079ad 99a4d3 bbd1f0 d2e2fc f0f6ff 155380 158cb2 1ee5d5",
);
let skin = 0,
  i = 0,
  z = 0;
const cache = new Map();
function dot(x, y, c) {
  if (!c || c === ".") return;
  const key = colors[c] ?? c;
  let dest = z === 6 ? icon : sheets[z],
    u = round(x) + (z === 6 ? 32 : 96),
    v = round(y) + (z === 6 ? 32 : 114);
  if (z !== 6) {
    if (u <= 0 || u >= 191 || v <= 0 || v >= 191) throw Error([i, x, y, z]);
    u += (i % 4) * tile;
    v += (floor(i / 4) + skin * 3) * tile;
  }
  const out = skin ? lunar[key] || key : key;
  if (!cache.has(out)) cache.set(out, parseInt(out + "ff", 16));
  dest.data.writeUInt32BE(cache.get(out), 4 * (u + dest.width * v));
}
function ink(x, y, rows, s = 1) {
  rows
    .split("/")
    .forEach((l, j) => [...l].forEach((a, k) => dot(x + k * s, y + j, a)));
}
function pixels(pic, fn) {
  for (let y = 0; y < pic.height; y++)
    for (let x = 0; x < pic.width; x++) {
      const n = (y * pic.width + x) * 4;
      if (pic.data[n + 3])
        fn(x, y, pic.data.subarray(n, n + 3).toString("hex"));
    }
}
const star = [
  "..y../..c../ywwwy/..c../..y..",
  "...p.../...l.../...a.../plawalp/...a.../...l.../...p...",
  "..i../.iai./iawai/.iai./..i..",
  "..g../.ghg./ghwhg/.ghg./..g..",
];
const rune = "...k.../..khk../.khwyk./khwlpgk/kgpivok/.kovok./..ksk../...k...";
const page =
  "..kkkkkkk../.kceeeefnk./.kefffttnk./.kfbnbftnk./.kfefeftnk./.kevbvftnk./.kffffftnk./.kfnnfftnk./kfcfeeftk../ktfffftnk../.knnnnnk.../..kkkkk....";
const plume =
  ".......a../......awi./.....awiv./....awip../...awilb../..awilb.../.awilp..i./.wipl..a../aipl..i.../ipl..i..../lp......../p.........";
const comet =
  "....k..../...kyk.../..kywhk../.khwcyok./khwyygrok/.kcygrsk./..kgrok../...kok.../....k..../....y..../....g....";
function glyph(x, y, t = 0) {
  let r = star[t];
  dot(x, y, "w");
  ink(x - floor(r.indexOf("/") / 2), y - floor(r.indexOf("/") / 2), r);
}
function tome() {
  z = 0;
  if (i === 11) {
    // The binding snaps shut on the final page, leaving just a pocket-sized clasp.
    z = 4;
    ink(
      -11,
      -8,
      "..kkkkkkkkkkkkkkkkkk../.kgghppbbbbbbbbbygggk./.kyggkkksssssddkkgyyk./.kbkdvbkkgggkkbbdbggk./.kgpbbdkghwhgkbpbbdgk./.kogbbbkghwhgkbbbpggk./.kgygggggkykgggggyyok./.kktfffffkoktttttnokk./..kooorrrokorrrroook../...kkkkkkkkkkkkkkkk.../...g...........y....../...............o......",
    );
    glyph(-12, -6);
    glyph(12, -5);
    return;
  }
  if (i === 0 || i === 1) {
    z = 4;
    ink(-3, [-10, -16, , , , , , , , , , -9][i], rune);
    if (i === 1)
      for (let s of [-1, 1]) {
        ink(6 * s, -13, ".....ii/...iilp/.iilpb./ilpb.../pb.....", s);
        glyph(17 * s, -17, 2);
      }
    return;
  }
  if (i === 2) {
    pixels(cover, (x, y, c) => dot(x - 23, y - 35, c));
    for (let s of [-1, 1]) {
      ink(s * 23, -18, "..k.../.kykk./khwyok/.kgok./..kk..", s);
      glyph(s * 28, -20);
    }
    return;
  }
  const open = [0, 0, 0, 0.63, 0.94, 1, 1, 1, 1, 1, 0.72][i];
  const dy = [0, 0, 0, -14, -12, -11, -9, -10, -8, -3, -6][i];
  const flex = [0, 0, 0, 19, 7, 1, 0, 2, 1, -3, 13][i];
  // Leaves fan around the spine. The cover and block have different hinge depths.
  for (let side of [-1, 1]) {
    for (let u = 0; u < round(50 * open); u++) {
      let x = 49.5 + (side * (u + 0.5)) / open;
      for (let y = 0; y < 57; y++) {
        let a = 4 * (floor(x) + y * 100);
        if (!book.data[a + 3]) continue;
        const ribbon = y > 43 && x > 56 && x < 66;
        const dx = ribbon
          ? round((y - 42) * 0.26 * sin(i * 0.96 + y * 0.09))
          : 0;
        let Y = y * 0.83 + dy - flex * (u / (50 * open)) ** 1.2;
        dot(
          (side === 1 ? 0 : -1) + side * u + dx,
          Y,
          book.data.subarray(a, a + 3).toString("hex"),
        );
      }
    }
  }
  // Skyward pages turn independently. A gilt edge curls around the tip.
  if ([3, 4, 5, 8, 9, 10].includes(i))
    for (let side of [-1, 1]) {
      const width =
        [0, 0, 0, 13, 28, 39, 0, 0, 39, 30, 17][i] + (side === 1 ? 2 : 0);
      const lift = [0, 0, 0, 39, 31, 15, 0, 0, 7, 21, 35][i] + side * 3;
      for (let j = 0; j < width; j++) {
        const u = j / width,
          yy = dy + 5 - lift * u - 5 * sin(u * PI);
        for (let h = 0; h < 30; h++) {
          const x = (j + h * 0.09) * side;
          let c =
            h === 0 || h === 29 || j === width - 1
              ? "n"
              : h < 3
                ? "w"
                : j < 3
                  ? "t"
                  : h === 28
                    ? "t"
                    : "e";
          if (
            j > 4 &&
            j < width - 4 &&
            h % 4 === 0 &&
            h > 4 &&
            h < 25 &&
            (j + h) % 9 > 1
          )
            c = "b";
          dot(x, yy + h, c);
        }
      }
    }
}
function palms() {
  if (i < 4 || i > 10) return;
  z = 1;
  for (const s of [-1, 1]) {
    const [cx, cy, cut, tilt] = [
      [27, 0, 14, 2],
      [35, -19, 29, 5],
      [39, -32, 48, 2],
      [42, -35, 50, 0],
      [35, -36, 50, 8],
      [49, -26, 47, -5],
      [49, -13, 34, -9],
    ][i - 4];
    // Pose the thumb and three visible finger groups around their knuckles.
    pixels(hand, (x, y, c) => {
      if (y >= cut + round(2 * sin(x * 0.63))) return;
      const tip =
        x > 37
          ? Math.max(0, 13 - y) / 13
          : x < 38 && y < 12
            ? Math.max(0, 11 - y) / 15
            : 0;
      const curl = [-6, -3, 1, 0, -4, 3, 4][i - 4];
      const X = cx + 27 - x - round(curl * tip);
      const Y = cy + y - 22 + round((tilt * (27 - x)) / 28);
      if (i === 10 && y > 16 && x % 4 === 0) return;
      if (y >= cut - 4 && cut < 45) c = y >= cut - 2 ? "edcbff" : "b77fe8";
      dot(s * X, Y, c);
    });
    if (i >= 5 && i < 10) {
      glyph((cx + 7) * s, cy + 4, 3);
      if (i === 7) glyph((cx - 21) * s, cy - 19, 2);
    }
  }
}
function celestial() {
  if (i < 5 || i > 10) return;
  z = 2;
  const oy = [-51, -66, -69, -66, -64, -55][i - 5];
  pixels(moon, (x, y, c) => {
    const u = x - 30.5,
      v = y - 23;
    const eye =
      (abs(u) < 21 && y >= 12 && y <= 36 && abs(v) < 14 - abs(u) * 0.31) ||
      (y < 12 && abs(u) < 14);
    if (eye) {
      if (i === 5 || i >= 9) return;
      if (i === 6 && y >= 14 && y < 36) return;
      if (i === 8 && y >= 14 && y < 36) return;
      if (skin && abs(v) < 6 && abs(u) < 9.2 && abs(u) > 1.5 && y > 16) {
        const q = Math.hypot(u, v);
        if (q < 6.7) c = q < 3.4 ? "1ee5d5" : q < 5 ? "22c8e9" : "368fcd";
      }
      dot(x - 31, oy + y - 30 + (i === 8 ? round(-v * 0.32) : 0), c);
      return;
    }
    const section = y < 24 ? 0 : y < 38 ? 1 : y < 49 ? 2 : 3;
    const side = u < 0 ? -1 : 1;
    if (i === 10) {
      if ((x + y * 2) % 11 < 6 || y < 28) return;
      const xx = abs(u) + 48,
        yy = y - 67;
      dot((u < 0 ? -1 : 1) * xx, yy, c);
      return;
    }
    const factor = [1, 0, 0, 0, 1.24, 1.9][i - 5];
    const dx = ([19, 18, 11, 3][section] + (i >= 9 ? 8 : 0)) * factor;
    const dy = ([5, 9, 5, 1][section] + (i === 5 ? -10 : 0)) * factor;
    if (i === 5 && section === 3 && abs(u) < 8) return;
    dot(x - 31 + side * dx, oy + y - 30 + dy, c);
  });
  if (i === 6) {
    ink(
      -16,
      oy - 10,
      "kk.............................kk/.bkk.........................kkb./..vbkk.....................kkbv../....ygkkkk.............kkkkgy..../......gyyykkkkkkkkkkkkkyyyg....../.........ogyyyyyyyyyyygo........./..........r..grryrrg..r........../.............g..y..g............./................g................",
    );
  }
  if (i === 7) {
    glyph(-4, oy - 11);
    glyph(0, oy - 25);
    glyph(21, oy + 6, 3);
  }
  if (i === 8) {
    // A pinched almond with two crossing reflections. Draw both eyelids explicitly.
    for (let s of [-1, 1]) {
      ink(
        s < 0 ? -1 : 0,
        oy - 18,
        "ghg....y.........../ksg...gy....g....../bbkgggy...og......./ppbbdkkgggg...go.../kkkkbbbdkkgggy...../yrrokksbbbkkggg..og/ywygrnwkkkdvbkkggg./ywygowwcctnkkkkkk../kwygowwcctnkkkkkk../kyygrnwkkkdbvkkggg./grrokksbbbkkggg..og/kkkkbbbdkkgggy...../ppbbdkkgggg...go.../bbkgggy...og......./ksg...gy....g....../ghg....y...........",
        s,
      );
    }
    for (let x = -4; x <= 3; x++)
      for (let y = -4; y <= 4; y++) {
        if (abs(x + 0.5) + abs(y) * 0.58 > 4.2) continue;
        let c = abs(x + 0.5) < 1.1 ? "k" : abs(y) < 3 ? "y" : "g";
        if (skin && c !== "k") c = c === "g" ? "1b88b7" : "1ee5d5";
        dot(x, oy - 10 + y, c);
      }
    glyph(-4, oy - 13, 0);
  }
}
function motes() {
  z = 3;
  if (i === 0) return;
  for (const s of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      let angle = j * 0.91 + i * 0.14 + s * 0.2;
      let r =
        [0, 12, 29, 35, 41, 48, 56, 60, 55, 72, 79, 82][i] +
        7 * sin(3 * j + i * 0.34);
      let x = s * (r * (0.46 + 0.54 * abs(cos(angle)))),
        y = -16 - 4 * Math.min(5, i) + r * 0.79 * sin(angle);
      if (i > 8) y += 11 * (i - 9);
      if (i >= 10 && j % 2) continue;
      if (j % 3 === 0) glyph(x, y, (j + i + s) % 4);
      else ink(x, y, "i./.w");
    }
    if (i >= 4 && i <= 10)
      for (let j = 0; j < 2; j++) {
        const a = i - 4,
          b = (a + j * 3.5 + (s === 1 ? 0.9 : 0)) % 7;
        const x = s * (52 + 13 * sin(b * 0.61)),
          y = 8 - 12 * b;
        page
          .split("/")
          .forEach((row, k) =>
            ink(x + round((k - 5) * cos(b) * 0.43) * s, y + k, row, s),
          );
      }
    if (i === 9 || i === 10 || i === 11) {
      const f = i - 9;
      for (let k = 0; k < 6; k++) {
        let x = [8, 25, 50, 61, 50, 21][k] + f * [4, 7, 6, 8, 8, 6][k];
        let y = [-88, -74, -61, -30, 3, 25][k] + f * [-6, -8, -9, -1, 8, 9][k];
        if (f === 2) {
          glyph(x * s, y, k % 3);
          continue;
        }
        ink(x * s, y, k % 2 ? comet : plume, s);
      }
    }
  }
  if (i === 9) {
    z = 2;
    // The pressure bursts through a split iris. Two torn fans of light rush out.
    for (let s of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const a = (k - 2.5) * 0.41,
          l = [19, 26, 34, 40, 29, 21][k];
        for (let j = 0; j < l; j++) {
          let y = -66 + round(sin(a) * j + j * j * 0.003);
          for (let h = -4; h <= 4; h++) {
            const w = sin((PI * j) / l) * 3;
            if (abs(h) > w) continue;
            const color =
              abs(h) < w * 0.29
                ? "w"
                : abs(h) < w * 0.65
                  ? k % 2
                    ? "c"
                    : "a"
                  : k % 2
                    ? "y"
                    : "p";
            dot(s * (round(cos(a) * j) + 2), y + h, color);
          }
        }
      }
      ink(s * 32, -82, comet, s);
      ink(s * 36, -57, plume, s);
    }
    for (let y = -26; y <= 27; y++)
      for (let x = -18; x <= 18; x++) {
        const q = (abs(x) / 18) ** 0.56 + (abs(y) / 27) ** 0.56;
        if (q <= 1.03) dot(x, y - 66, q < 0.7 ? "w" : q < 0.9 ? "c" : "y");
      }
    ink(-3, -71, rune);
  }
}
function mantle() {
  z = 4;
  if (i < 1 || i > 10) return;
  const yy = [0, -2, -5, -8, -10, -11, -12, -13, -11, -8, -4][i];
  const sleeve = [
    "...kkk../..kyygk./kkgpvgk./kbbpskk./kvsdk.../kddk..../kk......",
    ".....kkk/....kywk/...kgfok/..kgvgk./kkpdbk../kvssk.../kbsk..../ksk...../kk......",
    "...kk.../..khfk../..kyok../.kgygk../.kvpbk../.kbbk.../.kbsk.../kddk..../ksk...../kk......",
  ];
  const pose = [0, 0, 0, 0, 1, 1, 2, 2, 1, 0, 0][i];
  for (let s of [-1, 1]) {
    if (i > 1) {
      // Blue-black locks and a split hem trail behind the lifted shoulders.
      z = 0;
      ink(
        s * 5,
        yy - 17,
        [
          "kkk..../kbbk.../kiibk../kbibk../kdbik../.kdbik./..kdik./...kbk./...kk..",
          ".kkk....../kbbbk...../kiibkk..../kdbiibkk../.kdbbiibk./..kkdbik../....kkk...",
          ".......kkk/..kkkkkibk/.kbbbbiik./kiiiibbdk./kbbibdkk../.kddkk..../..kk......",
        ][pose],
        s,
      );
      ink(
        s * 3,
        yy - 6,
        "kkk......../kvpkk....../kbvvbkk..../kdbbbvbkk../koygbbbvgk./.kggyygyook/..kkkkkkkk.",
        s,
      );
      z = 4;
      ink(4 * s, yy - 11, "kkkk./kbbdk/kvbsk/kobsk/kkkk.", s);
      ink(6 * s, yy - 13 - pose * 2, sleeve[pose], s);
      if (i > 4 && i < 10) glyph(s * 10, yy - 18 - pose, 1);
    }
  }
}
function sky() {
  z = 5;
  if (i < 2 || i > 10) return;
  // Broken dusk clouds. Hold their clusters across the open-eye poses.
  const extent = [0, 0, 22, 34, 48, 65, 72, 74, 73, 65, 36][i];
  for (let y = -106; y < 36; y++)
    for (let x = -85; x <= 85; x++) {
      const u = abs(x),
        v = y + [0, 0, 15, 19, 22, 33, 39, 39, 39, 38, 21][i],
        dx = round(u / 2),
        dy = round(v / 2);
      const swirl =
        4 * sin(dy * 0.41 + dx * 0.09) +
        3 * sin(0.24 * dx - 0.37 * dy) +
        1.7 * cos(0.84 * dx + dy * 0.31);
      const q = Math.hypot(u * 1.04, v * 1.07) + swirl + abs(v) * 0.045;
      if (q > extent || y < -101 + sin(dx * 0.41) * 3) continue;
      const edge = extent - q;
      if (edge < 6 && (x ^ y) & 1) continue;
      const c =
        edge < 3
          ? "b77fe8"
          : edge < 6
            ? "653591"
            : edge < 11
              ? "49216b"
              : edge < 15
                ? "2b123e"
                : "160e29";
      dot(x, y, c);
    }
  if (i >= 5 && i <= 9)
    for (let s of [-1, 1]) {
      for (let j = 0; j < 34; j++) {
        const x = ((j * 17) % 49) + 4,
          y = -((j * 31) % 79) - 11;
        if (abs(x) + abs(y + 40) > 73) continue;
        dot(s * x, y, j % 3 ? "8854b8" : "edcbff");
        if ((j + i) % 11 === 0) glyph(x * s, y, 2);
      }
      for (let j = 0; j < 4; j++) {
        const x = (19 + j * 5) * s,
          y = -17 - j * 8;
        ink(x, y, "....i/..ili/.alb./.ip../iv.../b....", s);
      }
    }
}
for (skin = 0; skin < 2; skin++)
  for (i = 0; i < 12; i++) {
    tome();
    palms();
    celestial();
    motes();
    mantle();
    sky();
  }
skin = 0;
z = 6;
pixels(moon, (x, y, c) => dot(x - 31, y - 30, c));
import { pack } from "./eclipse/pack.mjs";
pack(sheets, icon);
