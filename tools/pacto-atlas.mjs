// Supply the player's original GIF. Sample the centre of each six-pixel tile.
import { execFileSync } from "node:child_process";
import { PNG } from "pngjs";
import fs from "node:fs";
const raw = execFileSync(
  "ffmpeg",
  [
    "-v",
    "error",
    "-i",
    process.argv[2],
    "-fps_mode",
    "passthrough",
    "-vf",
    "scale=100:100:flags=neighbor",
    "-pix_fmt",
    "rgba",
    "-f",
    "rawvideo",
    "pipe:1",
  ],
  { maxBuffer: 5000000 },
);
if (raw.length !== 93 * 40000) throw Error("GIF de referência inválido");
const art = new PNG({ width: 1000, height: 2000 }),
  punch = new PNG({ width: 384, height: 96 });
const normal = {
  "14161f": "211831",
  "0a0b0f": "100d20",
  "252a32": "403451",
  472222: "522037",
  585651: "866076",
  ac9f8f: "d7a188",
  e6dcce: "fff5da",
  fce945: "fff49d",
  daaf1c: "f3af37",
  915816: "bc4e30",
  "45064b": "56173e",
  "8a0b41": "9e153f",
  ce2038: "df263e",
  ff2245: "ff3941",
  ff4766: "ff724e",
  ff9cac: "ffcf83",
};
const moon = {
  ...normal,
  "14161f": "251642",
  "252a32": "513573",
  472222: "421847",
  fce945: "f6ffff",
  daaf1c: "95cafb",
  915816: "5668aa",
  "6d3b0e": "46447d",
  "45064b": "5a123d",
  "8a0b41": "a31459",
  ce2038: "db1d68",
  ff2245: "ff2463",
  ff4766: "ff6395",
  ff9cac: "ffbabc",
  585651: "745883",
  ac9f8f: "cf9fbd",
};
function pixel(board, x, y, h) {
  let i = (board.width * y + x) * 4;
  board.data.writeUInt32BE(parseInt(h + "ff", 16), i);
}
for (let a = 0; a < 2; a++) {
  let pal = a ? moon : normal;
  for (let id = 0; id < 92; id++) {
    let x0 = (id % 10) * 100,
      y0 = a * 1000 + Math.floor(id / 10) * 100;
    let paint = (x, y, h) => pixel(art, x0 + x, y0 + y, h);
    let c = (x, y) => {
      if (x < 0 || y < 0 || x >= 100 || y >= 100) return "";
      let i = id * 40000 + y * 400 + x * 4;
      let h = raw.toString("hex", i, i + 3);
      return h === "043247" ? "" : h;
    };
    for (let y = 1; y < 99; y++)
      for (let x = 1; x < 99; x++) {
        let h = c(x, y);
        if (h) paint(x, y, pal[h] || h);
        else if (
          [c(x + 1, y), c(x - 1, y), c(x, y - 1), c(x, y + 1)].filter(Boolean)
            .length >= 2 ||
          [
            "14161f",
            "252a32",
            "0a0b0f",
            "472222",
            "daaf1c",
            "915816",
            "585651",
          ].includes(c(x, y + 1) || c(x, y - 1) || c(x - 1, y) || c(x + 1, y))
        )
          paint(x, y, "160e27");
      }
    // The open jaw and eye line are specific to the roar, including its anticipation.
    if (id >= 22 && id <= 26) {
      let v = id - 22,
        tx = [51, 51, 51, 51, 51][v],
        ty = [51, 52, 53, 54, 54][v];
      let jaw = [
        "KrrKKrrK",
        "KYYKKYYK",
        "sKKKKKKs",
        "sWWWWWWs",
        "soWWWWos",
        "soKKKKos",
        "soKrrKos",
        "sorPProS",
        "ssWWWWss",
        " KsSSsK ",
      ];
      let shades = {
        K: "170f27",
        r: "fc2244",
        s: "935572",
        S: "4f2746",
        W: "ffefcf",
        Y: "fffcad",
        P: "ff9991",
        o: "841538",
      };
      if (v < 3) jaw.splice(4, 5 - v);
      jaw.forEach((r, j) =>
        [...r].forEach((b, i) => {
          if (shades[b]) paint(tx - 4 + i, ty - 2 + j, shades[b]);
        }),
      );
    }
  }
  // A five-knuckle gauntlet, trailing torn streamers and a burst drawn on a native grid.
  const inks = {
    k: "42102b",
    d: pal["8a0b41"],
    r: pal["ce2038"],
    f: pal["ff2245"],
    o: pal["ff4766"],
    y: pal["ff9cac"],
    w: "fff9d7",
  };
  let fist = [
    "        kk kkkk    ",
    "     kkkywkoyyykk  ",
    "    kywwwyywyoyyyk ",
    "   koyyyyoyyfoyoyk ",
    "  kroooofooyfrfofk ",
    "  kfrrrrfrffrdrrdk ",
    " kfrdddrdrddkkdddk ",
    " kooffffoyyyyykkdk ",
    "  kroyywywwwyyyokk ",
    "  krffooyyyoooofk  ",
    "   kdrrrfffrffrk   ",
    "     kdddrrrddk    ",
    "      kkkkkkkk     ",
  ];
  for (let t = 0; t < 8; t++) {
    let plot = (x, y, k) => {
      if (x >= 0 && x < 48 && y >= 0 && y < 48 && inks[k])
        pixel(punch, t * 48 + x, a * 48 + y, inks[k]);
    };
    for (let row = -7; row <= 7; row++) {
      let len =
        14 +
        Math.round(
          6 * Math.cos(row * 1.6 + t * 1.36) + 4 * Math.sin(row * 0.8 - t),
        );
      for (let u = len; u > 0; u--) {
        let y = 24 + row + Math.round(Math.sin(u * 0.32 + t * 0.9) * u * 0.13);
        plot(
          28 - u,
          y,
          u > len - 2
            ? "d"
            : Math.abs(row) < 2
              ? "y"
              : Math.abs(row) < 5
                ? "f"
                : "r",
        );
      }
    }
    fist.forEach((r, j) => [...r].forEach((k, i) => plot(i + 24, j + 18, k)));
    for (let i = 0; i < 12; i++) {
      let x = 4 + ((i * 17 + 39 * t) % 28),
        y = 24 + (i % 2 ? 1 : -1) * (8 + (i % 5));
      plot(x, y, "f");
      plot(x + 1, y, "o");
    }
  }
}
fs.writeFileSync("src/pacto.png", PNG.sync.write(art));
fs.writeFileSync("src/punho.png", PNG.sync.write(punch));
const fx = new PNG({ width: 8 * 48, height: 2 * 48 });
for (let a = 0; a < 2; a++)
  for (let t = 0; t < 8; t++) {
    const col = a ? moon : normal;
    const dot = (x, y, h) => {
      if (x >= 0 && x < 48 && y >= 0 && y < 48)
        pixel(fx, t * 48 + x, 48 * a + y, col[h] || h);
    };
    for (let j = 0; j < 13; j++) {
      let rad = j * 2.399 + Math.sin(j) * 0.1,
        dist = 3 + 2 * t + (j % 4),
        len = 3 + ((j * 11) % 7) * Math.sin((Math.PI * t) / 8);
      for (let l = 0; l < len; l++) {
        const w = Math.round((1 - l / len) * (4 - t * 0.47));
        for (let u = -w; u <= w; u++) {
          let v = dist - l + Math.sin(u * 3 + j) * 0.7;
          dot(
            Math.round(24 + v * Math.cos(rad) - u * Math.sin(rad)),
            Math.round(24 + v * Math.sin(rad) + u * Math.cos(rad)),
            Math.abs(u) === w
              ? "8a0b41"
              : l < 2
                ? "ff2245"
                : l < 5
                  ? "ff4766"
                  : t < 5
                    ? "fff4de"
                    : "ff9cac",
          );
        }
      }
    }
  }
