import {
  surface,
  pixels,
  steel as S,
  ink as K,
  ramp,
  salt as W,
  brass as B,
  ruby as R,
  copper as C,
  iris as V,
  jade as J,
  type Ctx,
} from "./pixels.ts";
import { bell } from "./bellArt.ts";
const I = ramp("121e46 234076 3465a8 5f9dd7 97cef6 c8f4ff fffaff"),
  F = ramp("302043 652953 a94254 ca6243 ff9a45 ffd887 fff4d5"),
  M = ramp("311c39 502c45 734355 9b5d60 c08066 f5c195 ffe3bf");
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
  const { box, line, dot, oval, path, poly, star, gem, orb } = pixels(g);
  const ice = zone === 3,
    beat = (f * PI) / 4,
    foot = r(2 * sin(beat)),
    lift = r(2 * cos(beat)),
    bob = r(Math.abs(sin(beat))),
    flash = act === 1 ? "#ff2946" : W;
  const mirror = (fn: () => void) => {
    for (let h of [-1, 1]) {
      g.save();
      g.scale(h, 1);
      fn();
      g.restore();
    }
  };
  function eye(x: number, y: number) {
    box(x - 1, y - 1, 3, 4, K);
    dot(x, y - 1, flash);
    dot(x, y + 1, R[4]);
  }
  function ear(x: number, y: number, h: number, a: string[], tilt = -3) {
    poly(K, x - 4, y, x + tilt, y - h, x + 4, y);
    poly(a[5], x - 3, y, x + tilt, y - h + 3, x + 3, y);
    poly(a[2], x - 1, y, x + tilt, y - h + 6, x + 1, y);
  }
  function tail(a: string[], len: number) {
    const y = -9 - lift;
    poly(
      K,
      -5,
      -6,
      -13,
      -4,
      -len,
      y + 1,
      -len - 2,
      y - 6,
      -len + 4,
      y - 4,
      -10,
      -12,
      -4,
      -9,
    );
    poly(
      a[4],
      -7,
      -7,
      -14,
      -6,
      -len + 2,
      y + 1,
      -len,
      y - 4,
      -14,
      y - 2,
      -12,
      -10,
      -7,
      -9,
    );
    poly(a[6], -len + 3, y + 1, -len, y - 4, -len + 5, y - 2, -len + 7, y + 1);
  }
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
  function rack(x: number, y: number) {
    path(K, 4, x, y, x - 5, y - 5, x - 10, y - 7, x - 13, y - 14);
    path(B[5], 2, x, y, x - 5, y - 5, x - 10, y - 7, x - 13, y - 14);
    for (let h of [0, 5]) {
      path(K, 3, x - 4 - h, y - 5, x - 6 - h, y - 12, x - 5 - h, y - 17 + h);
      path(W, 1, x - 4 - h, y - 5, x - 6 - h, y - 12, x - 5 - h, y - 17 + h);
    }
    path(B[5], 2, x - 7, y - 8, x - 2, y - 11, x - 1, y - 15);
  }
  function dog(a: string[], fox = false) {
    legs(a);
    g.translate(0, -bob);
    tail(a, fox ? 23 : 18);
    if (fox)
      for (let i of [1, 2]) {
        g.save();
        g.translate(-1, 1);
        g.rotate(0.44 * i);
        tail(i === 1 ? V : I, 21);
        g.restore();
      }
    orb(-1, -9, 10, 6, a);
    poly(a[5], 1, -12, 8, -6, 6, -3, 3, -6, 1, -5);
    ear(4, -15, 9, a);
    ear(12, -15, 8, a, 1);
    poly(
      K,
      1,
      -14,
      12,
      -18,
      15,
      -13,
      19,
      -12,
      18,
      -9,
      11,
      -6,
      5,
      -7,
      0,
      -10,
      3,
      -11,
    );
    poly(
      a[4],
      2,
      -14,
      11,
      -17,
      15,
      -12,
      18,
      -11,
      12,
      -8,
      5,
      -8,
      2,
      -10,
      5,
      -11,
    );
    poly(a[6], 4, -10, 9, -9, 14, -12, 17, -11, 12, -7, 7, -7);
    box(16, -12, 3, 2, K);
    eye(11, -13);
    line(8, -16, 12, -14, a[2], 1);
    if (fox) {
      gem(6, -9, 2, 3, B);
      star(-14, -20 + lift, J[5]);
      star(-25, -12 - lift, W, 1);
    }
  }
  if (ice && elite) {
    if (k === 6) {
      g.save();
      g.scale(1.18, 1.2);
      dog(F, true);
      g.restore();
    } else if (k === 1) {
      legs(M, 10, 12);
      g.translate(0, -bob);
      orb(-4, -16, 16, 14, M);
      for (let i = -16; i < 5; i += 4)
        poly(M[3], i, -16, i + 6, -16, i + 2, -6 + sin(i) * 3);
      orb(10, -20, 12, 12, M);
      orb(1, -19, 7, 9, M);
      oval(2, -20, 4, 6, M[2]);
      path(K, 8, 16, -15, 18, -3, 25, -3, 26, -7);
      path(M[4], 5, 16, -15, 18, -3, 25, -3, 26, -7);
      path(K, 5, 10, -14, 14, -9, 21, -9, 25, -13, 26, -17);
      path(W, 3, 10, -14, 14, -9, 21, -9, 25, -13, 26, -17);
      poly(
        I[5],
        -13,
        -26,
        -6,
        -30,
        1,
        -28,
        6,
        -33,
        17,
        -30,
        21,
        -25,
        13,
        -26,
        9,
        -23,
        6,
        -26,
        -3,
        -24,
      );
      for (let i of [-10, -4, 5])
        poly(I[4], i - 4, -28, i, -38 + sin(i) * 4, i + 3, -29);
      path(M[2], 1, 17, -6, 20, -7);
      path(M[2], 1, 18, -4, 21, -5);
      path(M[5], 1, -14, -18, -12, -21, -10, -17, -8, -21);
      path(M[2], 1, -16, -11, -13, -14, -11, -11, -8, -15, -6, -11);
      path(W, 1, -12, -27, -7, -29, 0, -27);
      gem(12, -23, 4, 4, B);
      eye(15, -18);
      line(12, -21, 16, -19, M[1], 2);
    } else {
      legs(S, 9, 15);
      g.translate(0, -bob);
      orb(-2, -15, 13, 7, S);
      path(K, 12, 5, -16, 9, -28);
      path(S[4], 9, 5, -16, 9, -28);
      rack(6, -28);
      g.save();
      g.translate(21, 0);
      g.scale(-1, 1);
      rack(6, -28);
      g.restore();
      ear(5, -29, 7, S, -6);
      orb(12, -27, 8, 6, S);
      orb(18, -23, 5, 4, I);
      box(19, -25, 5, 3, K);
      eye(13, -28);
      path(B[5], 2, 1, -21, 7, -18, 14, -20);
      gem(10, -17, 3, 4, J);
      for (let i = -12; i < 2; i += 4) star(i, -15 + sin(i) * 2, W, 1);
    }
  } else if (!ice && elite) {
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
  } else if (ice) {
    switch (k) {
      case 0: {
        const y = act === 2 ? -6 : lift > 0 ? -lift : 0;
        g.translate(0, y);
        orb(-7, -5, 4, 4, I);
        orb(-1, -6, 7, 6, I);
        for (let i of [1, 6]) {
          let x = i - 5 + (i === 1 ? -3 : 1);
          line(i, -14, x, -24 + lift, K, 5);
          line(i, -14, x, -24 + lift, I[6], 3);
          line(i, -15, x, -23 + lift, R[5]);
        }
        orb(4, -12, 7, 6, I);
        eye(6, -13);
        box(10, -11, 2, 2, R[3]);
        oval(6, -8, 4, 2, W);
        box(-5, -2, 6, 2, I[6]);
        box(4, -2, 4, 2, I[5]);
        break;
      }
      case 1:
      case 5: {
        const moth = k === 1;
        g.translate(0, -12 + lift);
        mirror(() => {
          g.save();
          g.rotate(lift * 0.24);
          poly(K, 0, 1, 4, -6, 15, -11, 12, -2, 14, 1, 6, 4, 8, 9, 2, 6);
          poly(
            moth ? I[4] : S[2],
            1,
            0,
            4,
            -5,
            13,
            -9,
            11,
            -1,
            12,
            0,
            5,
            3,
            6,
            7,
            2,
            5,
          );
          if (moth) gem(7, -2, 3, 3, V);
          else path(S[4], 1, 2, -2, 11, -6, 6, 0);
          g.restore();
        });
        if (moth) {
          orb(0, 0, 3, 6, V);
          mirror(() => line(0, -4, 4, -10, J[5]));
          star(0, -1, W);
        } else {
          orb(0, 0, 6, 6, S);
          orb(4, -4, 5, 5, S);
          poly(B[4], 8, -4, 13, -1, 8, -1);
          eye(5, -5);
          path(I[6], 1, -4, -9, 0, -11, 4, -9);
        }
        break;
      }
      case 2:
        dog(I);
        break;
      case 3: {
        g.translate(0, -bob);
        poly(K, -7, -4, -16, -10, -15, -3, -9, 0);
        orb(0, -5, 11, 5, I);
        orb(6, -9, 7, 7, I);
        eye(8, -10);
        oval(11, -7, 4, 2, W);
        dot(12, -9, K, 2);
        oval(0, -2, 5, 2, I[3]);
        break;
      }
      case 4: {
        for (let i of [-1, 1]) {
          orb(i * 8, -7 + i * lift, 4, 5, I);
          box(i * 8 - 3, -6 + i * lift, 7, 3, S[2]);
        }
        g.translate(0, lift - 1);
        gem(0, -10, 7, 10, I);
        box(-5, -14, 11, 5, K);
        box(-3, -13, 7, 2, J[5]);
        poly(I[6], -4, -19, 1, -25, 3, -18);
        break;
      }
      case 6: {
        g.translate(0, -6 - lift);
        poly(I[5], -4, -1, -14, -7, -12, 0, -14, 6, -4, 3);
        poly(I[3], -4, -3, 0, -11, 5, -5);
        orb(1, 0, 9, 6, J);
        eye(6, -1);
        path(W, 1, 2, 3, 9, 1);
        break;
      }
      case 7:
        legs(S);
        g.translate(0, -bob);
        orb(-2, -9, 9, 7, I);
        orb(7, -11, 6, 6, S);
        orb(3, -14, 6, 6, B);
        oval(3, -14, 3, 3, M[2]);
        dot(3, -14, W, 2);
        eye(10, -11);
        break;
    }
  } else
    switch (k) {
      case 0:
      case 6: {
        const paper = k === 6;
        g.translate(0, -12 + lift);
        mirror(() => {
          poly(K, 1, -4, 9, -9 - lift, 16, -2 + lift, 12, 0, 9, 4, 3, 1);
          poly(
            paper ? W : C[3],
            2,
            -3,
            9,
            -7 - lift,
            14,
            -3 + lift,
            9,
            2,
            4,
            -1,
          );
          line(4, -2, 9, -5 - lift, B[5]);
          ear(4, -2, 8, paper ? F : C, 2);
        });
        orb(0, -1, 6, 6, paper ? F : C);
        mirror(() => {
          oval(3, -2, 2, 2, K);
          dot(3, -3, B[6]);
        });
        if (paper) poly(B[2], -2, 0, 2, 0, 0, 3);
        else mirror(() => poly(W, 1, 1, 3, 1, 2, 5));
        break;
      }
      case 1:
        path(R[4], 2, -5, -4, -14, -3, -17, -8, -14, -10);
        legs(M, 3, 5);
        orb(-1, -6, 8, 5, M);
        orb(4, -9, 5, 5, M);
        orb(1, -13, 4, 4, R);
        eye(6, -10);
        box(8, -9, 5, 2, B[4]);
        break;
      case 2:
        g.translate(0, -bob);
        poly(K, -9, 0, -5, -15, 4, -15, 9, 0);
        poly(V[3], -7, -1, -4, -14, 3, -14, 7, -1);
        line(0, -10, 0, -1, B[4], 2);
        gem(1, -6, 2, 2, B);
        box(-5, -17, 11, 10, B[5]);
        box(-4, -15, 9, 5, K);
        box(-2, -14, 2, 2, B[5]);
        box(3, -14, 2, 2, B[5]);
        poly(C[4], -3, -18, -5, -22, 0, -21, 2, -28 + lift, 5, -19, 2, -16);
        dot(-1, -20, W, 3);
        break;
      case 3:
        legs(S, 4);
        mirror(() => {
          poly(K, 3, -5, 10, -20, 15, -16, 12, -5, 10, -8, 7, -5);
          poly(S[3], 6, -9, 11, -18, 13, -15, 10, -10);
          ear(4, -14, 9, S, 3);
        });
        orb(0, -9, 7, 7, S);
        orb(2, -14, 7, 5, S);
        box(-3, -14, 11, 3, K);
        dot(-1, -14, R[4], 2);
        dot(6, -14, R[4], 2);
        break;
      case 4:
        mirror(() => {
          for (let h = 0; h < 3; h++) {
            let x = 8 + h * 3;
            path(K, 2, 2, -6, x, -12 + h * 3 + foot, x + 1, -1);
            dot(x, -12 + h * 3 + foot, B[4], 2);
          }
        });
        bell(g, 0, -10, 0, beat);
        box(-4, -7, 9, 4, K);
        dot(-3, -6, W, 2);
        dot(2, -6, W, 2);
        break;
      case 5:
        legs(S, 3);
        orb(0, -12, 8, 9, S);
        box(-4, -14, 12, 4, K);
        box(1, -13, 6, 1, B[5]);
        gem(6, -7, 6, 8, B);
        gem(6, -7, 3, 5, V);
        break;
      case 7: {
        const y = -14 - lift * 2;
        box(-6, -3, 14, 4, K);
        path(B[4], 2, 0, 0, -4, -5, 4, -7, -4, y + 4, 0, y);
        orb(0, y, 8, 6, B);
        gem(2, y, 4, 4, J);
        line(-6, y, -11, y - 5, C[3], 2);
        dot(-12, y - 7, B[5], 3);
        break;
      }
    }
}
