import { pixels, ramp, surface } from "./pixels.ts";
const fire = ramp("471433 982039 e43a27 ff7a19 ffcc35 fff296 fffff1");
const cache: HTMLCanvasElement[] = [];
// Local +X points downrange. The bright barb stays at collision centre.
const plume = [
  [-20, -3, -13, 4, -10, -6],
  [-18, -5, -15, 3, -9, -5],
  [-16, -5, -17, 2, -10, -4],
  [-15, -3, -19, 1, -12, -4],
  [-14, -1, -21, 2, -14, -5],
  [-13, 1, -19, 4, -16, -6],
  [-15, 2, -17, 5, -18, -5],
  [-17, 3, -15, 5, -19, -4],
  [-20, 2, -13, 4, -17, -2],
  [-21, 0, -12, 5, -15, -3],
  [-19, -1, -11, 6, -13, -5],
  [-21, -2, -12, 5, -11, -6],
];
export function cinder(stage: "flight" | "release" | "impact", f: number) {
  const id = { flight: 0, release: 12, impact: 24 }[stage] + f;
  if (cache[id]) return cache[id];
  const g = surface(48);
  g.translate(24, 24);
  const { dot, path, star, poly, line } = pixels(g);
  const [ink, red, scarlet, orange, gold, lemon, white] = fire;
  if (stage === "flight") {
    const [x, y, b, v, h, k] = plume[f];
    // Three torn ribbons, with the heat travelling back along the shaft.
    for (const [tx, ty, root] of [
      [h, k, -3],
      [b, v, 3],
      [x, y, 0],
    ]) {
      const bend = ty * 0.45 + root * 0.65;
      poly(
        red,
        tx,
        ty,
        tx + 6,
        bend - 2,
        -3,
        root - 3,
        2,
        root,
        -4,
        root + 3,
        tx + 5,
        bend + 1,
      );
      poly(
        scarlet,
        tx + 1,
        ty,
        tx + 6,
        bend - 1,
        -3,
        root - 2,
        1,
        root,
        -4,
        root + 2,
        tx + 6,
        bend + 1,
      );
      path(orange, 2, tx + 4, bend, -7, root, -3, root);
      line(-8, root, -2, root * 0.5, gold);
    }
    poly(ink, -6, -4, -2, -6, 2, -6, 7, -1, 7, 2, 2, 7, -2, 7, -6, 5, -3, 1);
    poly(orange, -6, -3, -1, -5, 2, -5, 6, 0, 1, 6, -5, 4, -2, 1);
    poly(gold, -10, 0, -2, -3, 1, -4, 5, 0, 1, 5, -3, 3);
    poly(white, -5, -4, 1, -3, 6, 0, 0, 4, -5, 4, -2, 1, -9, 0, -2, -1);
    path(lemon, 1, -3, -6, 1, -6, 4, -4, 7, -1, 7, 1, 4, 4, 1, 6);
    path(orange, 1, -4, -3, 0, 0, -4, 3);
    line(-6, 0, 3, 0, white);
    for (let i = 0; i < 3; i++) {
      const a = (f + i * 4) % 12;
      dot(
        -7 - a * 1.3,
        (i === 1 ? 1 : -1) * (4 + a * 0.4),
        a < 5 ? lemon : orange,
        a < 4 ? 2 : 1,
      );
    }
  } else {
    const hit = stage === "impact",
      u = f / 12;
    const d = hit ? 1 : -1;
    // The shock front splits into two hooked tongues, then tears apart.
    if (hit && f < 9)
      for (const side of [-1, 1]) {
        const x = 3 + u * 14,
          y = side * (4 + u * 13);
        for (const [shade, width] of [
          [red, 5],
          [orange, 3],
          [lemon, 1],
        ] as const) {
          path(
            shade,
            Math.max(1, width - Math.floor(u * 6)),
            x - 15 + u * 13,
            y * 0.65,
            x - 8 + u * 8,
            y,
            x - 3,
            y * 0.85,
            x,
            y * 0.38,
            x - 1,
            y * 0.16,
          );
        }
      }
    for (let i = 0; i < (hit ? 9 : 5); i++) {
      const a = i * 2.4 + 0.23,
        dx = Math.cos(a),
        dy = Math.sin(a);
      const r = (hit ? 17 : 10) * (1 - (1 - u) ** 2) * (i % 2 ? 0.74 : 1) + 2;
      const x = dx * r + d * u * 4,
        y = dy * r + u * u * 4;
      const w = (1 - u) * (hit ? 4 : 3);
      const l = 1 + 6 * (1 - u);
      line(
        x - dx * l,
        y - dy * l,
        x,
        y,
        f < 4 ? orange : scarlet,
        Math.ceil(w),
      );
      line(
        x - dx * l * 0.6,
        y - dy * l * 0.6,
        x,
        y,
        f < 6 ? white : gold,
        Math.ceil(w * 0.55),
      );
    }
    if (f < 6) star(0, 0, lemon, (6 - f) * (hit ? 2 : 1));
  }
  return (cache[id] = g.canvas);
}
