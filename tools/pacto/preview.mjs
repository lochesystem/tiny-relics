import { PNG } from "pngjs";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
const image = (f) => PNG.sync.read(fs.readFileSync("src/" + f + ".png"));
const walk = image("marcha0"),
  cry = image("rito0");
let w = 720,
  h = 440,
  frames = [];
for (let t = 0; t < 120; t++) {
  let buf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const left = x % 360,
        top = y % 220,
        panel = top >= 6 && top < 214 && left >= 6 && left < 354;
      const color = panel
        ? top >= 196
          ? "201930"
          : top >= 193
            ? "4c3e59"
            : 0
        : "181429";
      buf.writeUInt32BE(
        color ? parseInt(color + "ff", 16) : 0x302740ff,
        4 * (y * w + x),
      );
    }
  for (let row = 0; row < 4; row++) {
    let n = Math.floor(t / (row === 3 ? 5 : 3)) % 8;
    let scale = 4,
      cx = 180 + 360 * (row % 2),
      cy = 194 + 220 * (row >> 1);
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 48; x++) {
        const k = walk.data.readUInt32BE(
          ((64 * row + y) * 384 + n * 48 + x) * 4,
        );
        if (k % 256 === 0) continue;
        for (let a = 0; a < scale; a++)
          for (let b = 0; b < scale; b++)
            buf.writeUInt32BE(
              k,
              ((cy + (y - 60) * scale + a) * w + cx + (x - 24) * scale + b) * 4,
            );
      }
  }
  frames.push(buf);
}
const out = spawnSync(
  "ffmpeg",
  [
    "-v",
    "error",
    "-y",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgba",
    "-s",
    w + "x" + h,
    "-r",
    "36",
    "-i",
    "-",
    "-filter_complex",
    "split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=none",
    "-loop",
    "0",
    "../Amaldicoado-Ciclos.gif",
  ],
  { input: Buffer.concat(frames) },
);
if (out.status) throw Error(out.stderr.toString());
