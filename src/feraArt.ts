import type { Run } from "./run.ts";
import back from "./fera-back.png?inline";
import front from "./fera-front.png?inline";
import badge from "./fera-icon.png?inline";
export const wolfIcon = badge;
const layers = [back, front, badge].map((src) => {
  const im = new Image();
  im.src = src;
  return im;
});
export const prepareFera = () => Promise.all(layers.map((i) => i.decode()));
export const dips = [0, 1, 1, 2, 3, 3, 0, 0, 1, 2, 1, 0];
export function howling(g: CanvasRenderingContext2D, r: Run, draw: () => void) {
  const c = r.fera.cast,
    n = r.fera.frame(r.time);
  if (!c || n < 0) {
    draw();
    return;
  }
  const suit = Number(!!r.save.suits[5]),
    dir = n > 9 ? r.dir : c.dir;
  const layer = (i: number) => {
    g.save();
    g.scale(i === 1 || n > 9 ? r.face : c.face, 1);
    g.drawImage(
      layers[i],
      (n % 4) * 128,
      ((suit * 3 + dir) * 3 + Math.floor(n / 4)) * 112,
      128,
      112,
      -64,
      -88,
      128,
      112,
    );
    g.restore();
  };
  layer(0);
  if (n >= 4 && n <= 8 && r.hp < r.max * 0.5) {
    const baseline = [-40, -39, -54, -52, -47][n - 4],
      w = [25, 29, 34, 36, 32][n - 4];
    const origin =
      dir === 2 ? Math.round(w * 0.35) : dir === 1 ? -Math.round(w * 0.3) : 0;
    g.save();
    g.scale(c.face, 1);
    for (const side of [-1, 1]) {
      g.fillStyle = "#ffaf81";
      g.fillRect(origin + side * 19, baseline + 1, 1, 2);
      g.fillStyle = "#ff674f";
      g.fillRect(origin + side * 18, baseline + 3, 1, 2);
      g.fillStyle = "#d6304b";
      g.fillRect(origin + side * 17, baseline + 5, 1, 2);
    }
    g.restore();
  }
  g.save();
  draw();
  g.restore();
  layer(1);
}
