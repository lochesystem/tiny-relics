// Raster primitives shared by the sand, brass and nacre sprites. No subpixel seams.
export type Ctx = CanvasRenderingContext2D;
export function surface(w: number, h = w) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d")!;
  g.imageSmoothingEnabled = false;
  return g;
}
export const ramp = (s: string) => s.split(" ").map((c) => "#" + c);
export const [ink, wine, plum, salt] = ramp("23162e 522640 885064 fff9d9");
export const copper = ramp("411e39 812f42 c03540 ed4b39 ff8152 ffc579 fff8c0");
export const brass = ramp("41213d 723444 b35931 ee9131 ffca54 fff19d fffde5");
export const jade = ramp("172039 213a58 20596c 168587 38d5bc 9afad7 f1ffea");
export const iris = ramp("261b40 44295b 633f87 9b65be d996e3 ffc5ea fff2dd");
export const steel = ramp("20182f 373053 55547a 707fac a3b4d4 d7f8ff fffff0");
export const ruby = ramp("270f31 600e37 a6224c ec3154 ff7464 ffa69d fff1d1");
const R = Math.round;
export function pixels(g: Ctx) {
  function box(x: number, y: number, w: number, h: number, c: string) {
    g.fillStyle = c;
    g.fillRect(R(x), R(y), R(w), R(h));
  }
  function dot(x: number, y: number, c: string, n = 1) {
    box(x, y, n, n, c);
  }
  function line(x: number, y: number, u: number, v: number, c: string, w = 1) {
    const n = Math.max(
        1,
        Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v))),
      ),
      o = Math.floor(w / 2);
    for (let i = 0; i <= n; i++)
      dot(x + ((u - x) * i) / n - o, y + ((v - y) * i) / n - o, c, w);
  }
  function path(c: string, w: number, ...p: number[]) {
    for (let i = 2; i < p.length; i += 2)
      line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w);
  }
  function oval(x: number, y: number, a: number, b: number, c: string) {
    a = R(a);
    b = R(b);
    for (let j = -b; j <= b; j++) {
      let r = R(a * Math.sqrt(1 - (j * j) / (b + 0.24) ** 2));
      box(x - r, y + j, 2 * r + 1, 1, c);
    }
  }
  function poly(c: string, ...p: number[]) {
    const ys = p.filter((_, i) => i % 2);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs: number[] = [];
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length,
          a = p[i + 1],
          b = p[j + 1];
        if (y >= a != y >= b)
          xs.push(R(p[i] + ((y - a) * (p[j] - p[i])) / (b - a)));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        box(xs[i], y, xs[i + 1] - xs[i] + 1, 1, c);
    }
    path(c, 1, ...p, p[0], p[1]);
  }
  function gem(x: number, y: number, a: number, b: number, c: string[]) {
    poly(ink, x, y - b - 1, x + a + 1, y, x, y + b + 1, x - a - 1, y);
    poly(c[2], x, y - b, x + a, y, x, y + b, x - a, y);
    poly(c[4], x, y - b, x + a, y, x, y + 1, x - a, y);
    poly(c[3], x, y + 1, x + a, y, x, y + b);
    line(x - a + 1, y, x, y - b + 1, c[5]);
    dot(x - 1, y - 1, c[6], 2);
  }
  function orb(x: number, y: number, a: number, b: number, c: string[]) {
    oval(x, y, a, b, ink);
    oval(x, y, a - 1, b - 1, c[2]);
    oval(x, y - 1, a - 1, Math.max(0, b - 2), c[3]);
    oval(x - 1, y - b / 3, Math.max(0, a - 2), Math.max(0, b - 3), c[4]);
    box(x - a + 2, y - b + 2, Math.max(1, a - 2), 1, c[5]);
    dot(x - a + 2, y - b + 2, c[6]);
  }
  function star(x: number, y: number, c: string, n = 2) {
    box(x - n, y, n * 2 + 1, 1, c);
    box(x, y - n, 1, n * 2 + 1, c);
    dot(x, y, "#fff");
  }
  return { box, dot, line, path, oval, poly, gem, orb, star };
}
