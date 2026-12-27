import { artCache } from "./recovery.ts";
import { glacierMob } from "./glacierMobs.ts";
import { belfryMob } from "./belfryMobs.ts";
import { surface, type Ctx } from "./pixels.ts";
import { belfryElite } from "./belfryElites.ts";
const cache = artCache<number>();
export function mist(
  g: Ctx,
  zone: number,
  k: number,
  elite: boolean,
  t: number,
  charge = 0,
) {
  const f = Math.floor(t * 11) % 8,
    stance = charge > 0.38 ? 1 : charge > 0 ? 2 : 0,
    id = zone * 1000 + (elite ? 500 : 0) + k * 32 + stance * 8 + f;
  let c = cache.get(id);
  if (!c) {
    const p = surface(64);
    p.translate(32, 54);
    paint(p, zone, k, elite, f, stance);
    c = p.canvas;
    cache.set(id, c);
  }
  g.drawImage(c, -32, -54);
}
function paint(
  g: Ctx,
  zone: number,
  k: number,
  elite: boolean,
  f: number,
  act: number,
) {
  g.imageSmoothingEnabled = false;
  if (zone === 3) glacierMob(g, k, elite, f, act);
  else if (elite) belfryElite(g, k, f, act);
  else belfryMob(g, k, f, act);
}
