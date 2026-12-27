import type { Run } from "./run.ts";
import { frames } from "./eclipseFrames.ts";
import book from "./eclipse-book.png?inline";
import palm from "./eclipse-hands.png?inline";
import moon from "./eclipse-eye.png?inline";
import trail from "./eclipse-shards.png?inline";
import robe from "./eclipse-veil.png?inline";
import sky from "./eclipse-sky.png?inline";
import icon from "./eclipse-icon.png?inline";
const cards = [book, palm, moon, trail, robe, sky, icon].map((src) => {
  const c = new Image();
  c.src = src;
  return c;
});
export const eyeIcon = cards[6];
export const prepareEclipse = () => Promise.all(cards.map((c) => c.decode()));
export const lift = [1, -2, -5, -8, -10, -11, -12, -13, -11, -8, -4, 0];
export function conjure(
  g: CanvasRenderingContext2D,
  r: Run,
  witch: () => void,
) {
  const n = r.eclipse.frame(r.time);
  if (n < 0) return;
  const draw = (j: number) => {
    const [w, h, x, y] = frames[j];
    g.drawImage(
      cards[j],
      (n % 4) * w,
      (Math.floor(n / 4) + 3 * Number(!!r.save.suits[2])) * h,
      w,
      h,
      x,
      y,
      w,
      h,
    );
  };
  g.save();
  g.globalAlpha *= r.save.particles ? 0.81 : 0.69;
  draw(5);
  g.restore();
  draw(0);
  if (r.save.particles) draw(3);
  draw(1);
  draw(2);
  g.save();
  g.translate(0, lift[n]);
  witch();
  g.restore();
  draw(4);
}
