import { forest } from "./forest";
import { creatures } from "./creatures";
import { Run, type Enemy, angle, dist } from "./run.ts";
import { icons } from "./icons";
import { dungeon } from "./dungeon";
export const load = (name: string) => {
  const i = new Image();
  i.src = "./" + name;
  return i;
};
export const hero = load("hero-small.png"),
  mobs = load("enemies.png");
const tau = Math.PI * 2;
const halos = new Map<string, HTMLCanvasElement>();
function light(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  c: string,
) {
  if (!halos.has(c)) {
    const can = document.createElement("canvas");
    can.width = can.height = 64;
    const p = can.getContext("2d")!,
      grad = p.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, c + "aa");
    grad.addColorStop(0.36, c + "42");
    grad.addColorStop(1, c + "00");
    p.fillStyle = grad;
    p.fillRect(0, 0, 64, 64);
    halos.set(c, can);
  }
  g.save();
  g.globalCompositeOperation = "lighter";
  g.drawImage(halos.get(c)!, x - r, y - r, 2 * r, 2 * r);
  g.restore();
}
export function player(
  g: CanvasRenderingContext2D,
  t: number,
  k: number,
  dir = 0,
  flip = 1,
  frame = -1,
) {
  const f =
    frame < 0 ? (dir === 0 ? Math.floor(t * 5) % 8 : 1) : Math.floor(frame) % 8;
  g.save();
  g.scale(flip, 1);
  g.drawImage(
    hero,
    24 * f,
    32 * (frame < 0 && dir === 0 ? 3 : dir),
    24,
    32,
    -12,
    -30,
    24,
    32,
  );
  g.drawImage(icons[k], 4, -14 + Math.round(Math.sin(t * 5)), 13, 13);
  g.restore();
}
export class View {
  ruins = dungeon();
  woods?: ReturnType<typeof forest>;
  map: ReturnType<typeof dungeon> = this.ruins;
  sprites = creatures();
  terrain(wood: boolean) {
    return wood ? (this.woods ??= forest()) : this.ruins;
  }
  preview(wood: boolean) {
    const el = document.createElement("canvas");
    el.width = 250;
    el.height = 65;
    const c = el.getContext("2d")!;
    const map = this.terrain(wood),
      x = 415,
      y = wood ? 110 : 26;
    c.translate(-x, -y);
    c.drawImage(map.floor, 0, 0);
    for (const b of map.obstacles)
      if (b.x >= x - 35 && b.x < x + 285 && b.y >= y && b.y < y + 124)
        map.drawFront(c, b.x, b.y);
    map.draw(c, x, y, 250, 65, 0);
    return el;
  }
  cx = 540;
  cy = 240;
  draw(g: CanvasRenderingContext2D, r: Run, w: number, h: number, dt: number) {
    const p = r.p,
      t = r.time,
      k = r.weapon,
      col = r.w.color;
    const jitter = () =>
      r.save.shake && r.shake > 0 ? (Math.random() - 0.5) * r.shake * 23 : 0;
    this.cx += (p.x - this.cx) * (1 - Math.exp(-dt * 10));
    this.cy += (p.y - this.cy) * (1 - Math.exp(-dt * 10));
    const l = Math.round(
        Math.max(0, Math.min(1080 - w, this.cx - w / 2 + jitter())),
      ),
      top = Math.round(
        Math.max(0, Math.min(1440 - h, this.cy - h / 2 + jitter())),
      );
    r.camera = { left: l, top, width: w, height: h };
    g.save();
    g.imageSmoothingEnabled = false;
    g.translate(-l, -top);
    g.drawImage(this.map.floor, l, top, w, h, l, top, w, h);
    const box = (x: number, y: number, b: number, h: number, c: string) => {
      g.fillStyle = c;
      g.fillRect(Math.round(x), Math.round(y), b, h);
    };
    const visible = (q: { x: number; y: number }) =>
      q.x > l - 45 && q.x < l + w + 45 && q.y > top - 20 && q.y < top + h + 56;
    function ring(
      x: number,
      y: number,
      radius: number,
      c: string,
      width = 1,
      start = 0,
      end = tau,
    ) {
      g.beginPath();
      g.strokeStyle = c;
      g.lineWidth = width;
      g.arc(x, y, radius, start, end);
      g.stroke();
    }
    for (const z of r.zones) {
      g.fillStyle = r.forest ? "#fd69ac55" : "#ff62634a";
      ring(z.x, z.y, z.r, "#ff997c");
      g.fill();
      ring(z.x, z.y, z.r * (1 - z.ttl / z.duration), "#ffe092", 2);
    }
    for (const b of r.chests) {
      const { x, y } = b;
      light(g, x, y - 7, 25, "#ffaf40");
      box(x - 9, y - 12, 18, 13, "#2d1934");
      box(x - 7, y - 11, 14, 10, "#b85c38");
      box(x - 7, y - 10, 14, 2, "#ffb648");
      box(x - 8, y - 7, 16, 2, "#53213a");
      box(x - 2, y - 7, 4, 4, "#ffdc67");
      box(x - 1, y - 17 + Math.sin(t * 5), 2, 3, "#ffeab5");
    }
    for (const b of r.drops) {
      if (!visible(b)) continue;
      const x = Math.round(b.x),
        y = Math.round(b.y - 3 + Math.cos(t * 3 + b.x)),
        c = b.value >= 3 ? "#ffd76c" : "#73dfff";
      light(g, x, y, 9, c);
      box(x - 2, y - 1, 5, 3, c);
      box(x - 1, y - 2, 3, 5, c);
      box(x - 1, y - 1, 2, 2, "#f7ffff");
    }
    const chars: (Enemy | null | { x: number; y: number })[] = [
      ...r.enemies.filter((e) => e.hp > 0 && visible(e)),
      ...this.map.obstacles.filter(visible),
    ];
    chars.push(null);
    chars.sort((a, b) => (a || p).y - (b || p).y);
    for (const e of chars) {
      if (e && !("k" in e)) {
        g.save();
        if (r.forest && Math.abs(p.x - e.x) < 32 && p.y < e.y && p.y > e.y - 70)
          g.globalAlpha = 0.4;
        this.map.drawFront(g, e.x, e.y);
        g.restore();
        continue;
      }
      const x = Math.round((e || p).x),
        y = Math.round((e || p).y),
        scale = e?.k === 8 ? 2 : e?.elite ? 1.4 : 1;
      g.save();
      g.translate(x, y);
      g.scale(scale, scale);
      box(-7, -2, 14, 4, "#27133166");
      box(-5, 2, 10, 1, "#28143442");
      if (e) {
        if (e.charge > 0.38) {
          g.save();
          g.rotate(e.angle);
          box(0, -6, 83, 12, "#ff6b6755");
          box(0, 0, 83, 1, "#ffc29a");
          g.restore();
        }
        if (e.elite || e.k === 8) light(g, 0, -9, 26, "#fc775e");
        if (e === r.target && dist(p, e) < r.range + 22) {
          for (const side of [-1, 1]) {
            box(side * 11, -4, 1, 4, "#fff4dc");
            box(side * 11 - (side > 0 ? 3 : 0), -1, 4, 1, "#fff4dc");
          }
        }
        if (e.hp < e.max && e.k !== 8) {
          box(-8, -26, 16, 3, "#271530");
          box(
            -7,
            -25,
            Math.ceil((e.hp / e.max) * 14),
            1,
            e.elite ? "#ffce6f" : "#ff736c",
          );
        }
        if (e.stun > 0) light(g, 0, -10, 14, "#6ceaff");
        if (e.burn > 0) light(g, 0, -7, 15, "#ff8148");
        g.scale(e.face, 1);
        const drawMob = () =>
          g.drawImage(
            r.forest ? this.sprites : mobs,
            32 * (Math.floor(t * 7 + e.id) % 4),
            e.k * 32,
            32,
            32,
            -16,
            -30,
            32,
            32,
          );
        drawMob();
        if (e.flash > 0) {
          g.globalCompositeOperation = "lighter";
          g.globalAlpha = 0.75;
          drawMob();
        }
      } else {
        if (r.inv > 0 && Math.floor(t * 14) % 2) g.globalAlpha = 0.5;
        player(g, t, k, r.dir, r.face, r.walking ? r.frame : -1);
      }
      g.restore();
    }
    this.map.draw(g, l, top, w, h, t);
    if (r.reaper) {
      const x = Math.round(r.reaper.x),
        y = Math.round(r.reaper.y);
      box(l, top, w, h, "#29042555");
      light(g, x, y - 24, 52, "#f62862");
      g.save();
      g.translate(x, y);
      g.scale(x > p.x ? -2 : 2, 2);
      g.drawImage(
        this.sprites,
        32 * (Math.floor(t * 9) % 4),
        9 * 32,
        32,
        32,
        -16,
        -30,
        32,
        32,
      );
      g.restore();
      if (r.reaped) {
        ring(p.x, p.y - 9, 20, "#ffcede", 4, -2, 0.6);
        light(g, p.x, p.y - 10, 44, "#ff3867");
      }
    }
    if (k === 3)
      for (const m of r.moons) {
        const x = m.x,
          y = m.y - 6;
        light(g, x, y, 15, col);
        ring(x, y, 5, "#f5dfff", 3, 0.6, 4.3);
      }
    for (const b of r.shots) {
      if (!visible(b)) continue;
      const c = b.k === -2 ? "#ff7aca" : b.k < 0 ? "#ff6446" : col;
      g.save();
      g.translate(Math.round(b.x), Math.round(b.y) - 7);
      light(g, 0, 0, 15, c);
      if (b.k === 5) {
        box(-4, -4, 8, 8, c);
        box(-3, -5, 6, 10, "#e0fff1");
        box(-2, -2, 1, 2, "#45355d");
        box(1, -2, 1, 2, "#45355d");
      } else {
        g.rotate(b.a);
        box(-11, -1, 10, 2, c + "77");
        if (b.k === 2) {
          box(-6, 0, 9, 1, "#ffe9b2");
          box(1, -1, 2, 3, "#c5ffd8");
        } else {
          box(-3, -2, 6, 4, c);
          box(-2, -3, 4, 6, c);
          box(-1, -1, 2, 2, "#ffffff");
        }
      }
      g.restore();
    }
    for (const f of r.fx) {
      const u = f.age / f.ttl,
        x = f.x,
        y = f.y - 7;
      g.save();
      g.globalAlpha = Math.min(1, (1 - u) * 2);
      if (f.kind === "burst" && r.save.particles) {
        for (let i = 0; i < 7; i++) {
          const a = i * 2.4;
          box(
            x + Math.cos(a) * u * f.r,
            y + Math.sin(a) * u * f.r,
            2,
            2,
            f.color,
          );
        }
      }
      if (f.kind === "ring") {
        ring(x, y, f.r * Math.sqrt(u), f.color, 2);
        ring(x, y, f.r * u, "#fff5c5", 1);
      }
      if (f.kind === "slash") {
        let a = f.a - Number(f.label),
          end = a + Number(f.label) * 2 * Math.min(1, u * 2 + 0.15);
        for (let i = 0; i < 5; i++)
          ring(
            x,
            y,
            f.r - i * 3,
            i === 0 ? "#fff6cf" : f.color + "4a",
            3,
            a,
            end,
          );
      }
      if (f.kind === "number" && r.save.text) {
        g.font = "bold 9px monospace";
        g.textAlign = "center";
        g.fillStyle = "#351b39";
        g.fillText(f.label, x, y - 19 - u * 15);
        g.fillStyle = f.color;
        g.fillText(f.label, x, y - 20 - u * 15);
      }
      if (f.kind === "bolt") {
        g.translate(x, y);
        g.rotate(f.a);
        box(0, 0, f.r, 2, f.color);
      }
      g.restore();
    }
    g.restore();
  }
}
