import {
  pixels,
  surface,
  type Ctx,
  ramp,
  ink,
  brass as B,
  jade as J,
  copper as C,
} from "./pixels.ts";
import { water, pools, type SandTrail } from "./sandTrail.ts";
const { round: R, cos, sin, PI } = Math;
export function imprints(
  g: Ctx,
  t: number,
  tracks?: SandTrail,
  detailed = true,
) {
  if (!tracks) return;
  const { box } = pixels(g);
  g.save();
  for (const { x, y, a, time, side } of tracks.marks) {
    const age = t - time;
    if (age < 0 || age >= 3.6) continue;
    const fade = Math.min(1, (3.6 - age) / 2.4);
    const angle = (R((a * 4) / PI) * PI) / 4;
    const dx = cos(angle),
      dy = sin(angle);
    // Place the heel, sole and its sunlit rim on the integer pixel grid.
    const stamp = (i: number, j: number, col: string) =>
      box(
        x + R(i * dx - side * j * dy),
        y + R(i * dy + side * j * dx),
        1,
        1,
        col,
      );
    g.globalAlpha = 0.82 * fade;
    for (const i of [-3, -2, 0, 1, 2, 3]) {
      const toe = i === 3,
        heel = i < 0;
      const edge = toe ? 0 : heel ? 0 : 1;
      if (age > 2.5 && i === -3) continue;
      for (let j = toe ? 0 : -1; j <= edge; j++)
        stamp(i, j, j === -1 ? "#974651" : "#b8634f");
      box(
        x + R(i * dx - side * edge * dy),
        y + R(i * dy + side * edge * dx) + 1,
        1,
        1,
        "#ffe5a0",
      );
    }
    if (age > 1.7) stamp(1, -1, "#f7b373");
    if (!detailed) continue;
    if (age < 0.32) {
      const u = age / 0.32;
      g.globalAlpha = 0.77 * (1 - u);
      for (let j = 0; j < 5; j++) {
        const d = 2 + j * 1.6;
        box(
          x - u * d * cos(a + j - 2) + u * 3,
          y - u * d * sin(a + j - 2) - 4 * sin(u * PI),
          (j % 2) + 1,
          1,
          j % 2 ? "#c16949" : "#ffefaa",
        );
      }
    } else if (age > 1.6) {
      g.globalAlpha = fade * 0.6;
      box(x + R((age - 2) * 7), y - 1, 4, 1, "#ffe9a8");
    }
  }
  g.restore();
}
const wood = ramp("311e38 693047 974346 c46b46 e49751 f6c66e fff3ac");
const leaf = ramp("182641 1b4051 176365 20896e 45ac71 91ce72 e1e998");
const silk = ramp("272344 393566 584c98 8172bd a5a4db e1dbdc fff7cc");
const clay = ramp("412335 753849 a95142 d16c41 ec9854 ffca76 ffeeb4");
function jug(c: Ctx, x: number, y: number, p: string[]) {
  const { box, oval, line, dot } = pixels(c);
  for (const d of [-1, 1]) {
    oval(x + 6 * d, y - 10, 4, 5, ink);
    oval(x + 6 * d, y - 10, 3, 4, p[4]);
    oval(x + 6 * d, y - 10, 2, 3, p[1]);
  }
  oval(x, y - 7, 7, 8, ink);
  oval(x, y - 7, 6, 7, p[2]);
  oval(x - 1, y - 8, 5, 6, p[3]);
  oval(x - 2, y - 9, 3, 5, p[4]);
  box(x - 3, y - 17, 7, 5, p[2]);
  box(x - 2, y - 17, 3, 5, p[4]);
  oval(x, y - 17, 5, 2, ink);
  oval(x, y - 18, 5, 2, p[5]);
  oval(x, y - 18, 3, 1, p[1]);
  box(x - 5, y - 9, 11, 4, p[1]);
  box(x - 5, y - 10, 11, 1, p[5]);
  box(x - 5, y - 6, 11, 1, p[5]);
  for (let j = -4; j <= 4; j += 4) {
    line(x + j - 1, y - 7, x + j, y - 9, p[5]);
    dot(x + j + 1, y - 8, p[5]);
  }
  box(x - 4, y - 12, 3, 1, p[6]);
}
function palm(c: Ctx, variant: number) {
  const { line, box, oval, path } = pixels(c);
  for (let i = 0; i < 10 - variant; i++) {
    const x = R(7 * sin(i * 0.42) + variant * i * 0.65),
      y = -i * 5;
    const w = 7 - R(i * 0.38);
    box(x - w - 1, y - 8, w * 2 + 2, 10, ink);
    box(x - w, y - 7, w * 2, 8, wood[1]);
    box(x - w + 1, y - 7, w + 2, 8, wood[3]);
    path(wood[4], 2, x - w + 1, y - 4, x - 1, y - 1, x + w - 3, y - 4);
    box(x - w + 1, y - 6, 2, 3, wood[5]);
  }
  for (const d of [-1, 1]) {
    path(wood[1], 3, 0, -6, d * 9, -1, d * 14, 0);
    line(0, -6, d * 13, -1, wood[4]);
    for (let i = 0; i < 6; i++) {
      const x = d * (3 + i * 2);
      line(x, 0, x + d * (2 + i), -11 + i, leaf[1], 3);
      line(x, 0, x + d * (2 + i), -11 + i, leaf[4]);
    }
  }
}
function fronds(frame: number, variant: number) {
  const c = surface(112, 96),
    { line, oval, box } = pixels(c);
  c.translate(
    56 + R(7 * sin((9 - variant) * 0.42) + variant * (9 - variant) * 0.65),
    36 + 5 * variant,
  );
  for (const [d, w, h, b, tone] of [
    [-1, 18, 23, -6, 2],
    [1, 24, 25, -4, 3],
    [-1, 38, 14, 10, 1],
    [1, 41, 15, 9, 2],
    [-1, 23, 9, 24, 1],
    [1, 22, 12, 23, 2],
    [-1, 30, 21, 2, 3],
    [1, 32, 18, 3, 3],
  ]) {
    const angle = sin((frame * PI) / 4 + w) * 2.5 + variant * d * 3;
    for (let i = w; i > 0; i--) {
      const f = i / w,
        u = i * d,
        v = R(b * f - h * 4 * f * (1 - f) + angle * f * f),
        a = R(10 * sin(f * PI)) + 1;
      const gap = i % 7 === 2 || i % 7 === 3 ? 3 : 0;
      line(u, v, u - 3 * d, v + a + 1 - gap, leaf[0], 2);
      line(u, v, u - 3 * d, v + a - gap, leaf[tone], 2);
      line(u, v, u - 2 * d, v + R(0.65 * a) - gap, leaf[tone + 1]);
      box(u, v - 1, 1, 2, leaf[tone + 2]);
      if (i % 4 === 0) line(u, v, u - d * 2, v + 3, leaf[tone + 2]);
    }
  }
  for (const [x, y] of [
    [-5, 1],
    [4, 0],
    [0, 5],
  ]) {
    oval(x, y, 5, 5, ink);
    oval(x, y, 4, 4, wood[2]);
    oval(x - 1, y - 1, 3, 3, wood[4]);
    box(x - 2, y - 3, 2, 1, wood[6]);
  }
  return c.canvas;
}
function bazaar(c: Ctx, p: string[]) {
  const { poly, box, line, oval, path, gem } = pixels(c);
  poly(ink, -27, -6, -26, -36, 0, -53, 25, -35, 29, -4, 10, 0, -10, 0);
  poly(p[1], -25, -6, -24, -35, 0, -51, 24, -33, 27, -5, 8, -2, -8, -2);
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    poly(p[3], 6, -34, 22, -33, 25, -7, 10, -4, 15, -17);
    poly(p[2], 6, -34, 16, -25, 14, -15, 10, -5, 16, -9, 19, -15);
    path(B[4], 2, 8, -33, 16, -19, 9, -4);
    line(16, -18, 22, -18, B[5], 2);
    path(wood[1], 3, 24, -29, 33, -1);
    line(24, -29, 33, -1, wood[5]);
    box(31, -6, 4, 8, wood[1]);
    box(31, -6, 4, 2, wood[5]);
    c.restore();
  }
  box(-10, -23, 19, 20, ink);
  for (let j = -3; j <= 3; j++) {
    const u = j * 8 - 4,
      q = j % 2 === 0 ? p : clay;
    poly(q[4], 0, -53, u, -32, u + 8, -32);
    poly(q[3], 0, -53, u, -32, u + 3, -32);
    oval(u + 4, -31, 4, 5, ink);
    oval(u + 4, -32, 4, 5, q[2]);
    oval(u + 4, -33, 3, 4, q[4]);
    box(u + 2, -31, 4, 1, q[6]);
  }
  box(-28, -34, 57, 2, wood[1]);
  box(-28, -35, 57, 1, B[5]);
  gem(0, -53, 4, 6, B);
  box(-2, -56, 2, 3, B[6]);
  // Hooded merchant behind the gems.
  oval(0, -19, 8, 7, p[2]);
  oval(0, -20, 7, 6, p[4]);
  oval(0, -18, 6, 5, ink);
  box(-4, -20, 2, 3, J[5]);
  box(2, -20, 2, 3, J[5]);
  box(-6, -16, 13, 3, p[3]);
  box(-4, -15, 8, 1, p[5]);
  gem(0, -24, 2, 3, B);
  box(-15, -9, 31, 9, wood[1]);
  box(-15, -10, 31, 3, wood[4]);
  box(-14, -10, 28, 1, wood[6]);
  for (let j = -2; j < 3; j++) gem(j * 5, -11, 3, 4, [B, J, C, J, B][j + 2]);
  jug(c, -23, 0, clay);
  jug(c, 23, 1, J);
}
function beacon(c: Ctx) {
  const { box, oval, line, poly, star } = pixels(c);
  for (let i = 0; i < 45; i++) {
    const w = 14 - R(i / 7),
      p = i < 6 || i > 37 ? wood : i > 13 && i < 26 ? C : clay;
    box(-w, -i, w * 2 + 1, 1, ink);
    box(1 - w, -i, 2 * w - 1, 1, p[2]);
    box(2 - w, -i, w + 2, 1, p[4]);
    box(3 - w, -i, 3, 1, p[5]);
    if (i % 6 === 0) box(1 - w, -i, 2 * w - 1, 1, p[3]);
  }
  oval(0, -10, 5, 6, ink);
  box(-5, -10, 11, 10, ink);
  box(-3, -10, 6, 9, wood[2]);
  box(-2, -10, 1, 9, wood[4]);
  for (const h of [21, 32]) {
    oval(0, -h, 3, 4, ink);
    box(-1, -h - 2, 3, 4, J[4]);
    box(-1, -h - 2, 2, 2, J[6]);
  }
  box(-12, -59, 25, 17, ink);
  box(-9, -57, 19, 13, J[2]);
  box(-7, -56, 14, 11, J[4]);
  oval(0, -51, 5, 5, J[5]);
  star(0, -51, J[6], 4);
  for (let j = -1; j <= 1; j += 2) line(j * 6, -58, j * 6, -44, wood[1], 2);
  for (const y of [-60, -44]) {
    box(-15, y, 31, 5, ink);
    box(-14, y + 1, 29, 2, wood[4]);
    box(-14, y + 1, 18, 1, B[5]);
  }
  poly(ink, -14, -61, 0, -74, 14, -61);
  poly(C[3], -11, -62, 0, -72, 11, -62);
  poly(C[4], -10, -62, 0, -71, 1, -62);
  box(-1, -77, 3, 6, wood[1]);
  star(0, -76, B[5], 2);
}
export function duneDecor() {
  const palms = new Set<number>(),
    beacons = new Set<number>(),
    glass = new Set<number>();
  const leaves = Array.from({ length: 3 }, (_, v) =>
    Array.from({ length: 8 }, (_, i) => fronds(i, v)),
  );
  function detail(c: Ctx, x: number, y: number, k: number) {
    const id = y * 1080 + x;
    // Preserve the 0.9.3 obstacle anchors. Each decorative replacement is keyed to a fixed site.
    const tree = [
      393, 330, 241, 183, 196, 187, 295, 474, 784, 952, 614, 303, 75, 997, 511,
      906, 633, 161, 365,
    ].includes(x);
    const tower = [548, 584, 829, 931, 61, 242].includes(x);
    const market = [676, 220, 743, 589, 245, 793, 900].includes(x);
    if (k === 0) return 39;
    if (tree || tower || market || k === 4) {
      c.clearRect(-56, -85, 112, 96);
      const { oval, box } = pixels(c);
      oval(0, 0, market ? 32 : 19, 5, "#6c304871");
      if (tree) {
        palms.add(id);
        palm(c, (x + y) % 3);
      } else if (tower) {
        beacons.add(id);
        beacon(c);
      } else if (market) bazaar(c, y < 500 ? J : silk);
      else if (x % 2 === 0) {
        jug(c, -5, -6, clay);
        jug(c, 6, 0, silk);
      } else {
        // Broken coffer and scattered doubloons.
        oval(-3, -14, 13, 9, ink);
        oval(-3, -14, 12, 8, wood[3]);
        oval(-3, -13, 10, 6, wood[1]);
        box(-15, -13, 27, 13, ink);
        box(-14, -9, 25, 8, wood[3]);
        box(-14, -6, 25, 1, wood[1]);
        for (const u of [-12, 6]) {
          box(u, -10, 3, 9, B[3]);
          box(u, -10, 1, 9, B[5]);
        }
        for (let j = 0; j < 13; j++) {
          const u = ((j * 7) % 22) - 13,
            v = -12 - (j % 4);
          oval(u, v, 3, 2, B[2]);
          oval(u, v - 1, 2, 1, B[4]);
          box(u - 1, v - 2, 2, 1, B[6]);
        }
        box(-4, -11, 6, 6, B[4]);
        box(-2, -9, 2, 3, ink);
        jug(c, 13, 1, clay);
      }
      for (let i = 0; i < 10; i++)
        box(
          -15 + ((i * 13) % 27),
          i % 4,
          4 + (i % 4),
          1,
          i % 2 ? "#db8363" : "#ffd988",
        );
    } else if (k === 1) glass.add(id);
    return tree || tower ? 36 : market ? 28 : k === 1 ? 20 : 10;
  }
  function overlay(c: Ctx, x: number, y: number, t: number) {
    const id = y * 1080 + x;
    if (palms.has(id))
      c.drawImage(
        leaves[(x + y) % 3][Math.floor(t * 6 + x) % 8],
        x - 56,
        y - 85,
      );
    if (beacons.has(id) || glass.has(id)) {
      const { star, box } = pixels(c),
        spark = beacons.has(id);
      const u = spark ? x : x - 3,
        v = spark ? y - 51 : y - 35;
      const a = 0.5 + 0.5 * sin(t * 3 + x);
      c.save();
      c.globalAlpha *= a;
      star(u, v, "#fffee4", R(2 + a * 4));
      if (spark) box(u - 10, v, 21, 1, "#baffff");
      c.restore();
    }
  }
  return { detail, overlay };
}
// A shallow lagoon reflects the sky. Foam and reeds share its painted shoreline.
export function lagoon(g: Ctx, x: number, y: number) {
  const { box, oval, line, star } = pixels(g);
  for (let j = -29; j <= 29; j++) {
    const w = R(Math.sqrt(900 - j * j) * 1.8 + cos(j * 0.25) * 4),
      u = x + R(sin(j * 0.18) * 6),
      v = y + j - 6;
    if (w <= 18) continue;
    const cols = [
      "#ffe5a1",
      "#ecf6c6",
      "#7be1c6",
      "#45c3ba",
      "#2ea5ad",
      "#2b89a0",
      "#317694",
    ];
    for (const [i, col] of cols.entries()) {
      const half =
        w - 10 - i * i * 0.84 - i * 1.2 + (i > 2 ? 2 * sin(j * 0.56) : 0);
      if (half > 0 && Math.abs(j) < 31 - i * 2)
        box(u - half, v, half * 2, 1, col);
    }
    if (j % 3 === 0)
      box(u + sin(j * 3) * 16, v, 4 + cos(j) * 3, 1, "#a9ffde77");
  }
  for (const d of [-1, 1])
    for (let j = 0; j < 5; j++) {
      const u = x + d * (33 + j * 4),
        v = y + d * (17 - j) + 3 * sin(j * 1.6) - 5;
      oval(u, v, 5, 2, "#996163");
      oval(u, v - 2, 4, 2, "#b67a68");
      box(u - 2, v - 4, 4, 1, "#ffe6a3");
      if (j % 2 === 0) continue;
      for (let k = -2; k <= 2; k++) {
        const h = 10 + 5 * cos(k + j);
        line(u, v, u + k * 4, v - h, leaf[1], 3);
        line(u, v - 1, u + k * 4, v - h, leaf[3], 2);
        line(u, v - 2, u + k * 4 - 1, v - h, leaf[5]);
      }
      star(u, v - 10, "#ff8987", 3);
      box(u - 1, v - 11, 2, 2, "#ffed9b");
    }
}
export function breeze(
  c: Ctx,
  l: number,
  top: number,
  w: number,
  h: number,
  t: number,
  feet?: { x: number; y: number },
  detailed = true,
) {
  const { box, line, path } = pixels(c);
  c.save();
  for (const [x, y] of pools) {
    if (x < l - 60 || x > l + w + 60 || y < top - 40 || y > top + h + 40)
      continue;
    for (let i = 0; i < 23; i++) {
      const a = t * 2.4 + i * 75;
      c.globalAlpha = 0.46 + 0.4 * sin(a);
      const u = x + R(29 * sin(i * 11) + 5 * cos(a * 0.5)),
        v = y - 6 + R(17 * cos(i * 7) + sin(a));
      box(u, v, 4 + 3 * cos(a), 1, "#c8ffef");
      if (i % 4 === 0) box(u - 2, v - 2, 2, 1, "#95f6df");
    }
  }
  if (feet && water(feet.x, feet.y)) {
    for (let i = 0; i < 2; i++) {
      const f = (t * 1.5 + i * 0.5) % 1;
      c.globalAlpha = 0.95 * (1 - f);
      for (let d of [-1, 1]) {
        const x = feet.x,
          y = feet.y,
          r = d * (6 + 10 * f);
        path(
          "#edffe2",
          1,
          x + r * 0.3,
          y + 3 + f * 3,
          x + r * 0.85,
          y + 2 + f * 2,
          x + r,
          y,
          x + r * 0.72,
          y - 4,
        );
      }
    }
  }
  if (detailed) {
    // Fleeting trails of sand, tied to world space so turning does not move them.
    for (let j = 0; j < 60; j++) {
      const a = (t * 0.32 + j * 0.79) % 1,
        u = ((j * 283 + R(t * 67)) % 1250) - 100,
        v = (j * 139) % 1440;
      if (u < l - 120 || u > l + w + 60 || v < top - 20 || v > top + h + 20)
        continue;
      c.globalAlpha = 0.41 * sin(PI * a);
      for (let i = 0; i < 12; i++) {
        const x = u + i * 6,
          y = v + R(4 * sin(i * 0.45 + t + j));
        line(x, y, x + 5, y + R(cos(i * 0.45 + t + j) * 1.8), "#fff5bf");
        box(x - 11, y + 3 + (i % 3), 3, 1, "#fff2bd");
      }
    }
  }
  c.restore();
}
