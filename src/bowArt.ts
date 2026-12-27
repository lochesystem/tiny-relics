import { artCache } from "./recovery.ts";
import { type Ctx, pixels, ink, brass, salt, ramp, surface } from "./pixels.ts";
import type { Run } from "./run.ts";
import type { Slot } from "./progression.ts";
const { abs, cos, sin, PI, round, min, max } = Math;
const foliage = ramp("142337 104035 218750 65c447 b4ec57 efff9c ffffee");
const frost = ramp("1e1c45 31316c 4066bf 4fcde8 9fffee dbfbff ffffff");
const cels = artCache<number>();
// Local +X is always the point. The grip stays at (0,0) as both limbs flex.
export function bowCel(tier: number, pull: number, released: boolean) {
  const key = tier * 16 + pull * 2 + Number(released);
  let cel = cels.get(key);
  if (cel) return cel;
  const g = surface(32);
  g.translate(16, 16);
  const { dot, line, path, box, poly } = pixels(g),
    a = [foliage, brass, frost][tier];
  const tip = -4 - Math.floor(pull / 2),
    height = 9 - Math.floor(pull / 3),
    nock = released ? -4 : -6 - pull;
  for (const k of [-1, 1]) {
    line(tip, k * height, nock, 0, "#695478", 2);
    line(tip, k * height, nock, 0, "#fff3ca");
    const limb = [
      0,
      2 * k,
      -1,
      k * 6,
      tip + 1,
      k * (height - 2),
      tip,
      k * height,
      tip + 1,
      k * (height + 1),
    ];
    path(ink, 4, ...limb);
    path("#a85539", 2, ...limb);
    path("#ffd37c", 1, 0, 2 * k, -1, k * 6, tip + 1, k * (height - 2));
    poly(a[1], 0, k * 4, 3, k * 8, -1, k * 7, -2, k * 5);
    line(0, k * 5, 2, k * 7, a[4], 2);
    dot(1, k * 6, a[6]);
    dot(tip, k * height, brass[4], 2);
    if (tier) {
      path(a[2], 2, 0, k * 7, 0, k * 10, tier === 1 ? -3 : 2, k * 12);
      line(0, k * 8, 0, k * 10, a[5]);
    }
    if (tier === 2) dot(2, k * 10, salt, 2);
  }
  box(-2, -3, 4, 7, ink);
  box(-1, -3, 2, 7, brass[3]);
  if (!released) {
    const x = nock + 15;
    line(nock, 0, x, 0, ink, 3);
    line(nock, 0, x, 0, brass[5]);
    for (const k of [-1, 1]) {
      line(nock, 2 * k, nock + 3, 0, a[3]);
      path(ink, 2, x - 4, 3 * k, x, 0, x - 4, 0);
      line(x - 4, 2 * k, x, 0, a[4]);
    }
    line(x - 3, -1, x, 0, salt);
  } else {
    line(1, 0, 6, 0, a[4]);
    dot(5, -1, salt, 2);
  }
  cel = g.canvas;
  cels.set(key, cel);
  return cel;
}
function grip(
  aim: number,
  row: number,
  facing: number,
  pull: number,
  bob: number,
) {
  const x = round(
    row === 2
      ? (13 + pull * 0.4) * facing
      : facing * (row === 1 ? 10 : 6) + cos(aim) * 4,
  );
  const y = round(-7 + bob + sin(aim) * (row === 1 ? 12 : 5));
  return { x, y };
}
function aimRow(a: number) {
  return abs(cos(a)) > 0.63 ? 2 : sin(a) < 0 ? 1 : 0;
}
function aimFace(a: number, flip: number) {
  return abs(cos(a)) > 0.1 ? Math.sign(cos(a)) : flip;
}
// Only offset the visual shaft. Ease back to the physical shot within the first 25px.
export function bowOffset(aim: number, flip: number, age: number) {
  const { x, y } = grip(aim, aimRow(aim), aimFace(aim, flip), 0, 0);
  const fade = max(0, 1 - age / 0.13);
  return { x: (x - 4 * cos(aim)) * fade, y: (y + 7 - 4 * sin(aim)) * fade };
}
export function archery(
  r: Run | undefined,
  slot: Slot | undefined,
  dir: number,
  flip: number,
) {
  const age = r ? r.time - r.bowAt : Infinity;
  const release = age < 0.115;
  const target =
    r && slot && slot.cooldown < 0.26 && !release
      ? r.nearest(r.p, r.range)
      : undefined;
  const aim = release
    ? r!.bowHeading
    : target
      ? Math.atan2(target.y - r!.p.y, target.x - r!.p.x)
      : dir === 1
        ? -PI / 2
        : dir === 0
          ? flip > 0
            ? 0.65
            : PI - 0.65
          : flip === 1
            ? 0
            : PI;
  const facing = aimFace(aim, release ? r!.bowFace : flip);
  const row = release || target ? aimRow(aim) : dir;
  const pull = target
    ? round(5 * min(1, max(0, 1 - slot!.cooldown / 0.26)))
    : 0;
  return {
    aim,
    facing,
    row,
    pull,
    release,
    tier: slot?.fusion === 3 ? 2 : slot?.evolved ? 1 : 0,
  };
}
export function holdBow(
  g: Ctx,
  pose: ReturnType<typeof archery>,
  hero: number,
  bob: number,
) {
  const { aim, facing, row, pull, release, tier } = pose;
  const { path, box, dot } = pixels(g);
  const { x, y } = grip(aim, row, facing, pull, bob);
  const gauntlet = hero === 1 || hero >= 5;
  {
    const ox = facing * (row === 2 ? 3 : 5),
      elbow = row === 1 ? -12 + bob : y + 1;
    path(ink, 5, ox, -8 + bob, round((x + ox) / 2), elbow, x, y);
    path(
      gauntlet ? "#68799e" : "#955037",
      3,
      ox,
      -8 + bob,
      round((x + ox) / 2),
      elbow,
      x,
      y,
    );
  }
  g.save();
  g.translate(x, y);
  g.rotate(aim);
  g.drawImage(bowCel(tier, pull, release), -16, -16);
  g.restore();
  if (row === 2 && !release) {
    const u = x - round((6 + pull) * cos(aim)),
      v = y - round((6 + pull) * sin(aim));
    path(ink, 4, -3 * facing, -5 + bob, u, v + 2);
    path(gauntlet ? "#505d97" : "#85404a", 2, -3 * facing, -5 + bob, u, v + 2);
    dot(u - 1, v, gauntlet ? "#9cb3da" : "#ffc784", 2);
  }
  box(x - 2, y, 4, 4, ink);
  box(x - 1, y + 1, 3, 2, gauntlet ? "#9cb3da" : "#ffbc80");
  dot(x - 1, y + 1, salt);
}
