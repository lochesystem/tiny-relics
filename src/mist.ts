import { glacierMob } from "./glacierMobs.ts";
import { belfryMob } from "./belfryMobs.ts";
import {
  surface,
  pixels,
  steel as S,
  ink as K,
  salt as W,
  brass as B,
  ruby as R,
  copper as C,
  iris as V,
  type Ctx,
} from "./pixels.ts";
import { bell } from "./bellArt.ts";
const { cos, sin, PI, round: r } = Math;
const cache = new Map<number, HTMLCanvasElement>();
export function mist(
  g: Ctx,
  zone: number,
  k: number,
  elite: boolean,
  t: number,
  charge = 0,
) {
  const f = Math.floor(t * 11) % 8,
    stance = charge > 0.38 ? 1 : charge > 0 ? 2 : 0,
    id = zone * 1000 + (elite ? 500 : 0) + k * 32 + stance * 8 + f;
  let c = cache.get(id);
  if (!c) {
    const p = surface(64);
    p.translate(32, 54);
    paint(p, zone, k, elite, f, stance);
    c = p.canvas;
    cache.set(id, c);
  }
  g.drawImage(c, -32, -54);
}
function paint(
  g: Ctx,
  zone: number,
  k: number,
  elite: boolean,
  f: number,
  act: number,
) {
  g.imageSmoothingEnabled = false;
  const { box, line, dot, path, poly, gem, orb } = pixels(g);
  const beat = (f * PI) / 4,
    foot = r(2 * sin(beat)),
    lift = r(2 * cos(beat)),
    bob = r(Math.abs(sin(beat)));
  function legs(a: string[], d = 6, h = 8) {
    for (let i of [-1, 1])
      for (let z of [-1, 1]) {
        let x = i * d + z * 2,
          u = x + i * z * foot,
          y = -1 - (z * i * lift > 0 ? 1 : 0);
        line(x, -h, u, y - 1, K, 4);
        line(x, -h, u, y - 1, a[z === 1 ? 4 : 2], 2);
        box(u - 2, y, 6, 2, K);
        box(u - 1, y, 4, 1, a[3]);
      }
  }
  if (zone === 3) glacierMob(g, k, elite, f, act);
  else if (elite) {
    if (k === 6) {
      for (let z of [-1, 1]) {
        g.save();
        g.scale(z, 1);
        for (let i = 0; i < 4; i++) {
          let x = 11 + i * 4,
            h = -21 + i * 4 + z * foot;
          path(K, 4, 4, -10, x, h, x + 3, 0 - (i % 2) * 4);
          path(C[4], 2, 4, -10, x, h, x + 3, -3);
          dot(x, h, B[5], 2);
          line(x, h, x + 2, h + 4, W);
        }
        g.restore();
      }
      orb(0, -20 - lift, 13, 14, C);
      gem(0, -24 - lift, 6, 8, R);
      path(R[2], 2, -9, -18, -7, -23, -9, -29);
      path(R[2], 2, 9, -18, 7, -23, 9, -29);
      orb(0, -10, 11, 7, S);
      for (let x of [-7, -3, 3, 7]) {
        dot(x - 1, -12, K, 4);
        dot(x, -11, 3 === Math.abs(x) ? R[5] : B[5], 2);
        dot(x, -12, W);
      }
      for (let z of [-1, 1]) poly(W, z * 7, -7, z * 3, -6, z * 5, -1);
    } else {
      legs(S, 5, 11);
      g.translate(0, -bob);
      const guard = k === 5;
      poly(K, -13, -25, 9, -25, 15, -4, 5, -7, 0, -3, -6, -7, -16, -4);
      poly(
        guard ? R[3] : V[3],
        -12,
        -24,
        8,
        -24,
        12,
        -7,
        5,
        -9,
        1,
        -5,
        -8,
        -10,
        -14,
        -6,
      );
      orb(0, -16, 10, 10, S);
      gem(1, -15, 5, 6, B);
      for (let z of [-1, 1]) {
        orb(z * 11, -18, 6, 6, B);
        orb(z * 12, -11, 4, 4, S);
      }
      if (guard) {
        orb(0, -28, 10, 10, S);
        path(R[3], 5, 0, -38, -6, -43, -15, -42, -19, -36 + lift);
        path(R[5], 2, 0, -39, -6, -44, -15, -43);
        path(B[3], 3, -8, -32, -4, -33, -1, -31, 8, -32);
        path(B[5], 1, -8, -33, -2, -32, 7, -33);
        line(-1, -35, -1, -23, B[4], 2);
        for (let i = 0; i < 3; i++) box(i * 2 + 2, -25, 1, 3, K);
        box(-5, -30, 15, 5, K);
        box(0, -29, 9, 1, B[5]);
        let x = 20 + foot * 2;
        path(K, 3, 11, -13, 19, -30, x, -9 + lift);
        path(B[4], 1, 11, -13, 19, -30, x, -9 + lift);
        gem(x, -9 + lift, 5, 8, B);
        gem(x, -9 + lift, 2, 3, V);
      } else {
        g.save();
        g.translate(1, -28);
        g.scale(1.35, 1.35);
        bell(g, 0, 0, 5, beat);
        g.restore();
        for (let z of [-1, 1]) bell(g, z * 19, -17 + z * lift, 0, beat);
      }
    }
  } else belfryMob(g, k, f, act);
}
