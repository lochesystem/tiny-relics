import type { Run } from "./run.ts";
import atlas from "./rasante.png?inline";
import grip from "./rasante-grip.png?inline";
import down from "./rasante-down.png?inline";
import icon from "./rasante-icon.png?inline";
import { artCache } from "./recovery.ts";
import { sheet } from "./heroArt.ts";
import { art } from "./relicArt.ts";
const arm = new Image(),
  flecks = new Image();
arm.src = grip;
flecks.src = down;
const bird = new Image(),
  badge = new Image();
bird.src = atlas;
badge.src = icon;
export const hawkIcon = icon;
export const prepareHawk = () =>
  Promise.all([bird.decode(), arm.decode(), flecks.decode(), badge.decode()]);
const lift = [0, 0, 2, 0, -3, -5, -3, 0, 1, 0, 0, 0];
const gait = [0, 1, 2, 3, 5, 6, 5, 2, 1, 0, 1, 2];
export function swoop(g: CanvasRenderingContext2D, r: Run, normal: () => void) {
  const c = r.rasante.cast,
    n = r.rasante.frame(r.time);
  if (!c || n < 0) return;
  const dir = Math.abs(c.dx) > Math.abs(c.dy) ? 2 : c.dy < 0 ? 1 : 0;
  const flip = dir === 2 && c.dx < 0 ? -1 : 1;

  g.save();
  if (c.origin)
    g.translate(
      Math.round(c.origin.x) - Math.round(r.p.x),
      Math.round(c.origin.y) - Math.round(r.p.y),
    );
  g.scale(flip, 1);
  if (n > 0 && n < 10) {
    g.fillStyle = "#1c143a44";
    const w = [0, 11, 7, 14, 10, 9, 12, 18, 14, 8][n];
    g.fillRect(6 - w, 0, 2 * w, 2);
    g.fillRect(10 - w, -1, w * 2 - 8, 4);
  }
  const layer = (image: HTMLImageElement, row = dir) =>
    g.drawImage(
      image,
      (n % 4) * 112,
      (row * 3 + (n >> 2)) * 112,
      112,
      112,
      -56,
      -86,
      112,
      112,
    );
  layer(bird);
  if (n >= 8) {
    if (r.save.particles) layer(flecks, 0);
    g.restore();
    normal();
    return;
  }
  {
    const suit = sheet(3, !!r.save.suits[3]),
      slot = r.build.slots[0],
      offset = lift[n];
    const item =
      slot.fusion >= 0
        ? art("fusion", slot.fusion, r.time * 7)
        : art(slot.evolved ? "evolution" : "weapon", slot.id, r.time * 7);
    g.save();
    g.translate(-4, -7 + offset);
    g.scale(-1, 1);
    g.drawImage(item, -3, -8, 16, 16);
    g.restore();
    // The trailing boot tucks under the hip. Never stretch the hood or face.
    const sx = gait[n] * 24,
      sy = dir * 32;
    if (dir === 2 && n >= 3 && n <= 6) {
      g.drawImage(
        boots(!!r.save.suits[3]),
        (n - 3) * 24,
        0,
        24,
        16,
        -12,
        -13,
        24,
        16,
      );
      g.drawImage(suit, sx, sy, 24, 24, -12, -30 + offset, 24, 24);
    } else g.drawImage(suit, sx, sy, 24, 32, -12, -30 + offset, 24, 32);
  }
  layer(arm);
  if (r.save.particles) layer(flecks, 0);
  g.restore();
}

// Same four folded-leg poses in both suit palettes, invalidated on recovery.
const legs = artCache<boolean>();
function boots(alt: boolean) {
  const cached = legs.get(alt);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 16;
  const g = canvas.getContext("2d")!;
  for (let n = 3; n <= 6; n++) {
    g.setTransform(1, 0, 0, 1, 12 + (n - 3) * 24, 13);
    const offset = lift[n];
    const palette: Record<string, string> = {
      k: "#1a1129",
      s: "#362744",
      d: "#563249",
      n: "#623044",
      o: "#ac5440",
      e: "#ad6046",
      g: "#f7ad48",
      m: alt ? "#b94231" : "#1e725f",
      c: alt ? "#ff8c45" : "#49b787",
    };
    const draw = (x: number, y: number, pattern: string) =>
      pattern.split("/").forEach((row, j) =>
        [...row].forEach((key, i) => {
          if (key !== ".") {
            g.fillStyle = palette[key];
            g.fillRect(x + i, y + j, 1, 1);
          }
        }),
      );
    const boots = [
      "...kkkks/..kmmmsk/.kccmmk./knoook../knnegk../.kkknk../....kk..",
      ".kkk..kkkkk/kogokkcmmmk/knoonmccmk./knnonmmmk../.knnkkk..../..kk.......",
      "..kk.....kkk/.kookkkkkmmk/kgnnnomccmmk/konnnommmkk./.kkkkkkkk...",
      "..kkk...kkkk/.kgookkkmmmk/knnnoommcck./knnkkmmkkk../.kk..kk.....",
    ];
    draw([-6, -9, -10, -8][n - 3], -7 + offset, boots[n - 3]);
    draw(
      [1, -2, -4, 1][n - 3],
      -7 + offset,
      [
        "kccmk/kmmmk/koonk/keook/knnokk/knnoek/kkkkkk",
        "..kccmk/.kmmmk./kooonk./knnogk./knnnokk/.kkkkkk",
        "...kccmk/.kkmmmk./kognook./knnnoook/.kkkkkkk",
        "kccmk/kmmck/koonk/knook/knookk/knooek/kkkkkk",
      ][n - 3],
    );
  }
  legs.set(alt, canvas);
  return canvas;
}
