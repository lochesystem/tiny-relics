import { drawBoss } from "./bossArt.ts";
import type { Run } from "./run.ts";

const tau = Math.PI * 2;
const { sin, cos, round } = Math;
// Compose the hit highlight on a transparent surface so it never flashes the map.
let layer: HTMLCanvasElement | undefined;
export function actor(g: CanvasRenderingContext2D, r: Run) {
  const b = r.encounter;
  if (!b) return;
  const { x, y, p, pose, angle } = b,
    t = r.time,
    wood = r.forest;
  const intro = pose === "intro",
    death = pose === "death",
    pulse = pose === "transform";
  const bright = wood ? "#c6fffa" : "#fff0ac",
    mid = wood ? "#7ae8fe" : "#ff954b",
    shade = wood ? "#776bec" : "#cf4652";
  g.save();
  g.translate(round(x), round(y));
  const pixel = (x: number, y: number, c: string, d = 1) => {
    g.fillStyle = c;
    g.fillRect(round(x), round(y), d, d);
  };
  const star = (x: number, y: number) => {
    pixel(x - 1, y, mid);
    pixel(x + 1, y, mid);
    pixel(x, y - 1, mid);
    pixel(x, y + 1, mid);
    pixel(x, y, bright);
  };
  // Summoning seal, leaf spiral or copper dial
  if (intro || pulse || death) {
    const a = Math.sin(Math.PI * p);
    g.globalAlpha = a;
    const rad = death ? 36 * (1 - p) : 22 + 22 * Math.min(1, p * 3);
    for (let i = 0; i < 144; i++) {
      let u = (tau * i) / 144 + t * 0.45;
      pixel(cos(u) * rad, 24 + sin(u) * rad * 0.37, i % 6 === 0 ? bright : mid);
      if (i % 18 === 0)
        star(cos(u) * (rad + 4), 24 + sin(u) * (rad + 4) * 0.37);
      if (!wood && i % 12 < 8)
        pixel(cos(u) * (rad - 5), 24 + sin(u) * (rad - 5) * 0.37, bright);
    }
    g.globalAlpha = 1;
  }
  if (!layer) {
    layer = document.createElement("canvas");
    layer.width = layer.height = 192;
  }
  const ctx = layer.getContext("2d")!;
  ctx.clearRect(0, 0, 192, 192);
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  drawBoss(ctx, wood, 96, 96, t, r.phase, pose, p, angle);
  ctx.restore();
  if (r.boss && r.boss.flash > 0.048 && !death) {
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = "rgba(255,247,230," + (r.boss.flash - 0.048) * 8 + ")";
    ctx.fillRect(0, 0, 192, 192);
    ctx.restore();
  }
  if (Math.abs(x - r.p.x) < 32 && r.p.y < y && y - r.p.y < 46)
    g.globalAlpha = 0.7;
  const rise = pose === "jump" ? round(36 * sin(p * Math.PI)) : 0;
  if (rise > 0) {
    g.fillStyle = "#14112888";
    g.fillRect(-15, 21, 30, 4);
    g.fillRect(-10, 19, 20, 8);
  }
  g.drawImage(layer, -96, -96 - rise);
  g.globalAlpha = 1;
  if ((death || intro || pulse) && r.save.particles) {
    for (let i = 0; i < 32; i++) {
      const u = (i * 0.618) % 1,
        q = (p - u * 0.34) / 0.66;
      if (q <= 0 || q >= 1) continue;
      const a = i * 2.4 + (wood ? 2 : 0.4) * q;
      const rad = (intro ? 1 - q : q) * (26 + u * 35);
      const dx = rad * cos(a),
        dy = wood
          ? 16 - q * 78 + 8 * sin(a)
          : rad * sin(a) + (death ? 42 * q * q : 0);
      g.globalAlpha = sin(Math.PI * q);
      if (wood && i % 3 === 0) {
        const f = 1 + round(Math.abs(sin(t * 18 + i)) * 2);
        pixel(dx - f, dy, mid, 2);
        pixel(dx + f, dy, bright, 2);
        pixel(dx, dy + 2, shade);
      } else if (i % 4 === 0) star(dx, dy);
      else {
        pixel(dx, dy, shade, 3);
        pixel(dx, dy, mid, 2);
        pixel(dx, dy, bright);
      }
    }
  }
  g.restore();
}
