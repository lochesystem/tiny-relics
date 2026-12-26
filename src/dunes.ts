import {
  surface,
  pixels,
  ramp,
  ink,
  brass as B,
  jade as J,
  iris as I,
  copper as C,
  type Ctx,
} from "./pixels.ts";
import { imprints, duneDecor, lagoon, breeze } from "./sandArt.ts";
import { bearings, pools, water, type SandTrail } from "./sandTrail.ts";
const { cos, sin, round: R, floor: F } = Math;
const wood = ramp("47233c 693248 8f4143 b76243 d8874c f8b961 fde291");
const sand = ramp(
  "8f5163 b26468 c97966 db8968 e5996d efac78 f7be83 fdd48e ffe3a4",
);
export function* dunes() {
  const g = surface(1080, 1440),
    floor = g.canvas,
    { box, dot, line, path, oval, poly, star } = pixels(g);
  let seed = 3346;
  const rng = () =>
      (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
    n = (max: number) => F(rng() * max);
  const obstacles: { x: number; y: number; r: number }[] = [],
    things = new Map<number, HTMLCanvasElement>();
  // Long wind-carved ridges. Their colour breaks gently where the three shores join.
  for (let y = 0; y < 1440; y++) {
    if (y % 12 === 0) yield;
    let last = -1,
      start = 0;
    for (let x = 0; x <= 1080; x++) {
      const d =
        y +
        18 * sin(x * 0.019 + y * 0.015) +
        9 * cos(x * 0.037 - y * 0.029) +
        18 * cos(x * 0.011 - y * 0.017);
      const m =
        sin(d * 0.068) +
        0.4 * sin(x * 0.024 + y * 0.014) +
        0.27 * cos(d * 0.13);
      const v =
        x === 1080
          ? -2
          : m < -0.99
            ? 3
            : m < -0.6
              ? 4
              : m < 0.86
                ? 5
                : m < 1.18
                  ? 6
                  : 7;
      if (v !== last) {
        if (last >= 0) box(start, y, x - start, 1, sand[last]);
        last = v;
        start = x;
      }
    }
  }
  for (let i = 0; i < 5700; i++) {
    if (i % 300 === 0) yield;
    const x = n(1080),
      y = n(1440),
      w = n(13) + 2;
    for (let j = 0; j < w; j++)
      dot(
        x + j,
        y + sin(j * 0.15 + x) * 1.4,
        i % 3 ? "#ffdf963d" : "#b84a4840",
      );
    for (let j = 0; j < 4; j++)
      box(x + n(14), y + n(5), 1 + n(3), 1, j % 2 ? "#ffefb467" : "#bf625152");
  }
  function coral(c: Ctx, x: number, y: number, v: number, a: string[]) {
    const { path, line, dot } = pixels(c);
    for (let j = -2; j <= 2; j++) {
      const h = R(
          v * (0.5 + 0.23 * cos(j * 2.6 + x) + 0.12 * (2 - Math.abs(j))),
        ),
        u = x + R(j * v * 0.21);
      for (let k = 0; k < 3; k++) {
        const col = [a[1], a[3], a[4]][k],
          w = [5, 3, 1][k];
        path(col, w, x, y, x + j * 2, y - h * 0.36, u, y - h * 0.64, u, y - h);
        path(col, w, u, y - h * 0.75, u + 4, y - h * 0.87, u + 4, y - h - 3);
      }
      line(u - 1, y - h, u + 1, y - h, a[5]);
      dot(u + 4, y - h - 3, a[6]);
    }
  }
  // Drowned shelf at the boundary, with eroded strata, foam and tide pools.
  for (let x = 0; x < 1080; x++) {
    const top = R(47 + sin(0.03 * x) * 5 + 4 * cos(0.092 * x));
    box(x, 0, 1, top + 20, "#a4474755");
    for (let j = 0; j < 5; j++) box(x, top - j * 7, 1, 6, wood[2 + (j % 2)]);
    box(x, 0, 1, top - 32, J[2]);
    box(x, top - 33, 1, 2, J[4]);
    box(x, top + 1, 1, 4, sand[2]);
  }
  for (let y = 0; y < 1440; y++) {
    if (y % 12 === 0) yield;
    for (const d of [-1, 1]) {
      const w = R(15 + 5 * cos(y * 0.07) + 6 * sin(y * 0.037)),
        x = d < 0 ? 0 : 1080 - w;
      box(x, y, w, 1, wood[1]);
      box(d < 0 ? w - 4 : x, y, 4, 1, wood[3]);
      box(d < 0 ? w : x - 5, y, 5, 1, sand[2]);
    }
  }
  for (let i = 0; i < 92; i++) {
    if (i % 10 === 0) yield;
    const x = n(1080),
      y = n(1440);
    oval(x, y, 16 + n(24), 6 + n(8), "#b7564655");
    for (let j = 0; j < 12; j++) {
      const u = x + n(54) - 27,
        v = y + n(12) - 6,
        w = n(5) + 1;
      oval(u, v, w, 2, sand[2]);
      oval(u, v - 1, w - 1, 1, sand[5]);
      dot(u - 1, v - 2, sand[8]);
    }
  }
  for (let i = 0; i < 160; i++) {
    if (i % 10 === 0) yield;
    const x = n(1080),
      y = n(1440);
    if (i % 3 === 0) {
      for (let a = 0; a < 5; a++) {
        const b = a * 1.257;
        line(x, y, x + 6 * cos(b), y + 5 * sin(b), sand[2], 3);
        line(x, y - 1, x + 6 * cos(b), y - 1 + 5 * sin(b), C[4], 2);
      }
      star(x, y - 1, sand[8], 1);
    } else {
      oval(x, y, 5, 2, sand[2]);
      for (let j = -2; j <= 2; j++)
        line(
          x,
          y,
          x + 2 * j,
          y - 5 + Math.abs(j),
          i % 4 ? "#ffdda1" : "#f39681",
          2,
        );
      line(x - 1, y, x - 3, y - 4, sand[3]);
      line(x + 1, y, x + 2, y - 4, sand[4]);
      dot(x, y - 4, "#fff0c4");
    }
  }
  // Half-buried ship's compass. The broken ring is a navigable floor inlay.
  function compass(x: number, y: number) {
    const xy = (a: number, d: number) => [
      x + R(cos(a) * d),
      y + R(sin(a) * d * 0.72),
    ];
    for (let i = 0; i < 320; i++) {
      const a = (i * Math.PI) / 160;
      if (sin(a * 5 + 4) + cos(a * 7) < -0.87) continue;
      for (let j = 0; j < 7; j++) {
        const [u, v] = xy(a, 75 - j);
        box(
          u,
          v,
          2,
          2,
          [sand[2], sand[8], sand[5], sand[4], sand[3], sand[2], sand[7]][j],
        );
      }
      if (i % 5 === 0) {
        const [u, v] = xy(a, 66),
          [q, w] = xy(a, i % 20 === 0 ? 56 : 62);
        line(u, v, q, w, sand[2], 2);
        line(u, v - 1, q, w - 1, sand[8]);
      }
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        [u, v] = xy(a, i % 2 ? 37 : 55),
        [l, h] = xy(a + 0.39, 19),
        [q, w] = xy(a - 0.39, 19);
      poly("#b960526e", x, y, u, v, l, h);
      poly("#fff2bb75", x, y, u, v, q, w);
      line(l, h, u, v, sand[3]);
      line(u, v, q, w, sand[7]);
    }
    oval(x, y, 13, 10, sand[3]);
    oval(x, y - 1, 12, 9, sand[7]);
    oval(x, y - 1, 9, 7, sand[4]);
    star(x, y - 2, sand[8], 5);
  }
  for (const [u, v] of bearings) compass(u, v);
  for (let i = 0; i < 6; i++) {
    const [x, y] = [[163, 392], [861, 324], [579, 651], ...pools][i];
    if (i < 3) {
      // Fossil spines with paired ribs, the sand filling the lowest vertebrae.
      for (let j = 0; j < 11; j++) {
        const a = x + j * 9 - 45,
          h = y + R(7 * sin(j * 0.42));
        for (let s of [-1, 1]) {
          const b = h + s * (7 + R(11 * sin(j * 0.32)));
          path(sand[2], 4, a, h, a - 3, b, a, b + 3 * s, a + 2, b + 4 * s);
          path(
            sand[7],
            3,
            a,
            h - 1,
            a - 3,
            b - 1,
            a,
            b + 3 * s - 1,
            a + 2,
            b + 4 * s - 1,
          );
        }
        oval(a, h, 5, 3, sand[3]);
        oval(a, h - 1, 4, 3, sand[8]);
      }
      poly(
        sand[2],
        x - 40,
        y - 6,
        x - 56,
        y - 14,
        x - 73,
        y,
        x - 56,
        y + 15,
        x - 40,
        y + 7,
      );
      poly(
        sand[8],
        x - 40,
        y - 7,
        x - 56,
        y - 15,
        x - 73,
        y - 1,
        x - 56,
        y + 12,
        x - 40,
        y + 5,
      );
      for (let d of [-6, 6]) oval(x - 54, y + d, 4, 3, sand[2]);
    } else {
      for (let j = -30; j <= 30; j++) {
        let w = R(Math.sqrt(900 - j * j) * 1.8 + cos(j * 0.25) * 4),
          u = x + R(sin(j * 0.18) * 6);
        box(u - w, y + j, w * 2, 1, sand[3]);
        if (w > 9) box(u - w + 5, y + j - 3, w * 2 - 9, 1, sand[7]);
        if (w > 18) {
          box(u - w + 11, y + j - 4, w * 2 - 20, 1, "#70bfb0");
          box(
            u - w + 13,
            y + j - 6,
            w * 2 - 27,
            1,
            j < -15 ? "#418798" : "#4ba5a1",
          );
        }
      }
      for (let j = 0; j < 21; j++)
        box(x + n(56) - 28, y + n(34) - 17, n(9) + 1, 1, J[5]);
    }
  }
  for (const [x, y] of pools) lagoon(g, x, y);
  const decor = duneDecor();
  const flags: { x: number; y: number }[] = [];
  function prop(x: number, y: number, k: number) {
    const a = surface(112, 96);
    a.translate(56, 85);
    const { path, box, oval, line, dot, poly, gem, orb } = pixels(a);
    const v = k === 0 ? 17 : k === 1 ? 11 : 8;
    obstacles.push({ x, y, r: v });
    things.set(x + y * 1080, a.canvas);
    for (let i = 0; i < 3; i++)
      oval(
        i * 3,
        0,
        v * 1.65 - i * 3,
        v * 0.52 - i * 1.3,
        ["#8e425028", "#75324c44", "#57274866"][i],
      );
    if (k === 0) {
      const sail = x === 444 ? wood : x % 2 ? J : I;
      // Broken hull, raised stern, slack rigging and patched lateen sail.
      path(ink, 4, -28, -20, -38, -47);
      path(wood[4], 2, -28, -20, -38, -47);
      path(ink, 6, -4, -10, 7, -75);
      path(wood[3], 4, -4, -10, 7, -75);
      line(-6, -10, 5, -75, wood[5]);
      flags.push({ x: x + 7, y: y - 75 });
      for (let j = 0; j < 3; j++)
        path(
          wood[1],
          1,
          6 - j,
          -67 + j * 8,
          -17,
          -39 + j * 5,
          -34,
          -36 + j * 4,
        );
      poly(ink, 8, -66, 10, -57, 31, -36, 35, -32, 6, -26, 1, -26);
      poly(sail[3], 9, -62, 30, -34, 3, -28);
      poly("#fff1b9", 10, -60, 16, -46, 29, -35, 17, -36, 16, -32, 6, -30);
      poly(sail[4], 8, -45, 18, -44, 22, -40, 7, -41);
      box(13, -39, 4, 5, "#bd6756");
      box(14, -39, 2, 4, "#ffcf88");
      if (x !== 444) {
        line(12, -52, 10, -35, sail[2], 2);
        gem(14, -41, 4, 5, sail);
      }
      path(wood[0], 4, -19, -57, 18, -67);
      path(wood[4], 2, -19, -58, 18, -68);
      for (let j = 0; j < 6; j++) {
        const xx = -31 + j * 6;
        path(wood[0], 3, xx, -23, xx + 2, -34 - (j % 3) * 3);
        line(xx, -24, xx + 2, -33 - (j % 3) * 3, wood[4]);
      }
      poly(
        ink,
        -45,
        -39,
        -31,
        -28,
        -9,
        -19,
        19,
        -16,
        44,
        -29,
        38,
        -15,
        27,
        -2,
        10,
        1,
        -20,
        -2,
        -36,
        -14,
      );
      for (let j = 0; j < 4; j++) {
        const yy = -28 + 5 * j;
        path(
          wood[1],
          5,
          -38 + j * 4,
          yy - 3,
          -20,
          yy + 7,
          0,
          yy + 10,
          20,
          yy + 10,
          39 - j * 3,
          yy + 4,
        );
        path(
          wood[3 + (j % 2)],
          3,
          -38 + j * 4,
          yy - 4,
          -20,
          yy + 6,
          0,
          yy + 9,
          20,
          yy + 9,
          39 - j * 3,
          yy + 3,
        );
      }
      path(ink, 5, -44, -37, -28, -26, -5, -18, 20, -16, 42, -27);
      path(wood[5], 2, -44, -38, -28, -27, -5, -19, 20, -17, 42, -28);
      for (let j = -2; j <= 2; j++) {
        let yy = -10 - Math.max(0, -j * 3);
        orb(j * 11, yy, 4, 4, B);
        oval(j * 11, yy, 2, 2, J[1]);
        dot(j * 11 - 1, yy - 1, J[3]);
      }
      gem(38, -25, 4, 5, J);
      coral(a, -30, 1, 14, C);
    } else if (k === 1) {
      for (let i = 0; i < 4; i++) {
        const xx = i * 7 - 11,
          h = [21, 41, 28, 13][i],
          u = xx + i * 5 - 7;
        poly(J[0], xx - 6, -2, u - 5, -h + 7, u, -h, u + 6, -h + 9, xx + 6, 0);
        poly(
          J[3],
          xx - 5,
          -3,
          u - 4,
          -h + 7,
          u,
          -h + 2,
          u + 4,
          -h + 8,
          xx + 4,
          -2,
        );
        poly(J[4], u, -h + 3, u + 4, -h + 8, xx + 2, -7);
        line(u, -h + 2, u - 4, -h + 7, J[6]);
        line(u - 4, -h + 7, xx - 4, -6, J[5]);
        dot(u, -h + 6, J[6], 2);
      }
      coral(a, 9, 1, 14, I);
    } else if (k === 2 || k === 3) {
      for (let j = 0; j < 6; j++) {
        const u = j * 4 - 11;
        poly(J[1], 0, 0, u * 1.5, -10 - n(8), u, -6, u + 2, -1);
        line(0, 0, u, -10, J[3]);
      }
      coral(a, 0, -1, 18 + n(10), k === 2 ? C : I);
    } else {
      // Old mooring bollard with a little glass float.
      for (let j = 0; j < 2; j++) {
        let u = j * 12 - 7,
          h = j ? 17 : 31;
        box(u - 4, -h, 9, h, wood[0]);
        box(u - 3, -h, 6, h - 2, wood[3]);
        box(u - 3, -h, 2, h - 4, wood[5]);
        oval(u, -h, 4, 2, wood[1]);
        oval(u, -h - 1, 3, 1, wood[5]);
        for (let i = 0; i < 3; i++) box(u - 5, -h + 4 + i * 3, 11, 2, B[4]);
      }
      path(wood[0], 2, -20, -8, -6, -23, 6, -11, 13, -12, 17, -7);
      orb(-17, -7, 6, 6, C);
      box(-21, -8, 9, 2, "#ffebc6");
    }
    for (let j = 0; j < 8; j++) {
      let u = n(2 * v + 10) - v - 5,
        h = n(4);
      box(u, h, n(9) + 3, 2, sand[4]);
      dot(u, h, sand[7]);
    }
    const reach = decor.detail(a, x, y, k);
    const w = v + 3;
    poly(
      "#80354938",
      x - w,
      y - 1,
      x + w,
      y - 1,
      x + w + reach,
      y + reach * 0.51,
      x + reach - w * 0.66,
      y + reach * 0.62,
    );
    if (reach >= 28)
      line(x + 4, y, x + reach + 8, y + reach * 0.58, "#8d405031", 3);
  }
  prop(444, 194, 0);
  prop(626, 171, 1);
  prop(676, 274, 4);
  prop(466, 318, 2);
  prop(393, 260, 3);
  for (let j = 0; j < 8; j++) prop(118 + j * 124, 1420, n(5));
  for (let i = 0; i < 750; i++) {
    if (i % 4 === 0) yield;
    const x = 60 + n(960),
      y = 106 + n(1250),
      k =
        n(8) < (y > 960 ? 4 : 1)
          ? 1
          : y > 463 && y < 960 && n(5) < 2
            ? 0
            : 2 + n(3);
    if (
      Math.hypot(x - 540, y - 240) < 164 ||
      Math.hypot(x - 284, y - 779) < 100 ||
      Math.hypot(x - 834, y - 1174) < 100 ||
      obstacles.some(
        (b) => Math.hypot(x - b.x, y - b.y) < (k === 0 ? 137 : 94) + b.r,
      )
    )
      continue;
    prop(x, y, k);
  }
  function drawFront(ctx: Ctx, x: number, y: number, t = 0) {
    const b = things.get(x + 1080 * y);
    if (b) ctx.drawImage(b, x - 56, y - 85);
    decor.overlay(ctx, x, y, t);
  }
  function draw(
    ctx: Ctx,
    x: number,
    y: number,
    w: number,
    h: number,
    t: number,
    detailed = true,
  ) {
    const { box, star } = pixels(ctx);
    for (const f of flags)
      if (f.x >= x - 22 && f.x < x + w && f.y >= y - 12 && f.y < y + h)
        for (let i = 0; i < 19; i++) {
          const v = f.y + R(sin(i * 0.43 - t * 5) * 1.4),
            u = f.x + i;
          box(u, v, 1, 9 - F(i * 0.4), C[1]);
          box(u, v + 1, 1, 7 - F(i * 0.38), C[3]);
          if (i < 10) box(u, v + 4, 1, 1, B[5]);
        }
    if (detailed)
      for (let i = 0; i < 54; i++) {
        const u = x + ((((i * 193 + t * (12 + (i % 10)) - x) % w) + w) % w),
          v = y + ((((i * 571 + 5 * sin(t + i * 4) - y) % h) + h) % h);
        if (i % 5 === 0 && cos(i + t * 2) > 0.6) star(u, v, "#fffad8", 1);
        else box(u, v, 1 + (i % 7), 1, "#fff3bc72");
      }
  }
  function drawGround(
    c: Ctx,
    l: number,
    top: number,
    w: number,
    h: number,
    t: number,
    feet?: { x: number; y: number },
    tracks?: SandTrail,
    detailed = true,
  ) {
    imprints(c, t, tracks, detailed);
    breeze(c, l, top, w, h, t, feet, detailed);
  }
  return { floor, obstacles, drawFront, draw, drawGround };
}
