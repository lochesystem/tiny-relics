import { artCache } from "./recovery.ts";
// The battle atlas is painted once at native pixel resolution. The gallery and
// the renderer share the same frames, including all secondary motion.
const { sin, cos, abs, round, sqrt, PI, max, min } = Math;
const tau = 2 * PI,
  ink = "#241637",
  white = "#fffce5";
const apricot = ["#af402b", "#f58323", "#ffd549", "#fff493"],
  honey = ["#a33531", "#ec741b", "#ffbc28", "#fff172"],
  ice = ["#3b52bd", "#358fee", "#5ae4ff", "#defdff"],
  jade = ["#1c7563", "#34c17a", "#a2f561", "#fcffad"],
  violet = ["#622584", "#ad55ee", "#e2a6ff", "#fff6f5"],
  shade = ["#174076", "#117898", "#48edda", "#eaffd0"],
  rose = ["#91245b", "#e93d74", "#ff96a3", "#fff3df"],
  toxin = ["#732b85", "#934fcf", "#a4ec54", "#eaff9a"],
  coral = ["#ac2947", "#ff6233", "#ffb83a", "#fff5be"];
type Palette = string[];
const cache = artCache<number>();
export function raster(key: number, size: number, paint: (p: Pen) => void) {
  let c = cache.get(key);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  g.translate(size / 2, size / 2);
  paint(new Pen(g));
  cache.set(key, c);
  return c;
}
export class Pen {
  g: CanvasRenderingContext2D;
  constructor(g: CanvasRenderingContext2D) {
    this.g = g;
  }
  px(c: string, x: number, y: number, w = 1, h = 1) {
    this.g.fillStyle = c;
    this.g.fillRect(round(x), round(y), round(w), round(h));
  }
  dot(c: string, x: number, y: number, w = 1) {
    const d = (w - 1) / 2;
    this.px(c, x - d, y - d, w, w);
  }
  line(c: string, x: number, y: number, b: number, d: number, w = 1) {
    const n = max(1, Math.ceil(max(abs(x - b), abs(d - y))));
    for (let i = 0; i <= n; i++)
      this.dot(c, x + ((b - x) * i) / n, y + ((d - y) * i) / n, w);
  }
  oval(c: string, x: number, y: number, rx: number, ry = rx) {
    const q = max(0.5, ry + 0.3);
    for (let i = -Math.floor(ry); i <= ry; i++) {
      const r = round(rx * sqrt(1 - (i * i) / (q * q)));
      this.px(c, x - r, y + i, 1 + 2 * r, 1);
    }
  }
  glint(c: string, x: number, y: number, r = 2) {
    this.line(c, x - r, y, x + r, y);
    this.line(c, x, y - r - 1, x, y + r + 1);
    if (r >= 3) this.dot(white, x, y, 3);
    else this.px(white, x, y);
  }
  // Pixel-aligned convex polygons, no edge smoothing.
  poly(c: string, ...v: number[]) {
    let lo = Infinity,
      hi = -Infinity;
    for (let i = 1; i < v.length; i += 2) {
      lo = min(lo, v[i]);
      hi = max(hi, v[i]);
    }
    for (let y = Math.ceil(lo); y <= hi; y++) {
      let left = Infinity,
        right = -Infinity;
      for (let i = 0; i < v.length; i += 2) {
        const j = (i + 2) % v.length,
          y1 = v[i + 1],
          y2 = v[j + 1];
        if (y1 === y2 || y < min(y1, y2) || y > max(y1, y2)) continue;
        const x = v[i] + ((v[j] - v[i]) * (y - y1)) / (y2 - y1);
        left = min(left, x);
        right = max(right, x);
      }
      if (left <= right)
        this.px(c, round(left), y, round(right) - round(left) + 1, 1);
    }
  }
  leaf(x: number, y: number, a: number, h: number, p: Palette = jade) {
    const dx = cos(a) * h,
      dy = sin(a) * h;
    this.poly(
      p[1],
      x - dx,
      y - dy,
      x - dy * 0.54,
      y + dx * 0.54,
      x + dx,
      y + dy,
      x + dy * 0.54,
      y - dx * 0.54,
    );
    this.line(p[2], x - dx * 0.5, y - dy * 0.5, x + dx, y + dy);
    this.px(p[3], x, y);
  }
}
function flame(
  p: Pen,
  x: number,
  y: number,
  h: number,
  w: number,
  t: number,
  c: Palette,
) {
  for (let j = 0; j < 4; j++) {
    const len = h * (1 - j * 0.21),
      width = w * (1 - j * 0.2);
    for (let i = 0; i <= len; i++) {
      const u = i / max(1, len),
        r = round((1 - u) * width * (0.71 + 0.55 * sin(4 * u)));
      const dx =
        w * (u * 0.74 * sin(t + u * 6) + 0.21 * u * sin(t * 2 + 13 * u));
      p.px(c[j], x + dx - r, y - i, 1 + 2 * r);
    }
  }
}
function bubble(
  p: Pen,
  x: number,
  y: number,
  r: number,
  c: Palette,
  f: number,
) {
  p.oval(c[0] + "da", x, y, r);
  p.g.globalCompositeOperation = "destination-out";
  p.oval("#fff", x, y, r - 1);
  p.g.globalCompositeOperation = "source-over";
  p.oval(c[1] + "77", x, y, r - 1);
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32,
      dx = (r - 1) * cos(a),
      dy = (r - 1) * sin(a);
    p.px(i > 18 && i < 26 ? white : i < 15 ? c[2] : c[1], x + dx, y + dy);
  }
  p.dot(white, x - r * 0.47, y - r * 0.41, r > 4 ? 2 : 1);
  p.px("#ffa4ee", x + r * 0.67, y + r * 0.45);
  if (f % 8 < 3) p.glint(white, x + r * 0.73, y - r * 0.58, 1);
}
function ghost(p: Pen, f: number, c: Palette) {
  const s = sin((f * PI) / 4);
  p.oval(c[0], 0, -2, 5, 5);
  p.oval(c[2], 0, -2, 4, 4);
  p.oval(c[3], -0.5, -3, 3.5, 3);
  for (let i = 0; i <= 7; i++) {
    const a = i / 7,
      d = 4 * (1 - a),
      dx = sin(f * 0.78 + i * 0.83) * 2 * a;
    p.px(c[1], dx - d, i, 1 + 2 * d);
    p.px(c[2], dx - d * 0.7, i, 1 + 1.4 * d);
  }
  p.line(c[3], -3, 0, -6, -1 + s, 2);
  p.line(c[3], 3, 0, 6, -1 - s, 2);
  p.px(ink, -2, -3, 1, 2);
  p.px(ink, 1, -3, 1, 2);
  p.px("#fa85b6", -3, -1);
  p.px("#fa85b6", 2, -1);
  p.px(c[2], -1, 0, 2, 1);
  p.px(c[3], -2, 5 + s);
}
export const projectileNames = [
  "Lâmina",
  "Estrela",
  "Flecha",
  "Alma lunar",
  "Folha",
  "Fantasma",
  "Abelha",
  "Slime tóxico",
  "Estilhaço",
  "Biscoito",
  "Semente",
  "Bolha",
  "Raio solar",
  "Cristal",
];
export function projectile(k: number, frame: number, variant = 0) {
  const f = frame & 7,
    a = (f * tau) / 8,
    s = sin(a),
    u = f / 8;
  return raster(1000 + (k + 2) * 32 + 8 * variant + f, 32, (p) => {
    const c =
      k === -2
        ? rose
        : k === -1
          ? coral
          : k === 0 || k === 1 || k === 8 || k === 13
            ? ice
            : k === 4
              ? jade
              : k === 6
                ? honey
                : k === 5
                  ? shade
                  : violet;
    if (k < 0) {
      for (let i = 12; i >= 2; i--)
        p.dot(
          c[0] + "bd",
          -i,
          sin(i * 0.76 + a) * (i / 5),
          1 + round((12 - i) / 3),
        );
      p.oval("#42132b", 0, 0, 5);
      p.oval(c[1], 0, 0, 4);
      p.oval(c[2], 1, 0, 3);
      p.oval(white, 2, 0, 1.5);
      p.px(c[2], -10, 2 + s);
      p.px(c[2], -6, -3 + s);
    } else if (k === 0) {
      for (let i = -13; i <= 13; i++) {
        const t = i / 13,
          w = (1 - t * t) * 7,
          x = 6 - 12 * t * t;
        p.px(ice[0], x - w, i, 1 + w);
        p.px(ice[2], x - w * 0.64, i, 1 + w * 0.64);
        p.px(white, x - 1, i, 2);
      }
      p.glint(white, 4, 7 * s, 1);
    } else if (k === 1) {
      for (let i = 0; i < 8; i++)
        p.dot(
          c[i % 3],
          -4 - ((i + u * 10) % 10),
          cos(i * 3.1 + a) * 3,
          i % 3 === 2 ? 2 : 1,
        );
      for (let j = 0; j < 3; j++) {
        const w = 6 - j * 1.4;
        for (let i = 0; i < 5; i++) {
          const an = (i * tau) / 5 - PI * 0.5 + s * 0.22;
          p.poly(
            [c[0], c[2], white][j],
            0,
            0,
            cos(an - 0.64) * w * 0.54,
            sin(an - 0.64) * w * 0.54,
            cos(an) * w,
            sin(an) * w,
            cos(an + 0.64) * w * 0.54,
            sin(an + 0.64) * w * 0.54,
          );
        }
      }
    } else if (k === 2) {
      const h = variant === 2 ? ice : variant === 1 ? apricot : jade;
      p.line(ink, -9, 0, 9, 0, 3);
      p.line("#ffcf7a", -9, 0, 4, 0);
      for (const d of [-1, 1]) {
        p.line(ink, -5, 0, -9, d * 3, 3);
        p.line(h[1], -5, 0, -9, d * 3, 2);
        p.line(h[3], -7, d, -9, d * 2);
        p.line(ink, 3, d * 3, 9, 0, 3);
        p.line(h[0], 3, d * 3, 9, 0, 2);
        p.line(h[2], 3, d * 2, 9, 0);
        if (variant === 1) {
          p.line(h[0], -7, d, -13, d * (2 + s), 2);
          p.px(h[3], -12, d * (2 + s));
        }
        if (variant === 2) {
          p.line(ice[1], 1, d * 4, 5, d, 2);
          p.px(white, 1, d * 4);
          p.px(violet[2], -12, d * (2 + s), 2, 2);
        }
      }
      p.line(h[1], 2, 0, 9, 0, 2);
      p.line(white, 4, -1, 9, 0);
      p.px("#ffc95b", 1, -1, 1, 3);
    } else if (k === 3 || k === 5) {
      ghost(p, f, c);
    } else if (k === 4) {
      p.leaf(-6, s * 2, a, 2);
      p.leaf(0, 0, a * 0.5, 6);
    } else if (k === 6) {
      p.line(ink, -7, 0, -4, 0, 2);
      p.oval(ink, 0, 0, 6, 4);
      p.oval(honey[2], 0, 0, 5, 3);
      p.px("#613340", -3, -2, 2, 5);
      p.px("#713038", 0, -2, 1, 5);
      p.px("#431f32", 3, -1, 1, 2);
      p.px("#ff8863", 4, 1);
      const t = [0, 3, 5, 1][f % 4];
      p.oval("#77bce2", -3, -3 - t, 3, 1 + t / 3);
      p.oval("#d7fcff", -4, -3 - t, 2, 1 + t / 4);
      p.oval("#89dfef", 0, -3 - t, 2, 1 + t / 4);
      p.px(white, 0, -4 - t, 2, 1);
      if (variant)
        for (let i = -1; i <= 1; i++)
          p.line(apricot[3], 3, -4, 3 + i * 2, -6, 2);
    } else if (k === 7) {
      p.oval(ink, 0, 0, 6, 5);
      p.oval(toxin[1], 0, 0, 5, 4);
      p.oval(toxin[2], 0, -1, 5, 3);
      p.px(white, -3, -3, 3);
      for (const i of [-2, 2]) p.px(ink, i, -1, 1, 2);
      p.oval(toxin[2], -5, -8 + s, 1);
      p.oval(toxin[3], 3, -6 - s, 1);
    } else if (k === 8 || k === 13) {
      p.poly(c[0], -8, 0, -2, -4, 8, 0, -2, 4);
      p.poly(c[2], -6, 0, -2, -3, 7, 0, -2, 3);
      p.poly(white, -6, 0, -2, -3, 7, 0);
      p.px(c[1], -2, 0, 3);
      p.glint(c[2], -8 + s, -3, 1);
    } else if (k === 9) {
      for (const j of [-1, 1]) {
        p.line("#59233a", 2, 0, -3, 7 * j, 6);
        p.line("#c15c37", 2, 0, -3, 7 * j, 5);
        p.line("#ffbb5d", 2, 0, -3, 7 * j, 4);
        p.line("#fff290", 3, j, -2, 8 * j);
        p.dot("#783147", -2, 6 * j, 2);
        p.px("#733848", 1, 3 * j);
      }
      p.dot("#5c3045", 2, 0, 2);
      p.px("#fdc260", -8, 3 + s);
      p.px("#f7a451", -6, -4 - s);
    } else if (k === 10) {
      p.oval(ink, 0, 0, 4, 3);
      p.oval(apricot[1], 0, 0, 3, 2);
      p.px(apricot[3], -1, -1, 3);
      p.px("#802839", -1, 1, 2);
      p.leaf(-5, 1 + s, 1, 2, jade);
    } else if (k === 11) {
      bubble(p, 0, 0, 7, shade, f);
    } else if (k === 12) {
      p.poly(apricot[1], -14, 0, 1, -3, 8, 0, 1, 3);
      p.line(apricot[2], -8, 0, 6, 0, 3);
      p.line(white, -12, 0, 7, 0);
      p.glint(white, 4, 0, 2);
    }
  });
}

