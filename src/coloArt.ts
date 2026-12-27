import type { Run } from "./run.ts";
import { sheet } from "./heroArt.ts";
import { art } from "./relicArt.ts";
import { exitMs } from "./colo.ts";
import back from "./colo-back.png?inline";
import front from "./colo-front.png?inline";
import warn from "./colo-warn.png?inline";
import badge from "./colo-icon.png?inline";
export const hugIcon = badge;
const images = [back, front, warn, badge].map((src) => {
  const im = new Image();
  im.src = src;
  return im;
});
export const prepareColo = () => Promise.all(images.map((i) => i.decode()));
const lift = [
  0, 1, 0, 2, 13, 16, 23, 16, 9, 3, 0, 0, 16, 14, 15, 18, 16, 14, 15, 18,
];
export function cradle(g: CanvasRenderingContext2D, r: Run) {
  const c = r.colo.cast,
    ms = r.colo.age(r.time);
  if (!c) return;
  const n = r.colo.frame(r.time, r.walking),
    ending = ms >= exitMs - 400 && ms < exitMs;
  if (n < 0) return;
  const dx = Math.round(r.slime.x) - Math.round(r.p.x),
    dy = Math.round(r.slime.y) - Math.round(r.p.y);
  const jump =
    ms < 175
      ? Math.round(10 * Math.sin((Math.PI * Math.max(0, ms - 55)) / 120))
      : n === 10
        ? Math.round(7 * Math.max(0, 1 - (ms - exitMs - 160) / 100))
        : 0;
  const layer = (i: number, down = 0) => {
    if (i === 2) {
      const cell = n === 7 ? 0 : n - 11;
      g.drawImage(
        images[i],
        cell * 72,
        r.slime.form * 20,
        72,
        20,
        dx - 36,
        dy - 34 + down,
        72,
        20,
      );
    } else
      g.drawImage(
        images[i],
        (n % 5) * 96,
        (r.slime.form * 4 + Math.floor(n / 5)) * 80,
        96,
        80,
        dx - 48,
        dy - 66 - jump + down,
        96,
        80,
      );
  };
  g.fillStyle = "#100f2e5a";
  const w = n <= 2 || n === 10 || n === 11 ? 7 : n === 5 ? 34 : 22;
  g.fillRect(dx - w, dy - 1, w * 2, 3);
  if (n < 3 || n === 10 || n === 11) g.fillRect(-8, -1, 16, 3);
  const normal = n === 0 || n === 11;
  if (normal)
    g.drawImage(
      art("slime", r.slime.form, r.slime.frame),
      dx - 10,
      dy - 18,
      20,
      20,
    );
  else if (n !== 10 && n !== 2) layer(0);
  const ride = n === 7 || n >= 12,
    lower = ending ? Math.min(1, (ms - exitMs + 400) / 350) : 0;
  const shift = Math.round(6 * lower);

  g.save();
  g.scale(r.face, 1);
  const y = -lift[n],
    x = r.face * (n >= 12 ? [-2, -2, -1, 1, 2, 2, 1, -1][n - 12] : 0);
  const slot = r.build.slots[0];
  const item =
    slot.fusion >= 0
      ? art("fusion", slot.fusion, r.time * 7)
      : art(slot.evolved ? "evolution" : "weapon", slot.id, r.time * 7);
  const f =
    n < 3 || n === 10 || n === 11
      ? r.walking
        ? Math.floor(r.frame) % 8
        : 0
      : ([0, 0, 0, 2, 1, 2, 5, 1, 2, 3][n] ?? 1);
  g.drawImage(item, x + 4, y - 16 - (ride ? 4 : 0), 16, 16);
  g.drawImage(
    sheet(4, !!r.save.suits[4]),
    f * 24,
    r.dir * 32,
    24,
    32,
    x - 12,
    y - 30,
    24,
    32,
  );
  g.restore();
  if (n === 10 || n === 2) layer(0);
  if (!normal) layer(1);
  if (ride) {
    const index = n === 7 ? 0 : n - 12;
    const cx = [-2, -2, -1, 1, 2, 2, 1, -1][index] * (n === 7 ? 0 : 1);
    const cy = -[14, 13, 13, 15, 14, 13, 13, 15][index];
    const look = r.walking ? Math.round(r.talent.dx) : 0;
    for (const side of [-1, 1]) {
      const a = cx + side * 9 + look,
        b = cy - 3;
      g.fillStyle = "#1a1129";
      g.fillRect(a + 1, b, 3, 7);
      g.fillRect(a, b + 1, 5, 5);
      g.fillStyle = "#fffdea";
      g.fillRect(a + 1, b + 1, 2, 2);
      g.fillRect(a + 3, b + 4, 1, 1);
    }
    if (ending)
      for (const side of [-1, 1]) {
        const a = r.face * x + side * 5;
        g.fillStyle = "#21162e";
        g.fillRect(a - 3, y - 9, 6, 2 + shift);
        g.fillStyle = "#794444";
        g.fillRect(a - 2, y - 9, 4, 1 + shift);
        g.fillStyle = "#ecad6b";
        g.fillRect(a - 2, y - 9 + shift, 3, 1);
      }
    layer(2, shift);
  }
  if (n < 2 || n === 10) {
    const sign = c.side;
    g.fillStyle = "#432036";
    g.fillRect(sign * 10 - 3, -13, 6, 5);
    g.fillRect(sign * 11 - 1, -14, 3, 6);
    g.fillStyle = "#ffad78";
    g.fillRect(sign * 10 - 2, -12, 4, 3);
    g.fillStyle = "#ffe8a3";
    g.fillRect(sign * 10 - 1, -12, 3, 1);
    g.fillRect(sign * 11, -13, 1, 1);
  }
  if ((n >= 4 && n <= 8) || n >= 12) {
    for (const sign of [-1, 1]) {
      const far = r.dir === 2 && sign !== r.face;
      const a = r.face * x + sign * (far ? 7 : 9),
        b = y - 8 + Math.round(lower * 3);
      if (far) {
        g.fillStyle = "#55243b";
        g.fillRect(a - 1, b, 4, 3);
        g.fillStyle = "#ffba82";
        g.fillRect(a, b, 2, 2);
        continue;
      }
      g.fillStyle = "#5b2837";
      g.fillRect(a - 2, b - 1, 5, 4);
      g.fillStyle = "#f29967";
      g.fillRect(a - 1, b, 3, 2);
      g.fillStyle = "#ffdb9f";
      g.fillRect(a - 1, b, 2, 1);
    }
  }
}
