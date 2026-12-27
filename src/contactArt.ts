import { artCache } from "./recovery.ts";
import {
  pixels,
  surface,
  ink,
  salt,
  ramp,
  brass,
  jade,
  iris,
  steel,
  copper,
  ruby,
} from "./pixels.ts";
const green = ramp("152740 185345 168953 42d961 a0f977 efff97 fffcdb");
const ice = ramp("1b1a48 283988 2366ad 26beef 64fcff c4ffff ffffff");
const cache = artCache<number>();
// Styles 100..135 are weapon / evolution / fusion. 200..204 are local materials.
export function contactCel(style: number, frame: number) {
  const key = style * 12 + frame,
    old = cache.get(key);
  if (old) return old;
  const g = surface(40);
  g.translate(20, 20);
  const { path, line, oval, dot, poly, star, box } = pixels(g);
  const death = style >= 200,
    id = death ? style - 188 : (style - 100) % 12,
    tier = death ? 0 : Math.floor((style - 100) / 12);
  const p = [
    green,
    brass,
    tier === 2 ? ice : tier ? brass : green,
    iris,
    brass,
    jade,
    brass,
    ruby,
    ice,
    brass,
    brass,
    jade,
    copper,
    green,
    brass,
    ice,
    steel,
  ][id];
  const u = frame / 12,
    d = 2 + 13 * (1 - (1 - u) ** 2),
    size = frame < 2 ? 2 : frame < 6 ? 3 : frame < 9 ? 2 : 1;
  const { cos, sin, round, PI } = Math;
  function shard(x: number, y: number, a: number, n: number, c = p) {
    const dx = cos(a) * n,
      dy = sin(a) * n;
    poly(
      c[2],
      x - dx,
      y - dy,
      x - dy * 0.62,
      y + dx * 0.62,
      x + dx,
      y + dy,
      x + dy * 0.62,
      y - dx * 0.62,
    );
    line(x - dx * 0.65, y - dy * 0.65, x + dx, y + dy, c[4]);
    dot(x, y, c[6]);
  }
  function crescent(x: number, y: number, a: number, n: number, c = p) {
    for (let i = -7; i <= 7; i++) {
      const t = a + i * 0.24,
        w = n * (1 - Math.abs(i) / 23);
      line(
        x + w * cos(t),
        y + w * sin(t),
        x + n * cos(t),
        y + n * sin(t),
        c[3],
        2,
      );
      dot(x + n * cos(t), y + n * sin(t), c[i < 2 ? 5 : 4]);
    }
  }
  if (frame < 4 && !death) star(0, 0, p[5], 5 - frame);
  if (id === 0) {
    const h = 11 - frame;
    path(steel[3], 2, -h, h + 2, -2, 2, 3, -2, h + 2, -h);
    line(-h, h, h + 1, -h - 1, salt);
    if (tier) crescent(0, 0, 0.8 - u * 2, d * 0.82, tier === 2 ? brass : p);
  } else if (id === 1 && frame < 7) {
    for (let j = 0; j < 5; j++) {
      const a = j * PI * 0.4 - 1.5 + u;
      shard(3 * cos(a), 3 * sin(a), a, 7 - frame);
    }
  } else if (id === 2) {
    for (const s of [-1, 1]) {
      path(p[3], 2, d - 8, -s * size * 2, d - 1, 0, d - 8, s * size * 2);
      line(d - 6, s * size, d, 0, p[5]);
      if (tier) line(d - 10, s * size * 3, d - 5, s * size * 2, salt);
    }
  } else if (id === 3) {
    crescent(0, 0, u * 5, d * 0.84);
    if (tier) crescent(0, 0, PI - u * 5, d * 0.6, jade);
  } else if (id === 4) {
    for (const s of [-1, 1]) {
      const x = s * (d - 1);
      path(copper[2], 2, 0, 2, x * 0.5, 0, x, -size * 2, x + 2 * s, -size);
      line(x * 0.5, 1, x, -size * 2, brass[5]);
      if (tier) line(s * d, 3, s * (d + 3), 1, brass[4], 2);
    }
  } else if (id === 6) {
    for (let k = 0; k < (tier ? 3 : 1); k++) {
      let x = k ? (k === 1 ? 1 : -1) * 6 : 0,
        y = k ? -4 : 0,
        r = size + 1;
      if (frame < 8)
        path(
          brass[4],
          1,
          x - r,
          y - 1,
          x,
          y - r,
          x + r,
          y - 1,
          x + r,
          y + 2,
          x,
          y + r + 1,
          x - r,
          y + 2,
          x - r,
          y - 1,
        );
    }
  }
  const count =
    [4, 5, 4, 4, 6, 2, 5, 4, 6, 5, 7, 4, 6, 5, 5, 6, 4][id] + (tier ? 2 : 0);
  for (let j = 0; j < count; j++) {
    if (frame > 8 && j % 3 === frame - 9) continue;
    const a = (2 * PI * j) / count + (id === 10 ? u * 1.7 : 0.45),
      r = d * (j % 2 ? 0.74 : 1);
    const x = round(r * cos(a)),
      y = round(r * sin(a) * 0.73 + (death ? 5 * u * u - 2 : 0));
    const n = Math.min(size + (j % 2), 3);
    if (id === 5) {
      const v = round(-u * 12 + sin(a) * 3);
      path(jade[2], 2, x, v, x + 2, v + 3, x - 1, v + 6, x + 1, v + 7);
      oval(x, v, n, n, jade[4]);
      line(x - 1, v - n, x + 1, v - n, salt);
      if (n > 1) for (const s of [-1, 1]) box(x + s, v, 1, 2, ink);
    } else if (id === 7 || id === 11) {
      if (frame + (j % 3) < 8) {
        oval(x, y, n + 1, n + 1, p[4]);
        oval(x, y, n, n, p[2]);
        line(x - 1, y - n, x, y - n, salt);
        if (id === 7) {
          line(x - n, y + 1, x + n, y + 1, iris[4]);
          dot(x, y + 2, green[5], 2);
        } else if (tier && n > 1) {
          dot(x - 1, y, ink);
          dot(x + 1, y, ink);
        }
      } else crescent(x, y, a + u, 2, p);
    } else if (id === 8 || id === 15 || (id === 2 && tier === 2)) {
      shard(x, y, a, n + 1, ice);
      if (frame < 6 && id === 8)
        for (const s of [-1, 1])
          line(x, y, x - 3 * cos(a + s), y - 3 * sin(a + s), ice[5]);
    } else if (id === 9) {
      oval(x, y, n, n, brass[2]);
      oval(x, y - 1, n - 1, n - 1, brass[4]);
      dot(x + 1, y - 1, ink);
      dot(x - 1, y, brass[5]);
    } else if (id === 10) {
      shard(x, y, a + u, n + 1);
      dot(x - 1, y, brass[3], 2);
    } else if (id === 4 || id === 6) {
      line(x, y - n, x, y, p[3], 2);
      oval(x, y + 1, n - 1, n - 1, id === 4 && j % 2 ? steel[3] : p[4]);
      dot(x, y, salt);
    } else if (id === 12) {
      path(copper[3], 2, x, y, x + 1, y - n, x - 1, y - n * 2);
      line(x, y, x + 1, y - 1, brass[5]);
    } else if (id === 16) {
      oval(x, y, n, n, brass[2]);
      star(x, y, brass[4], n + 1);
      dot(x, y, ink, 2);
    } else if (id === 1 || id === 3 || (tier === 2 && j % 2)) {
      star(x, y, p[4], n);
      if (tier && frame < 7) line(x, y, x * 0.55, y * 0.55, p[5]);
    } else shard(x, y, a + u, n, p);
  }
  cache.set(key, g.canvas);
  return g.canvas;
}
