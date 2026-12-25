// Coastal combat atlas. Same native raster and 12 exposure timing as combatArt.
// 32 px travelling projectiles, 64 px contacts and 112 px area effects.
import { Pen, raster, flash, sparks } from "./combatArt.ts";
import type { Strike, Point, Shot } from "./run";
const { cos, sin, PI, round, floor, max, min, abs, pow } = Math,
  tau = 2 * PI;
const white = "#fffdec",
  ink = "#271632";
export const ruby = ["#871340", "#df174e", "#ff5967", "#ffded0"],
  tide = ["#15499e", "#158dd8", "#49eee5", "#dffff3"],
  amethyst = ["#48229c", "#9149ed", "#ef8aff", "#fff0ff"],
  sun = ["#a2422d", "#ef8119", "#ffcf42", "#fff6ab"],
  mint = ["#0a5d74", "#0baa99", "#74f9ae", "#ffffad"],
  pink = ["#842366", "#de3589", "#ff96bc", "#ffebf0"];
type C = string[];
export const tones = [
  ruby,
  tide,
  tide,
  mint,
  pink,
  amethyst,
  amethyst,
  tide,
  ruby,
  ruby,
  tide,
  amethyst,
  pink,
  ruby,
  sun,
  sun,
  sun,
  amethyst,
];
export const variant = (w: Strike) =>
  w.fusion >= 5 ? w.fusion + 3 : w.k - 12 + (w.evo ? 4 : 0);
