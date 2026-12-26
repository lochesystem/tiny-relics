import {
  surface,
  pixels,
  ramp,
  ink,
  brass as B,
  copper as C,
  steel as S,
  jade as J,
  type Ctx,
} from "./pixels.ts";
import { bell } from "./bellArt.ts";
const { cos, sin, round: R, floor: F, PI } = Math;
const ice = ramp(
  "17204b 233368 284881 325e95 3d70ad 578cc4 75b4dc 9fdcf2 cbf5ff f5ffff",
);
const tile = ramp(
  "26182f 382442 492d4b 5d3750 724456 874e56 a86351 d38755 f6af68 ffe5a2",
);
export function* heights(blue: boolean) {
  let g = surface(1080, 1440),
    floor = g.canvas,
    { box, line, poly, path, oval, dot, star, gem } = pixels(g);
  let seed = blue ? 979 : 731,
    n = (m: number) =>
      F(
        ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) * m) /
          4294967296,
      );
  const P = blue ? ice : tile,
    stamps = new Map<number, HTMLCanvasElement>(),
    obstacles: { x: number; y: number; r: number }[] = [],
    lights: number[][] = [];
  box(0, 0, 1080, 1440, P[2]);
  if (blue) {
    for (let y = 0; y < 1440; y += 2) {
      if (y % 16 === 0) yield;
      // Batch adjacent ice pixels of the same colour into one draw call.
      let start = 0,
        color = 2;
      for (let x = 0; x < 1080; x += 3) {
        let k =
          sin(y * 0.025 + sin(x * 0.024)) +
          cos(x * 0.016 - y * 0.03) +
          sin(x * 0.004 + y * 0.038);
        const next = k > 1.6 ? 5 : k > 0 ? 4 : k > -2 ? 3 : 2;
        if (next !== color) {
          if (x > start) box(start, y, x - start, 2, P[color]);
          start = x;
          color = next;
        }
      }
      box(start, y, 1080 - start, 2, P[color]);
    }
    // Shadows of whales embedded below the plates.
    for (let [x, y] of [
      [457, 154],
      [789, 855],
      [312, 555],
      [682, 1230],
    ]) {
      g.save();
      g.translate(x, y);
      g.globalAlpha = 0.55;
      poly(
        P[1],
        -84,
        13,
        -60,
        6,
        -42,
        -10,
        -20,
        -17,
        10,
        -18,
        24,
        -14,
        33,
        -6,
        35,
        6,
        16,
        10,
        -19,
        7,
        -55,
        11,
        -60,
        18,
        -78,
        22,
        -72,
        15,
      );
      poly(P[1], 0, 0, -17, 20, -32, 23, -15, 6);
      path(P[5], 2, -66, 10, -33, -2, 6, -5, 19, -2);
      for (let i = 0; i < 7; i++) {
        let d = -35 + i * 5;
        path(P[5], 1, d, 4, d + 3, -6, d + 6, -11);
      }
      oval(19, -4, 3, 2, P[5]);
      g.restore();
    }
    for (let i = 0; i < 400; i++) {
      if (i % 20 === 0) yield;
      let x = n(1080),
        y = n(1440),
        a = n(6);
      for (let h = 0; h < 5; h++) {
        let u = x + cos(a) * (7 + n(23)),
          v = y + sin(a) * (5 + n(13));
        line(x, y + 1, u, v + 1, P[5]);
        line(x, y, u, v, P[2]);
        if (!h) line(x, y, u + 5, v - 7, P[5]);
        x = u;
        y = v;
        a += n(4) - 1.5;
      }
    }
    for (let i = 0; i < 175; i++) {
      if (i % 10 === 0) yield;
      let x = n(1080),
        y = n(1440);
      for (let k = 0; k < 8; k++) {
        let u = x + n(50),
          v = y + n(21);
        oval(u, v, 8 + n(25), 3 + n(7), P[6]);
        oval(u, v - 2, 8 + n(23), 3 + n(6), P[7]);
      }
      for (let j = 0; j < 20; j++)
        box(x + n(80) - 14, y + n(30) - 6, 2 + n(4), 2, P[7]);
    }
    for (let i = 0; i < 1400; i++) {
      let x = n(1080),
        y = n(1440);
      line(x, y, x + 2 + n(20), y - 1, P[n(2) + 5]);
    }
  } else {
    for (let y = 0; y < 1440; y += 15)
      for (let x = -40 + (y % 2) * 19; x < 1080; x += 38) {
        if (x < 0 && y % 90 === 0) yield;
        let u = x + 1,
          l = y + 1;
        box(u, l, 37, 14, P[n(2) + 3]);
        box(u, l, 35, 1, P[5]);
        box(u, l, 1, 11, P[5]);
        box(u + 2, l + 12, 34, 2, P[2]);
        if (n(7) === 0)
          path(P[2], 1, u + 13, l, u + 10, l + 4, u + 12, l + 6, u + 6, l + 11);
        for (let k = 0; k < 4; k++)
          box(u + n(28), l + 2 + n(9), n(6) + 1, 1, P[n(3) + 3]);
      }
    for (let x of [53, 257, 822, 1026])
      for (let y = 0; y < 1440; y += 18) {
        box(x - 9, y, 18, 18, P[1]);
        box(x - 7, y, 14, 17, P[5]);
        box(x - 5, y, 9, 17, P[3]);
        box(x - 1, y, 2, 17, P[6]);
        dot(x - 6, y + 3, P[7], 2);
      }
    for (let y of [78, 410, 736, 1070, 1380]) {
      box(0, y, 1080, 20, P[1]);
      for (let x = 0; x < 1080; x += 28) {
        box(x, y + 1, 27, 17, P[4]);
        box(x + 2, y + 2, 23, 14, P[2]);
        line(x + 3, y + 9, x + 23, y + 9, B[2], 2);
        gem(x + 13, y + 9, 3, 5, B);
      }
    }
    // Lower roofs viewed from the walkway.
    for (let x of [-27, 1011])
      for (let y = 0; y < 1440; y += 84) {
        box(x, y, 96, 84, ink);
        for (let l = 0; l < 9; l++)
          for (let h = 0; h < 7; h++) {
            let a = x + h * 14 - (l % 2) * 6,
              b = y + 74 - l * 8;
            box(a, b, 13, 10, S[1]);
            box(a + 1, b, 11, 8, S[2]);
            box(a + 1, b + 7, 11, 1, S[3]);
            dot(a + 2, b + 7, P[6], 2);
          }
        box(x, y, 96, 4, P[7]);
      }
    for (let j = 0; j < 120; j++) {
      let x = n(1080),
        y = n(1440);
      for (let h = 0; h < 13; h++)
        box(x + n(40), y + n(16), 2 + n(3), 2, P[n(4) + 4]);
    }
  }
  for (let [x, y, d] of [
    [540, 240, 80],
    [291, 611, 62],
    [843, 516, 49],
    [580, 863, 98],
    [233, 1157, 55],
    [823, 1240, 78],
  ]) {
    g.save();
    g.translate(x, y);
    oval(0, 0, d, R(0.72 * d), P[2]);
    oval(0, 0, d - 2, R(0.72 * d) - 2, P[3]);
    for (let k = 0; k < 360; k++) {
      const a = (PI * k) / 180;
      for (let h of [d - 4, d - 15, d * 0.58]) {
        let rad = h + (h === d - 4 && k % 5 === 0 ? -6 : 0);
        line(
          cos(a) * h,
          sin(a) * h * 0.72,
          cos(a) * rad,
          sin(a) * rad * 0.72,
          k % 30 === 0 ? P[8] : P[5],
          k % 30 === 0 ? 3 : 1,
        );
      }
    }
    if (blue) {
      for (let h = 0; h < 6; h++) {
        g.save();
        g.scale(1, 0.72);
        g.rotate((h * PI) / 3);
        poly(P[5], 0, -5, d * 0.61, 0, 0, 5);
        path(P[6], 2, 0, 0, d * 0.57, 0);
        for (let k of [-1, 1])
          line(d * 0.28, 0, d * 0.46, k * d * 0.15, P[6], 2);
        g.restore();
      }
      gem(0, 0, 6, 7, J);
    } else {
      for (let k = 0; k < 12; k++) {
        let a = (k * PI) / 6;
        let u = R(cos(a) * (d - 10)),
          w = R(sin(a) * (d - 10) * 0.72);
        box(u - 1, w - 2, 3, 5, B[3]);
        if (k % 3 === 0) gem(u, w, 4, 5, B);
      }
      for (let a of [-0.82, 3.5]) {
        line(0, 0, cos(a) * d * 0.63, sin(a) * d * 0.46, P[1], 6);
        line(0, 0, cos(a) * d * 0.63, sin(a) * d * 0.46, B[3], 3);
      }
      gem(0, 0, 7, 7, C);
    }
    g.restore();
  }
  function obstacle(x: number, y: number, type: number) {
    const m = surface(96, 108),
      { box, dot, oval, poly, path, line, star, gem } = pixels(m);
    m.translate(48, 96);
    oval(2, 1, 20, 6, "#130d3655");
    if (blue) {
      if (type === 2) {
        // The last crossing, trapped against a pressure ridge.
        line(-32, -13, -14, -64, P[1], 2);
        line(-14, -64, 31, -13, P[1], 2);
        line(2, -6, -17, -76, ink, 5);
        line(1, -7, -18, -76, B[3], 2);
        poly(
          ink,
          -32,
          -59,
          10,
          -66,
          19,
          -33,
          -2,
          -27,
          -13,
          -33,
          -21,
          -26,
          -24,
          -37,
          -30,
          -35,
        );
        poly(
          P[7],
          -31,
          -58,
          9,
          -64,
          16,
          -34,
          9,
          -33,
          9,
          -39,
          5,
          -35,
          0,
          -30,
          -11,
          -33,
          -20,
          -30,
          -23,
          -41,
          -27,
          -37,
        );
        poly(P[5], -18, -59, 8, -64, 10, -59, 0, -56, 4, -34, -12, -33);
        line(-35, -59, 14, -67, ink, 3);
        line(-35, -60, 14, -68, P[8], 2);
        poly(
          C[4],
          -18,
          -77,
          -5,
          -81,
          6,
          -81,
          1,
          -78,
          13,
          -75,
          0,
          -75,
          -16,
          -69,
        );
        gem(-7, -45, 6, 9, B);
        poly(
          ink,
          -44,
          -32,
          -32,
          -30,
          -28,
          -19,
          24,
          -22,
          34,
          -36,
          44,
          -39,
          39,
          -22,
          25,
          -3,
          -23,
          0,
          -38,
          -16,
        );
        poly(
          "#644255",
          -39,
          -28,
          -31,
          -24,
          -29,
          -15,
          27,
          -20,
          40,
          -34,
          34,
          -19,
          22,
          -5,
          -21,
          -3,
          -34,
          -15,
        );
        path(B[3], 2, -39, -25, -29, -15, 26, -19, 38, -31);
        path(P[8], 3, -42, -32, -32, -29, -28, -19, 24, -23, 34, -36, 43, -39);
        for (let i = -23; i < 30; i += 10) {
          oval(i, -10 - R(i / 10), 3, 3, ink);
          oval(i, -10 - R(i / 10), 2, 2, P[5]);
        }
        for (let i = -35; i <= 35; i += 10) {
          let v = i % 3 ? -11 : -23;
          poly(P[6], i - 6, 1, i - 4, -4, i + 3, v, i + 9, -6, i + 6, 2);
          line(i - 5, -3, i + 3, v, P[9], 2);
        }
      } else if (type === 0) {
        box(-4, -26, 9, 28, ink);
        box(-2, -20, 4, 20, B[2]);
        for (let h = 0; h < 4; h++) {
          let u = 23 - h * 4,
            z = -11 - h * 13;
          poly(
            P[0],
            -u,
            z,
            -u + 6,
            z - 7,
            -u + 3,
            z - 7,
            0,
            z - 25,
            u - 4,
            z - 8,
            u - 7,
            z - 8,
            u,
            z,
            u - 6,
            z - 1,
            u - 4,
            z + 4,
            6,
            z,
            0,
            z + 6,
            -9,
            z + 1,
            -u + 4,
            z + 4,
          );
          poly(
            "#17577c",
            -u + 2,
            z - 1,
            0,
            z - 23,
            u - 2,
            z - 1,
            5,
            z - 4,
            0,
            z + 3,
            -6,
            z - 4,
          );
          poly(
            P[6],
            -u + 3,
            z - 4,
            0,
            z - 24,
            u - 2,
            z - 4,
            7,
            z - 6,
            3,
            z - 3,
            -5,
            z - 6,
            -11,
            z - 3,
          );
          poly(
            P[9],
            -u + 5,
            z - 7,
            0,
            z - 24,
            u - 3,
            z - 7,
            5,
            z - 11,
            -3,
            z - 7,
            -8,
            z - 9,
          );
          for (let i = 0; i < 5; i++) dot(n(2 * u) - u, z - n(8), P[8], 2);
        }
      } else {
        for (let [u, z, h, l] of [
          [-12, 0, 28, -11],
          [2, 0, 49, 3],
          [12, 3, 22, 7],
          [-4, 5, 18, 1],
        ]) {
          poly(
            P[1],
            u - 8,
            z,
            u - 8 + l,
            z - h + 9,
            u + l,
            z - h,
            u + 7 + l,
            z - h + 8,
            u + 7,
            z,
            u,
            z + 3,
          );
          poly(
            P[5],
            u - 7,
            z - 1,
            u - 7 + l,
            z - h + 9,
            u + l,
            z - h + 2,
            u + 5 + l,
            z - h + 9,
            u + 6,
            z,
          );
          poly(
            "#89f3ff",
            u - 7,
            z - 1,
            u - 7 + l,
            z - h + 9,
            u + l,
            z - h + 2,
            u,
            z - 3,
          );
          path(
            P[9],
            2,
            u - 5,
            z - 6,
            u - 6 + l,
            z - h + 9,
            u + l,
            z - h + 2,
            u + 5 + l,
            z - h + 9,
          );
          star(u + l, z - h + 7, P[9]);
        }
        lights.push([x, y - 21]);
      }
      oval(-6, 0, 11, 3, P[7]);
      box(-11, -3, 10, 2, P[9]);
    } else {
      for (let [u, z, w, h, k] of [
        [-15, -6, 31, 9, 1],
        [-14, -10, 29, 9, 3],
        [-10, -38, 21, 31, 1],
        [-8, -38, 17, 28, 4],
        [-5, -38, 11, 26, 2],
        [-13, -43, 27, 8, 1],
        [-12, -42, 25, 4, 6],
      ]) {
        box(u, z, w, h, P[k]);
        box(u, z, w, 1, P[k + 2]);
      }
      if (!type) {
        box(-13, -69, 27, 31, ink);
        box(-11, -68, 23, 28, P[6]);
        box(-9, -66, 19, 26, P[1]);
        bell(m, 0, -53, 5);
        for (let h = -12; h < 12; h += 6) box(h, -70, 4, 3, B[5]);
        poly(ink, -18, -68, 0, -93, 18, -68);
        poly(S[2], -15, -69, 0, -90, 15, -69);
        poly(S[3], -14, -70, 0, -89, -2, -70);
        path(B[4], 2, -17, -69, 0, -92, 17, -69);
        gem(0, -91, 3, 5, B);
      } else {
        for (let k = -1; k <= 1; k++) {
          let u = k * 9,
            z = k === 0 ? -68 : -59;
          box(u - 4, z, 9, -z - 43, ink);
          box(u - 3, z + 1, 7, -z - 44, B[4]);
          box(u - 2, z + 2, 4, -z - 45, B[5]);
          box(u - 2, z + 2, 3, 6, B[6]);
          poly(
            C[4],
            u - 4,
            z,
            u - 3,
            z - 6,
            u + 2,
            z - 14,
            u + 2,
            z - 7,
            u + 4,
            z - 4,
            u + 3,
            z,
          );
          oval(u, z - 3, 2, 4, B[6]);
        }
        lights.push([x, y - 61]);
      }
      gem(0, -22, 4, 7, type ? C : J);
    }
    obstacles.push({ x, y, r: 15 });
    stamps.set(y * 1080 + x, m.canvas);
  }
  for (let x of [99, 239, 396, 675, 844, 972])
    for (let y = 174; y < 1430; y += 170) {
      yield;
      let u = x + n(30) - 15,
        k = y + n(34) - 17;
      if (y === 174 || n(5))
        obstacle(
          u,
          k,
          blue && ((x === 239 && y === 514) || (x === 844 && y === 1024))
            ? 2
            : n(2),
        );
    }
  for (let [x, y, k] of [
    [428, 292, 0],
    [644, 313, 1],
    [535, 125, blue ? 2 : 0],
    [385, 189, 1],
    [698, 210, 0],
  ])
    if (obstacles.every((p) => Math.hypot(p.x - x, p.y - y) > 36))
      obstacle(x, y, k);
  // Metal inlays, lamplight, and faint reflections on the ice.
  for (let { x, y } of obstacles) {
    g.save();
    g.translate(x, y);
    if (blue) {
      g.globalAlpha = 0.17;
      g.scale(1, -0.55);
      g.drawImage(stamps.get(y * 1080 + x)!, -48, -96);
      g.globalAlpha = 0.65;
      for (let n0 = 0; n0 < 12; n0++)
        box(n(42) - 21, n(38), n(11) + 3, 1, P[n(3) + 4]);
    } else {
      poly("#1a12333d", -13, 1, -61, 39, -36, 42, 14, 2);
      for (let k of [-1, 1]) {
        line(k * 14, -6, k * 14, 6, B[2], 2);
        line(0, 9, k * 14, 6, P[6], 1);
      }
    }
    g.restore();
  }
  for (let i = 0; i < 70; i++) {
    let x = n(1080),
      y = n(1440),
      d = 58 + n(145),
      gl = g.createRadialGradient(x, y, 1, x, y, d);
    gl.addColorStop(0, i % 3 ? "#110c3144" : blue ? "#54ffdc38" : "#ff97402e");
    gl.addColorStop(1, "#17173400");
    g.fillStyle = gl;
    g.fillRect(x - d, y - d, d * 2, d * 2);
  }
  for (let k = 0; k < 1080; k++) {
    let x = n(1080),
      y = n(1440);
    if (blue) {
      if (k % 5 === 0) star(x, y, "#c1ffff75", 1);
      else box(x, y, n(6) + 1, 1, "#93daff55");
    } else if (k % 5 === 0) {
      for (let i = 0; i < 3; i++) {
        let a = x + n(13),
          z = y + n(11);
        box(a, z, 3, 2, P[1]);
        dot(a, z, P[6]);
      }
    }
  }
  if (!blue)
    for (let [x, y, d] of [
      [477, 194, 15],
      [599, 281, 19],
      [743, 356, 34],
      [310, 793, 28],
      [577, 1168, 43],
      [823, 1363, 27],
      [484, 289, 9],
    ]) {
      g.save();
      g.translate(x, y);
      g.scale(1, 0.76);
      oval(0, 0, d + 4, d + 4, P[1]);
      for (let k = 0; k < 12; k++) {
        g.rotate(PI / 6);
        box(-2, -d - 2, 5, 6, P[6]);
      }
      oval(0, 0, d, d, P[5]);
      oval(0, 0, d - 3, d - 3, P[2]);
      for (let k = 0; k < 6; k++) {
        g.rotate(PI / 3);
        line(0, 0, d - 1, 0, P[5], 3);
      }
      gem(0, 0, 3, 4, B);
      g.restore();
    }
  return {
    floor,
    obstacles,
    drawFront(g: Ctx, x: number, y: number) {
      const el = stamps.get(y * 1080 + x);
      if (el) g.drawImage(el, x - 48, y - 96);
    },
    draw(g: Ctx, l: number, top: number, w: number, h: number, t: number) {
      g.save();
      for (let [x, y] of lights)
        if (x > l - 60 && x < l + w + 60 && y > top - 60 && y < top + h + 60) {
          let a = g.createRadialGradient(
            x,
            y,
            0,
            x,
            y,
            43 + 3 * sin(t * 3 + x),
          );
          a.addColorStop(0, blue ? "#4affff50" : "#ffbf5488");
          a.addColorStop(1, "#ffffff00");
          g.fillStyle = a;
          g.fillRect(x - 47, y - 47, 94, 94);
        }
      for (let k = 0; k < (blue ? 68 : 33); k++) {
        let x = (k * 121 + sin(t + k) * 7 + w - ((l * 0.6) % w)) % w,
          y =
            (k * 79 +
              (blue ? 1 : -1) * t * (8 + (k % 16)) +
              h * 5000 -
              top * 0.5) %
            h;
        g.fillStyle = blue ? "#defaffaa" : "#ffbb62aa";
        g.fillRect(R(x + l), R(y + top), k % 5 ? 1 : 2, k % 5 ? 1 : 2);
      }
      g.restore();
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
  const sun = R(402 + left * 0.68);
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
  box(left, 62, w, 6, ink);
  box(left, 62, w, 2, sky[6]);
}