// The phase values describe impact timing, not a linear resize. Each layer
// has its own angular velocity, depth, lifetime and color ramp.
export function sparks(
  p: Pen,
  f: number,
  c: Palette,
  n = 18,
  r = 42,
  start = 0,
) {
  const t = (f + 1) / 12;
  for (let i = 0; i < n; i++) {
    const a = i * 2.399 + start,
      k = 1 - (i % 7) * 0.066,
      d = r * k * (1 - (1 - t) ** 3),
      len = 1 + 10 * (1 - t) ** 2;
    const x = cos(a) * d,
      y = sin(a) * d + 9 * t * t - 3;
    if (t > k + 0.17) continue;
    if (i % 4 === 0 && f < 7) p.glint(c[2], x, y, 1 + (f < 4 ? 1 : 0));
    else {
      p.line(c[1], x, y, x - len * cos(a), y - len * sin(a), f < 4 ? 2 : 1);
      p.px(c[3], x, y);
    }
  }
}
export function flash(p: Pen, f: number, c: Palette, r = 28) {
  const burst = [0.6, 1, 0.87, 0.5, 0.3, 0.12, 0][f] || 0;
  if (!burst) return;
  for (let j = 0; j < 2; j++) {
    const size = burst * (1 - j * 0.46);
    for (let i = 0; i < 12; i++) {
      const a = (tau * i) / 12 - 0.28,
        d = r * size * (i % 3 === 0 ? 1 : i % 2 === 0 ? 0.68 : 0.4);
      p.poly(
        j === 0 ? c[2] : white,
        cos(a + 0.5) * d * 0.36,
        sin(a + 0.5) * d * 0.36,
        cos(a) * d,
        sin(a) * d,
        cos(a - 0.5) * d * 0.36,
        sin(a - 0.5) * d * 0.36,
        0,
        0,
      );
    }
    p.oval(j ? white : c[3], 0, 0, r * 0.21 * size);
  }
}
// Arc length matches the attack's sweep; static angles are reused from cache.
export function slash(style: number, f: number, arc: number) {
  const sector = min(32, max(1, round(arc * 10)));
  return raster(4000 + (style * 40 + sector) * 16 + f, 96, (p) => {
    const a = sector / 10,
      c = [apricot, jade, ice][style] || apricot;
    const head = min(1, [0.27, 0.6, 0.88, 0.99][f] ?? 1),
      tail = max(0, (f - 3) / 10),
      speed = f / 11;
    for (let j = 2; j >= 0; j--) {
      let start = tail + j * 0.077,
        end = head - j * 0.07;
      if (start >= end) continue;
      const point = (u: number) => -a + 2 * a * u;
      const size = max(0, 1 - speed ** 1.9);
      for (let i = 0; i <= 200; i++) {
        const z = i / 200,
          u = start + (end - start) * z,
          an = point(u),
          rr = 41 - j * 5 - (1 - z) * (1 - z) * 6 - abs(sin(7 * an)) * j,
          w = round(sin(PI * z) ** 0.75 * (j ? 2.7 : 7) * size * (0.55 + z));
        if (w < 1) continue;
        if (
          (j === 2 && (z < 0.29 || z > 0.83)) ||
          (j === 1 && z > 0.41 && z < 0.48)
        )
          continue;
        const x = cos(an),
          y = sin(an);
        p.line(
          (j === 0 ? c[1] : c[2]) + (j ? "88" : "c4"),
          x * (rr - w),
          y * (rr - w),
          x * rr,
          y * rr,
        );
        if (j === 0) {
          p.line(
            c[2],
            x * (rr - w * 0.64),
            y * (rr - w * 0.64),
            x * rr,
            y * rr,
          );
          p.px(z > 0.44 ? white : c[3], x * rr, y * rr, 1, z > 0.7 ? 2 : 1);
        }
      }
    }
    const h = pointAt(head);
    function pointAt(u: number) {
      return (u * 2 - 1) * a;
    }
    if (f <= 5) p.glint(c[3], 39 * cos(h), 39 * sin(h), 5 - f * 0.7);
    for (let j = 0; j < 14; j++) {
      const u = (j * 0.382) % 1;
      if (u > head || u < tail - 0.17) continue;
      const z = pointAt(u) + 0.2 * speed,
        d = 25 + (j % 4) * 4 + 7 * speed,
        x = d * cos(z),
        y = d * sin(z) + speed * 2;
      if (style === 1 && j % 2 === 0)
        p.leaf(x, y, j + speed * 4, 3 - speed, jade);
      else if ((j + f) % 5 === 0)
        p.glint(style === 2 ? violet[2] : c[3], x, y, 1);
      else p.px(c[3], x, y);
    }
  });
}
function quake(p: Pen, f: number, c: Palette) {
  const t = (f + 1) / 12,
    d = 40 * (1 - (1 - t) ** 3);
  for (let i = 0; i < 10; i++) {
    const a = (tau * i) / 10 + sin(i) * 0.15,
      r = (0.6 + 0.38 * abs(sin(i * 3.42))) * d;
    let x = 0,
      y = 0;
    for (let j = 1; j <= 4; j++) {
      const b = a + (j % 2 === 0 ? -0.15 : 0.12),
        bx = (cos(b) * j * r) / 4,
        by = (sin(b) * j * r) / 4;
      p.line("#52203888", x, y, bx, by, 3);
      if (f < 9) p.line(f < 5 ? c[3] : c[1], x, y - 1, bx, by - 1);
      x = bx;
      y = by;
    }
  }
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 190; i++) {
      const a = (i * tau) / 190 + j * 0.1 + t * 0.4,
        rr = d - j * 5 + 1.43 * sin(i * 0.63);
      if (sin(9 * a) + sin(13 * a) < t * 2 - 1.5 + j * 0.7) continue;
      p.dot(
        j ? c[1] : c[f < 4 ? 3 : 2],
        rr * cos(a),
        rr * sin(a),
        f < 6 ? 2 : 1,
      );
    }
  for (let j = 0; j < 20; j++) {
    const a = 2.399 * j,
      r = (0.52 + (j % 5) * 0.09) * d,
      x = r * cos(a),
      y = r * sin(a) - sin(t * PI) * (8 + (j % 11)),
      w = f > 8 ? 1 : 2 + (j % 3);
    if (j % 3 === 0) {
      p.poly(
        "#52203d",
        x - w,
        y + w,
        x - 1,
        y - w,
        x + w,
        y - w * 0.6,
        x + w,
        y + w,
      );
      p.line("#c67850", x - w + 1, y, x + 1, y - w + 1, 2);
    } else {
      p.oval(c[0], x, y, w * 0.7, w * 0.88);
      p.oval(c[2], x, y - 1, w * 0.65, w * 0.72);
      p.px(white, x - 1, y - w);
      if (f < 6) p.line(c[2], x, y, x - 2 * cos(a), y + 3);
    }
  }
  flash(p, f, c, 23);
}
function frost(p: Pen, f: number) {
  const t = (f + 1) / 12,
    d = 32 * (1 - (1 - t) ** 3);
  for (let j = 0; j < 14; j++) {
    const a = (tau * j) / 14,
      x = cos(a),
      y = sin(a),
      k = j % 2 === 0 ? 1 : 0.74;
    const h = d * k,
      tail = h * (0.28 + 0.67 * t),
      w = (4 - 3 * t) * k,
      b = h * (0.6 + 0.36 * t);
    const tip = h + (j % 2 === 0 ? 8 : 4),
      u = x * b,
      v = y * b;
    p.poly(
      ice[0],
      x * tip,
      y * tip,
      u - y * w,
      v + x * w,
      x * tail,
      y * tail,
      u + y * w,
      v - x * w,
    );
    p.poly(ice[2], x * tip, y * tip, u + y * w, v - x * w, x * tail, y * tail);
    p.line(ice[3], x * tip, y * tip, u + y * w, v - x * w);
    if (f < 6) p.line(white, x * tip, y * tip, u, v);
    if (f > 3 && j % 2 === 0)
      p.glint(ice[3], x * (d * 0.77), y * (d * 0.77), 1);
  }
  sparks(p, f, ice, 13, 38);
  flash(p, f, ice, 30);
}
function vortex(p: Pen, f: number, c: Palette) {
  const t = f / 11,
    d = 34 * sin((0.13 + 0.84 * t) * PI);
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i < 72; i++) {
      const u = i / 72,
        a = t * 4 + (tau * j) / 5 + u * 1.64,
        r = (0.1 + 0.87 * u) * d,
        dx = r * cos(a),
        dy = r * sin(a),
        w = round(sin(u * PI) * 4);
      p.dot(c[1] + "ca", dx, dy, w + 1);
      p.dot(c[2], dx, dy, max(1, w - 1));
      if (u > 0.5) p.px(white, dx, dy);
    }
    const a = t * 4 + (tau * j) / 5 + 1.64;
    p.glint(c[3], cos(a) * d, sin(a) * d, 1);
  }
  sparks(p, f, c, 12, 41);
}
function comet(p: Pen, f: number) {
  const t = f / 11;
  if (f < 5) {
    const y = -35 + 10 * f,
      x = -0.35 * y;
    for (let j = 0; j < 3; j++) {
      const w = 10 - j * 3;
      p.poly(
        [violet[1], ice[1], ice[3]][j],
        x - w,
        y - 1,
        x + 21,
        y - 48,
        x + w,
        y - 1,
      );
      p.oval([violet[1], ice[1], ice[3]][j], x, y, w);
    }
    p.glint(white, x, y, 9);
  }
  if (f >= 3) {
    const q = f - 3;
    flash(p, q, ice, 38);
    sparks(p, q, violet, 19, 40);
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++) {
        let x = d * (9 * i + q * 3),
          h = (1 - t) * (23 + 10 * cos(i));
        p.poly(ice[1] + "b7", x - 6, 3, x + d * (h + 6), -h, x + 6, 3);
        p.line(ice[3], x, 2, x + d * (h + 6), -h, 2);
      }
  }
}
export const vfxNames = [
  "Corte de carvalho",
  "Floresta ancestral",
  "Lâmina celestial",
  "Terremoto de mel",
  "Inverno eterno",
  "Chuva de meteoros",
  "Bolhas de slime",
  "Rajada de folhas",
  "Último suspiro",
  "Mel dourado",
  "Esporos",
  "Sol nascente",
  "Procissão dos espíritos",
  "Brasa",
  "Raízes da lua",
  "Ceifador",
];
export function vfx(id: number, frame: number) {
  const f = frame % 12,
    t = (f + 1) / 12;
  if (id < 3) return slash(id, f, 1.66);
  return raster(id * 16 + f, 96, (p) => {
    switch (id) {
      case 3:
        quake(p, f, honey);
        break;
      case 4:
        frost(p, f);
        break;
      case 5:
        comet(p, f);
        break;
      case 6:
        for (let j = 0; j < 11; j++) {
          const a = j * 2.4,
            d = (0.62 + (j % 5) * 0.095) * 37 * sqrt(t);
          bubble(
            p,
            d * cos(a),
            d * sin(a) - 8 * t,
            max(1, round((7 + (j % 3)) * (1 - t))),
            j % 2 ? shade : ice,
            j + f,
          );
        }
        flash(p, f, shade, 34);
        break;
      case 7:
      case 10:
        for (let j = 0; j < 17; j++) {
          const a = j * 2.4 + t,
            d = (0.55 + (j % 4) * 0.13) * 39 * sqrt(t);
          const x = d * cos(a),
            y = d * sin(a) - 5 * t;
          if (id === 7) p.leaf(x, y, a + t * 3, 5 - 3 * t);
          else {
            p.oval(toxin[1] + "55", x, y, 7 - t * 3);
            p.oval(toxin[2] + "c7", x - 1, y - 3, 3 - 2 * t);
            p.px(toxin[3], x - 2, y - 4);
          }
        }
        sparks(p, f, id === 7 ? jade : toxin, 13, 32);
        break;
      case 8:
        for (let j = 0; j < 5; j++)
          for (const i of [-1, 1]) {
            const x = i * (4 + j * 4),
              y = -sin(t * PI) * 18 + j * 6;
            p.poly(
              honey[2],
              x,
              y,
              x + 19 * i,
              y - 10,
              x + 14 * i,
              y + 1,
              x,
              y + 6,
            );
            p.line(honey[3], x, y, x + 19 * i, y - 10, 3);
          }
        flash(p, f, apricot);
        sparks(p, f, honey);
        break;
      case 9:
        for (let j = 0; j < 14; j++) {
          const x = cos(j * 2.4) * sqrt(t) * 38,
            y = sin(j * 2.4) * sqrt(t) * 23 - sin(PI * t) * 19;
          p.oval(honey[0], x, y, 3, 4);
          p.oval(honey[2], x, y - 1, 3, 3);
          p.px(white, x - 1, y - 3, 2);
        }
        sparks(p, f, honey, 8, 32);
        break;
      case 11:
        for (let j = 0; j < 12; j++) {
          let a = t + (j * tau) / 12,
            d = 13 + 25 * t;
          p.leaf(cos(a) * d, sin(a) * d, a, 8 - 4 * t, apricot);
        }
        flash(p, f, honey, 44);
        sparks(p, f, apricot);
        break;
      case 12:
        vortex(p, f, shade);
        break;
      case 13:
        for (let j = -2; j <= 2; j++) {
          const w = abs(j),
            s = sin(PI * t * 0.94);
          flame(
            p,
            j * 7,
            16 - w * 2,
            (51 - w * 15) * s,
            10 - w * 2,
            f * 0.9 + j,
            coral,
          );
        }
        sparks(p, f, apricot, 14, 32);
        break;
      case 14:
        for (let j = 0; j < 8; j++) {
          const x = (j - 3.5) * 8.7,
            h = (18 + 15 * abs(cos(j))) * sin(PI * t),
            k = sin(j * 2) * 7;
          p.poly(
            "#4e244b",
            x - 5,
            12,
            x - 4 + k * 0.5,
            13 - h * 0.5,
            x + k,
            12 - h,
            x + 5,
            12,
          );
          p.line("#f47484", x - 3, 12, x + k, 12 - h, 2);
          p.leaf(x + k * 0.5, 12 - h * 0.55, j, 4, rose);
        }
        sparks(p, f, rose, 11, 30);
        break;
      case 15:
        vortex(p, f, rose);
        break;
    }
  });
}

