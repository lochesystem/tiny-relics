import { surface, pixels, ramp, ink, type Ctx } from "./pixels.ts";
import { belfry } from "./belfry.ts";
import { seals } from "./snow.ts";
import { lake, drift } from "./iceLake.ts";
const { sin, cos, round: R } = Math;
let atlas: HTMLImageElement;
export async function prepareIce(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  atlas = image;
}
// Immutable collision anchors from 0.9.12, independent of decorative RNG.
const sites: number[][] = [
  [91, 157, 5],
  [100, 347, 7],
  [109, 503, 4],
  [92, 683, 3],
  [105, 865, 8],
  [112, 1012, 2],
  [106, 1194, 5],
  [249, 163, 3],
  [246, 341, 8],
  [226, 527, 6],
  [237, 671, 5],
  [226, 870, 2],
  [230, 1017, 4],
  [232, 1192, 7],
  [227, 1367, 3],
  [410, 178, 3],
  [382, 350, 4],
  [383, 516, 2],
  [396, 677, 7],
  [396, 853, 3],
  [400, 1187, 0],
  [386, 1360, 8],
  [666, 171, 5],
  [683, 355, 7],
  [675, 525, 8],
  [666, 678, 4],
  [665, 856, 2],
  [666, 1035, 1],
  [682, 1187, 3],
  [674, 1357, 7],
  [855, 175, 5],
  [847, 351, 4],
  [831, 497, 0],
  [847, 676, 3],
  [856, 1017, 6],
  [844, 1187, 4],
  [856, 1364, 2],
  [971, 175, 2],
  [957, 342, 3],
  [985, 526, 7],
  [985, 699, 5],
  [958, 847, 8],
  [984, 1031, 3],
  [958, 1200, 7],
  [981, 1360, 5],
  [428, 292, 2],
  [644, 313, 8],
  [535, 125, 0],
  [698, 210, 1],
];
const lamps = [
  [
    [-17, -23],
    [16, -23],
  ],
  [
    [-22, -23],
    [23, -23],
  ],
  [[0, -44]],
  [
    [-15, -22],
    [16, -25],
  ],
  [[13, -29]],
  [],
  [],
  [[0, -30]],
  [[0, -36]],
];
function light(c: string) {
  const g = surface(72),
    glow = g.createRadialGradient(36, 36, 0, 36, 36, 36);
  glow.addColorStop(0, c + "b5");
  glow.addColorStop(0.27, c + "4c");
  glow.addColorStop(1, c + "00");
  g.fillStyle = glow;
  g.fillRect(0, 0, 72, 72);
  return g.canvas;
}
export function* heights(blue: boolean) {
  if (!blue) return yield* belfry();
  const g = surface(1080, 1440),
    floor = g.canvas;
  const { oval, box, line } = pixels(g);
  yield* lake(g);
  let seed = 812;
  const n = (m: number) =>
    Math.floor(
      ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296) * m,
    );
  const obstacles = sites.map(([x, y]) => ({ x, y, r: 15 }));
  const glow = [light("#ff9c36"), light("#39ecff")];
  const stamps = new Map<number, number>();
  for (const [x, y, id] of sites) {
    yield;
    stamps.set(y * 1080 + x, id);
    const cold = id >= 7;
    // Short shadows and a rippled mirror image that tapers into the lake.
    oval(x + 5, y + 3, 33, 9, "#1019397f");
    oval(x + 2, y + 1, 27, 7, "#141b38aa");
    g.save();
    for (let i = 0; i < 30; i++) {
      g.globalAlpha = 0.24 * (1 - i / 30);
      if (n(9))
        g.drawImage(
          atlas,
          (id % 3) * 72,
          Math.floor(id / 3) * 72 + 66 - i * 2,
          72,
          2,
          x - 36 + n(4) - 2,
          y + 3 + i,
          72,
          1,
        );
    }
    g.restore();
    drift(g, x - 18, y + 3, 15, n, 0.72);
    drift(g, x + 18, y + 4, 13, n, 0.68);
    for (let j = 0; j < 15; j++)
      box(
        x + n(64) - 32,
        y + 7 + n(24),
        1 + n(8),
        1,
        cold ? "#7cfff957" : "#c9ebff54",
      );
    if (lamps[id].length) {
      g.save();
      g.globalAlpha = 0.28;
      g.drawImage(glow[+cold], x - 55, y - 18, 110, 72);
      g.restore();
      for (let j = 0; j < 9; j++)
        box(
          x + n(12) - 6,
          y + 10 + n(26),
          n(8) + 2,
          1,
          cold ? "#5bfeff51" : "#ffb8615c",
        );
    }
  }
  // Shallow ledge beneath the skyline.
  for (let x = 0; x < 1080; x += 9) {
    const y = 66 + n(5);
    box(x, y, 10, n(7) + 2, "#223052");
    line(x, y, x + 9, y, "#7db9cb");
  }
  return {
    floor,
    obstacles,
    drawFront(c: Ctx, x: number, y: number, t = 0) {
      const id = stamps.get(y * 1080 + x);
      if (id === undefined) return;
      c.drawImage(
        atlas,
        (id % 3) * 72,
        Math.floor(id / 3) * 72,
        72,
        72,
        x - 36,
        y - 64,
        72,
        72,
      );
      if (!lamps[id].length) return;
      c.save();
      c.globalAlpha *= 0.64 + 0.14 * sin(t * 3 + x) + 0.06 * sin(t * 7 + y);
      for (const [u, v] of lamps[id])
        c.drawImage(glow[+(id >= 7)], x + u - 36, y + v - 36);
      c.restore();
    },
    drawGround(
      c: Ctx,
      l: number,
      top: number,
      w: number,
      h: number,
      t: number,
      _feet?: unknown,
      _tracks?: unknown,
      detailed = true,
    ) {
      if (!detailed) return;
      c.save();
      // Broken shimmer of the polar lights reflected in the ice.
      for (let row = 120; row < 1440; row += 260) {
        if (row < top - 98 || row > top + h + 90) continue;
        for (let x = l - (l % 8); x < l + w; x += 8) {
          const y = R(
            row + sin(x / 93 + t * 0.27) * 48 + cos(x / 45 - t * 0.2) * 14,
          );
          c.fillStyle = "#42ffda0b";
          c.fillRect(x, y, 8, 32);
          c.fillStyle = "#42ffda09";
          c.fillRect(x, y - 23, 8, 23);
        }
      }
      for (const [x, y, r] of seals) {
        if (x < l - r || x > l + w + r || y < top - r || y > top + h + r)
          continue;
        const a = Math.sin(t * 1.5 + x);
        c.globalAlpha = 0.16 + 0.09 * a;
        c.drawImage(glow[1], x - 36, y - 39);
      }
      c.restore();
    },
    draw(
      c: Ctx,
      l: number,
      top: number,
      w: number,
      h: number,
      t: number,
      detailed = true,
    ) {
      c.save();
      const mod = (v: number, d: number) => ((v % d) + d) % d;
      for (
        let k = 0;
        k < (detailed ? Math.min(280, Math.round((w * h) / 790)) : 42);
        k++
      ) {
        const z = k % 4;
        const x =
          l +
          mod(
            k * 173 +
              k * k * 37.31 +
              sin(t * 0.75 + k) * 8 -
              t * (6 + z * 2) +
              14 * sin(t * 0.7 + z * 0.13) -
              l * (0.55 + z * 0.1),
            w,
          );
        const y =
          top +
          mod(
            k * 89 +
              k * k * 11.27 +
              t * (11 + (k % 20)) -
              top * (0.55 + z * 0.1),
            h,
          );
        c.fillStyle = z ? "#d9fbff82" : "#e3faffb0";
        c.fillRect(R(x), R(y), k % 6 ? 1 : 2, k % 6 ? 1 : 2);
      }
      c.restore();
    },
  };
}
export function skyline(
  g: Ctx,
  blue: boolean,
  left: number,
  w: number,
  t: number,
) {
  const { box, line, poly, oval, star } = pixels(g);
  const sky = blue
    ? ramp("172447 1c355c 214772 28568b 3469a0 4888ae 76babb 8cdecc")
    : ramp("3f2e53 573450 844454 ac5258 da6856 f5995a ffba61 ffdf8c");
  for (let i = 0; i < 8; i++) box(left, i * 8, w, 8, sky[i]);
  const sun = blue ? R(195 + left * 0.68) : R(402 + left * 0.68);
  oval(sun, 29, 18, 18, sky[6]);
  oval(sun, 29, 16, 16, blue ? "#bdffeb" : "#ffe5a0");
  if (blue)
    for (let i = 0; i < w; i += 2) {
      const u = i + left * 0.25,
        y = R(12 + cos(u / 39 + t * 0.4) * 8 + sin(u / 24) * 6);
      for (let k = 0; k < 4; k++)
        box(
          i + left,
          y + k * 5,
          2,
          5,
          ["#46ffd090", "#41f9c574", "#5bebd84a", "#b0f5ff22"][k],
        );
    }
  for (let j = 0; j < 2; j++) {
    let C = blue ? ["#2c5178", "#193760"][j] : ["#974654", "#472b4b"][j];
    let step = blue ? 49 : 24;
    for (let k = -1; k < 70; k++) {
      let x = k * step + R(left * (j ? 0.27 : 0.67)),
        y = R(36 + j * 13 + sin(k * 53) * 9);
      if (x < left - 80 || x > left + w + 50) continue;
      if (blue) {
        poly(
          C,
          x - 38,
          64,
          x + 6,
          y - 13,
          x + 20,
          y + 1,
          x + 25,
          y - 1,
          x + 56,
          64,
        );
        poly(
          j ? "#669bc3" : "#a2e0eb",
          x - 8,
          y + 4,
          x + 6,
          y - 13,
          x + 15,
          y - 4,
          x + 8,
          y - 7,
          x + 6,
          y - 3,
          x + 1,
          y - 5,
        );
      } else {
        box(x, y, 24, 65 - y, C);
        poly(C, x - 3, y, x + 12, y - (k % 4 ? 10 : 28), x + 27, y);
        if (!(k % 4)) {
          line(x + 12, y - 18, x + 12, y - 34, C, 2);
          star(x + 12, y - 34, sky[7], 1);
        }
        for (let u = 4; u < 24; u += 6)
          box(x + u, y + 2, 2, 4, k % 3 ? sky[5] : sky[7]);
      }
    }
  }
  if (blue) {
    for (let i = 0; i < 34; i++) {
      const x = left + ((37 * i + R(left * 0.24)) % w),
        y = 4 + ((i * 17) % 21);
      box(x, y, 1, 1, "#c1e9efaa");
    }
    for (let i = 0; i < 1080; i += 11) {
      if (i < left - 14 || i > left + w + 14) continue;
      const h = 5 + R(4 + cos(i) * 4 + sin(i * 0.12) * 4);
      poly("#152544", i - 8, 65, i, 62 - h, i + 8, 65);
      poly(
        "#355985",
        i - 4,
        62 - h / 2,
        i,
        62 - h,
        i + 4,
        62 - h / 2,
        i,
        60 - h / 2,
      );
    }
  }
  box(left, 62, w, 6, ink);
  box(left, 62, w, 2, sky[6]);
}