fs.writeFileSync("src/pacto-impacto.png", PNG.sync.write(fx));
const icon = new PNG({ width: 32, height: 32 });
for (let y = 0; y < 32; y++)
  for (let x = 0; x < 32; x++) {
    let u = Math.round(32 + (x - y) * 0.55),
      v = Math.round(24 + (x + y - 31) * 0.55);
    let i = (v * 384 + u) * 4;
    if (punch.data[i + 3])
      icon.data.writeUInt32BE(punch.data.readUInt32BE(i), (32 * y + x) * 4);
  }
fs.writeFileSync("src/pacto-icon.png", PNG.sync.write(icon));
// Rising cinders wrap the original silhouette, then drop away on release.
const fire = new PNG({ width: 64 * 8, height: 64 * 2 });
for (let a = 0; a < 2; a++)
  for (let t = 0; t < 8; t++) {
    const pal = a ? moon : normal;
    for (let side of [-1, 1])
      for (let j = 0; j < 5; j++) {
        const h = Math.round(
          (10 + j * 6) * Math.sin((Math.PI * (t + 1)) / 9) + 2 * t,
        );
        for (let n = 0; n < h; n++) {
          const u = n / h,
            z = Math.round(
              32 +
                side *
                  (3 + j * 3 + Math.sin(u * 6 + j + t * 0.8) * 2 + t * 0.62),
            ),
            y = 53 - n - Math.max(0, t - 3) * 5;
          const width = Math.round((1 - u) * (3.7 - t * 0.26));
          for (let v = -width; v <= width; v++) {
            const k =
              Math.abs(v) === width
                ? "8a0b41"
                : u > 0.66
                  ? "ce2038"
                  : Math.abs(v) > 0
                    ? "ff2245"
                    : u < 0.38
                      ? "ff9cac"
                      : "ff4766";
            if (y > 0 && (t < 6 || n % 7 < 5))
              pixel(fire, 64 * t + z + v, 64 * a + y, pal[k]);
          }
        }
      }
  }
fs.writeFileSync("src/pacto-fogo.png", PNG.sync.write(fire));
