import atlas from "./talentFx.png?inline";
import type { Run } from "./run";
export const fxSheet = new Image();
fxSheet.src = atlas;
export function stamp(
  g: CanvasRenderingContext2D,
  id: number,
  frame: number,
  x: number,
  y: number,
  angle = 0,
) {
  if (!fxSheet.naturalWidth) return;
  const s = id === 6 ? 72 : 36;
  g.save();
  g.imageSmoothingEnabled = false;
  g.translate(Math.round(x), Math.round(y));
  if (angle) g.rotate(angle);
  g.drawImage(
    fxSheet,
    Math.min(11, Math.max(0, Math.floor(frame))) * 144 + 72 - s,
    id * 144 + 72 - s,
    s * 2,
    s * 2,
    -s,
    -s,
    s * 2,
    s * 2,
  );
  g.restore();
}
export function ground(g: CanvasRenderingContext2D, r: Run) {
  const z = r.talent.seal;
  if (z) stamp(g, 2, z.progress * 15, z.x, z.y);
  const h = r.talent;
  if (h.id === 4 && h.jump)
    stamp(
      g,
      15,
      (r.time * 22) % 12,
      h.jump.x,
      h.jump.y - 6,
      Math.atan2(h.jump.y - r.slime.y, h.jump.x - r.slime.x),
    );
}
export function cardFlip(el: HTMLElement) {
  const c = document.createElement("canvas");
  c.width = c.height = 72;
  c.style.cssText =
    "pointer-events:none;position:absolute;inset:0;margin:auto;width:min(120px,100%);height:auto;max-height:100%;object-fit:contain;image-rendering:pixelated;z-index:4;background:#21142fe6;border-radius:6px";
  if (getComputedStyle(el).position === "static")
    el.style.position = "relative";
  el.appendChild(c);
  const g = c.getContext("2d")!,
    start = performance.now();
  function play(t: number) {
    const f = (t - start) / 45;
    if (f >= 12 || !el.isConnected) {
      c.remove();
      return;
    }
    g.clearRect(0, 0, 72, 72);
    stamp(g, 0, f, 36, 36);
    requestAnimationFrame(play);
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) c.remove();
  else play(start);
}
export function contact(g: CanvasRenderingContext2D, r: Run) {
  const h = r.talent,
    t = r.time,
    x = r.p.x,
    y = r.p.y - 10;
  if (h.id === 1 && !r.reaper && t - h.flash < 0.42)
    stamp(
      g,
      1,
      (t - h.flash) * 28,
      x + h.dx * 12,
      y + h.dy * 11,
      Math.atan2(h.dy, h.dx),
    );
  if (h.id === 2 && t - h.flash < 0.46) stamp(g, 8, (t - h.flash) * 26, x, y);
  if (h.id === 3 && t < h.speedUntil) {
    const a = (1 + t - h.speedUntil) * 12;
    stamp(g, 9, a, x - h.dx * 11, r.p.y - 4 - h.dy * 10);
  }
  if (h.id === 4 && !r.colo?.cast && h.charge >= 5 && t >= h.ready)
    stamp(g, 14, (t * 18) % 12, r.slime.x, r.slime.y - 23);
  for (const v of h.volleys) {
    const a = (t - v.start) / v.duration;
    if (a > 1 || h.id === 4) continue;
    const dx = v.to.x - v.from.x,
      dy = v.to.y - v.from.y;
    stamp(
      g,
      h.id === 1 ? 13 : 3,
      a * 12,
      v.from.x + dx * a,
      v.from.y + dy * a - 7,
      Math.atan2(dy, dx),
    );
  }
  for (const e of h.impacts) {
    const a = (t - e.at) / 0.44;
    if (h.id === 5) {
      if (a < 0.68) stamp(g, 5, a * 17, e.x, e.y);
      if (a > 0.28) {
        const u = (a - 0.28) / 0.72;
        stamp(
          g,
          16,
          u * 12,
          e.x + (x - e.x) * u,
          e.y + (y - e.y) * u - 13 * Math.sin(u * Math.PI),
          Math.atan2(y - e.y - 42 * Math.cos(u * Math.PI), x - e.x),
        );
      }
      if (a > 0.76) stamp(g, 11, (a - 0.76) * 48, x, y);
    } else stamp(g, h.id === 4 ? 4 : 6 + h.id, a * 12, e.x, e.y);
  }
}