export type Prop =
  | "chest"
  | "legendary"
  | "gem"
  | "amber"
  | "berry"
  | "flower"
  | "burn"
  | "ice"
  | "dazed"
  | "moon"
  | "eclipse"
  | "bee"
  | "ember"
  | "warning"
  | "shackle";
const propKeys: Record<Prop, number> = {
  chest: 0,
  legendary: 1,
  gem: 2,
  amber: 3,
  berry: 4,
  flower: 5,
  burn: 6,
  ice: 7,
  dazed: 8,
  moon: 9,
  eclipse: 10,
  bee: 11,
  ember: 12,
  warning: 13,
  shackle: 14,
};
export function prop(kind: Prop, frame: number) {
  const f = frame & 7,
    t = (f * PI) / 4;
  return raster(2000 + propKeys[kind] * 8 + f, 32, (p) => {
    switch (kind) {
      case "chest":
      case "legendary": {
        const rare = kind === "legendary",
          body = rare ? violet : coral,
          trim = rare ? honey : apricot;
        p.oval("#26162d78", 0, 7, 12, 2);
        p.px(ink, -10, -5, 21, 13);
        p.px(ink, -8, -7, 17, 3);
        p.px(body[0], -9, -4, 19, 11);
        p.px(body[1], -7, -6, 15, 4);
        p.px(body[2], -7, -5, 14);
        p.px(body[1], -6, 2, 13, 2);
        p.px(ink, -9, -1, 19, 2);
        p.px(trim[2], -9, -1, 18);
        for (const x of [-8, 6]) {
          p.px(trim[0], x, -5, 3, 12);
          p.px(trim[2], x, -5, 2, 11);
          p.px(trim[3], x, -5, 2, 2);
          p.px(trim[0], x, -2, 2);
          p.px(trim[0], x, 4);
          if (rare) {
            const d = x < 0 ? -1 : 1;
            p.line(honey[1], x, 0, 13 * d, -7, 2);
            p.line(honey[3], x, 0, 13 * d, -7);
            p.line(honey[2], x, -2, 14 * d, -4, 2);
          }
        }
        p.dot(ink, 0, 0, 7);
        p.dot(trim[2], 0, 0, 5);
        if (rare) {
          p.oval(ice[1], 0, 0, 2);
          p.px(ice[3], 0, -1);
          p.px(ice[2], 0, 0);
        } else {
          p.oval("#472034", 0, -1, 1);
          p.px("#472034", 0, 0, 1, 2);
        }
        p.px(trim[1], -8, 6, 17);
        if (f < 5) p.glint(white, -6 + f * 3, -5, 1 + round(sin(t)));
        if (rare) p.glint("#ffed8f", 0, -11 + sin(t), 2);
        break;
      }
      case "gem":
      case "amber": {
        const c = kind === "gem" ? ice : honey;
        p.poly(ink, -4, -1, -2, -4, 2, -4, 4, -1, 0, 4);
        p.poly(c[1], -3, -1, -2, -3, 2, -3, 3, -1, 0, 3);
        p.px(c[2], -2, -2, 5, 2);
        p.line(c[3], -2, -2, -1, 0);
        p.px(c[0], 1, 0, 2);
        p.px(white, -1, -2, 2);
        if (f === 0) p.glint(white, 2, -2, 1);
        break;
      }
      case "berry":
        p.line(ink, -2, -2, 1, -6, 2);
        p.leaf(3, -5, -0.6, 3);
        p.oval(ink, 0, 1, 5, 5);
        p.oval(rose[1], 0, 1, 4, 4);
        p.px(rose[0], -2, 3, 5);
        p.px(rose[2], -2, -1, 3, 2);
        p.px(white, -2, -1, 2);
        if (f <= 2) p.glint(white, 3, -2, 1);
        break;
      case "flower":
        p.line(jade[1], 0, 0, 0, 7, 2);
        p.leaf(3, 5, -0.7, 4);
        p.leaf(-3, 4, 0.7, 3);
        for (let i = 0; i < 6; i++) {
          const a = (i * PI) / 3 + 0.3 * sin(t),
            x = 4 * cos(a),
            y = 4 * sin(a) - 3;
          p.oval(rose[0], x, y, 3);
          p.oval(rose[2], x, y, 2);
          p.px(rose[3], x - 1, y - 1);
        }
        p.oval("#9f3341", 0, -3, 3);
        p.oval(honey[2], 0, -3, 2);
        p.px(honey[3], -1, -4, 2);
        break;
      case "burn":
      case "ember":
        flame(
          p,
          0,
          4,
          kind === "burn" ? 10 + sin(t) * 2 : 16,
          kind === "burn" ? 3 : 6,
          t,
          coral,
        );
        p.px(apricot[2], -3 + sin(t) * 2, -6 - f * 0.6, 1, 2);
        break;
      case "ice":
        for (let j = -2; j <= 2; j++) {
          const x = j * 4,
            y = 7 + sin(j * 3) * 3,
            h = 9 + 6 * sin(j * 1.6 + 1.8);
          p.poly(ice[1] + "be", x - 3, y, x + j * 2, y - h, x + 4, y);
          p.poly(ice[2] + "bd", x - 3, y, x + j * 2, y - h, x + 1, y);
          p.line(ice[3], x - 3, y, x + j * 2, y - h);
        }
        p.glint(white, 3 * sin(t), -3, 1);
        break;
      case "dazed":
        for (let i = 0; i < 3; i++) {
          const a = t + (i * tau) / 3;
          p.glint(i === 0 ? white : honey[2], cos(a) * 7, sin(a) * 2, 1);
        }
        break;
      case "moon":
      case "eclipse": {
        const c = kind === "eclipse" ? honey : violet;
        if (kind === "eclipse") {
          p.oval(violet[2], 0, 0, 6);
          p.oval("#371c67", 0, 0, 5);
          p.oval("#151133", 1, -1, 4);
        }
        for (let i = 0; i < 24; i++) {
          const a = (i / 23) * PI * 1.25 + PI * 0.38;
          p.dot(c[0], 6 * cos(a), 6 * sin(a), 3);
        }
        for (let i = 0; i < 24; i++) {
          const a = (i / 23) * PI * 1.25 + PI * 0.38;
          p.dot(c[2], 6 * cos(a), 6 * sin(a), 2);
          p.dot(c[3], 5 * cos(a), 5 * sin(a), 1);
        }
        p.glint(white, 2 + sin(t), 1, 1);
        p.px(c[2], 5 + cos(t), -4 + sin(t));
        break;
      }
      case "bee": // An independent crown and halo identify the queen.
        p.g.drawImage(projectile(6, f, 1), -16, -16);
        p.line(apricot[2], -3, -9, 4, -9, 2);
        p.line(apricot[3], -3, -9, -4, -12, 2);
        p.line(apricot[3], 4, -9, 5, -12, 2);
        p.line(apricot[3], 0, -10, 0, -13, 2);
        p.px(rose[1], 0, -10);
        break;
      case "warning":
        p.line(rose[0], 0, -6, 0, 1, 4);
        p.line(rose[3], 0, -6, 0, 1, 2);
        p.dot(rose[2], 0, 5, 3);
        p.px(white, 0, 4);
        break;
      case "shackle":
        p.oval(apricot[1], 0, 2, 5, 1);
        p.oval(apricot[3], -3, 1, 2, 1);
        p.px(white, 3, 2);
        break;
    }
  });
}
export function pool(kind: "poison" | "honey" | "fire" | "ice", frame: number) {
  const f = frame & 7,
    c =
      kind === "poison"
        ? toxin
        : kind === "honey"
          ? honey
          : kind === "fire"
            ? coral
            : ice;
  return raster(
    2800 + 8 * ["poison", "honey", "fire", "ice"].indexOf(kind) + f,
    64,
    (p) => {
      for (let i = 0; i < 120; i++) {
        const a = (i * tau) / 120,
          d = 27 + 2 * sin(a * 5) + 2 * sin(a * 9 + f * 0.78),
          x = cos(a) * d,
          y = sin(a) * d;
        p.line(c[1] + "25", 0, 0, x, y);
        p.dot(c[2] + "a0", x, y, 2);
        if (i % 12 < 4) p.px(c[3] + "d5", x * 0.94, y * 0.94);
      }
      for (let i = 0; i < 11; i++) {
        const h = (i * 5 + f) % 8,
          x = sin(i * 3.81) * (9 + i * 1.24),
          y = cos(i * 3.81) * (9 + i * 1.24);
        if (kind === "poison") {
          p.oval(c[2] + "91", x, y - h, 1 + h * 0.29);
          p.px(c[3], x - 1, y - h - 1);
        } else if (kind === "fire") {
          flame(p, x, y + 3, 6 + (h % 5) * 2, 2 + (i % 3), h * 0.78, c);
        } else if (kind === "ice") {
          p.glint(c[3], x, y, h < 4 ? 1 : 2);
        } else {
          p.oval(c[1] + "cc", x, y, 3, 2);
          p.px(c[3], x - 1, y - 1, h > 4 ? 3 : 2);
        }
      }
    },
  );
}
