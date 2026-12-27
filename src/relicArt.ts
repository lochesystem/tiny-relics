import { artCache } from "./recovery.ts";
// Original 32-pixel illustrations. Coordinates are in the atlas' native grid.
// Ramps run from dark edge to reflected light; outlines are added at the end.
import { midnightIcon } from "./midnightFx.ts";
import { seaIcon } from "./seaIcons.ts";
export type ArtKind =
  | "curse"
  | "weapon"
  | "evolution"
  | "fusion"
  | "passive"
  | "blessing"
  | "slime";
const cache = artCache<string>();
const ramp = (v: string) => v.split(" ").map((s) => "#" + s);
const ink = "#20152f",
  white = "#fffbe8",
  blush = "#ff839a";
const gold = ramp("703348 b54d32 f78d2b ffce4b fff49c fffedb");
const oak = ramp("48243a 803c39 b9663f df9250 f7bf71 ffe5a9");
const rose = ramp("641343 a12453 e93a68 ff7380 ffb5a7 fffbd3");
const mint = ramp("163d4a 12665e 17b77e 58e9a1 b5ffb7 f3ffd9");
const leaf = ramp("204342 33673d 59a632 a2d545 e2f880 f5ffe9");
const sky = ramp("252254 314d9f 2a85dc 32ccff 97f8ff f3ffff");
const aqua = ramp("17316a 0b6194 109cbc 22dfdf 94fff0 f3fff5");
const purple = ramp("391a5d 612694 9750dc c786ff fdc8ff fff8ff");
const steel = ramp("302852 515284 738aba 9db4df d4eafa f8ffff");
const black = ramp("1d142e 35203f 54305e 815380 a384a7 ebcbca");
const fire = ramp("791535 cc3030 fb6022 ffaf23 fff260 ffffd3");
const grape = ramp("652067 ad3797 e158c8 ff97e6 ffd1fe fff8ff");
type Ramp = string[];
class Mini {
  data = Array<string>(1024).fill("");
  dot(x: number, y: number, c: string) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && x < 32 && y >= 0 && y < 32) this.data[y * 32 + x] = c;
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++) this.dot(x + i, y + j, c);
  }
  line(c: string, ...v: number[]) {
    for (let i = 2; i < v.length; i += 2) {
      const x = v[i - 2],
        y = v[i - 1],
        dx = v[i] - x,
        dy = v[i + 1] - y,
        n = Math.max(1, Math.abs(dx), Math.abs(dy));
      for (let j = 0; j <= n; j++)
        this.dot(x + (dx * j) / n, y + (dy * j) / n, c);
    }
  }
  poly(c: string, ...v: number[]) {
    for (let y = 0; y < 32; y++) {
      const xs: number[] = [];
      for (let i = 0; i < v.length; i += 2) {
        const j = (i + 2) % v.length;
        if (v[i + 1] > y !== v[j + 1] > y)
          xs.push(
            v[i] + ((y - v[i + 1]) * (v[j] - v[i])) / (v[j + 1] - v[i + 1]),
          );
      }
      xs.sort((a, b) => a - b);
      for (let i = 1; i < xs.length; i += 2)
        for (let x = Math.ceil(xs[i - 1]); x <= xs[i]; x++) this.dot(x, y, c);
    }
    this.line(c, ...v, v[0], v[1]);
  }
  oval(x: number, y: number, w: number, h: number, c: string) {
    for (let i = -w; i <= w; i++)
      for (let j = -h; j <= h; j++)
        if ((i * i) / (w * w) + (j * j) / (h * h) <= 1.04)
          this.dot(x + i, y + j, c);
  }
  jewel(x: number, y: number, r: number, a: Ramp) {
    this.oval(x, y, r, r, ink);
    this.oval(x, y, r - 1, r - 1, a[1]);
    this.oval(x, y - 1, Math.max(1, r - 2), Math.max(1, r - 2), a[3]);
    this.dot(x - 1, y - 1, a[5]);
    this.dot(x, y + r - 1, a[2]);
  }
  star(x: number, y: number, c: string, r = 2) {
    this.line(c, x - r, y, x + r, y);
    this.line(c, x, y - r, x, y + r);
    if (r > 2) this.rect(x - 1, y - 1, 3, 3, c);
    this.dot(x, y, white);
  }
  twig(x: number, y: number, dx: number, dy: number, a = leaf) {
    const endX = x + dx,
      endY = y + dy;
    this.poly(
      a[1],
      x,
      y,
      x + dx * 0.75,
      y + dy * 0.2,
      endX,
      endY,
      x + dx * 0.3,
      y + dy * 0.9,
    );
    this.poly(a[3], x, y, x + dx * 0.75, y + dy * 0.2, endX, endY);
    this.line(a[4], x, y, x + dx * 0.6, y + dy * 0.6);
  }
  // Small lozenge shaped pommel and wrapped grip, extending diagonally.
  shaft(n: number, a: Ramp = oak, g: Ramp = gold) {
    this.poly(ink, 2, 27, n, 29 - n, n + 3, 32 - n, 5, 30);
    this.line(a[1], 4, 29, n + 2, 31 - n);
    this.line(a[2], 3, 28, n + 1, 30 - n);
    this.line(a[4], 3, 27, n, 30 - n);
    for (let i = 7; i < n; i += 4)
      this.line(a[0], i - 1, 31 - i, i + 1, 32 - i);
    this.jewel(4, 27, 2, g);
  }
  gem(x: number, y: number, r: number, a: Ramp) {
    this.poly(
      a[0],
      x - r,
      y,
      x - r + 2,
      y - r + 1,
      x + r - 2,
      y - r + 1,
      x + r,
      y,
      x,
      y + r + 1,
    );
    this.poly(
      a[2],
      x - r + 1,
      y,
      x - r + 3,
      y - r + 2,
      x + r - 3,
      y - r + 2,
      x + r - 1,
      y,
      x,
      y + r,
    );
    this.poly(
      a[4],
      x - r + 1,
      y,
      x - r + 3,
      y - r + 2,
      x + 1,
      y - r + 2,
      x - 2,
      y,
    );
    this.poly(a[3], x - 2, y, x + 2, y, x, y + r);
    this.line(a[5], x - r + 3, y - r + 2, x, y - r + 2);
    this.line(a[1], x + 3, y, x + r - 2, y);
    this.dot(x - r + 2, y - 1, a[5]);
  }
  crescent(x: number, y: number, r: number, a: Ramp) {
    this.poly(
      a[2],
      x,
      y - r,
      x - 2,
      y - 1,
      x + 1,
      y + 2,
      x + r,
      y,
      x + 2,
      y + r - 1,
      x - 2,
      y + r - 1,
      x - r,
      y + 1,
      x - r + 1,
      y - 2,
    );
    this.line(a[4], x - r + 1, y + 1, x - r + 1, y - 2, x, y - r);
    this.line(
      a[3],
      x - r + 2,
      y + 2,
      x - 1,
      y + r - 2,
      x + 2,
      y + r - 2,
      x + r,
      y,
    );
    this.dot(x - r + 2, y - 2, white);
  }
  crown(x: number, y: number, r: Ramp) {
    this.poly(
      r[0],
      x - 8,
      y - 7,
      x - 4,
      y - 4,
      x,
      y - 10,
      x + 4,
      y - 4,
      x + 8,
      y - 7,
      x + 6,
      y,
      x - 6,
      y,
    );
    this.poly(
      r[3],
      x - 7,
      y - 6,
      x - 4,
      y - 3,
      x,
      y - 9,
      x + 4,
      y - 3,
      x + 7,
      y - 6,
      x + 5,
      y - 1,
      x - 5,
      y - 1,
    );
    this.line(r[4], x - 5, y - 2, x - 1, y - 2, x, y - 5);
    this.line(r[1], x + 3, y - 2, x + 5, y - 2);
    this.jewel(x, y - 3, 2, rose);
  }
  ghost(x: number, y: number, a: Ramp) {
    this.poly(
      a[1],
      x - 5,
      y + 1,
      x - 4,
      y - 3,
      x - 1,
      y - 5,
      x + 2,
      y - 5,
      x + 4,
      y - 3,
      x + 5,
      y + 5,
      x + 2,
      y + 3,
      x,
      y + 5,
      x - 2,
      y + 3,
      x - 5,
      y + 5,
    );
    this.oval(x, y - 1, 4, 3, a[3]);
    this.oval(x - 1, y - 2, 3, 2, a[4]);
    this.line(
      a[3],
      x - 4,
      y,
      x - 4,
      y + 3,
      x - 2,
      y + 1,
      x,
      y + 3,
      x + 2,
      y + 1,
      x + 4,
      y + 3,
    );
    this.rect(x - 2, y - 1, 1, 2, ink);
    this.rect(x + 1, y - 1, 1, 2, ink);
    this.dot(x - 2, y - 3, white);
  }
  wing(x: number, y: number, s: number, a: Ramp) {
    this.poly(
      a[1],
      x,
      y,
      x + s * 2,
      y - 5,
      x + s * 9,
      y - 8,
      x + s * 8,
      y - 4,
      x + s * 6,
      y - 3,
      x + s * 7,
      y - 2,
      x + s * 3,
      y + 1,
    );
    this.poly(
      a[3],
      x,
      y - 1,
      x + s * 2,
      y - 5,
      x + s * 9,
      y - 8,
      x + s * 7,
      y - 5,
    );
    this.line(a[5], x + s * 2, y - 5, x + s * 8, y - 7);
    this.line(a[4], x + s * 2, y - 2, x + s * 6, y - 4);
  }
  blade(tier: number) {
    const a = [oak, mint, sky][tier];
    this.shaft(11);
    this.poly(a[0], 9, 17, 22, 4, 29, 2, 27, 9, 14, 22);
    this.poly(a[2], 10, 17, 23, 4, 29, 2, 26, 8, 14, 21);
    this.poly(a[4], 10, 17, 23, 4, 29, 2, 13, 18);
    this.line(a[5], 11, 16, 22, 5, 26, 4);
    this.line(a[1], 15, 19, 26, 8, 27, 5);
    this.line(a[3], 14, 18, 23, 9);
    if (tier === 0) {
      this.line(oak[2], 14, 15, 16, 14, 18, 11);
      this.line(oak[0], 20, 13, 23, 10);
      this.line(oak[2], 21, 8, 24, 6);
    } else {
      this.line(a[5], 12, 19, 24, 7);
      this.line(gold[3], 15, 16, 14, 14, 16, 14, 16, 16);
      this.line(gold[4], 18, 13, 20, 11);
    }
    this.poly(ink, 4, 16, 6, 14, 10, 17, 14, 21, 17, 25, 15, 27, 11, 22, 9, 20);
    this.poly(gold[1], 5, 16, 6, 15, 14, 22, 16, 25, 14, 25);
    this.line(gold[4], 6, 15, 15, 24);
    this.line(gold[2], 6, 16, 14, 24);
    this.jewel(10, 21, 3, tier === 2 ? purple : leaf);
    if (tier === 2) {
      this.wing(10, 19, -1, steel);
      this.wing(15, 22, 1, steel);
      this.jewel(11, 20, 3, purple);
      this.star(15, 7, sky[4]);
      this.star(26, 15, gold[4]);
    } else {
      this.twig(8, 18, -4, -6);
      if (tier) {
        this.twig(7, 18, -5, -3, mint);
        this.twig(14, 23, 7, 4);
        this.twig(15, 23, 5, -4, mint);
        this.twig(14, 9, -2, -4);
        this.twig(23, 16, 4, 2);
        this.star(21, 6, gold[4]);
      }
    }
  }
  book(a: Ramp, tier: number) {
    this.poly(ink, 3, 14, 17, 2, 28, 11, 28, 18, 14, 30, 3, 21);
    this.poly(oak[2], 4, 15, 15, 23, 27, 12, 27, 17, 14, 28, 4, 20);
    this.poly(steel[4], 5, 16, 14, 23, 27, 13, 27, 16, 14, 27, 5, 20);
    this.line(white, 5, 18, 14, 25, 26, 15);
    this.line(steel[2], 5, 20, 14, 27, 26, 17);
    this.poly(a[0], 3, 14, 17, 2, 29, 11, 14, 24);
    this.poly(a[2], 4, 14, 17, 3, 28, 11, 14, 22);
    this.poly(a[1], 7, 14, 17, 5, 25, 11, 14, 20);
    this.line(a[4], 4, 14, 17, 3, 24, 8);
    this.line(a[3], 7, 14, 17, 5, 25, 11);
    const trim = tier ? gold : steel;
    for (const [x, y] of [
      [5, 14],
      [17, 4],
      [26, 11],
      [14, 21],
    ]) {
      this.line(trim[2], x - 1, y, x, y + 1, x + 1, y);
      this.dot(x, y, trim[5]);
    }
    this.poly(
      tier === 2 ? mint[3] : sky[2],
      20,
      21,
      23,
      18,
      23,
      25,
      21,
      24,
      20,
      27,
    );
    if (tier === 0) {
      this.crescent(16, 12, 5, steel);
      this.star(19, 10, gold[4], 1);
    }
    if (tier === 1) {
      this.oval(16, 12, 6, 5, gold[3]);
      this.oval(16, 12, 4, 4, ink);
      this.crescent(16, 12, 4, purple);
      this.star(12, 9, white);
      this.star(26, 4, purple[4]);
    }
    if (tier === 2) {
      this.crescent(15, 13, 5, mint);
      this.ghost(24, 7, aqua);
      this.ghost(6, 8, mint);
    }
  }
  hammer(tier: number) {
    this.shaft(20, oak, gold);
    this.poly(ink, 7, 10, 15, 2, 19, 2, 29, 12, 29, 16, 21, 24);
    this.poly(oak[1], 8, 10, 16, 2, 19, 3, 29, 13, 29, 15, 21, 23);
    this.poly(gold[2], 9, 10, 16, 3, 19, 3, 28, 12, 20, 21);
    this.poly(gold[3], 10, 9, 16, 3, 19, 3, 25, 9, 20, 14);
    this.line(gold[4], 11, 9, 16, 4, 18, 4, 23, 9);
    for (const [x, y] of [
      [8, 10],
      [17, 19],
    ]) {
      this.poly(steel[0], x, y, x + 8, y - 8, x + 12, y - 5, x + 4, y + 4);
      this.poly(steel[2], x + 1, y, x + 8, y - 7, x + 10, y - 5, x + 3, y + 2);
      this.line(steel[4], x + 2, y - 1, x + 8, y - 7);
      this.line(steel[1], x + 3, y + 2, x + 10, y - 5);
      this.dot(x + 8, y - 6, white);
    }
    this.jewel(18, 12, 4, gold);
    if (tier) {
      this.line(gold[3], 13, 15, 13, 20, 14, 20, 14, 16, 17, 19, 17, 24);
      this.rect(25, 20, 2, 4, gold[2]);
      this.dot(25, 21, white);
      this.dot(17, 25, gold[4]);
      this.star(7, 5, gold[4]);
      if (tier === 1) {
        this.poly(gold[0], 8, 11, 15, 4, 20, 3, 27, 11, 26, 15, 20, 20, 17, 19);
        this.poly(gold[3], 9, 11, 16, 4, 19, 4, 26, 11, 25, 15, 20, 19, 17, 18);
        this.line(gold[4], 12, 10, 17, 5, 20, 6);
        this.honey(18, 11);
        this.line(gold[3], 21, 16, 21, 24, 22, 24, 22, 18);
        this.line(gold[4], 21, 20, 21, 22);
        this.line(gold[3], 12, 27, 18, 27, 20, 28, 25, 28, 28, 25);
        this.dot(26, 24, gold[4]);
        this.dot(10, 25, gold[2]);
      }
    }
    if (tier === 2) {
      this.wing(13, 11, -1, steel);
      this.wing(22, 10, 1, steel);
      this.crown(18, 11, gold);
      this.jewel(18, 12, 3, gold);
    }
  }
  bow(tier: number) {
    const a = tier === 2 ? sky : leaf;
    this.line(steel[2], 3, 29, 29, 3);
    this.line(steel[4], 3, 28, 28, 3);
    this.poly(
      oak[0],
      3,
      28,
      2,
      22,
      5,
      18,
      5,
      12,
      11,
      6,
      17,
      5,
      22,
      2,
      28,
      3,
      24,
      5,
      19,
      9,
      14,
      10,
      10,
      14,
      9,
      19,
      6,
      24,
    );
    this.line(oak[3], 3, 25, 6, 20, 7, 13, 13, 7, 18, 6, 24, 3);
    this.line(oak[2], 4, 25, 8, 19, 9, 14, 14, 9, 20, 7, 25, 3);
    this.line(a[3], 3, 26, 3, 22, 6, 19, 6, 12, 12, 6, 18, 6, 22, 3, 26, 3);
    this.twig(9, 12, -6, -4, a);
    this.twig(12, 9, -4, -6, a);
    this.jewel(10, 10, 3, gold);
    for (const offset of tier === 1 ? [-3, 0, 3] : [0]) {
      const x = 18 + offset,
        y = 18 - offset;
      this.line(oak[1], x + 3, y + 4, x - 12, y - 11);
      this.line(oak[5], x + 3, y + 3, x - 12, y - 12);
      this.poly(a[0], x - 10, y - 15, x - 15, y - 10, x - 15, y - 15);
      this.poly(a[3], x - 11, y - 14, x - 14, y - 11, x - 14, y - 14);
      this.line(white, x - 12, y - 13, x - 14, y - 14);
      this.line(a[3], x, y + 2, x + 2, y + 5);
      this.line(a[4], x + 2, y, x + 5, y + 2);
    }
    if (tier === 1) {
      this.twig(12, 7, -3, -5, leaf);
      this.twig(6, 13, -4, -5, mint);
      this.line(gold[4], 3, 24, 7, 18);
      this.line(gold[4], 17, 7, 24, 3);
    }
    if (tier === 2) {
      this.gem(9, 9, 5, sky);
      this.star(20, 18, sky[4]);
      this.star(15, 25, purple[4]);
      this.star(25, 11, mint[3]);
    }
  }
  honey(x: number, y: number) {
    this.poly(
      oak[0],
      x - 5,
      y,
      x - 2,
      y - 5,
      x + 2,
      y - 5,
      x + 5,
      y,
      x + 2,
      y + 5,
      x - 2,
      y + 5,
    );
    this.poly(
      gold[3],
      x - 4,
      y,
      x - 2,
      y - 4,
      x + 2,
      y - 4,
      x + 4,
      y,
      x + 2,
      y + 4,
      x - 2,
      y + 4,
    );
    this.poly(
      gold[1],
      x - 3,
      y,
      x - 1,
      y - 2,
      x + 1,
      y - 2,
      x + 3,
      y,
      x + 1,
      y + 2,
      x - 1,
      y + 2,
    );
    this.line(gold[4], x - 3, y - 2, x - 2, y - 4, x + 2, y - 4);
    this.line(gold[2], x - 2, y + 1, x + 2, y + 1);
  }
  hive(e: boolean) {
    if (e) {
      this.wing(12, 17, -1, sky);
      this.wing(20, 17, 1, sky);
      this.oval(16, 20, 7, 8, black[1]);
      this.oval(16, 20, 6, 6, gold[3]);
      this.rect(10, 21, 13, 2, black[1]);
      this.rect(12, 25, 9, 2, gold[2]);
      this.line(gold[4], 12, 22, 14, 23, 19, 23);
      this.oval(16, 16, 8, 6, black[0]);
      this.oval(16, 16, 7, 5, gold[3]);
      this.rect(12, 15, 2, 3, ink);
      this.rect(19, 15, 2, 3, ink);
      this.dot(16, 18, rose[1]);
      this.rect(10, 18, 2, 1, blush);
      this.rect(21, 18, 2, 1, blush);
      this.crown(16, 11, gold);
      this.star(5, 22, gold[4]);
      return;
    }
    this.twig(16, 9, -8, -6);
    this.twig(16, 8, 7, -5);
    for (let i = 0; i < 4; i++) {
      const y = 11 + i * 4,
        w = [6, 9, 11, 9][i];
      this.oval(16, y, w, 4, oak[0]);
      this.oval(16, y - 1, w - 1, 3, gold[2]);
      this.oval(14, y - 2, w - 3, 2, gold[3]);
      this.line(gold[4], 18 - w, y - 2, 21 - w, y - 2);
    }
    this.oval(18, 20, 4, 5, gold[4]);
    this.oval(18, 20, 3, 4, oak[0]);
    this.oval(18, 21, 2, 3, ink);
    this.rect(10, 23, 2, 5, gold[2]);
    this.dot(10, 26, gold[4]);
    this.star(26, 9, gold[4], 1);
  }
  wand(e: boolean) {
    this.shaft(19, black);
    this.line(sky[3], 5, 26, 16, 15);
    this.poly(gold[0], 10, 12, 17, 13, 19, 20, 16, 20, 11, 15);
    this.line(gold[3], 11, 13, 17, 19, 18, 17);
    this.crescent(21, 10, 8, gold);
    if (e) {
      this.wing(16, 13, -1, steel);
      this.wing(17, 16, 1, steel);
      this.line(sky[3], 22, 19, 18, 27);
      this.line(sky[2], 26, 18, 23, 27);
      this.star(20, 24, sky[4], 2);
      this.star(27, 21, gold[4], 1);
      this.twig(14, 14, -4, -10, purple);
      this.line(purple[3], 9, 24, 14, 21, 18, 17);
    }
    this.poly(
      sky[0],
      22,
      1,
      24,
      7,
      30,
      9,
      24,
      11,
      22,
      16,
      20,
      11,
      15,
      9,
      20,
      7,
    );
    this.poly(
      sky[3],
      22,
      2,
      24,
      8,
      29,
      9,
      24,
      10,
      22,
      15,
      20,
      10,
      16,
      9,
      20,
      8,
    );
    this.star(22, 9, sky[5], 3);
    this.star(12, 6, gold[4], 1);
    this.jewel(13, 17, 2, sky);
  }
  lantern(e: boolean) {
    this.oval(16, 8, 6, 6, gold[1]);
    this.oval(16, 8, 5, 5, gold[4]);
    this.oval(16, 8, 4, 4, "");
    this.poly(
      black[0],
      6,
      11,
      12,
      7,
      20,
      7,
      26,
      11,
      23,
      24,
      19,
      27,
      13,
      27,
      9,
      24,
    );
    this.poly(aqua[1], 8, 12, 24, 12, 21, 23, 11, 23);
    this.poly(mint[3], 10, 13, 22, 13, 20, 21, 12, 21);
    this.ghost(16, 17, mint);
    this.rect(6, 11, 21, 2, black[3]);
    this.rect(9, 23, 15, 2, gold[2]);
    for (let x of [10, 21]) {
      this.rect(x, 12, 2, 12, black[1]);
      this.line(gold[4], x, 13, x, 18);
    }
    this.line(gold[3], 7, 10, 13, 7, 19, 7, 25, 10);
    this.jewel(16, 10, 3, mint);
    this.line(gold[4], 10, 23, 20, 23);
    this.jewel(16, 26, 2, aqua);
    if (e) {
      this.ghost(6, 12, aqua);
      this.ghost(25, 8, mint);
      this.star(26, 23, mint[4]);
      this.star(5, 21, mint[3]);
    }
  }
  mushroom(x: number, y: number, r: number, a: Ramp) {
    this.oval(
      x,
      y + Math.round(r * 0.65),
      Math.ceil(r * 0.5),
      Math.ceil(r * 0.55),
      oak[1],
    );
    this.oval(
      x,
      y + Math.round(r * 0.65),
      Math.ceil(r * 0.42),
      Math.ceil(r * 0.47),
      oak[4],
    );
    this.oval(
      x - 1,
      y + Math.round(r * 0.74),
      Math.ceil(r * 0.31),
      Math.ceil(r * 0.4),
      white,
    );
    this.oval(x, y, r, Math.ceil(r * 0.54), a[0]);
    this.oval(x, y - Math.round(r * 0.26), r - 1, Math.ceil(r * 0.67), a[2]);
    this.oval(
      x - 1,
      y - Math.round(r * 0.39),
      r - 2,
      Math.ceil(r * 0.43),
      a[3],
    );
    this.oval(
      x - Math.floor(r * 0.36),
      y - Math.round(r * 0.52),
      Math.ceil(r * 0.2),
      Math.ceil(r * 0.2),
      a[5],
    );
    this.oval(
      x + Math.floor(r * 0.44),
      y - Math.round(r * 0.43),
      Math.ceil(r * 0.11),
      Math.ceil(r * 0.14),
      a[4],
    );
    this.line(a[1], x - r + 2, y + 1, x, y + 2, x + r - 2, y + 1);
    this.dot(x - 2, y + Math.floor(r * 0.73), ink);
    this.dot(x + 2, y + Math.floor(r * 0.73), ink);
  }
  snow(e: boolean) {
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const x = 16,
        y = 16,
        n = dx * dy ? 9 : 13;
      const p = (u: number, v: number): [number, number] => [
        x + dx * u - dy * v,
        y + dy * u + dx * v,
      ];
      this.poly(
        sky[1],
        ...p(3, -1),
        ...p(n - 2, -1),
        ...p(n, 0),
        ...p(n - 2, 1),
        ...p(3, 1),
      );
      this.line(sky[4], ...p(3, 0), ...p(n, 0));
      for (let j of [-1, 1]) {
        this.line(sky[3], ...p(n - 5, 0), ...p(n - 2, j * 2));
        this.dot(...p(n - 2, j * 2), white);
      }
    }
    this.gem(16, 15, e ? 7 : 5, e ? purple : sky);
    if (e) {
      this.crown(16, 12, sky);
      this.star(5, 5, white);
      this.star(26, 27, aqua[4]);
      this.star(4, 25, sky[4], 1);
    }
  }
  cookie(e: boolean) {
    if (e)
      for (const [x, y] of [
        [9, 6],
        [5, 16],
        [24, 23],
      ]) {
        this.oval(x, y, 4, 4, oak[0]);
        this.oval(x, y - 1, 3, 3, gold[3]);
        this.dot(x - 2, y, oak[1]);
        this.dot(x + 1, y - 2, oak[1]);
      }
    this.poly(
      oak[0],
      3,
      24,
      9,
      11,
      21,
      5,
      26,
      6,
      27,
      10,
      23,
      24,
      19,
      28,
      16,
      26,
      17,
      15,
      12,
      18,
      7,
      26,
      4,
      26,
    );
    this.poly(
      oak[2],
      4,
      23,
      10,
      11,
      21,
      6,
      25,
      7,
      26,
      10,
      22,
      23,
      19,
      27,
      17,
      25,
      18,
      13,
      11,
      18,
      6,
      25,
      4,
      25,
    );
    this.poly(
      gold[3],
      5,
      22,
      10,
      12,
      22,
      7,
      25,
      8,
      20,
      24,
      18,
      25,
      20,
      11,
      10,
      17,
    );
    this.line(white, 5, 22, 11, 12, 21, 7, 24, 8);
    this.line(white, 24, 9, 21, 20);
    for (const [x, y] of [
      [7, 20],
      [11, 14],
      [16, 11],
      [22, 10],
      [21, 15],
      [19, 22],
    ]) {
      this.rect(x, y, 2, 2, oak[1]);
      this.dot(x, y, oak[0]);
    }
    if (e) {
      this.jewel(19, 11, 4, rose);
      this.star(12, 24, gold[4]);
      this.star(27, 4, rose[4], 1);
    }
  }
  flower(e: boolean) {
    this.twig(15, 25, -10, -5);
    this.twig(16, 26, 10, -4);
    this.rect(15, 18, 2, 11, leaf[2]);
    for (let i = 0; i < 12; i++) {
      let x = Math.round(16 + 9 * Math.cos((Math.PI * i) / 6)),
        y = Math.round(14 + 9 * Math.sin((Math.PI * i) / 6));
      this.oval(x, y, 3, 3, fire[1]);
      this.oval(x, y - 1, 2, 3, e ? fire[3] : gold[3]);
      this.oval(x, y - 2, 1, 2, e ? fire[4] : gold[4]);
    }
    this.oval(16, 14, 8, 8, oak[0]);
    this.oval(16, 14, 7, 7, e ? fire[3] : oak[2]);
    this.oval(15, 13, 6, 6, e ? fire[4] : oak[3]);
    this.rect(12, 13, 2, 3, ink);
    this.rect(18, 13, 2, 3, ink);
    this.line(ink, 15, 16, 16, 17, 17, 16);
    this.line(white, 12, 10, 14, 9, 16, 9);
    if (e) {
      this.crown(16, 10, gold);
      this.star(4, 21, gold[4]);
      this.star(27, 6, gold[4]);
    }
  }
  bubble(x: number, y: number, r: number, a: Ramp) {
    this.oval(x, y, r, r, a[1]);
    this.oval(x, y, r - 1, r - 1, a[3]);
    this.oval(x, y - 1, r - 2, r - 2, a[2]);
    this.oval(x - 1, y - 1, r - 3, r - 3, a[3]);
    this.oval(x - 1, y - 2, r - 4, r - 4, a[4]);
    this.oval(
      x - Math.round(r * 0.4),
      y - Math.round(r * 0.55),
      Math.ceil(r / 4),
      Math.ceil(r / 6),
      white,
    );
    this.dot(x + 1, y + r - 1, white);
    this.dot(x + 2, y + r - 2, white);
  }
  bubbles(e: boolean) {
    this.bubble(22, 8, 6, purple);
    this.bubble(8, 9, 5, mint);
    this.bubble(15, 18, e ? 11 : 9, aqua);
    this.rect(11, 17, 2, 3, ink);
    this.rect(18, 17, 2, 3, ink);
    this.line(ink, 14, 20, 15, 21, 16, 20);
    if (e) {
      this.crown(15, 14, gold);
      this.line(mint[2], 6, 20, 6, 24, 9, 26, 13, 27, 20, 27, 23, 24);
      this.line(white, 8, 23, 11, 25, 16, 26);
    }
    this.bubble(25, 23, 4, sky);
    this.star(6, 25, aqua[4], 1);
  }
  weapon(i: number, e: boolean) {
    switch (i) {
      case 0:
        this.blade(+e);
        break;
      case 1:
        this.wand(e);
        break;
      case 2:
        this.bow(+e);
        break;
      case 3:
        this.book(purple, +e);
        break;
      case 4:
        this.hammer(+e);
        break;
      case 5:
        this.lantern(e);
        break;
      case 6:
        this.hive(e);
        break;
      case 7:
        this.mushroom(16, e ? 12 : 15, 11, e ? purple : rose);
        if (e) {
          this.mushroom(7, 21, 5, grape);
          this.mushroom(24, 20, 5, mint);
          this.star(27, 6, mint[3]);
        } else {
          this.twig(10, 27, -7, -4);
          this.twig(20, 27, 6, -5);
          this.star(5, 9, gold[4], 1);
        }
        break;
      case 8:
        this.snow(e);
        break;
      case 9:
        this.cookie(e);
        break;
      case 10:
        this.flower(e);
        break;
      case 11:
        this.bubbles(e);
        break;
    }
  }
  fusion(i: number) {
    switch (i) {
      case 0:
        this.blade(2);
        break;
      case 1:
        this.hammer(2);
        break;
      case 2:
        this.book(aqua, 2);
        break;
      case 3:
        this.bow(2);
        break;
      case 4:
        this.mushroom(16, 12, 11, purple);
        this.bubble(16, 21, 8, leaf);
        this.rect(12, 20, 2, 3, ink);
        this.rect(18, 20, 2, 3, ink);
        this.line(ink, 15, 23, 16, 24, 17, 23);
        this.rect(22, 12, 2, 5, mint[3]);
        this.star(6, 7, leaf[4], 1);
        this.bubble(6, 24, 4, mint);
        this.star(25, 18, mint[4]);
        break;
    }
  }
  crystal(a: Ramp) {
    this.poly(a[0], 6, 11, 17, 2, 26, 8, 24, 21, 14, 29, 6, 22);
    this.poly(a[1], 7, 11, 17, 3, 25, 8, 23, 21, 14, 28, 7, 22);
    this.poly(a[3], 7, 11, 17, 3, 15, 13, 12, 23, 8, 21);
    this.poly(a[4], 7, 11, 17, 3, 15, 13);
    this.poly(a[3], 15, 13, 17, 3, 21, 10);
    this.poly(a[2], 15, 13, 21, 10, 19, 21, 12, 23);
    this.poly(a[4], 12, 23, 19, 21, 14, 28);
    this.poly(a[3], 14, 28, 19, 21, 23, 21);
    this.poly(a[2], 17, 3, 25, 8, 21, 10);
    this.line(a[5], 8, 11, 16, 4);
    this.line(a[4], 13, 21, 20, 15);
    this.line(a[3], 23, 10, 22, 18);
    this.line(a[4], 21, 22, 18, 25);
  }
  heart(a: Ramp) {
    this.poly(
      a[0],
      4,
      9,
      9,
      4,
      13,
      4,
      16,
      8,
      20,
      4,
      24,
      4,
      29,
      9,
      29,
      15,
      16,
      28,
      4,
      16,
    );
    this.poly(
      a[1],
      5,
      9,
      10,
      5,
      13,
      5,
      16,
      9,
      21,
      5,
      24,
      5,
      28,
      10,
      28,
      15,
      16,
      27,
      5,
      16,
    );
    this.poly(
      a[2],
      5,
      9,
      10,
      5,
      13,
      5,
      16,
      9,
      21,
      5,
      24,
      5,
      27,
      10,
      26,
      15,
      16,
      25,
      5,
      15,
    );
    this.poly(
      a[3],
      6,
      9,
      10,
      5,
      13,
      5,
      16,
      9,
      21,
      5,
      24,
      5,
      26,
      10,
      20,
      17,
      12,
      17,
      6,
      15,
    );
    this.poly(a[4], 6, 9, 10, 5, 12, 5, 10, 14, 6, 13);
    this.poly(a[1], 16, 10, 20, 17, 16, 24, 13, 17);
    this.poly(a[2], 16, 10, 19, 17, 14, 17);
    this.line(a[4], 17, 10, 21, 6, 24, 6);
    this.line(a[4], 9, 16, 16, 23);
    this.line(a[5], 7, 10, 10, 7, 12, 7);
    this.dot(7, 12, white);
    this.line(a[3], 25, 17, 22, 20);
  }
  feather() {
    this.poly(
      aqua[0],
      6,
      24,
      8,
      16,
      12,
      10,
      14,
      12,
      14,
      8,
      19,
      5,
      29,
      2,
      28,
      10,
      24,
      15,
      19,
      15,
      23,
      17,
      18,
      21,
      14,
      20,
      16,
      23,
    );
    this.poly(
      mint[2],
      7,
      23,
      9,
      16,
      12,
      12,
      15,
      13,
      15,
      8,
      19,
      6,
      28,
      3,
      27,
      10,
      24,
      14,
      18,
      15,
      21,
      17,
      18,
      20,
      13,
      19,
      14,
      22,
    );
    this.poly(aqua[3], 7, 23, 10, 16, 12, 13, 15, 14, 15, 9, 21, 6, 27, 4);
    this.line(aqua[4], 9, 20, 12, 15, 15, 15, 16, 10, 21, 7, 25, 6);
    this.line(mint[4], 13, 19, 19, 17);
    this.line(mint[3], 18, 14, 23, 12);
    this.line(gold[0], 3, 28, 23, 8);
    this.line(gold[4], 3, 27, 22, 8);
    this.jewel(7, 24, 2, gold);
    this.star(7, 9, mint[4], 2);
    this.star(22, 24, gold[4], 1);
  }
  candle() {
    this.oval(15, 25, 11, 4, oak[0]);
    this.oval(15, 24, 10, 4, gold[2]);
    this.oval(15, 23, 8, 2, oak[1]);
    this.line(gold[4], 6, 24, 10, 26, 17, 26);
    this.oval(24, 21, 4, 4, gold[1]);
    this.oval(24, 21, 3, 3, gold[4]);
    this.oval(24, 21, 2, 2, "");
    this.rect(10, 12, 11, 12, oak[1]);
    this.rect(11, 12, 9, 12, oak[4]);
    this.rect(11, 13, 6, 11, white);
    this.line(
      oak[2],
      11,
      18,
      13,
      18,
      13,
      16,
      15,
      16,
      15,
      20,
      17,
      20,
      17,
      15,
      20,
      15,
    );
    this.rect(14, 10, 2, 4, ink);
    this.poly(aqua[0], 14, 11, 11, 8, 15, 6, 17, 1, 20, 6, 19, 10);
    this.poly(mint[3], 14, 10, 12, 8, 16, 6, 17, 2, 19, 6, 18, 10);
    this.poly(aqua[5], 15, 10, 15, 8, 17, 6, 17, 10);
    this.star(23, 9, mint[4], 1);
    this.dot(9, 5, mint[3]);
  }
  flask() {
    this.oval(15, 19, 11, 10, sky[0]);
    this.oval(15, 19, 10, 9, aqua[2]);
    this.oval(15, 19, 9, 8, aqua[4]);
    this.poly(
      leaf[1],
      6,
      17,
      10,
      16,
      20,
      18,
      24,
      17,
      24,
      21,
      20,
      26,
      14,
      27,
      8,
      24,
    );
    this.oval(15, 20, 8, 5, mint[2]);
    this.oval(15, 18, 8, 3, leaf[3]);
    this.oval(14, 17, 7, 2, leaf[4]);
    this.rect(10, 7, 10, 7, sky[1]);
    this.rect(11, 8, 8, 6, aqua[4]);
    this.rect(12, 8, 2, 6, white);
    this.rect(11, 3, 8, 7, oak[0]);
    this.rect(12, 4, 6, 5, oak[2]);
    this.rect(11, 4, 7, 2, oak[4]);
    this.dot(15, 7, oak[0]);
    this.rect(9, 8, 12, 3, sky[0]);
    this.rect(10, 9, 10, 1, white);
    this.line(white, 7, 20, 7, 17, 10, 14);
    this.rect(8, 22, 2, 2, white);
    this.oval(17, 22, 2, 2, leaf[3]);
    this.dot(17, 21, white);
    this.dot(20, 19, white);
    this.twig(19, 12, 9, -7);
    this.twig(19, 12, 8, 2);
  }
  boot(x: number, y: number, a: Ramp) {
    this.poly(
      ink,
      x,
      y,
      x + 10,
      y,
      x + 9,
      y + 13,
      x + 9,
      y + 17,
      x - 7,
      y + 17,
      x - 7,
      y + 13,
      x,
      y + 10,
    );
    this.poly(
      a[1],
      x + 1,
      y + 1,
      x + 9,
      y + 1,
      x + 8,
      y + 15,
      x - 6,
      y + 15,
      x - 6,
      y + 13,
      x + 1,
      y + 10,
    );
    this.poly(
      a[2],
      x + 1,
      y + 2,
      x + 7,
      y + 2,
      x + 6,
      y + 12,
      x - 5,
      y + 14,
      x + 1,
      y + 10,
    );
    this.rect(x - 1, y, 12, 4, a[1]);
    this.rect(x, y + 1, 10, 2, a[3]);
    this.rect(x, y + 1, 6, 1, a[4]);
    this.rect(x, y + 7, 9, 3, a[0]);
    this.rect(x + 2, y + 6, 5, 5, gold[3]);
    this.rect(x + 3, y + 7, 3, 3, a[0]);
    this.rect(x + 2, y + 6, 3, 1, white);
    this.line(a[4], x - 5, y + 13, x, y + 11);
    this.line(a[3], x + 1, y + 4, x + 1, y + 6);
    this.line(a[3], x - 6, y + 16, x + 8, y + 16);
    this.twig(x + 7, y + 3, 4, -5);
  }
  clover() {
    this.line(leaf[0], 15, 14, 18, 23, 23, 28);
    this.line(leaf[3], 16, 14, 19, 23, 24, 28);
    for (const [sx, sy] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const p = (x: number, y: number): [number, number] => [
        15 + sx * x,
        15 + sy * y,
      ];
      this.poly(
        leaf[0],
        ...p(0, 1),
        ...p(1, 10),
        ...p(5, 12),
        ...p(9, 11),
        ...p(9, 8),
        ...p(12, 8),
        ...p(12, 4),
        ...p(10, 1),
      );
      this.poly(
        mint[2],
        ...p(1, 1),
        ...p(2, 10),
        ...p(5, 11),
        ...p(8, 10),
        ...p(8, 7),
        ...p(11, 7),
        ...p(11, 4),
        ...p(10, 2),
      );
      this.poly(
        leaf[3],
        ...p(1, 1),
        ...p(7, 8),
        ...p(7, 10),
        ...p(4, 10),
        ...p(2, 8),
      );
      this.line(leaf[4], ...p(2, 2), ...p(7, 7));
      this.line(mint[4], ...p(8, 3), ...p(10, 4), ...p(10, 6));
    }
    this.jewel(15, 15, 3, gold);
    this.star(8, 6, white);
    this.star(26, 26, gold[4]);
  }
  medal() {
    this.line(oak[1], 5, 3, 16, 11, 26, 3);
    this.line(gold[3], 5, 2, 16, 10, 26, 2);
    this.oval(16, 18, 11, 11, gold[0]);
    this.oval(16, 17, 10, 10, gold[2]);
    this.oval(16, 17, 9, 9, gold[4]);
    this.oval(16, 17, 8, 8, sky[0]);
    this.oval(16, 17, 7, 7, sky[1]);
    this.line(gold[5], 8, 14, 11, 10, 15, 8);
    this.rect(10, 13, 4, 7, rose[2]);
    this.rect(18, 13, 4, 7, rose[2]);
    this.rect(10, 12, 4, 3, steel[4]);
    this.rect(18, 12, 4, 3, steel[4]);
    this.poly(rose[3], 10, 18, 15, 21, 20, 18, 21, 20, 18, 23, 13, 23);
    this.line(white, 11, 13, 13, 13);
    this.line(white, 19, 13, 21, 13);
    this.jewel(16, 7, 3, aqua);
    this.star(25, 21, gold[4], 2);
  }
  bark() {
    this.poly(oak[0], 4, 8, 16, 3, 28, 8, 26, 21, 16, 29, 6, 21);
    this.poly(gold[2], 5, 9, 16, 4, 27, 9, 25, 20, 16, 28, 7, 20);
    this.poly(oak[1], 7, 10, 16, 6, 25, 10, 23, 20, 16, 26, 9, 20);
    this.poly(oak[2], 7, 10, 16, 6, 16, 25, 9, 19);
    this.line(oak[4], 6, 9, 16, 4, 22, 7);
    this.line(oak[3], 9, 10, 10, 17, 14, 20);
    this.line(oak[0], 14, 8, 13, 12, 15, 19, 15, 23);
    this.line(oak[0], 19, 8, 20, 12, 18, 19);
    this.line(oak[2], 22, 10, 21, 18, 19, 22);
    this.twig(16, 16, -7, -5);
    this.twig(16, 16, 6, -7);
    this.jewel(16, 17, 3, leaf);
    for (const [x, y] of [
      [6, 9],
      [25, 9],
      [16, 26],
    ])
      this.dot(x, y, white);
  }
  passive(i: number) {
    switch (i) {
      case 0:
        this.poly(steel[0], 3, 18, 17, 5, 26, 7, 29, 14, 16, 27, 6, 25);
        this.poly(steel[1], 4, 18, 17, 6, 26, 8, 28, 14, 15, 26, 6, 24);
        this.poly(steel[2], 4, 18, 17, 6, 26, 8, 14, 21);
        this.poly(steel[3], 5, 18, 17, 7, 24, 8, 14, 20);
        this.line(steel[4], 5, 18, 17, 7, 21, 8);
        this.line(steel[2], 8, 18, 16, 10);
        this.line(steel[2], 14, 16, 20, 10);
        this.line(steel[3], 16, 21, 27, 10);
        this.line(steel[0], 15, 22, 15, 25);
        this.star(23, 8, gold[4], 3);
        this.star(26, 19, gold[3], 1);
        this.star(6, 10, gold[4], 1);
        break;
      case 1:
        this.crystal(sky);
        this.star(10, 12, white);
        this.star(26, 20, sky[4]);
        break;
      case 2:
        this.feather();
        break;
      case 3:
        this.oval(16, 16, 12, 12, purple[0]);
        this.oval(16, 15, 11, 11, purple[1]);
        this.oval(16, 14, 10, 9, purple[2]);
        this.oval(14, 12, 8, 7, purple[3]);
        this.oval(16, 16, 8, 8, purple[1]);
        this.crescent(16, 16, 7, steel);
        this.star(20, 13, gold[4], 1);
        this.line(white, 8, 11, 10, 8, 13, 7);
        this.star(25, 21, purple[4]);
        break;
      case 4:
        this.honey(11, 10);
        this.honey(20, 10);
        this.honey(15, 18);
        this.honey(24, 18);
        this.rect(13, 21, 3, 7, gold[2]);
        this.line(gold[4], 13, 22, 13, 26);
        this.rect(24, 21, 2, 4, gold[3]);
        this.star(6, 16, gold[4], 1);
        break;
      case 5:
        this.candle();
        break;
      case 6:
        this.flask();
        break;
      case 7:
        this.boot(9, 7, oak);
        this.boot(18, 11, oak);
        break;
      case 8:
        this.clover();
        break;
      case 9:
        this.heart(rose);
        this.star(10, 9, white, 2);
        break;
      case 10:
        this.medal();
        break;
      case 11:
        this.bark();
        break;
    }
  }
  mirror() {
    this.shaft(10, gold, purple);
    this.oval(19, 12, 10, 10, gold[0]);
    this.oval(19, 12, 9, 9, gold[3]);
    this.oval(19, 12, 8, 8, gold[4]);
    this.oval(19, 12, 7, 7, sky[0]);
    this.oval(19, 12, 6, 6, sky[2]);
    this.poly(sky[3], 13, 12, 15, 8, 21, 7, 15, 15);
    this.poly(sky[4], 14, 13, 19, 7, 22, 7, 14, 15);
    this.line(white, 15, 14, 22, 7);
    this.line(sky[4], 17, 16, 24, 9);
    this.line(aqua[3], 20, 17, 24, 13);
    this.wing(14, 19, -1, purple);
    this.jewel(12, 19, 3, purple);
    this.star(22, 8, white);
    this.star(25, 21, gold[4], 1);
  }
  bomb(x: number, y: number, r: number) {
    this.rect(x - 2, y - r - 2, 5, 4, steel[1]);
    this.oval(x, y, r, r, ink);
    this.oval(x, y - 1, r - 1, r - 1, steel[0]);
    this.oval(x - 1, y - 2, r - 2, r - 2, steel[1]);
    this.oval(x - 1, y - 1, r - 3, r - 3, steel[0]);
    this.line(steel[4], x - r + 2, y - 2, x - r + 3, y - 4, x - r + 5, y - 5);
    this.dot(x - r + 3, y - 4, white);
    this.rect(x - 2, y - r - 2, 4, 1, gold[2]);
    this.line(gold[3], x, y - r - 3, x + 3, y - r - 5);
    this.star(x + 3, y - r - 5, fire[3], 2);
  }
  pact() {
    this.wing(10, 15, -1, black);
    this.wing(22, 15, 1, black);
    this.poly(
      black[0],
      4,
      12,
      9,
      8,
      15,
      12,
      22,
      8,
      27,
      12,
      24,
      20,
      16,
      28,
      8,
      20,
    );
    this.poly(
      black[2],
      5,
      12,
      9,
      9,
      15,
      13,
      22,
      9,
      26,
      12,
      23,
      19,
      16,
      27,
      9,
      19,
    );
    this.poly(black[0], 7, 14, 9, 11, 16, 15, 22, 11, 24, 14, 16, 25);
    this.line(rose[2], 6, 14, 11, 18, 15, 18, 16, 24, 17, 18, 21, 18, 25, 14);
    this.poly(rose[1], 16, 3, 20, 10, 20, 14, 16, 17, 12, 14, 12, 10);
    this.poly(rose[2], 16, 4, 19, 10, 19, 13, 16, 16, 13, 13, 13, 10);
    this.line(rose[4], 14, 12, 14, 10, 16, 6);
    this.dot(14, 10, white);
    this.star(6, 22, rose[3], 1);
    this.star(24, 22, rose[3], 1);
  }
  dice() {
    this.poly(purple[0], 4, 8, 16, 2, 28, 9, 28, 23, 16, 30, 4, 23);
    this.poly(purple[3], 5, 8, 16, 3, 27, 9, 16, 15);
    this.poly(purple[1], 5, 9, 16, 15, 16, 28, 5, 22);
    this.poly(purple[2], 17, 15, 27, 10, 27, 22, 17, 28);
    this.line(purple[4], 5, 8, 16, 3, 26, 9);
    this.line(purple[4], 6, 10, 16, 15, 16, 27);
    for (const [x, y] of [
      [8, 14],
      [13, 21],
      [20, 17],
      [24, 15],
      [20, 23],
      [24, 21],
    ]) {
      this.oval(x, y, 1, 1, purple[0]);
      this.rect(x - 1, y - 1, 2, 2, white);
    }
    this.oval(16, 9, 3, 2, purple[1]);
    this.oval(16, 8, 2, 1, gold[4]);
    this.star(25, 7, white);
  }
  rabbit() {
    for (const x of [12, 21]) {
      const j = x === 12 ? -1 : 1;
      this.oval(x + j, 10, 4, 9, steel[1]);
      this.oval(x + j, 10, 3, 8, white);
      this.oval(x + j, 11, 2, 6, blush);
      this.line(rose[4], x + j - 1, 7, x + j - 1, 12);
    }
    this.oval(16, 20, 11, 9, steel[1]);
    this.oval(16, 20, 10, 8, steel[4]);
    this.oval(16, 19, 10, 7, white);
    this.rect(11, 17, 2, 4, ink);
    this.rect(20, 17, 2, 4, ink);
    this.rect(8, 21, 4, 2, blush);
    this.rect(21, 21, 4, 2, blush);
    this.line(rose[2], 15, 21, 16, 22, 17, 21);
    this.dot(15, 23, ink);
    this.dot(17, 23, ink);
    this.wing(11, 25, -1, gold);
    this.wing(21, 25, 1, gold);
  }
  magnetic() {
    this.heart(grape);
    this.poly(
      sky[0],
      8,
      10,
      13,
      10,
      13,
      17,
      19,
      17,
      19,
      10,
      24,
      10,
      24,
      18,
      20,
      22,
      12,
      22,
      8,
      18,
    );
    this.poly(
      aqua[3],
      9,
      11,
      12,
      11,
      12,
      18,
      20,
      18,
      20,
      11,
      23,
      11,
      23,
      17,
      20,
      21,
      12,
      21,
      9,
      17,
    );
    this.rect(9, 11, 4, 3, white);
    this.rect(20, 11, 4, 3, white);
    this.star(16, 14, gold[4], 1);
  }
  friend() {
    this.poly(
      purple[1],
      5,
      25,
      7,
      12,
      13,
      5,
      20,
      5,
      25,
      11,
      26,
      21,
      29,
      26,
      22,
      26,
      19,
      24,
      15,
      27,
      11,
      25,
      5,
      28,
    );
    this.poly(
      aqua[3],
      6,
      25,
      8,
      12,
      13,
      6,
      20,
      6,
      24,
      11,
      25,
      21,
      27,
      25,
      22,
      25,
      19,
      23,
      15,
      26,
      11,
      24,
      6,
      27,
    );
    this.oval(16, 14, 8, 8, aqua[4]);
    this.oval(16, 15, 7, 6, sky[0]);
    this.rect(12, 13, 2, 4, mint[3]);
    this.rect(19, 13, 2, 4, mint[3]);
    this.line(white, 12, 10, 14, 8, 18, 8);
    this.line(white, 12, 13, 13, 13);
    this.line(white, 19, 13, 20, 13);
    this.poly(rose[1], 7, 17, 11, 20, 21, 20, 25, 18, 25, 21, 18, 23, 9, 22);
    this.line(rose[3], 8, 18, 11, 20, 22, 20, 24, 19);
    this.line(gold[3], 9, 20, 4, 17, 1, 18);
    this.star(26, 6, white);
    this.star(5, 10, mint[4], 1);
  }
  freeze() {
    this.poly(
      sky[0],
      2,
      24,
      2,
      11,
      11,
      16,
      16,
      2,
      22,
      16,
      29,
      10,
      28,
      24,
      16,
      29,
    );
    this.poly(
      sky[2],
      3,
      23,
      3,
      13,
      10,
      18,
      16,
      3,
      21,
      18,
      28,
      12,
      27,
      23,
      16,
      28,
    );
    this.poly(sky[4], 4, 14, 9, 19, 8, 24);
    this.poly(sky[3], 26, 14, 22, 20, 24, 24);
    this.poly(sky[4], 16, 4, 16, 25, 10, 18);
    this.poly(sky[3], 17, 7, 21, 18, 17, 26);
    this.line(white, 16, 5, 12, 17);
    this.line(white, 22, 20, 27, 14);
    this.oval(16, 19, 6, 6, sky[0]);
    this.oval(16, 19, 5, 5, sky[3]);
    this.oval(16, 19, 3, 3, sky[1]);
    this.star(7, 8, aqua[4]);
    this.star(25, 6, sky[4], 1);
  }
  chaos() {
    const a = grape;
    this.poly(
      a[0],
      2,
      11,
      12,
      5,
      23,
      14,
      29,
      9,
      29,
      21,
      16,
      21,
      20,
      17,
      12,
      10,
      3,
      15,
    );
    this.poly(
      a[3],
      3,
      11,
      12,
      6,
      23,
      15,
      28,
      11,
      28,
      20,
      18,
      20,
      21,
      17,
      12,
      9,
      3,
      14,
    );
    this.line(a[5], 3, 11, 12, 6, 23, 15, 28, 11);
    this.poly(sky[0], 2, 24, 10, 16, 21, 23, 16, 29, 10, 22, 6, 27);
    this.poly(aqua[3], 3, 24, 10, 17, 20, 23, 16, 28, 10, 21, 6, 26);
    this.line(aqua[5], 4, 23, 10, 17, 18, 22);
    this.jewel(22, 6, 4, aqua);
    this.jewel(6, 24, 4, grape);
  }
  revive() {
    this.oval(16, 6, 8, 3, gold[2]);
    this.oval(16, 5, 7, 2, gold[4]);
    this.oval(16, 5, 5, 1, "");
    for (let s of [-1, 1]) {
      this.wing(15 + s * 5, 20, s, steel);
      this.wing(15 + s * 5, 24, s, steel);
    }
    this.oval(16, 18, 7, 8, rose[0]);
    this.oval(16, 18, 6, 7, rose[2]);
    this.oval(15, 16, 5, 5, rose[3]);
    this.rect(15, 12, 3, 11, white);
    this.rect(11, 16, 11, 3, white);
    this.star(23, 5, white, 1);
  }
  garden() {
    this.twig(15, 27, -12, -7);
    this.twig(17, 27, 12, -8);
    this.twig(16, 25, -5, -9, mint);
    this.line(leaf[3], 16, 28, 16, 13);
    for (let i = 0; i < 6; i++) {
      const x = Math.round(16 + 7 * Math.sin((i * Math.PI) / 3)),
        y = Math.round(13 + 6 * Math.cos((i * Math.PI) / 3));
      this.oval(x, y, 4, 4, rose[0]);
      this.oval(x, y, 3, 3, rose[3]);
      this.oval(x - 1, y - 1, 2, 2, rose[4]);
      this.dot(x - 2, y - 2, white);
    }
    this.oval(16, 13, 6, 6, leaf[0]);
    this.oval(16, 13, 5, 5, mint[2]);
    this.rect(15, 9, 3, 9, white);
    this.rect(12, 12, 9, 3, white);
    this.star(25, 5, gold[4], 1);
  }
  lightning() {
    this.poly(purple[0], 18, 2, 27, 2, 20, 12, 27, 12, 7, 30, 13, 18, 5, 18);
    this.poly(gold[2], 18, 3, 25, 3, 18, 13, 25, 13, 10, 27, 15, 17, 7, 17);
    this.poly(gold[4], 18, 3, 23, 3, 16, 14, 22, 14, 12, 24, 16, 16, 9, 16);
    this.line(white, 18, 3, 10, 15, 16, 15);
    this.line(purple[3], 3, 19, 8, 21, 6, 23, 5, 27);
    this.line(sky[3], 22, 24, 27, 17, 25, 23, 28, 21);
    this.star(9, 7, sky[4]);
    this.star(22, 25, grape[4], 1);
  }
  blessing(i: number) {
    switch (i) {
      case 0:
        this.mirror();
        break;
      case 1:
        this.bomb(12, 18, 9);
        this.bomb(23, 22, 6);
        this.star(23, 8, gold[4], 2);
        break;
      case 2:
        this.pact();
        break;
      case 3:
        this.dice();
        break;
      case 4:
        this.rabbit();
        break;
      case 5:
        this.magnetic();
        break;
      case 6:
        this.friend();
        break;
      case 7:
        this.freeze();
        break;
      case 8:
        this.chaos();
        break;
      case 9:
        this.revive();
        break;
      case 10:
        this.garden();
        break;
      case 11:
        this.lightning();
        break;
    }
  }
  slime(id: number, frame: number) {
    const step = frame & 7,
      mode = frame >> 3;
    const bounce = [
      [0, 0, -1, -1, -1, 0, 0, 1],
      [0, 2, -2, -4, -5, -4, -2, 0],
      [0, 2, 2, -3, -2, 0, 1, 0],
      [0, 1, -2, -4, -2, -3, -1, 0],
    ][mode][step];
    const a = [aqua, fire, mint, purple, gold, sky, grape][id],
      lift = mode === 0 ? 0 : Math.max(-3, Math.min(0, bounce));
    const bottom = 28 + lift,
      top =
        bottom -
        17 +
        (mode === 0 ? bounce : Math.max(0, bounce)) +
        (mode === 1 && step === 3 ? 1 : 0);
    const x = 16 + (mode === 2 ? [0, -1, -1, 1, 1, 1, 0, 0][step] : 0),
      y = top + 9;
    const rim = 11 + Math.min(1, Math.max(0, bounce)),
      tilt = [0, 0, 1, 1, 0, -1, -1, 0][step];
    // Feet stay planted on the lowest row during breathing and compression.
    for (let j = top; j <= bottom; j++) {
      const v = (j - top) / (bottom - top),
        cut = [4, 2, 1][bottom - j] ?? 0;
      const width = Math.max(
        3,
        Math.round(rim * Math.sqrt(1 - (1 - v) ** 2)) - cut,
      );
      const center = x + Math.round(tilt * (1 - v));
      this.rect(
        center - width,
        j,
        2 * width + 1,
        1,
        v > 0.94 ? a[1] : v > 0.78 ? a[2] : a[3],
      );
      if (v > 0.3 && v < 0.78) this.rect(center + width - 4, j, 4, 1, a[2]);
      this.rect(center - width, j, 1, 1, a[4]);
      this.rect(center + width - 1, j, 2, 1, v > 0.72 ? a[3] : a[2]);
      if (v < 0.38) this.rect(center - width + 1, j, width, 1, a[4]);
    }
    this.line(
      a[4],
      x - 8,
      bottom - 2,
      x - 6,
      bottom - 1,
      x - 2,
      bottom - 1,
      x,
      bottom - 2,
      x + 3,
      bottom - 1,
      x + 6,
      bottom - 1,
      x + 8,
      bottom - 2,
    );
    this.oval(x - 5 + tilt, top + 4, 2, 1, a[5]);
    this.line(white, x - 5 + tilt, top + 3, x - 3 + tilt, top + 2);
    this.dot(x - 8, top + 6, white);
    this.dot(x + 6, top + 4, a[4]);
    this.line(a[4], x + 8, bottom - 4, x + 9, bottom - 6);
    this.rect(x - 8, y + 2, 3, 1, blush);
    this.rect(x + 6, y + 2, 3, 1, blush);
    for (let s of [-1, 1]) {
      const ex = x + 4 * s;
      if (mode === 3 || (step === 6 && mode === 0)) {
        this.line(ink, ex - 1, y + 1, ex, y, ex + 1, y + 1);
      } else if (mode === 2 && step < 5)
        this.line(ink, ex + s, y - 1, ex - s, y + 1);
      else {
        this.rect(ex - 1, y - 1, 2, 3, ink);
        this.dot(ex - 1, y - 1, white);
      }
    }
    if (mode === 2 && step > 2 && step < 6) this.oval(x, y + 3, 1, 2, ink);
    else {
      this.line(ink, x - 2, y + 2, x + 2, y + 2);
      this.rect(x - 1, y + 3, 3, 2, ink);
      this.rect(x - 1, y + 4, 2, 1, rose[3]);
    }
    switch (id) {
      case 1: {
        let z = x + tilt;
        this.poly(
          fire[1],
          x - 6,
          top + 2,
          x - 7,
          top - 4,
          x - 3,
          top - 2,
          z,
          top - 6,
          z + 3,
          top - 3,
          x + 6,
          top - 5,
          x + 5,
          top + 1,
        );
        this.poly(
          fire[3],
          x - 5,
          top + 1,
          x - 5,
          top - 2,
          x - 2,
          top,
          z + 1,
          top - 5,
          x + 2,
          top - 1,
          x + 5,
          top - 2,
          x + 4,
          top + 2,
        );
        this.poly(fire[4], x - 3, top + 2, z, top - 2, x + 2, top + 2);
        this.dot(x + 8, top + tilt, fire[3]);
        break;
      }
      case 2:
        this.twig(x, top + 1, tilt - 8, -5);
        this.twig(x, top + 1, tilt + 8, -5);
        this.oval(x, top + 1, 2, 2, rose[3]);
        this.dot(x, top, white);
        this.dot(x, top + 1, gold[4]);
        break;
      case 3:
        this.wing(11, y + tilt, -1, purple);
        this.wing(20, y + tilt, 1, purple);
        this.crescent(x + tilt, top - 2, 4, aqua);
        this.star(x + 9, top, mint[4], 1);
        break;
      case 4:
        this.crown(x + tilt, top + 5, gold);
        this.star(x + 10, top + tilt, gold[4], 1);
        break;
      case 5:
        for (const j of [-1, 0, 1]) {
          const xx = x + 6 * j;
          this.poly(
            sky[1],
            xx - 3,
            top + 3,
            xx + 2 * j,
            top - 5 + Math.abs(j) * 2,
            xx + 3,
            top + 3,
          );
          this.poly(
            sky[4],
            xx - 2,
            top + 2,
            xx + 2 * j,
            top - 4 + Math.abs(j) * 2,
            xx,
            top + 2,
          );
          this.line(
            white,
            xx - 1,
            top + 1,
            xx + 2 * j,
            top - 3 + Math.abs(j) * 2,
          );
        }
        this.dot(x + 7, y - 3, white);
        break;
      case 6:
        this.wing(11, y - tilt, -1, sky);
        this.wing(20, y - tilt, 1, mint);
        for (let k = 0; k < 5; k++)
          this.line(
            [rose, gold, leaf, aqua, purple][k][3],
            x - 7,
            top + 3 + k,
            x - 3,
            top - 2 + k,
            x + 2,
            top - 2 + k,
            x + 7,
            top + 3 + k,
          );
        this.star(x, top - 2, gold[4], 2);
        break;
    }
    if (mode === 2 && step > 2 && step < 6)
      this.star(27, y + 4, a[4], step === 4 ? 2 : 1);
    if (mode === 3) {
      this.line(
        rose[2],
        4,
        10 + lift,
        5,
        9 + lift,
        6,
        10 + lift,
        7,
        9 + lift,
        8,
        10 + lift,
        6,
        12 + lift,
        4,
        10 + lift,
      );
      this.rect(5, 10 + lift, 3, 2, rose[3]);
      this.star(26, 9 + lift, gold[4], 1);
    }
  }
  output() {
    const can = document.createElement("canvas");
    can.width = can.height = 32;
    const g = can.getContext("2d")!;
    g.fillStyle = ink;
    for (let n = 0; n < this.data.length; n++)
      if (this.data[n]) {
        const x = n % 32,
          y = n >> 5;
        g.fillRect(x - 1, y, 3, 1);
        g.fillRect(x, y - 1, 1, 3);
      }
    this.data.forEach((c, n) => {
      if (c) {
        g.fillStyle = c;
        g.fillRect(n % 32, n >> 5, 1, 1);
      }
    });
    return can;
  }
}
export function art(kind: ArtKind, id: number, frame = 0): HTMLCanvasElement {
  const f = Math.floor(frame) & (kind === "slime" ? 31 : 7);
  const key = kind + "." + id + "." + f;
  const saved = cache.get(key);
  if (saved) return saved;
  if (
    (kind === "fusion" && id >= 15) ||
    ((kind === "weapon" || kind === "evolution") && id >= 16)
  ) {
    const c = midnightIcon(kind, id, f);
    cache.set(key, c);
    return c;
  }
  if (
    kind === "curse" ||
    (kind === "fusion" && id >= 5) ||
    (["weapon", "evolution"].includes(kind) && id >= 12)
  ) {
    const c = seaIcon(kind, id, f);
    cache.set(key, c);
    return c;
  }
  const s = new Mini();
  switch (kind) {
    case "weapon":
    case "evolution":
      s.weapon(id, kind === "evolution");
      break;
    case "blessing":
      s.blessing(id);
      break;
    case "passive":
      s.passive(id);
      break;
    case "fusion":
      s.fusion(id);
      break;
    case "slime":
      s.slime(id, f);
      break;
  }
  if (f && kind !== "slime") {
    const magical =
      kind === "evolution" || kind === "fusion" || kind === "blessing";
    s.data.forEach((color, n) => {
      const x = n % 32,
        y = n >> 5;
      if (
        color &&
        (x - y === f * 7 - 27 || x - y === f * 7 - 26) &&
        Math.max(
          parseInt(color.slice(1, 3), 16),
          parseInt(color.slice(3, 5), 16),
          parseInt(color.slice(5, 7), 16),
        ) > 150
      ) {
        const shine = [1, 3, 5].map((start) =>
          Math.round((parseInt(color.slice(start, start + 2), 16) + 255) / 2)
            .toString(16)
            .padStart(2, "0")
            .slice(-2),
        );
        s.dot(x, y, "#" + shine.join(""));
      }
    });
    if (magical && f >= 2 && f <= 6)
      s.star(5 + (id % 3), 7 + (id % 5), gold[4], f === 4 ? 2 : 1);
  }
  const can = s.output();
  cache.set(key, can);
  return can;
}
