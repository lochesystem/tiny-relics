import {
  type Ctx,
  pixels,
  surface,
  ramp,
  ink,
  brass as B,
  ruby as R,
  jade as J,
  iris as V,
  salt as W,
  copper as C,
} from "./pixels.ts";
import { blade } from "./bellArt.ts";
import { tip, type Spell } from "./midnight.ts";
import { dir, at, gap } from "./tide.ts";
import type { Run } from "./run.ts";
const { sin, cos, PI, round, floor, min, max } = Math;
const I = ramp("1b1643 214780 2461be 349ff5 59d9ff b1faff fffaff");
const elements = [I, I, C, B, J, V, R],
  mix = [I, J, I, B, C, V, R, J, V];
function feather(g: Ctx, a: string[], e: boolean) {
  const { line, poly, path } = pixels(g);
  poly(
    ink,
    -10,
    5,
    -6,
    -2,
    -2,
    -5,
    4,
    -6,
    11,
    -5,
    7,
    1,
    2,
    4,
    1,
    2,
    -2,
    5,
    -6,
    5,
  );
  poly(a[4], -8, 4, -5, -2, 0, -4, 9, -5, 6, 0, 3, 2, 3, 0, -2, 4);
  poly(a[6], -6, 1, -3, -2, 3, -4, 8, -4, 1, -1, -1, -2);
  path(a[2], 1, -8, 4, 0, 0, 6, -2);
  line(-11, 6, -4, 2, B[5], 2);
  if (e) line(-6, -2, 3, -5, B[5]);
}
function lamp(g: Ctx, a: string[], e: boolean) {
  const { box, line, orb, poly, star, path } = pixels(g);
  orb(0, -9, 4, 4, B);
  box(-3, -10, 7, 8, ink);
  poly(ink, -9, -4, 0, -10, 9, -4, 6, 6, 1, 11, -6, 7);
  poly(a[2], -6, -4, 6, -4, 5, 5, 0, 8, -5, 5);
  poly(a[4], -4, 4, -3, -1, 0, -4, 1, 0, 4, -2, 3, 4, 0, 6);
  path(B[4], 2, -8, -4, 0, -9, 8, -4);
  line(-6, 6, 6, 6, B[4], 2);
  star(0, 2, W, 2);
  for (let k of [-1, 1]) {
    line(k * 6, -4, k * 5, 6, B[3]);
    if (e) path(a[5], 2, k * 5, 0, k * 10, -3, k * 12, -9);
  }
}
function hammer(g: Ctx, a: string[]) {
  const { box, line, gem } = pixels(g);
  box(-2, -8, 5, 22, ink);
  line(0, -7, 0, 12, B[3], 2);
  box(-11, -12, 23, 12, ink);
  box(-10, -11, 21, 9, a[2]);
  box(-10, -10, 21, 3, a[4]);
  for (let u of [-10, 7]) {
    box(u, -12, 4, 12, B[3]);
    box(u, -11, 2, 11, B[5]);
  }
  gem(0, -6, 4, 4, a);
  gem(0, 11, 2, 2, B);
}
export function midnightIcon(kind: string, id: number, f: number) {
  const g = surface(32),
    { box, gem, line, star, poly, orb, path, oval } = pixels(g);
  g.translate(16, 16);
  let mixId = kind === "fusion" ? id - 15 : -1,
    k = mixId >= 0 ? [0, 0, 1, 2, 2, 3, 4, 5, 6][mixId] : id - 16;
  const a = mixId >= 0 ? mix[mixId] : elements[k],
    e = kind !== "weapon";
  if (e) {
    for (let i = 0; i < 3; i++)
      star(
        Rn(11 * cos(f * 0.22 + i * 2.1)),
        Rn(11 * sin(f * 0.22 + i * 2.1)),
        a[4],
        1,
      );
  }
  if (k === 0) {
    if (e) {
      g.save();
      g.rotate(-0.8);
      feather(g, V, true);
      g.restore();
    }
    feather(g, a, e);
    if (mixId === 1) path(B[4], 1, -10, -6, 4, -3, 9, 8);
  } else if (k === 1) {
    for (let m of [-1, 1]) gem(m * 6, 0, 3, e ? 9 : 6, mixId >= 0 ? V : a);
    gem(0, -1, 5, 12, a);
    if (e) gem(0, 1, 2, 4, B);
  } else if (k === 2) {
    g.save();
    g.scale(0.85, 0.85);
    g.rotate(0.56);
    hammer(g, a);
    if (e) {
      star(-6, -9, W, 3);
      gem(1, -1, 4, 5, J);
      path(B[4], 2, -9, 1, -6, 5, -2, 4);
    }
    g.restore();
  } else if (k === 3) {
    path(B[4], 2, -8, -10, -4, -8, 2, 3);
    gem(-8, -10, 3, 3, B);
    gem(3, 4, 7, 9, a);
    gem(3, 3, 3, 5, e ? J : B);
    if (e) {
      line(-8, -9, -8, 4, B[5], 2);
      gem(-8, 5, 3, 6, V);
    }
  } else if (k === 4) {
    line(-10, 11, 1, -8, ink, 4);
    line(-10, 11, 1, -8, B[4], 2);
    g.save();
    g.translate(0, -7);
    g.scale(0.42, 0.42);
    blade(g, 0, 0, 0.36, a, true);
    g.restore();
    gem(-9, 10, 2, 3, a);
    if (e) path(a[4], 2, -2, -2, -10, 1, -13, -1);
  } else if (k === 5) lamp(g, a, e);
  else {
    path(a[4], 2, -10, 10, -14, 2, -11, -4, -5, -2, 0, 5, 7, 7, 12, 4);
    for (let h = 0; h < (e ? 2 : 1); h++) {
      line(-9, 9 - h * 6, 10, -10 - h * 3, ink, 5);
      line(-9, 9 - h * 6, 10, -10 - h * 3, a[4], 3);
      line(-9, 9 - h * 6, 10, -10 - h * 3, W);
      orb(-8, 8 - h * 6, 3, 3, B);
      dotEye(-8, 8 - h * 6);
    }
  }
  if (mixId >= 0) gem(10, 9, 3, 4, mixId === 6 ? R : [J, B, V][mixId % 3]);
  if (f < 3) star(-6, -8, W, 2 - f);
  function dotEye(x: number, y: number) {
    oval(x, y, 1, 1, ink);
  }
  return g.canvas;
}
const Rn = round;
function drawSpell(g: Ctx, z: Spell) {
  const { poly, line, path, gem, box, star, oval, orb, dot } = pixels(g);
  const { a, b, type, w, angle, d, t, r, repeat } = z,
    q = min(1, t / d),
    f = floor(q * 12),
    c = w.fusion >= 15 ? mix[w.fusion - 15] : elements[w.k - 16];
  if (q < 0) return;
  let m = tip(z, q),
    x = round(m.x),
    y = round(m.y) - 6;
  g.save();
  g.translate(round(a.x), round(a.y) - 6);
  if (
    type === "frost" ||
    type === "hammer" ||
    type === "harvest" ||
    type === "wax" ||
    type === "ash"
  ) {
    let cold = type === "frost",
      end = 1 - q;
    if (type === "hammer" && q < 0.58) {
      g.save();
      g.translate(0, -round(30 * max(0, 1 - q * 3)));
      g.rotate(1.45 * min(1, q * 3) - 1.15);
      hammer(g, c);
      g.restore();
    }
    if (type === "harvest" && w.fusion === 21) {
      for (let k of [-1, 1])
        for (let i = -2; i <= 2; i++) {
          let h = k * (11 - 10 * sin(q * PI));
          poly(c[3], i * 5 - 3, h, i * 5 + 2, h, i * 5, h - 7 * k);
          line(i * 5 - 2, h, i * 5, h - 5 * k, W);
        }
    }
    if (type === "wax" || type === "ash") {
      g.globalAlpha = 0.7 * min(1, end * 4);
      for (let i = 0; i < 7; i++) {
        const u = i ? cos((i * PI) / 3) * r * 0.56 : 0,
          l = i ? sin((i * PI) / 3) * r * 0.56 : 0;
        if (type === "wax")
          for (let j = 0; j < 6; j++) {
            let h = (j * PI) / 3;
            line(
              u + cos(h) * 12,
              l + sin(h) * 12,
              u + cos(h + PI / 3) * 12,
              l + sin(h + PI / 3) * 12,
              B[4],
              2,
            );
          }
        star(u, l + sin(i + t * 8) * 3, c[5]);
      }
    } else {
      for (let i = 0; i < 12; i++) {
        let h = (i * PI) / 6,
          u = cos(h) * r,
          l = sin(h) * r;
        if (q < 0.31) {
          dot(u, l, c[4], 2);
          continue;
        }
        const k = (q - 0.31) / 0.69,
          L = min(1, k * 3),
          A = repeat ? 1 - L : L;
        g.save();
        g.rotate(h);
        const len = r * (0.48 + 0.52 * A);
        g.globalAlpha = min(1, end * 4);
        if (cold && i % 2 === 0) {
          let j = (5 + (f % 3)) * sin(k * PI),
            tail = len + 5;
          poly(c[2], 0, 0, len * 0.7, -j, tail, 0, len * 0.7, j);
          poly(c[4], len * 0.32, 0, len * 0.7, -j * 0.8, tail, 0);
          line(len * 0.56, -2, tail, 0, W);
          if (w.fusion === 17)
            path(c[5], 2, len * 0.5, 6, len * 0.36, 0, len * 0.5, -6);
        } else {
          path(c[3], 3, 0, 0, len * 0.4, -i % 4, len * 0.68, 3, len, 0);
          path(c[5], 1, 0, 0, len * 0.4, -i % 4, len * 0.68, 3, len, 0);
        }
        star(len - 1, 0, c[5], 2);
        g.restore();
      }
    }
  } else if (type === "arc" || type === "weight" || type === "moon") {
    const rev = repeat ? -1 : 1,
      head = angle + rev * (q * 2 - 1) * 1.48;
    if (type !== "moon")
      for (let i = 0; i < 40; i++) {
        let u = q - i / 78;
        if (u < 0) break;
        let e = tip(z, u),
          v = tip(z, max(0, u - 0.016));
        let p = e.x - a.x,
          l = e.y - a.y;
        line(
          p,
          l,
          v.x - a.x,
          v.y - a.y,
          c[i < 8 ? 4 : i < 20 ? 3 : 2],
          max(1, 9 - i * 0.24),
        );
        line(p, l - 2, v.x - a.x, v.y - a.y - 2, i < 20 ? W : c[4], 2);
        if (i % 8 === 0)
          star(p * (1 + i * 0.005), l * (1 + i * 0.005) + 3 * sin(i), c[5], 1);
      }
    g.rotate(head);
    let L = gap(a, m);
    if (type === "arc") {
      line(L * 0.36, 0, L, 0, ink, 4);
      line(L * 0.36, 0, L, 0, B[3], 2);
      gem(L * 0.36, 0, 3, 3, c);
      g.translate(Rn(L), 0);
      g.scale(0.65, rev * 0.65);
      blade(g, 0, 0, -0.3, c, true);
      if (w.evo) blade(g, -15, 0, -0.42, V, true);
    } else if (type === "weight") {
      for (let i = 6; i < L; i += 6) {
        oval(i, 0, 3, 2, ink);
        line(i - 1, 0, i + 2, 0, B[4]);
      }
      gem(L, 0, 12, 8, c);
      gem(L, 0, 6, 4, B);
    } else {
      orb(L, 0, 6, 6, V);
      oval(L + 1, -2, 4, 4, V[1]);
      star(L, -5, W);
    }
  } else if (["thread", "stitch", "ray"].includes(type)) {
    const len = gap(a, b);
    g.rotate(dir(a, b));
    g.globalAlpha = min(1, (1 - q) * 6);
    for (let j of [-1, 1]) {
      for (let i = 0; i < len; i += 3) {
        const h = (n: number) =>
          j * (type === "ray" ? 2 : sin(n * 0.24 + t * 13) * 4);
        line(i, h(i), i + 3, h(i + 3), c[3], 3);
        line(i, h(i) - 1, i + 3, h(i + 3) - 1, c[5]);
        if (i % 21 === 0) line(i, h(i) - 3, i + 3, h(i) + 3, W);
      }
    }
    for (let i of [0, len]) gem(i, 0, 4, 6, c);
    star(len * q, 0, W, 4);
    if (w.fusion === 23)
      for (let i = 0; i < 12; i++)
        dot(
          len * 0.5 + cos((i * PI) / 6) * 14,
          sin((i * PI) / 6) * 14,
          B[5],
          2,
        );
  } else {
    g.translate(round(m.x - a.x), round(m.y - a.y));
    g.rotate(angle);
    if (type === "plume") {
      for (let h = 1; h < 5; h++)
        line(-6, 0, -10 - h * 5, sin(h + t * 15) * 3, c[4 - h + 1]);
      feather(g, c, w.evo);
      if (w.fusion === 16) poly(W, 3, -4, 16, 0, 3, 3);
    } else if (type === "soul") {
      poly(c[3], 1, -7, -13, -3, -18, sin(t * 19) * 6, -11, 1, -15, 5, 1, 6);
      orb(1, 0, 7, 7, c);
      box(2, -4, 3, 3, ink);
      box(2, 2, 3, 3, ink);
      star(0, -6, W);
    } else if (type === "fault") {
      for (let i = 0; i < 5; i++)
        poly(c[4], -i * 8, 0, -i * 8 + 5, 3, -i * 8 + 6, -12 + i * 2);
    } else if (type === "drop") {
      orb(0, 0, 4, 4, R);
      line(-5, 0, -11, 0, R[3]);
    } else {
      line(-14, 0, 10, 0, c[3], 4);
      line(-15, 0, 13, 0, W);
      gem(-10, 0, 3, 3, B);
    }
  }
  g.restore();
}
export function spells(g: Ctx, r: Run) {
  for (const z of r.magic.spells) drawSpell(g, z);
  for (let e of r.enemies)
    if (r.magic.marks.has(e.id)) pixels(g).gem(e.x, e.y - 22, 3, 4, R);
}
