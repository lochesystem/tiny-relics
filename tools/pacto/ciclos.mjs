// Logical baseline y=0. The ground edge is exclusive.
import { PNG } from "pngjs";
import fs from "node:fs";
const read = (p) => PNG.sync.read(fs.readFileSync(p)),
  write = (f, p) => fs.writeFileSync(f, PNG.sync.write(p, { colorType: 6 }));
const init = [0, 1].map((n) => read("tools/pacto/inicio" + n + ".png"));
const inks = {
  K: "120d20",
  k: "191526",
  n: "212133",
  b: "333347",
  l: "4a4b64",
  s: "757086",
  h: "c09a86",
  a: "ebc2a0",
  W: "fff7dd",
  g: "e7a42d",
  Y: "ffeb67",
  o: "a45a21",
  t: "612b29",
  c: "3c1d2c",
  v: "531637",
  m: "911438",
  r: "cc183d",
  R: "fc2444",
  f: "ff5264",
  P: "ff9a9a",
  q: "fac377",
};
const moon = {
  ...inks,
  g: "88bce8",
  Y: "f1fdff",
  o: "52669b",
  t: "442454",
  c: "301b40",
  m: "931255",
  r: "d31c63",
  R: "ff2061",
  f: "ff568f",
  P: "ffb1ce",
  b: "41355a",
  l: "625480",
};
const colors = [inks, moon].map((p) =>
  Object.fromEntries(
    Object.entries(p).map(([k, h]) => [k, parseInt(h + "ff", 16)]),
  ),
);
let pal, buf;
const round = Math.round;
function start(a) {
  pal = colors[a];
  buf = new Map();
}
function dot(x, y, c) {
  if (c && c !== "." && c !== " ")
    buf.set(round(x) + 128 * round(y), typeof c === "number" ? c : pal[c]);
}
function stamp(x, y, rows, dir = 1) {
  rows
    .split("/")
    .forEach((r, j) => [...r].forEach((c, i) => dot(x + i * dir, y + j, c)));
}
function line(x, y, x2, y2, c, w = 0) {
  let n = Math.max(1, Math.abs(x2 - x), Math.abs(y2 - y));
  for (let i = 0; i <= n; i++)
    for (let j = -w; j <= w; j++)
      dot(x + ((x2 - x) * i) / n + j, y + ((y2 - y) * i) / n, c);
}
function rect(x, y, w, h, c) {
  for (let i = 0; i < h; i++) line(x, y + i, x + w - 1, y + i, c);
}
function draw(im, cell, cw, ch, factor, baseline, outline = true) {
  const ox = (cell % 8) * cw + cw / 2,
    oy = Math.floor(cell / 8) * ch + baseline;
  const set = (i, c) => {
    let x = ((i + 64) & 127) - 64,
      y = (i - x) / 128;
    if (
      x * factor < -cw / 2 ||
      x * factor >= cw / 2 ||
      y * factor < -baseline ||
      y * factor >= ch - baseline
    )
      throw Error([cell, x, y]);
    for (let u = 0; u < factor; u++)
      for (let v = 0; v < factor; v++)
        im.data.writeUInt32BE(
          c,
          ((oy + y * factor + v) * im.width + ox + x * factor + u) * 4,
        );
  };
  if (outline)
    for (let [i, c] of buf)
      if (![pal.R, pal.f, pal.m, pal.r, pal.P, pal.K].includes(c))
        for (let d of [-128, -1, 1, 128]) {
          let j = i + d;
          if (!buf.has(j) && j < -64 && j >= -45 * 128 - 64) set(j, pal.K);
        }
  for (let [i, c] of buf) set(i, c);
}
const phase = [0, 0.71, 1, 0.71, 0, -0.71, -1, -0.71];
function head(side, back, open = 0, off = 0, horns = 7) {
  let x = side ? 2 : 0,
    y = -38 + off;
  if (side)
    stamp(
      x - 5,
      y,
      "..bbbbb.../.bllbbnn../bllbbnnkk./blbbbnkkkk/bbbbnkkkkk/bbbnkmmrWK/nbbnkRWWaK/nnbnkksahK/knbnkKhaK./knnnnkkk../.knnbnnk../..knnnkk..",
    );
  else if (back)
    stamp(
      -5,
      y,
      "...bbbb..../.bbllbbb.../bllbbnbbn../blbbbnnbbn./bbbnnknnbn./bbbnkknnkn./nbbnnknnkn./nbbnknknkk./kbbnnkknkk./knbnnkknk../.knnnknk.../..knnkk....",
    );
  else
    stamp(
      -5,
      y,
      "...bbbb..../.bbllbbbn../bllbbnbbbn./blbbbnnnbnk/bbbnnkknnnk/bbnkmmnmmkk/nbnRWknWRkk/knnkshashkk/knnksaWahkk/.knnkrmrkk./.knnnkkknk./..knnnnnk..",
    );
  if (!side && !back && open)
    stamp(
      -3,
      y + 7,
      open === 1
        ? "khahhak/kWaaWWk/knrrrkk/.kkkkk."
        : "khaaahk/oWWWWWt/mWKKKWm/mKrrrKm/tKfPfKt/.oWWWo./..kkk..",
    );
  for (let d of [-1, 1]) {
    const hx = side ? x + (d < 0 ? -1 : 3) : d * 3,
      lean = side ? 1 : d;
    for (let j = 0; j < horns; j++) {
      const tx = hx + lean * (j >= horns - 1 ? 1 : 0);
      dot(tx, y - 1 - j, d > 0 ? "g" : "Y");
      if (j < 3) dot(tx - lean, y - 1 - j, j === 0 ? "o" : "g");
    }
    stamp(hx - lean, y, "go/o.", lean);
  }
}
function leg(x, y, kx, ky, fx, fy, side, back, far) {
  line(x, y, kx, ky, "K", 3);
  line(x, y, kx, ky, far ? "n" : "b", 2);
  line(x - 1, y, kx - 1, ky, far ? "k" : "l");
  line(kx, ky, fx, fy - 2, "K", 1);
  line(kx, ky, fx, fy - 2, "m");
  for (let j = 0; j < ky * -1 + fy - 1; j += 2) {
    let u = round(kx + ((fx - kx) * j) / (fy - ky - 1));
    dot(u - 1, ky + j, far ? "v" : "r");
    dot(u, ky + j, far ? "m" : "R");
  }
  stamp(
    fx - 1,
    fy - 2,
    side ? "kmk../mrrmk/kkKKK" : back ? "kmk/mrm/KKK" : "krmk/mRrm/KKKK",
  );
}
function coat(side, back, t, shift, air = 0) {
  const swing = round(phase[t] * 2);
  for (let d of [-1, 1]) {
    let long = side && d === -1;
    let end = long ? 16 : side ? 5 : 11;
    for (let j = 0; j <= end; j++) {
      let x = d * (j + 1),
        p = j / end,
        up =
          -21 +
          round((long ? 4 : 5) * p + Math.sin(p * 5 + t * 0.78) * p * 1.4) -
          air;
      let bottom =
        -10 -
        round(p * 3) +
        round(p * phase[(t + (d < 0 ? 0 : 4)) % 8] * 1.4) +
        round(Math.sin(p * 4 + t * 0.785) * 1.1) -
        air;
      if (!long && side && d === 1) bottom -= 2;
      for (let y = up; y < bottom; y++) {
        let c =
          y === up
            ? "g"
            : y === up + 1
              ? "o"
              : y === bottom - 1
                ? "t"
                : (j + shift + 2) % 6 < 2
                  ? "t"
                  : "c";
        if (back || long)
          c =
            y === bottom - 1
              ? "g"
              : y === bottom - 2
                ? "o"
                : y === up
                  ? "b"
                  : (j + round((y - up) * 0.3) + swing + 40) % 7 < 2
                    ? "b"
                    : j % 6 < 3
                      ? "n"
                      : "k";
        dot(x, y, c);
      }
    }
  }
}
function torso(side, back, lift) {
  if (back)
    stamp(
      -5,
      -30 - lift,
      "kbbbbbbbnkk/nbllbbbnnbn/nbbbbbnbbnn/kbnnbnnbbnk/kbnnnnnbbnk/.nbnnnnnnk./.knnnnnnkk./.kmbbnnbmk./..ktgggtk../..ogYYYgo../..tggoogo..",
    );
  else if (side)
    stamp(
      -4,
      -29 - lift,
      "bnnbbbbnk/bbnnnbbkk/bnnnkkssn/nnkktshhn/nnnntoass/nbbnkthhs/nbbnrnshk/nbbbmrrmk/ktggggggk/koogYYogo",
    );
  else
    stamp(
      -5,
      -29 - lift,
      "nnbbbkkknnk/nbbnkasshnk/nbbnksahank/knnbmthshnk/knbbnshsskk/.kbbbrhhmk./.kbbbnmrnk./.kmrrrmmmk./.kogggggok./.goYYgYYog./.ooggoogo..",
    );
  stamp(-2, -21, "oYYgo/gYogo/oggo.");
  if (back)
    stamp(
      -6,
      -29,
      "mrrRRffRRrrm/.mrrrRRrrmm./..kmmrrmmk../...bnognb.../....nggn..../.....go.....",
    );
  else if (side) stamp(-3, -29, "mmrrRffrm/..mmrrrm./...kmmm..");
  else stamp(-4, -28, "mrRRfRrrm/.mrrrmmm./..kogok..");
}
function hand(x, y, t, d, size = 1) {
  const frames = [
    "..m.r../.r.Rfr./mrRPRRm/mRfWaRm/.Rhasrm/.rsmmr./..mmr..",
    ".r..R../.RrrRf./rRffWRr/RfWahrm/rRasrrR/.mmmRr./.rm....",
    "...R.m./.rRfrR./mRfRfrR/mrWaWRr/rRashrm/.mrmrr./...R...",
    "..mR.../r.RfrR./mRffRfr/rRWhaRr/.rhasRm/.mrRrm./.mr..r.",
  ];
  stamp(x - 3 * d, y - 3, frames[t % 4], d);
  for (let j = 0; j < 3; j++) {
    let q = (t + j * 3) % 8,
      xx = x + d * (2 + round(Math.sin(q * 0.79 + j) * 3)),
      yy = y - 2 - q;
    dot(xx, yy, q < 4 ? "R" : "m");
    if (q < 6) dot(xx + d, yy - 1, q < 3 ? "f" : "r");
  }
}
function arm(sx, sy, ex, ey, dx, dy, t, d, far = false) {
  line(sx, sy, ex, ey, "k", 2);
  line(sx, sy, ex, ey, far ? "s" : "h", 1);
  line(sx, sy, ex, ey, far ? "b" : "a");
  line(ex, ey, dx, dy, "s", 2);
  line(ex, ey, dx, dy, far ? "s" : "h", 1);
  stamp(sx - d, sy - 4, "..Y../.Yg.g/gYogr/ogrRm/mrrm./.mm..", d);
  line(dx, dy, round((dx + ex) / 2), round((dy + ey) / 2), "m", 1);
  hand(dx, dy, t, d);
}
function move(row, t) {
  const side = row === 2,
    back = row === 1,
    idle = row === 3,
    s = idle ? 0 : phase[t],
    lift = idle && [2, 3, 4].includes(t) ? 1 : 0;
  if (side) {
    let v = phase[(t + 2) % 8];
    arm(
      3,
      -28,
      7 - round(s * 3),
      -22,
      10 - round(s * 6),
      -25 + round(v * 2),
      t,
      1,
      true,
    );
    leg(
      2,
      -19,
      4 + round(s * 5),
      -11 - round(Math.max(0, v) * 2),
      round(s * 10),
      -1 - Math.max(0, round(v * 4)),
      true,
      false,
      true,
    );
    coat(true, false, t, 0);
    leg(
      -2,
      -19,
      round(1 - s * 5),
      -11 + round(Math.min(0, v) * 2),
      round(-s * 10) - 1,
      -1 + Math.min(0, round(v * 4)),
      true,
      false,
      false,
    );
    torso(true, false, 0);
    for (let i = 0; i < 12; i++)
      stamp(
        -4 - i,
        -28 + round(Math.sin(i * 0.45 + t * 0.78) * i * 0.15),
        "r/m",
      );
    head(true, false);
    arm(
      -2,
      -27,
      -5 + round(5 * s),
      -21,
      round(9 * s),
      -18 - round(Math.abs(s) * 4),
      t + 2,
      -1,
    );
  } else {
    if (!back) coat(false, false, t, 0);
    for (let d of [-1, 1]) {
      let v = d * s * (back ? -1 : 1),
        z = idle ? 0 : round(Math.max(0, -v) * 4);
      const k = idle ? 11 : 4 + round(2 * Math.abs(s));
      leg(
        d * 3,
        -19,
        d * k,
        -11 - z,
        d * (idle ? 10 : 3 + round(Math.abs(s))),
        -1 - z,
        false,
        back,
        v < 0,
      );
    }
    torso(false, back, lift);
    if (back) coat(false, true, t, 1);
    head(false, back);
    for (let d of [-1, 1]) {
      let v = -d * s * (back ? -1 : 1),
        h = idle ? round(phase[t] * 1.3) : round(v * 3);
      arm(
        d * 6,
        -28 - lift,
        d * (idle ? 10 : 9),
        -23 + h,
        d * (idle ? 15 : 10 + round(v * 2)),
        (idle ? -26 : -22) + h,
        t + (d > 0 ? 1 : 4),
        d,
        v < 0,
      );
    }
    if (back)
      stamp(-4, -19, "gnnnnnnng/.gonbnog./..ggogg../...gYg.../....g....");
  }
}
for (let a = 0; a < 2; a++) {
  const full = new PNG({ width: 1536, height: 1024 }),
    small = new PNG({ width: 384, height: 256 });
  for (let j = 0; j < 32; j++) {
    start(a);
    move(j >> 3, j % 8);
    draw(small, j, 48, 64, 1, 60);
    draw(full, j, 192, 256, 4, 240);
  }
  write("src/marcha" + a + ".png", small);
  write("../" + (a ? "Lua-de-Sangue" : "Amaldicoado") + "-Movimento.png", full);
}
// Flame tongues curl up the cloak before uncoiling from the two gauntlets.
const ref = read("src/pacto.png");
function ritual(a, n) {
  const pull = (img, x, y, w, h, x0, y0, filter = () => true) => {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const c = img.data.readUInt32BE(((y + j) * img.width + x + i) * 4);
        if (c % 256 && filter(i + x0, j + y0, c)) dot(i + x0, j + y0, c);
      }
  };
  if (n < 5) {
    pull(
      init[a],
      0,
      0,
      48,
      48,
      -24,
      -40,
      (x, y) => x < 9 || n === 0 || y < -25 + n * -2 || y >= -8,
    );
    if (n > 0) {
      for (let d of [-1, 1]) {
        for (let i = 0; i < n + 2; i++)
          dot(d * (7 + round(i * 0.5)), -26 - i, i < n ? "g" : "Y");
        if (n > 1) hand(d * 8, -10 - n, n + d + 1, d);
      }
    }
  } else if (n < 10) {
    const id = [55, 54, 52, 51, 50][n - 5];
    pull(
      ref,
      (id % 10) * 100,
      1000 * a + 500,
      100,
      84,
      -(n < 8 ? 57 : 53),
      -84,
    );
  } else {
    const rise = [7, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][n - 10];
    coat(false, false, n % 8, 0, -round(rise * 0.55));
    for (let d of [-1, 1])
      leg(
        d * 3,
        -18 + round(rise * 0.5),
        d * (11 + round(rise * 0.4)),
        -11 + rise,
        d * 10,
        -1,
        false,
        false,
        false,
      );
    for (let y = -23; y <= -9; y++) {
      let q = (y + 23) / 14;
      for (let x = -10; x <= 10; x++)
        if (Math.abs(x) < round(4 + q * 6) && y + Math.abs(x) * 0.45 < -9)
          dot(
            x,
            y + round(rise * 0.6),
            Math.abs(x) > round(2 + q * 6) ? "g" : x % 5 === 0 ? "t" : "c",
          );
    }
    const legs = buf;
    buf = new Map();
    torso(false, false, 0);
    for (let d of [-1, 1]) {
      const i = n - 10;
      const X = [7, 8, 10, 13, 16, 18, 19, 20, 19, 17, 15, 13, 13, 14][i];
      const Y = [
        -25, -26, -27, -29, -32, -33, -34, -33, -31, -29, -27, -26, -25, -25,
      ][i];
      arm(
        6 * d,
        -28,
        d * round((X + 9) * 0.5),
        Math.min(-20, Y + 5),
        d * X,
        Y,
        n + (d > 0 ? 0 : 2),
        d,
      );
    }
    head(
      false,
      false,
      n === 12 || n === 19 ? 1 : n >= 13 && n <= 18 ? 2 : 0,
      0,
      Math.min(7, 4 + n - 10),
    );
    const top = buf;
    buf = legs;
    for (let [k, c] of top) buf.set(k + 128 * rise, c);
    if (n >= 13 && n <= 21) {
      const step = n - 13;
      for (let d of [-1, 1]) {
        const x0 = d * [13, 16, 18, 19, 20, 19, 17, 15, 13][step],
          y0 = [-29, -32, -33, -34, -33, -31, -29, -27, -26][step];
        const radius = [4, 6, 9, 11, 11, 10, 9, 8, 6][step];
        for (let j = 0; j < 3; j++)
          for (let t = 0; t < 27; t++) {
            const u = t / 26,
              theta = step * 0.83 + j * 2.094 + u * 2.05,
              dist = radius * (0.71 + 0.29 * u),
              w = round((1 - u) * (step < 6 ? 3 : 2));
            for (let b = -w; b <= w; b++)
              dot(
                x0 + d * Math.cos(theta) * (dist + b),
                y0 + Math.sin(theta) * (dist + b),
                b === w ? "m" : b === -w ? "P" : b < 0 ? "f" : "R",
              );
          }
        if (step >= 2 && step <= 5) {
          stamp(
            x0 - 3,
            y0 - 3,
            "..fPPf./.fPWWPf/fPWWWWW/PPWWWPP/.PWWPff/.fPPf../..ff...",
          );
        }
      }
    }
  }
  if (n > 0 && n < 14) {
    for (let d of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const amp = Math.sin((n * Math.PI) / 14),
          h = round((16 + j * 7) * amp),
          base = -1 - round(Math.max(0, n - 7) * 4 + j * 0.7);
        for (let i = 0; i < h; i++) {
          const f = i / h,
            x =
              d *
              round(
                5 +
                  j * 3 +
                  Math.sin(f * 6 + n * 0.83 + j * 2) * 2 +
                  Math.max(0, n - 7) * 1.7,
              ),
            w = round((1 - f) * (j === 1 ? 4 : 2));
          for (let v = -w; v <= w; v++)
            dot(
              x + v,
              base - i,
              Math.abs(v) === w
                ? "m"
                : f > 0.63
                  ? "r"
                  : Math.abs(v) > 0
                    ? "R"
                    : f < 0.25
                      ? "W"
                      : "f",
            );
        }
      }
  }
  if (n >= 14 && n <= 22)
    for (let d of [-1, 1]) {
      const j = n - 14;
      for (let ray = 0; ray < 3; ray++)
        for (let k = 0; k < 14 - j; k++) {
          const x = round(d * (10 + j * 2.5 + ray * 3 + k * 0.65)),
            y = round(-4 - ray * 0.8 - k * k * 0.084 - j * 2);
          dot(x, y, ray === 0 ? "W" : ray === 1 ? "f" : "r");
          if (k < 6) dot(x, y - 1, "P");
        }
    }
  for (let d of [-1, 1])
    for (let j = 0; j < 5; j++) {
      if (n === 0 || n === 23) break;
      const y = -4 - ((j * 11 + n * 3) % 43),
        x =
          d *
          (7 + ((j * 7 + n) % 11) + round(Math.sin((n / 24) * Math.PI) * 6));
      dot(x, y, "r");
      dot(x + d, y - 1, j % 2 ? "f" : "R");
    }
}
for (let a = 0; a < 2; a++) {
  const small = new PNG({ width: 768, height: 288 }),
    full = new PNG({ width: 3072, height: 768 });
  for (let n = 0; n < 24; n++) {
    start(a);
    ritual(a, n);
    draw(small, n, 96, 96, 1, 80, n >= 10);
    // Double the cell width to preserve the native scale and the outstretched fists.
    draw(full, n, 384, 256, 4, 240, n >= 10);
  }
  write("src/rito" + a + ".png", small);
  write(
    "../" + (a ? "Lua-de-Sangue" : "Amaldicoado") + "-Transformacao-24.png",
    full,
  );
}