function spark(p: Pen, c: C, x: number, y: number, r: number) {
  if (r < 1) return;
  p.poly(c[1], x - r, y, x, y - r * 1.4, x + r, y, x, y + r * 1.4);
  p.glint(c[3], x, y, r + 1);
}
function drop(p: Pen, c: C, x: number, y: number, s: number) {
  p.oval(c[0], x, y, s);
  p.oval(c[1], x, y - 1, s - 0.6);
  p.oval(c[2], x - 1, y - 1, s * 0.56);
  p.dot(white, x - 1, y - 2, s > 3 ? 2 : 1);
  p.px(c[2], x + 1, y + s - 1);
}
function petal(p: Pen, x: number, y: number, a: number, h: number) {
  p.leaf(x, y, a, h, pink);
  p.dot("#ffccd2", x - h * 0.55 * cos(a), y - h * 0.55 * sin(a), 2);
}
function flower(p: Pen, x: number, y: number, r: number, a: number, c: C) {
  for (let k = 0; k < 7; k++) {
    const z = a + (k * tau) / 7;
    p.leaf(x + cos(z) * r * 0.6, y + sin(z) * r * 0.6, z, r * 0.6, c);
  }
  p.oval(c[0], x, y, r * 0.42);
  p.oval(sun[2], x, y, r * 0.27);
  p.dot(white, x - 1, y - 1, 2);
}
function cell(p: Pen, x: number, y: number, r: number, c: C, f: number) {
  for (let j = 0; j < 6; j++) {
    const a = (j * PI) / 3,
      b = a + PI / 3;
    p.line(
      c[0],
      x + r * cos(a),
      y + r * sin(a),
      x + r * cos(b),
      y + r * sin(b),
      3,
    );
    p.line(
      c[(j + f) % 6 < 2 ? 3 : 2],
      x + r * cos(a),
      y + r * sin(a),
      x + r * cos(b),
      y + r * sin(b),
    );
  }
}
// Hooked teeth seat in a curved gum. The lower jaw closes a frame after the upper one.
function bite(p: Pen, f: number, c: C, evo: boolean) {
  const size = evo ? 21 : 16;
  if (f < 8) {
    for (const d of [-1, 1]) {
      const gap = [15, 13, 10, 6, 2, 1, 3, 5][max(0, f - (d === 1 ? 1 : 0))];
      const y = d * gap;
      for (let j = -size; j <= size; j++) {
        const a = j / size,
          h = round((1 - a * a) * 6),
          t = y + d * h;
        p.line(c[0], j, t, j, t + d * (f < 6 ? 5 : 3));
        p.line(c[1], j, t + d, j, t + d * 3);
        if (abs(a) < 0.9) p.dot(c[2], j, t + d * 3);
        if (evo && f < 6 && j % 6 === 0) {
          p.poly(c[1], j - 3, t + d * 3, j + 1, t + d * 11, j + 3, t + d * 3);
          p.line(c[3], j, t + d * 4, j + 1, t + d * 9);
        }
      }
      for (let j = -2; j <= 2; j++) {
        const x = j * (evo ? 8 : 6) + (d > 0 ? 2 : -1),
          v = y + d * (6 - j * j),
          len = (abs(j) === 1 ? 12 : 7) * (f > 5 ? 0.55 : 1);
        p.poly(
          c[0],
          x - 4,
          v,
          x + 4,
          v,
          x + 2,
          v - d * len,
          x - 1,
          v - d * (len - 1),
        );
        p.poly(c[2], x - 3, v, x + 3, v, x + 1, v - d * (len - 1));
        p.poly(white, x - 2, v, x + 2, v, x + 1, v - d * (len - 2));
        p.px(c[3], x - 2, v - 2 * d, 2, 2);
      }
    }
  }
  if (f >= 3) {
    flash(p, f - 3, c, 21);
    sparks(p, f - 3, c, 11, 29);
  }
  for (let j = 0; j < 10; j++) {
    const a = j * 2.4,
      r = 9 + f * 1.95;
    if (f > j + 6) continue;
    drop(p, c, cos(a) * r, sin(a) * r * 0.64 + f * f * 0.04, f < 7 ? 2 : 1);
  }
}
// A foam crest (or the serrated edge of a rose blade) travelling along the arc.
function breakwater(p: Pen, f: number, c: C, id: number) {
  const rose = id === 12,
    phase = f / 12,
    head = min(1, (f + 1) / 4),
    tail = max(0, (f - 4) / 8);
  const distance = rose ? 45 : 17 + 27 * (1 - (1 - phase) ** 4);
  for (let j = 1; j >= 0; j--) {
    for (let n = 0; n < 180; n++) {
      const q = n / 180,
        u = tail + (head - tail) * q,
        a = (u - 0.5) * 2.79;
      const spike = pow(max(0, sin(u * 41 - 3 * phase)), 3);
      const r = distance - j * 6 - 3 * sin(u * 10 + phase * 4);
      const w =
        (j ? 2 : 5) * (1 - phase ** 2) * pow(sin(q * PI), 0.55) +
        (j ? 1 : 3) * spike * (1 - phase);
      if (w < 0.7 || (j && sin(16 * a + f * 0.3) > 1.1 - j * 0.25)) continue;
      const x = cos(a),
        y = sin(a);
      p.line(c[0] + "94", x * (r - w - 2), y * (r - w - 2), x * r, y * r, 1);
      p.line(c[1], x * (r - w), y * (r - w), x * r, y * r, 2);
      p.line(c[2], x * (r - w * 0.62), y * (r - w * 0.62), x * r, y * r, 2);
      p.dot(c[3], x * r, y * r, j ? 1 : 2);
      if (spike > 0.3) p.dot(white, x * (r + 1), y * (r + 1), 2);
    }
  }
  for (let j = 0; j < 22; j++) {
    const a = ((j * 2.4) % 2.72) - 1.36,
      r = distance - 14 + ((f * 2 + j * 7) % 24);
    if ((a + 1.36) / 2.72 > head || f > 7 + (j % 5)) continue;
    const x = r * cos(a),
      y = r * sin(a);
    if (rose) {
      if (j % 5 === 0) flower(p, x, y, 6, phase * 4, c);
      else petal(p, x, y, a + phase * 5, 4);
    } else if (j % 4 === 0) spark(p, c, x, y, 2);
    else {
      p.oval(c[1], x, y, 2);
      p.oval(c[3], x, y, 1);
    }
  }
  if (id === 14) flower(p, distance, 0, 10, phase * 3, sun);
  if (id === 8) drop(p, ruby, distance, 0, 6);
  if (id === 5 || id === 10)
    for (let j = -2; j <= 2; j++) {
      const a = j * 0.44,
        d = distance - 8;
      cell(p, d * cos(a), d * sin(a), 5, c, f);
    }
}
function dial(p: Pen, f: number, c: C, reverse: boolean) {
  const phi = ((f * tau) / 12) * (reverse ? -1 : 1);
  p.oval(c[0] + "48", 0, 0, 45);
  for (let i = 0; i < 300; i++) {
    const a = (tau * i) / 300,
      x = cos(a),
      y = sin(a);
    p.dot(c[0], x * 44, y * 44, 3);
    p.dot(i % 25 < 3 ? white : c[2], x * 44, y * 44);
    if (i % 25 < 21) p.dot(sun[2], x * 41, y * 41);
    if ((i + f * 5) % 75 < 36) p.dot(c[1], x * 36, y * 36, 2);
    if (i % 5 === 0)
      p.line(
        c[3],
        x * 39,
        y * 39,
        x * (i % 25 ? 38 : 34),
        y * (i % 25 ? 38 : 34),
      );
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2,
      x = cos(a) * 44,
      y = sin(a) * 44;
    p.leaf(x, y, a, 6, sun);
    p.dot(white, x, y, 2);
  }
  for (const [a, len] of [
    [phi, 32],
    [-phi * 0.5 - 1.5, 20],
  ]) {
    const x = cos(a),
      y = sin(a);
    p.line(ink, -5 * x, -5 * y, len * x, len * y, 3);
    p.line(sun[3], -5 * x, -5 * y, len * x, len * y);
    p.leaf(len * x, len * y, a, 5, sun);
  }
  for (let j = 0; j < 15; j++) {
    const a = j * 2.4 - phi * 0.5,
      r = 16 + ((j * 19) % 23);
    p.dot(c[3], cos(a) * r, sin(a) * r, (j + f) % 8 < 2 ? 2 : 1);
  }
  drop(p, sun, 0, 0, 4);
}
function quake(p: Pen, f: number, c: C) {
  const r = 8 + 34 * (1 - (1 - f / 12) ** 4);
  for (let j = 0; j < 6; j++) {
    const a = (j * PI) / 3 + f * 0.08,
      x = cos(a),
      y = sin(a);
    if (f < 9) cell(p, x * r * 0.6, y * r * 0.6, 9, c, f);
    if (f < 6) p.line(c[2], x * 10, y * 10, x * r, y * r, 2);
    if (f < 9)
      drop(p, sun, x * r, y * r - 10 * sin((f * PI) / 10), max(2, 5 - f * 0.4));
  }
  if (f < 8) cell(p, 0, 0, r, c, f);
  sparks(p, f, c, 23, 46);
  flash(p, f, c, 28);
}
export function surf(id: number, f: number) {
  f = min(11, max(0, floor(f)));
  const c = tones[id];
  return raster(12000 + id * 16 + f, 112, (p) => {
    if (id === 0 || id === 4) bite(p, f, c, id === 4);
    else if ([1, 5, 8, 10, 12, 14].includes(id)) breakwater(p, f, c, id);
    else if (id === 15) quake(p, f, sun);
    else if (id === 3 || id === 7) dial(p, f, c, id === 7);
    else if (id === 17) {
      for (let j = 0; j < 6; j++) {
        const a = (j * PI) / 3 + sin((f * PI) / 12) * 2;
        const r = 22 + 18 * sin((f * PI) / 12);
        moon(p, r * cos(a), r * sin(a), f + j, 6);
      }
    } else if (id === 13) cookie(p, f, 18);
    else {
      for (let j = 0; j < (id === 16 ? 3 : 1); j++) {
        const a = (j * tau) / 3 + f * 0.05;
        const x = cos(a) * (id === 16 ? 32 : 0),
          y = sin(a) * (id === 16 ? 32 : 0);
        spark(p, c, x, y, 7 + 3 * sin(f * 0.52));
      }
    }
  });
}
function moon(p: Pen, x: number, y: number, f: number, s: number) {
  const a = (f * PI) / 6;
  for (let j = 0; j < 3; j++) {
    const r = s - j;
    for (let k = 0; k < 32; k++) {
      const b = a - 2.2 + k * 0.14;
      p.dot(amethyst[j + 1], x + cos(b) * r, y + sin(b) * r, j === 0 ? 3 : 2);
    }
  }
  spark(p, sun, x - cos(a) * 2, y - sin(a) * 2, 1);
}
function cookie(p: Pen, f: number, r: number) {
  p.oval(ink, 0, 0, r);
  p.oval(ruby[0], 0, 0, r - 1);
  p.oval("#d96c33", 0, -1, r - 2);
  p.oval(sun[2], 0, -2, r - 3);
  p.oval(ruby[1], 0, -2, r - 4);
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10 + (f * PI) / 6,
      x = cos(a),
      y = sin(a);
    p.leaf(x * (r - 1), y * (r - 1), a + 0.46, 4, sun);
    p.dot(i % 2 ? white : ruby[2], x * r * 0.64, y * r * 0.64, 2);
  }
  drop(p, ruby, 0, -1, r * 0.5);
}
// Impact, reflection and pact events. The shrinking core and expanding fragments
// have separate clocks, so the last frames don't linger over the next attack.
export function bloom(id: number, f: number) {
  f = max(0, min(11, floor(f)));
  const c = tones[id];
  return raster(12800 + id * 16 + f, 64, (p) => {
    const q = f / 12,
      r = 6 + 21 * (1 - (1 - q) ** 3);
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4 + q * 0.55,
        d = r * (1 - 0.12 * (j % 4)),
        x = cos(a) * d,
        y = sin(a) * d;
      if (f > 6 + (j % 6)) continue;
      if (id === 12) petal(p, x, y, a, 4);
      else if ([0, 4, 8, 9, 13].includes(id)) drop(p, c, x, y + 4 * q, 2);
      else p.leaf(x, y, a, (1 - q) * 6 + 1, c);
    }
    if (id === 1 || id === 5 || id === 10)
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3;
        if (f < 6) cell(p, r * cos(a) * 0.75, r * sin(a) * 0.75, 5, c, f);
      }
    if (id === 12 || id === 14) flower(p, 0, 0, 12 * (1 - q), q * 3, c);
    else flash(p, f, c, 22);
    sparks(p, f, c, 10, 26);
  });
}
export function missile(id: number, f: number) {
  f = floor(f) % 12;
  const c = tones[id];
  return raster(13200 + id * 16 + f, 32, (p) => {
    if (id === 13) return cookie(p, f, 9);
    if (id === 17) return moon(p, 0, 0, f, 6);
    if (id === 14) {
      for (let i = 0; i < 3; i++)
        p.leaf(-6, 3 * (i - 1), i * 0.44 - 0.44, 6, mint);
      flower(p, 1, 0, 6, f * 0.3, sun);
      return;
    }
    for (let i = -1; i <= 1; i++) {
      const y = i * 4,
        dx = sin(f * 0.52 + i) * 3;
      p.poly(c[1], -14 + dx, y, 1, 0, 2, y * 1.5, -4, y * 0.8);
      p.line(c[2], -12 + dx, y, 1, 0);
    }
    if (id === 8) {
      drop(p, ruby, 1, 0, 6);
      spark(p, sun, 4, -3, 2);
    } else {
      p.leaf(0, 0, 0, 10, c);
      p.leaf(0, 0, 0, 7, [ink, c[2], c[3], white]);
      spark(p, c, 2, -2, 2);
    }
  });
}
export function boltId(b: Shot) {
  if (b.k < 0) return -1;
  if (b.fusion === 10 && b.k === 9) return 13;
  if (b.k === 13 && b.weapon.leech) return 8;
  if (b.k === 10 && b.fusion === 11) return 14;
  if (b.k === 2 && (b.weapon.k === 13 || b.weapon.k === 14 || b.fusion === 5))
    return variant(b.weapon);
  return -1;
}
export function blit(
  g: CanvasRenderingContext2D,
  cel: HTMLCanvasElement,
  x: number,
  y: number,
  size = cel.width,
  a = 0,
) {
  const h = round(size / 2);
  if (a) {
    g.save();
    g.translate(round(x), round(y));
    g.rotate(a);
    g.drawImage(cel, -h, -h, h * 2, h * 2);
    g.restore();
  } else g.drawImage(cel, round(x) - h, round(y) - h, h * 2, h * 2);
}
export function aegis(id: number, f: number) {
  const c = tones[id];
  return raster(13600 + id * 16 + f, 32, (p) => {
    const crest = (k: string, h: number) =>
      p.poly(
        k,
        -h,
        -h * 0.74,
        0,
        -h,
        h,
        -h * 0.74,
        h - 1,
        2,
        0,
        h + 2,
        1 - h,
        2,
      );
    crest(ink, 9);
    crest(sun[2], 8);
    crest(c[0], 7);
    crest(c[1], 6);
    p.poly(c[2], -5, -3, 0, -5, 0, 6, -5, 1);
    if (id === 8) drop(p, ruby, 0, 0, 4);
    else if (id === 14) flower(p, 0, 0, 5, f * 0.22, sun);
    else if (id === 15) cell(p, 0, 0, 4, sun, f);
    else {
      p.leaf(0, 0, PI / 2, 5, id === 10 ? amethyst : sun);
      p.leaf(0, 0, PI / 2, 3, c);
    }
    if (f < 5) spark(p, c, -4, -5, 2);
    if (id === 5 || id === 10)
      for (const d of [-1, 1]) {
        for (let i = 0; i < 3; i++)
          p.leaf(d * (10 - i), i * 3 - 3 + sin(f * 0.52), -d * 0.6, 5, [
            ink,
            c[1],
            c[3],
            white,
          ]);
      }
  });
}
// Fluted prism, with a contracting diffraction halo.
export function lens(id: number, f: number) {
  const c = tones[id];
  return raster(14100 + id * 16 + f, 48, (p) => {
    for (let j = 0; j < 4; j++) {
      const a = ((f + j * 3) * tau) / 12;
      for (let i = 0; i < 12; i++) {
        const b = a + 0.09 * i,
          r = 18 - i * 0.45;
        p.dot(c[i < 5 ? 1 : 2], cos(b) * r, sin(b) * r, i < 3 ? 1 : 2);
      }
    }
    p.leaf(0, 0, PI / 2, 11, [ink, c[0], c[1], c[2]]);
    p.leaf(0, 0, PI / 2, 8, c);
    spark(p, c, 0, 0, 3);
  });
}
export function beam(
  g: CanvasRenderingContext2D,
  a: Point,
  b: Point,
  id: number,
  t: number,
  q: number,
  thin: boolean,
  preview = false,
) {
  const c = tones[id],
    len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < 1) return;
  const p = new Pen(g),
    h = thin ? 1 : 2;
  g.save();
  g.translate(round(a.x), round(a.y) - 6);
  g.rotate(Math.atan2(b.y - a.y, b.x - a.x));
  if (preview) {
    for (let x = 0; x < len; x += 7) p.px(c[3], x, 0, min(len - x, 4));
    g.restore();
    return;
  }
  const width = h + (q < 0.25 ? 1 : 0);
  p.px(c[0] + "55", 0, -width - 3, len, width * 2 + 7);
  p.px(c[0], 0, -width - 1, len, width * 2 + 3);
  p.px(c[1], 0, -width, len, width * 2 + 1);
  p.px(c[2], 0, -width + 1, len, width * 2 - 1);
  p.px(white, 0, thin ? 0 : -1, len, thin ? 1 : 3);
  for (const side of [-1, 1]) {
    const rim = id === 6 ? (side > 0 ? mint : pink) : c;
    for (let x = 0; x < len; x += 2) {
      const a = x * 0.079 - t * 14 + side * 0.9;
      const y = side * (width + 1 + sin(a) * 3);
      if (cos(a) < 0.12) continue;
      p.dot(rim[2], x, y, 2);
      p.dot(rim[3], x, y);
    }
  }
  for (let j = 0; j < len / 30; j++) {
    const x = (t * 170 + j * 31) % len,
      y = sin(j * 7 + t * 9) * 7;
    if (id === 9) drop(p, ruby, x, y, 2);
    else spark(p, c, x, y, 1 + (j % 2));
  }
  if (id === 16) {
    spark(p, sun, 0, 0, 7);
    spark(p, sun, len, 0, 7);
  } else {
    spark(p, c, 0, 0, 4);
    spark(p, c, len, 0, 5);
  }
  g.restore();
}
const oaths = [ruby, sun, tide, amethyst, sun, mint, pink, amethyst];
export function seal(id: number, f: number) {
  const c = oaths[id];
  return raster(15000 + id * 16 + f, 32, (p) => {
    const a = (f * PI) / 6;
    if (id === 0) {
      for (let i = -1; i <= 1; i += 2) p.oval(c[0], 4 * i, -3, 6);
      p.poly(c[0], -9, 0, 9, 0, 0, 10);
      for (let i = -1; i <= 1; i += 2) p.oval(c[1], 4 * i, -3, 5);
      p.poly(c[1], -8, 0, 8, 0, 0, 8);
      p.oval(c[2], -4, -4, 3);
      p.glint(white, -5, -5, 1);
      p.px(c[3], -4, 0, 9, 2);
      p.px(c[3], -1, -3, 3, 8);
    } else if (id === 2 || id === 7) {
      for (const d of [-1, 1]) {
        p.poly(c[0], -7, d * 8, 7, d * 8, 0, 0);
        p.poly(c[2], -5, d * 8, 5, d * 8, 0, 0);
        const n = d === 1 ? f : 11 - f;
        p.poly(sun[2], -5, d * 7, 5, d * 7, 0, d * (7 - n * 0.56));
        p.px(sun[0], -9, 9 * d - 1, 19, 3);
        p.px(sun[3], -8, 9 * d - 1, 16, 1);
      }
      p.dot(white, 0, 0, 2);
    } else if (id === 4) {
      const w = 2 + round(5 * abs(cos(a)));
      p.oval(sun[0], 0, 0, w + 2, 10);
      p.oval(sun[2], 0, -1, w + 1, 8);
      p.oval(sun[1], 0, 0, w, 7);
      p.px(sun[3], -1, -4, 2, 9);
      p.glint(white, -w, -5, 2);
    } else if (id === 3) {
      p.poly(sun[2], -10, -6, -4, -1, 0, -9, 5, -1, 10, -6, 7, 6, -7, 6);
      p.px(sun[1], -7, 4, 15, 3);
      p.px(sun[3], -7, 4, 15);
      p.leaf(0, 0, PI / 2, 4, c);
    } else if (id === 6) {
      p.poly(c[1], 0, -12, -8, 2, -1, 2, -4, 12, 8, -2, 2, -2, 5, -12);
      p.line(white, 1, -8, -4, 0, 2);
      p.line(c[3], -4, 0, 4, 0, 2);
      p.line(white, 4, 0, -2, 8, 2);
    } else {
      for (let j = 0; j < 8; j++) {
        const z = a + (j * PI) / 4;
        p.leaf(8 * cos(z), 8 * sin(z), z, 4, c);
      }
      drop(p, c, 0, 0, 6);
    }
  });
}
export function sigil(id: number, f: number) {
  const c = oaths[id],
    r = 11 + 26 * (1 - (1 - f / 12) ** 3);
  return raster(15500 + id * 16 + f, 96, (p) => {
    for (let i = 0; i < 150; i++) {
      const a = (i * tau) / 150 + f * 0.05;
      if (i % 25 > 20 - f) continue;
      const x = cos(a) * r,
        y = sin(a) * r * 0.55;
      p.dot(c[0], x, y, 3);
      p.dot(c[2], x, y);
      if (i % 25 === 0) spark(p, c, x, y, 2);
    }
    for (let j = 0; j < 12; j++) {
      const x = sin(j * 2.4) * r,
        y = cos(j * 2.4) * r * 0.55 - f * 2;
      p.line(c[2], x, y, x, y - 3);
      p.dot(c[3], x, y - 3);
    }
    const h = round(14 + 3 * sin((PI * f) / 12));
    p.g.drawImage(seal(id, f), -h, -h - 16 - f, h * 2, h * 2);
  });
}
