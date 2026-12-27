import { deathArt, bell } from "./bellArt.ts";
import { pixels, surface, type Ctx } from "./pixels.ts";
import { interval, duration } from "./requiem.ts";
import type { Run } from "./run.ts";
const { sin, cos, round: R, PI } = Math;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const ghosts = new Map<number, HTMLCanvasElement>();
let emblem = "";
export function bellIcon() {
  if (!emblem) {
    const g = surface(32);
    bell(g, 16, 16, 5, 0.4);
    emblem = g.canvas.toDataURL();
  }
  return emblem;
}
// Render the whole articulated figure before applying opacity. The floor
// shows through the cloak without revealing joints or hidden weapon parts.
function ghost(t: number) {
  const f = Math.floor(t * 60 + 1e-7) % 300;
  const old = ghosts.get(f);
  if (old) return old;
  const g = surface(160),
    u = f / 60,
    advance = smooth((u - 4.28) / 0.52) * (1 - smooth((u - 4.8) / 0.18)),
    hit = u > 4.8 ? smooth((u - 4.8) / 0.2) : 1 - smooth(u / 0.48);
  deathArt(
    g,
    80,
    80,
    (u * PI) / 5,
    2,
    0.66 * advance,
    0.79 * hit,
    false,
    1,
    false,
    true,
    0.54 + 0.17 * sin(u * PI * 0.8) + 0.27 * advance,
    0.22 * sin(u * PI * 0.4),
  );
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "#197ff93b";
  g.fillRect(0, 0, 160, 160);
  ghosts.set(f, g.canvas);
  return g.canvas;
}
const ice = ["#4543b7", "#4066f4", "#239dff", "#3be5ff", "#c6ffff"];
const positions = [
  [-53, -63],
  [58, -64],
  [-64, -32],
  [65, -32],
  [-49, -3],
  [49, -3],
];
function aura(g: Ctx, t: number, burst: number) {
  const { line, dot } = pixels(g);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6 + t * 2.7;
    for (let n = 0; n < 15; n++) {
      const u = a + n * 0.03,
        d = 29 + burst * 6,
        x = R(d * cos(u)),
        y = R(4 + sin(u) * 10);
      line(
        x,
        y,
        x + R((14 - n) * 0.35),
        y - R((14 - n) * 0.31),
        ice[Math.min(4, Math.floor((n + (i % 3)) / 4))],
        2,
      );
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = t * 0.85 + i * 2.4,
      q = (t * 1.32 + i * 0.37) % 1;
    const x = R(29 * cos(a)),
      y = R(3 + 9 * sin(a) - q * 25);
    if (Math.abs(x) < 11) continue;
    line(x, y, x, y - R(7 * sin(PI * q)), ice[i % 4]);
    dot(x, y - 10, ice[4]);
  }
}
export function apparition(g: Ctx, r: Run, player: () => void) {
  const c = r.requiem.cast!,
    age = r.time - c.start,
    t = Math.floor((age + 1e-8) * 60) / 60;
  const u = t % interval,
    entry = smooth(t / 0.65),
    exit = smooth((duration - t) / 0.36);
  const burst = 1 - smooth(u / 0.45),
    swell = smooth((u - 4.23) / 0.77);
  const { line, star, dot } = pixels(g);
  const y = -52 + R(14 * (1 - entry) + 3 * sin(t * 3)),
    x = R(2 * sin(t * 2));
  g.save();
  g.imageSmoothingEnabled = false;
  g.save();
  g.globalAlpha = 0.77 * entry * exit;
  for (const s of [-1, 1])
    for (let n = 0; n < 3; n++) {
      for (let i = 0; i < 39; i++) {
        const q = i / 39,
          h =
            s *
            (13 +
              3 * n +
              q * (13 + 5 * n) +
              sin(q * 6 - t * 5 + n * 0.57) * 7 +
              burst * q * 13);
        const v = y - 3 + q * 47 + n * 2 + 3 * sin(t * 4 + n + q * 3);
        const width = R((1 - q) * (4 - n) + 0.25);
        if (width) line(h, v, h + s * width, v, ice[n], 2);
        if ((i + 5 * n + Math.floor(t * 14)) % 15 === 0)
          dot(h + s * 5, v - 2, ice[4], 1);
      }
    }
  g.restore();
  g.save();
  g.globalAlpha =
    (0.68 + 0.04 * sin(t * 4) + swell * 0.1) * entry * (0.78 + 0.22 * exit);
  g.drawImage(ghost(t), x - 80, y - 80);
  g.restore();
  for (let i = c.count; i < 6; i++) {
    const [px, py] = positions[i],
      cue = i === c.count ? swell : 0;
    const a = smooth((age - 0.05 * i) / 0.44);
    if (a <= 0) continue;
    g.save();
    const bx = R(px * (0.68 + 0.32 * a) + 3 * cos(t * 2 + i)),
      by = R(py + 4 * sin(t * 2 + i) - cue * 4);
    g.translate(bx, by);
    g.globalAlpha = a * (i === c.count ? 1 : 0.79);
    if (i === c.count) {
      star(-11, -8, "#fff8bd", 2 + R(cue * 2));
      star(10, 6, "#ffdc71", 2);
    }
    g.rotate(0.09 * sin(t * 3 + i) + cue * 0.39 * sin(t * 17));
    bell(g, 0, 0, i, t);
    g.restore();
  }
  aura(g, t, burst);
  g.translate(0, -R((5 + 1.5 * sin(t * 4)) * entry * exit));
  player();
  g.restore();
}
export function afterToll(g: Ctx, r: Run) {
  const rite = r.requiem,
    t = r.time - rite.tollAt;
  if (t < 0 || t > 0.68) return;
  const { line, dot, star } = pixels(g),
    q = t / 0.68;
  g.save();
  g.globalAlpha = (1 - q * q) * (r.save.particles ? 1 : 0.54);
  if (rite.toll === 6 && q < 0.72) {
    g.save();
    g.globalAlpha = 0.56 * (1 - q / 0.72);
    g.drawImage(
      ghost(t),
      R(rite.center.x) - 80,
      R(rite.center.y - 52 - q * 24) - 80,
    );
    g.restore();
  }
  const d = 12 + 260 * (1 - (1 - q) ** 2);
  for (let i = 0; i < 120; i++) {
    const a = (PI * i) / 60,
      dx = cos(a),
      dy = sin(a),
      x = rite.center.x + d * dx,
      y = rite.center.y + d * dy;
    line(x, y, x - dy * 6, y + dx * 6, ice[2 + (i % 3)], i % 3 ? 1 : 2);
  }
  for (const p of rite.souls) {
    if (Math.abs(p.x - r.p.x) > 350 || Math.abs(p.y - r.p.y) > 245) continue;
    const x = R(p.x),
      y = R(p.y - 8 - q * 16);
    star(x, y, "#beffff", R(1 + (1 - q) * 5));
    if (r.save.particles)
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3 + q,
          dx = cos(a) * q * 15,
          dy = sin(a) * q * 14;
        line(x + dx, y + dy, x + dx * 0.6, y + dy * 0.6, ice[i % 4], 2);
        dot(x + dx, y + dy - 2, "#fff1a9");
      }
  }
  g.restore();
}
