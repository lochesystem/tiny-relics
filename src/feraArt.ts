import fire from "./pacto-fogo.png?inline";
import flare from "./pacto-impacto.png?inline";
import type { Run } from "./run.ts";
import body from "./pacto.png?inline";
import fist from "./punho.png?inline";
import badge from "./pacto-icon.png?inline";
export const wolfIcon = badge;
const images = [body, fist, badge, flare, fire].map((src) => {
  const i = new Image();
  i.src = src;
  return i;
});
export const prepareFera = () => Promise.all(images.map((i) => i.decode()));
export const dips = [0, 2, 3, 2, 0, 0, 0, 0, 0, 0, 2, 0];
export function howling(g: CanvasRenderingContext2D, r: Run, draw: () => void) {
  const c = r.fera.cast,
    n = r.fera.frame(r.time);
  if (!c || n < 0) {
    draw();
    return;
  }
  const ms = (r.time - c.start) * 1000 + 1e-6,
    alt = +!!r.save.suits[5],
    b = c.hand;
  const paint = (id: number, face: number) => {
    g.save();
    g.scale(face, 1);
    g.drawImage(
      images[0],
      (id % 10) * 100,
      (alt * 10 + Math.floor(id / 10)) * 100,
      100,
      100,
      -(id >= 51 && id <= 64 ? 58 : 52),
      -84,
      100,
      100,
    );
    g.restore();
  };
  if (n < 2 || ms >= 6670) {
    draw();
  } else {
    const age = b ? r.time - b.born : 1;
    let id =
      ms < 175
        ? 55
        : ms < 240
          ? 51
          : ms < 310
            ? 49
            : ms < 345
              ? 23
              : ms < 380
                ? 24
                : ms < 420
                  ? 25
                  : ms < 505
                    ? 26
                    : ms < 710
                      ? 27 + Math.floor((ms - 505) / 41)
                      : ms < 950
                        ? 32 + Math.floor((ms - 710) / 40)
                        : ms >= 6380
                          ? Math.min(60, 49 + Math.floor((ms - 6380) / 27))
                          : c.aiming
                            ? 20 +
                              Math.min(
                                3,
                                Math.floor((r.time - c.aiming.start) * 26),
                              )
                            : age < 0.23
                              ? 32 + Math.floor(age * 26)
                              : r.walking
                                ? 65 + (Math.floor(ms / 65) % 8)
                                : Math.floor(ms / 73) % 16;
    const face =
      ms < 950
        ? c.face
        : (c.aiming?.face ?? (b && age < 0.23 ? (b.dx < 0 ? -1 : 1) : r.face));
    paint(id, face);
  }
  if (ms < 285 || ms > 6420) {
    const k = Math.max(
      0,
      Math.min(7, Math.floor((ms < 285 ? ms : 6740 - ms) / 36)),
    );
    if (ms > 30 && ms < 6710)
      g.drawImage(images[4], k * 64, alt * 64, 64, 64, -32, -54, 64, 64);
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
