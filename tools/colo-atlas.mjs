// Native ink plates. Each cell is 96x80 with planted feet at (48,66).
import { PNG } from "pngjs";
import fs from "node:fs";
const ramps = [
  "17316a 0b6194 109cbc 22dfdf 94fff0 f3fff5",
  "791535 cc3030 fb6022 ffaf23 fff260 ffffd3",
  "163d4a 12665e 17b77e 58e9a1 b5ffb7 f3ffd9",
  "391a5d 612694 9750dc c786ff fdc8ff fff8ff",
  "703348 b54d32 f78d2b ffce4b fff49c fffedb",
  "252254 314d9f 2a85dc 32ccff 97f8ff f3ffff",
  "652067 ad3797 e158c8 ff97e6 ffd1fe fff8ff",
];
const w = 96,
  h = 80,
  cols = 5;
let tile, ox, oy, ink, form;
const palette = (i) =>
  Object.fromEntries(
    [..."012345kprvYGobtqWM"].map((key, j) => [
      key,
      parseInt(
        (
          ramps[i] +
          " 1a1129 ff839a e93a68 851442 fff493 fbb44b b35534 603046 46b9fb 82ffc4 fffdea 395771"
        ).split(" ")[j] + "ff",
        16,
      ),
    ]),
  );
function dot(x, y, c) {
  if (!c || c === ".") return;
  x = Math.round(x);
  y = Math.round(y);
  if (x <= -47 || x >= 47 || y <= -65 || y >= 13) throw Error([x, y, form]);
  tile.data.writeUInt32BE(ink[c], 4 * ((oy + y) * tile.width + ox + x));
}
function row(x, u, y, c) {
  for (let a = x; a <= u; a++) dot(a, y, c);
}
function stamp(x, y, s, flip = 1) {
  s.split("/").forEach((r, j) =>
    [...r].forEach((c, i) => dot(x + i * flip, y + j, c)),
  );
}
const interp = (keys, y) => {
  for (let i = 1; i < keys.length; i++)
    if (y <= keys[i][0]) {
      const [a, b] = keys[i - 1],
        [c, d] = keys[i];
      return Math.round(b + ((d - b) * (y - a)) / (c - a));
    }
  return keys.at(-1)[1];
};
// Height, crown, left and right cheeks, toe, lean, eye height, palm x/y, expression.
const keys = [
  [11, 3, 7, 7, 5, 0, 5, 0, 0, 0],
  [8, 6, 10, 10, 7, 0, 4, 0, 0, 1],
  [17, 3, 6, 6, 3, 2, 10, 0, 0, 2],
  [13, 6, 17, 18, 15, -2, 6, 14, 9, 1],
  [25, 9, 23, 24, 20, 2, 11, 22, 19, 2],
  [26, 14, 32, 32, 29, 0, 11, 33, 6, 3],
  [45, 8, 25, 26, 20, -1, 17, 22, 31, 2],
  [36, 11, 28, 28, 23, 0, 14, 23, 24, 0],
  [27, 8, 28, 26, 24, -1, 10, 25, 14, 3],
  [19, 6, 22, 21, 18, 2, 8, 19, 9, 1],
  [14, 4, 8, 8, 5, 1, 7, 0, 0, 3],
  [10, 4, 8, 8, 6, 0, 5, 0, 0, 3],
  [36, 11, 30, 26, 23, -2, 14, 23, 24, 0],
  [34, 13, 31, 27, 25, -2, 13, 24, 22, 0],
  [35, 12, 30, 26, 24, -1, 13, 23, 23, 0],
  [38, 10, 27, 27, 22, 1, 15, 22, 26, 0],
  [36, 11, 26, 30, 23, 2, 14, 23, 24, 0],
  [34, 13, 27, 31, 25, 2, 13, 24, 22, 0],
  [35, 12, 26, 30, 24, 1, 13, 23, 23, 0],
  [38, 10, 27, 27, 22, -1, 15, 22, 26, 0],
];
const accents = [
  "..kkk/..kYk/.kYGk/kgGok".replace("g", "G"),
  ".....k..../..k..1k..k/.k1k123kk1/k123344321/k23355432k/.k345443k./..k3332k..",
  "......00.../.....0qq0../..00.0q0.../.0qq00k..../..000ok..../...pprrp.../..prYYpr.../...prrp....",
  "...qq..../..qWWq.../.qWq...../qWq....W./qWq...qWq/.qWWqqqW./..qqWWWq./....qqq..",
  "k.....k.....k/Gk...GYG...kG/YGk.kYYYk.kGY/3YGkGGWGGkGY3/.3YYYGoGYYY3./.oGGoqrqoGGo./.oGGGGYGGGGo./..kkkkkkkkk..",
  "......0....../.....050...../.0...0540..0./.50.05440.05./.45005430.54./.34505430543./.23443544332./..123444321..",
  "......W....../.....WYW...../...pppWppp.../..pGGGYGGGp../.pGYYYYYYYGp./pGYqqqqqqqYGp/GYqtttttttqYG/Yqt2222222tqY",
];
const wing =
  "......kkkkkk/....kk45543k/..kk455432k./.k4554321k../k45543222kk./k344433321k./k2332221kk../.k23321k..../..k121k...../...kkk......";
