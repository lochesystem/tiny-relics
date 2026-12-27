import sprite from "./force-wave.png?inline";
import type { Run } from "./run.ts";
import { waveDuration, waveReach } from "./forcePush.ts";
const sheet = new Image();
sheet.src = sprite;
export const forceReady = () => sheet.decode();
export function forceArt(ctx: CanvasRenderingContext2D, r: Run) {
  const wave = r.special.wave;
  if (!wave) return;
  const age = r.time - wave.start;
  if (age <= 0 || age >= waveDuration + 0.1) return;
  const d = waveReach(age),
    i = Math.min(11, Math.max(0, Math.round(d / 16) - 1));
  const half = Math.round((208 * d) / ((i + 1) * 16));
  ctx.save();
  ctx.globalAlpha =
    (r.save.particles ? 0.94 : 0.55) *
    Math.min(1, (waveDuration + 0.1 - age) * 10);
  ctx.drawImage(
    sheet,
    (i % 4) * 416,
    (i >> 2) * 416,
    416,
    416,
    Math.round(wave.origin.x) - half,
    Math.round(wave.origin.y) - half,
    half * 2,
    half * 2,
  );
  ctx.restore();
}
