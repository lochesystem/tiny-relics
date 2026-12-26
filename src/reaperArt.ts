import {
  type Ctx,
  pixels,
  surface,
  brass as b,
  jade,
  ruby,
  ink,
  salt,
} from "./pixels.ts";
const { sin, cos, PI, round: R } = Math;
const frames: HTMLCanvasElement[] = [];
export function phantomBlade(
  g: Ctx,
  x: number,
  y: number,
  angle: number,
  t: number,
  phase: number,
  forming = false,
) {
  const f = Math.floor(t * 24) % 8,
    id = f + (phase === 3 ? 8 : 0);
  if (!frames[id]) {
    const c = surface(36, 20),
      { poly, path, line, gem, dot } = pixels(c),
      a = phase === 3 ? ruby : jade;
    c.translate(24, 10);
    for (let k = -1; k <= 1; k++) {
      const d = R(2 * sin((f * PI) / 4 + k * 2));
      path(a[3], 2, -7, k * 3, -13, k * 2 + d, -16, k * 3 + d, -20 - d, k * 3);
      line(-10, k * 3, -15, k * 2 + d, a[5]);
      dot(-22, k * 3 - d, a[4]);
    }
    poly(ink, -6, -3, 3, -3, 11, 0, 3, 3, -6, 3);
    poly(a[4], -4, -2, 3, -2, 10, 0, 2, 2, -4, 2);
    path(salt, 1, -4, -1, 3, -1, 9, 0);
    line(-3, 1, 3, 1, a[2]);
    for (let k of [-1, 1]) {
      path(ink, 3, -6, 0, -6, 3 * k, -3, 5 * k, -1, 5 * k);
      path(b[5], 1, -6, 0, -6, 3 * k, -3, 5 * k, -1, 5 * k);
    }
    gem(-6, 0, 3, 3, b);
    gem(-6, 0, 2, 2, ruby);
    dot(-6, -1, salt);
    dot(f - 4, -2, salt, 2);
    frames[id] = c.canvas;
  }
  g.save();
  g.translate(R(x), R(y));
  g.rotate(angle);
  if (forming) g.drawImage(frames[id], 15, 0, 21, 20, -7, -8, 17, 16);
  else g.drawImage(frames[id], -24, -10);
  g.restore();
}
// Crossing ribbons of sparks collapse at the origin and unwind at the landing.
export function veil(g: Ctx, x: number, y: number, q: number, phase: number) {
  const { line, dot, star } = pixels(g),
    a = phase === 3 ? ruby : jade;
  for (let k = 0; k < 56; k++) {
    const h = k / 55,
      u = h * PI * 3 + q * 6,
      d = (5 + 23 * q) * sin(h * PI);
    for (const side of [-1, 1]) {
      const xx = x + side * cos(u) * d,
        yy = y + 21 - h * 62 + side * sin(u) * 5;
      if ((k + R(q * 12)) % 7 < 5)
        line(xx, yy, xx + side * 3, yy - 1, k % 4 ? a[4] : a[6], 2);
      dot(
        xx + side * (k % 9),
        yy - q * (k % 17),
        k % 3 ? a[3] : b[5],
        k % 3 ? 1 : 2,
      );
      if (k % 21 === 10) star(xx, yy, salt, 3);
    }
  }
}
export function reapArc(
  g: Ctx,
  x: number,
  y: number,
  angle: number,
  q: number,
  phase: number,
) {
  const { line, star } = pixels(g),
    a = phase === 3 ? ruby : jade;
  for (let i = 0; i < 58; i++) {
    const u = i / 57,
      h = angle - 1.7 + q * 3.8 - u * 2.05,
      d = 44 - 13 * u;
    const xx = x + cos(h) * d,
      yy = y + sin(h) * d * 0.77;
    line(
      xx,
      yy,
      x + cos(h) * (d - 7 * (1 - u)),
      y + sin(h) * (d - 7 * (1 - u)) * 0.77,
      a[3],
      2,
    );
    line(xx, yy, xx + sin(h), yy - cos(h), u < 0.65 ? salt : a[5], 2);
    if (i % 9 === 0) star(xx + cos(h) * 6, yy + sin(h) * 6, b[5], i ? 1 : 3);
  }
}