const thumb =
  "...0000....../..045530..000/.0454430.04530/.0443320045430/.0433320454320/.0433334443320/..03333333320./...0233333220./....01222210../.....000000...";
const palm =
  "....000..00..../...045400450.../..004330433000./.04533333304540/.04333333333320/.02333333333210/..022330043210./...0122044300../....01233320.../.....011210..../......0000.....";
const hand =
  ".......000..../......04540.../...000043300../..04540332000./..043323320540/.0033333333430/04533333333220/0433233333220./.023223333210./..0122222110../...0000000....";
const flat =
  ".........0000.../.....000045430../..0004554333300./.044333333334530/0453333322233320/0433322333333220/.02333333322210./..011222211100../....000000......";
function shine(x, y, s = 1) {
  stamp(x, y, "..4554/.4554./.54.../4.....", s);
}
function pearl(x, y) {
  stamp(x, y, ".244./24532/24332/.322./..1..");
}
function paint(n, front, warn = false) {
  const [H, top, L, R, foot, lean, eye, px, py, mood] = keys[n],
    small = H <= 17 && L <= 10;
  const wide = !small && n !== 3;
  const y0 = -H;
  if (!front) {
    if ((form === 3 || form === 6) && wide) {
      for (let s of [-1, 1]) {
        const save = ink;
        if (form === 6) ink = palette(s === 1 ? 2 : 5);
        stamp(
          s * ((s === 1 ? R : L) - 8),
          -H + 1 + [0, 1, 2, 1, 0, -1, -2, -1][n % 8],
          wing,
          s,
        );
        ink = save;
      }
    }
    for (let i = 0; i <= H; i++) {
      const x = lean - Math.round((i * lean) / H);
      const arc = (A) =>
        small
          ? interp(
              [
                [0, Math.max(1, top - 2)],
                [1, top],
                [Math.ceil(H * 0.38), A - 1],
                [Math.ceil(H * 0.69), A],
                [H - 1, Math.max(3, A - 2)],
                [H, Math.max(2, foot - 1)],
              ],
              i,
            )
          : interp(
              [
                [0, top],
                [1, top + 3],
                [Math.floor(H * 0.21), Math.round(A * 0.78)],
                [Math.floor(H * 0.48), A - 2],
                [H - 5, A],
                [H - 2, A - 1],
                [H - 1, foot + 2],
                [H, foot],
              ],
              i,
            );
      const left = x - arc(L),
        right = x + arc(R),
        y = i - H;
      row(left, right, y, "0");
      if (!i || i === H) continue;
      const edge =
        H -
        6 -
        Math.round(4 * ((x + 2) / R) ** 2) -
        Math.round(2 * Math.cos((i - lean) / 6));
      row(left + 1, right - 1, y, i > H - 3 ? "1" : i > edge ? "2" : "3");
      if (wide && H > 21) {
        for (let j = left + 1; j < right; j++) {
          const u = (j - lean) / R;
          if (
            i >=
            H - 6 + Math.round(2 * Math.cos(u * 9 + lean / 5) - 3 * u * u)
          )
            dot(j, y, i > H - 3 ? "1" : "2");
          if (i < H * 0.64 && i > H * 0.43 - 4 * u * u && Math.abs(u) < 0.59)
            dot(j, y, "2");
        }
      }
      if (i > 1 && i < H - 2) {
        const thick = small ? 1 : Math.min(i, 5);
        row(left + 1, left + thick, y, i > H * 0.64 ? "2" : "4");
        row(right - thick, right - 1, y, "2");
        if (!small) {
          row(right - thick - 3, right - thick - 1, y, i < H * 0.3 ? "4" : "3");
          dot(right - 1, y, "4");
        }
      }
      if (i > 0 && i < 3) row(left + 2, right - 3, y, "4");
    }
    if (!small) {
      if (wide && H > 23) {
        const stride = n >= 12 ? [2, 3, 2, 0, -2, -3, -2, 0][n - 12] : 0;
        stamp(
          -8 + stride,
          -3,
          "33222222222222223/22333333333333222/11222222222222111/.111111111111111./..0000000000000..",
        );
      }
      for (let s of [-1, 1]) {
        const end = s < 0 ? L : R;
        if (n !== 3)
          stamp(
            s * (end - 5),
            -7,
            "..44../.4334./433334/333322/222210/11110./0000..",
            s,
          );
        stamp(
          s * (foot - 3),
          -3 + (n >= 12 && s * lean > 0 ? 1 : 0),
          "43334/34442/22211/1110.",
          s,
        );
      }
      shine(lean - Math.round(L * 0.62), y0 + Math.ceil(H * 0.19));
      stamp(
        lean + Math.round(R * 0.53),
        y0 + Math.round(0.35 * H),
        "..4./.454/..4.",
      );
      if (H > 22) {
        const drift = [1, 0, -1, -2, -1, 0, 1, 2][n % 8];
        pearl(-L + 4, -eye + drift);
        stamp(R - 6, -eye + 3 - drift, "44/43");
        stamp(-L + 2, -eye - 4, ".45/45./4..");
        stamp(R - 5, -eye - 2, "4.4/454/.4.");
        if (n === 5) {
          stamp(23, -19, ".44/453/.3.");
          stamp(27, -23, "54/43");
          stamp(-27, -25, ".44/453/.3.");
        }
        if (form === 6)
          for (let j = -13; j <= 13; j++) {
            let yy = -5 + Math.round(Math.cos(j / 6) * 1.4);
            dot(j, yy, "G");
            dot(j, yy + 1, "q");
            dot(j, yy + 2, "t");
          }
      }
    } else stamp(lean - 3, y0 + 1, "554/54.");
    // The crown sits off axis, keeping the tamer's tiny hair ornament visible.
    if (form) {
      const size = small ? 3 : 6;
      if (small)
        stamp(
          lean - size,
          -H - 3,
          [
            "",
            ".o.o.o/ogYggo/.3YY3.",
            ".qq.../..oppr/..prYp",
            "..q.../.q...q/..qqq.",
            "Y..Y..Y/GYYGYYG/.GGGGG.",
            "..5.../5.54.5/455454",
            ".pYp../pGYGp./YqqqY.",
          ][form].replaceAll("g", "G"),
        );
      else {
        const ax = n === 3 ? 0 : -Math.round(L * 0.56);
        const ay =
          y0 - 3 + Math.round(H * 0.09) + [0, 1, 0, -1, 0, 1, 0, -1][n % 8];
        const acc = accents[form].split("/");
        for (let j = 0; j < acc.length; j++)
          stamp(
            ax -
              6 +
              lean -
              ((form === 1 || form === 2) && j < 4
                ? Math.round((lean * (4 - j)) / 4)
                : 0),
            ay + j,
            acc[j],
          );
      }
    }
    return;
  }
  if (!small) {
    const ride = n === 7 || n >= 12;
    const lip = n === 3 ? 8 : n === 5 ? 20 : eye + (ride ? 7 : 6);
    for (let s of [-1, 1]) {
      const x = s * (px - 5),
        y = -py;
      if (n === 5) {
        stamp(s * 24, -8, flat, s);
        continue;
      }
      if (ride) {
        if (!warn) continue;
        stamp(x - 7 * s, y - 5, palm, s);
        continue;
      }
      for (let k = 0; k < 8; k++)
        row(s === 1 ? x - 3 : x - 4, s === 1 ? x + 4 : x + 3, y + k, "2");
      stamp(x - 5 * s, y - 5, n === 3 || n === 9 || warn ? thumb : hand, s);
    }
    if (warn) return;
    for (let j = -12; j <= 12; j++) {
      const y = -lip - Math.round((j / 10) ** 2 * 2);
      for (let k = y; k <= -eye - 2; k++)
        dot(
          j,
          k,
          k === y
            ? "4"
            : k === y + 1
              ? "2"
              : k === y + 2 && Math.abs(j) < 7
                ? "1"
                : "3",
        );
    }
  }
  const x = lean,
    y = -eye;
  if (small) {
    for (const s of [-1, 1]) {
      stamp(
        x + 3 * s - 1,
        y - 1,
        mood === 3 ? "kk./..k" : mood === 1 ? "kk/kk" : "Wk/kk/kk",
      );
      dot(x + s * 5, y + 1, "p");
    }
    stamp(x - 1, y + 1, mood === 2 ? ".k./kkk/.k." : "kkk/.r.");
  } else {
    const span = n === 3 ? 6 : n === 5 ? 12 : 9;
    for (let s of [-1, 1]) {
      if (n !== 7 && n < 12)
        stamp(
          x + s * span - 2,
          y - 3,
          mood === 3
            ? "...../..kk./.kkkk/kk..k/k...."
            : mood === 1
              ? ".kkk./kWWkk/kWkkk/kkkkk/kkkkk/.kkk."
              : ".kkk./kWWkk/kWkkk/kkkkk/kkkkk/kklkk/.kkk.".replace("l", "0"),
          1,
        );
      stamp(x + s * (span + 2), y + 2, "pppp/.pp.", s);
    }
    stamp(
      x - 4,
      y + 1,
      n === 5
        ? "kk.....kk/.kkkkkkk./..krrrk../...ppp..."
        : mood === 2
          ? "..kkkk.../.kkkkkk../.kkkkkk../..krrk.../...kk...."
          : "kk.....kk/.kkkkkkk./..krrrk../...kpk...",
    );
    if (n !== 3 && form !== 6) stamp(-5, -4, "43334444433/24444433322");
  }
}
function save(name, img) {
  fs.writeFileSync(
    "src/colo-" + name + ".png",
    PNG.sync.write(img, { filterType: 0, deflateStrategy: 0, deflateLevel: 9 }),
  );
}
for (const name of ["back", "front", "warn"]) {
  tile = new PNG({ width: w * cols, height: h * 4 * 7 });
  for (form = 0; form < 7; form++) {
    ink = palette(form);
    for (let n = 0; n < 20; n++) {
      if (name === "warn" && n < 12 && n !== 7) continue;
      ox = (n % 5) * 96 + 48;
      oy = (form * 4 + Math.floor(n / 5)) * 80 + 66;
      paint(n, name !== "back", name === "warn");
    }
  }
  if (name === "warn") {
    const strip = new PNG({ width: 9 * 72, height: 7 * 20 });
    for (let f = 0; f < 7; f++)
      for (let i = 0; i < 9; i++) {
        const n = i === 0 ? 7 : i + 11;
        PNG.bitblt(
          tile,
          strip,
          (n % 5) * 96 + 12,
          (f * 4 + Math.floor(n / 5)) * 80 + 32,
          72,
          20,
          i * 72,
          f * 20,
        );
      }
    save(name, strip);
  } else save(name, tile);
}
tile = new PNG({ width: 32, height: 32 });
ox = 16;
oy = 22;
form = 0;
ink = palette(0);
paint(2, false);
paint(2, true);
stamp(-14, -9, hand);
stamp(14, -9, hand, -1);
stamp(
  -5,
  0,
  "...kkkkk.../..kGYWYGk../.kGYtqtYGk./.koGtttGok./..koGGGok../...koook.../....kkk....",
);
save("icon", tile);
