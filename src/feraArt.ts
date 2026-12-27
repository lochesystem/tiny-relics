import marcha from "./marcha0.png?inline";
import lua from "./marcha1.png?inline";
import rito from "./rito0.png?inline";
import ritoLua from "./rito1.png?inline";
import { cry } from "./fera.ts";
import flare from "./pacto-impacto.png?inline";
import type { Run } from "./run.ts";

import fist from "./punho.png?inline";
import badge from "./pacto-icon.png?inline";
export const wolfIcon = badge;
const images = [marcha, fist, badge, flare, lua, rito, ritoLua].map((src) => {
  const i = new Image();
  i.src = src;
  return i;
});
export const prepareFera = () => Promise.all(images.map((i) => i.decode()));
export const dips = [0, 2, 3, 2, 0, 0, 0, 0, 0, 0, 2, 0];

// Twelve preparatory drawings, then twelve for the yell and the settling cloak.
export const riseTimes = [
  0,
  33,
  66,
  99,
  132,
  165,
  198,
  231,
  264,
  294,
  324,
  352,
  cry * 1000,
  417,
  458,
  504,
  550,
  596,
  642,
  688,
  734,
  781,
  828,
  877,
  930,
];
export function riseIndex(ms: number) {
  return riseTimes.findIndex((t) => t > ms + 1e-6) - 1;
}
export function stepArt(
  g: CanvasRenderingContext2D,
  alt: number,
  row: number,
  k: number,
  face = 1,
) {
  g.save();
  if (row === 2 && face < 0) g.scale(-1, 1);
  g.drawImage(
    images[alt ? 4 : 0],
    48 * (k % 8),
    row * 64,
    48,
    64,
    -24,
    -60,
    48,
    64,
  );
  g.restore();
}
export function riseArt(g: CanvasRenderingContext2D, alt: number, k: number) {
  g.drawImage(
    images[5 + alt],
    96 * (k % 8),
    96 * Math.floor(k / 8),
    96,
    96,
    -48,
    -80,
    96,
    96,
  );
}
export function howling(g: CanvasRenderingContext2D, r: Run, draw: () => void) {
  const c = r.fera.cast;
  if (!c || r.fera.frame(r.time) < 0) {
    draw();
    return;
  }
  const ms = (r.time - c.start) * 1000 + 1e-6,
    alt = +!!r.save.suits[5],
    b = c.hand;
  if (ms < riseTimes[24]) riseArt(g, alt, riseIndex(ms));
  else if (ms >= 6380)
    riseArt(g, alt, Math.max(0, 11 - Math.floor((ms - 6380) / 30)));
  else {
    const row = r.walking ? r.dir : 3,
      frame = r.walking ? Math.floor(r.frame) : Math.floor(ms / 126);
    stepArt(g, alt, row, frame, r.face);
    // The charge rides on the moving body. The stride never restarts to attack.
    if (c.aiming) {
      const phase = Math.min(6, Math.floor((r.time - c.aiming.start) * 42));
      g.save();
      g.translate(c.aiming.face * (row === 2 ? 12 : 11), -23);
      g.drawImage(images[3], phase * 48, alt * 48, 48, 48, -12, -12, 24, 24);
      g.restore();
    }
  }
  if (b) {
    const x = Math.round(b.x + b.dx * b.range - r.p.x),
      y = Math.round(b.y + b.dy * b.range - r.p.y - 11);
    g.save();
    g.translate(x, y);
    if (b.impact !== undefined) {
      const k = Math.min(7, Math.floor((r.time - b.impact) * 47));
      g.drawImage(images[3], 48 * k, 48 * alt, 48, 48, -24, -24, 48, 48);
    } else {
      g.rotate(
        (Math.round((Math.atan2(b.dy, b.dx) * 16) / Math.PI) * Math.PI) / 16,
      );
      g.drawImage(
        images[1],
        48 * (Math.floor((r.time - b.born) * 42) % 8),
        alt * 48,
        48,
        48,
        -33,
        -24,
        48,
        48,
      );
    }
    g.restore();
  }
}
