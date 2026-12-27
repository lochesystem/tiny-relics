import wearURL from "./aurora-wear.png?inline";
import type { Run } from "./run.ts";
import { distance } from "./aurora.ts";
import gateURL from "./aurora-gate.png?inline";
import dustURL from "./aurora-dust.png?inline";
import iconURL from "./aurora-icon.png?inline";
const load = (src: string) => {
  const image = new Image();
  image.src = src;
  return image;
};
const wear = load(wearURL);
export const gate = load(gateURL),
  grit = load(dustURL),
  seal = load(iconURL);
export const prepareGate = () =>
  Promise.all([gate.decode(), wear.decode(), grit.decode(), seal.decode()]);
export const brace = [1, 2, 1, 3, 2, 1, 0, 0, -1, 0, 2, 0];
export function gateLayer(
  ctx: CanvasRenderingContext2D,
  r: Run,
  front: boolean,
) {
  const c = r.aurora.cast;
  if (!c) return;
  const i = r.aurora.frame(r.time);
  if (i < 0) return;
  const t = r.time - c.start,
    skin = Number(!!r.save.suits[1]);
  const dir = (8 + Math.round((Math.atan2(c.dx, c.dy) * 4) / Math.PI)) % 8;
  const horizontal = r.dir === 2;
  const grip = (horizontal ? 7 : r.dir === 1 ? 6 : -7) * r.face;
  const lift = brace[i];
  // The ram is locked to world coordinates. Its return follows the gauntlet, never the hitbox.
  const delta = distance(c, t);
  let x = c.origin.x - r.p.x + c.dx * delta,
    y = c.origin.y - r.p.y + c.dy * delta;
  const u = Math.max(0, Math.min(1, (t - 0.54) / 0.25)),
    w = u * u * (3 - 2 * u);
  const preload = [1, 1, 0.65][i] ?? w;
  x = x * (1 - preload) + grip * preload;
  y = y * (1 - preload) + (-2 + lift + (i === 10 ? 2 : 0)) * preload;
  const near = i < 2 || i >= 10;
  if (front !== near) return;
  const sx = ((i % 4) + skin * 4) * 128,
    sy = (Math.floor(i / 4) + 3 * dir) * 96;
  const left = Math.round(x) - 64,
    top = Math.round(y) - 66;
  ctx.drawImage(gate, sx, sy, 128, 96, left, top, 128, 96);
  const step = [3, 4, 5, 7].indexOf(i);
  if (r.save.particles && step !== -1)
    ctx.drawImage(grit, dir * 128, step * 96, 128, 96, left, top, 128, 96);
}

// Receding impressions are anchored to the floor, always behind foes and projectiles.
export function shoeMarks(ctx: CanvasRenderingContext2D, r: Run) {
  const c = r.aurora.cast;
  if (!c || !r.save.particles) return;
  const t = r.time - c.start;
  if (t < 0.15 || t > 0.83) return;
  const row = (8 + Math.round((Math.atan2(c.dx, c.dy) * 4) / Math.PI)) % 4;
  ctx.save();
  if (row === 3) ctx.scale(-1, 1);
  for (let j = 0; j <= c.length; j += 12) {
    const age = t - (0.15 + (j * 0.33) / c.length);
    if (age < 0 || age >= 0.33) continue;
    const step = Math.floor(age / 0.0825);
    ctx.globalAlpha = 0.8 * (1 - age / 0.33);
    for (const s of [-1, 1]) {
      const x = c.origin.x + c.dx * j - c.dy * s * 24;
      const y = c.origin.y + c.dy * j + c.dx * s * 24;
      ctx.drawImage(
        wear,
        16 * step,
        16 * (row === 3 ? 1 : row),
        16,
        16,
        Math.round(row === 3 ? -x : x) - 8,
        Math.round(y) - 8,
        16,
        16,
      );
    }
  }
  ctx.restore();
}
