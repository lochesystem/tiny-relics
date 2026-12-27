import { artCache } from "./recovery.ts";
// The world canvas already has a 1:1 pixel grid. Paint small reusable cels
// at native resolution, changing only their directions and positions at runtime.
import type { Run } from "./run.ts";
import type { Hazard } from "./encounter.ts";
import { drawBoss } from "./bossArt.ts";

type C = CanvasRenderingContext2D;
const { floor, round, min, max, cos, sin, PI, sqrt, abs } = Math;
const tau = 2 * PI,
  cache = artCache<string>();
const fire = [
  "#321227",
  "#851b38",
  "#e12735",
  "#ff5820",
  "#ffab25",
  "#fff275",
  "#fffde3",
  "#9e4354",
  "#e08456",
  "#fff498",
];
const moon = [
  "#1a113c",
  "#56206f",
  "#ab3bc8",
  "#ff63c9",
  "#994eff",
  "#41dcff",
  "#f1faff",
  "#3e3785",
  "#75ece2",
  "#d5fdff",
];
const dagger = [
  "....0....",
  "...060...",
  "...050...",
  "...060...",
  "..04630..",
  "..05640..",
  "..05640..",
  "..05630..",
  "..05630..",
  "..04630..",
  "0.04620.0",
  "090364080",
  "089242780",
  ".0876780.",
  "...080...",
  "...070...",
  "...080...",
  "...090...",
  "....0....",
];
const moth = [
  "00.....",
  "060....",
  "0560...",
  "03550..",
  "023960.",
  ".02380.",
  "..01770",
  "..02456",
  ".03932.",
  ".08620.",
  ".0500..",
  "..0....",
];
const facet = [
  "....0....",
  "...060...",
  "..06590..",
  ".0655980.",
  ".0559470.",
  "055992470",
  "089962170",
  ".0964240.",
  ".0694470.",
  "..09540..",
  "..06570..",
  "...650...",
  "...060...",
  "....0....",
];
const scythe = [
  "..........000..",
  ".......0009650.",
  ".....00665550..",
  "....06553000...",
  "...065330......",
  "..065230.......",
  "..05220........",
  ".065210........",
  ".055210........",
  ".052210........",
  "0642210........",
  "0552210........",
  "0542230........",
  "0542330........",
  "06532330.......",
  ".05532230......",
  ".065432330.....",
  "..065453550....",
  "...065555550...",
  "....066666550..",
  ".....00000000..",
];
function rect(c: C, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(round(x), round(y), w, h);
}
function glint(c: C, x: number, y: number, n: number, color: string) {
  rect(c, x - n, y, n * 2 + 1, 1, color);
  rect(c, x, y - n, 1, n * 2 + 1, color);
  rect(c, x, y, 1, 1, "#fff");
}
function cel(key: string, size: number, paint: (g: C) => void) {
  let pic = cache.get(key);
  if (!pic) {
    pic = document.createElement("canvas");
    pic.width = pic.height = size;
    const g = pic.getContext("2d")!;
    g.translate(size / 2, size / 2);
    g.imageSmoothingEnabled = false;
    paint(g);
    cache.set(key, pic);
  }
  return pic;
}
function icon(kind: Hazard["kind"], frame: number) {
  return cel(kind + frame, 36, (g) => {
    const pal =
      kind === "moth" || kind === "rain" || kind === "crescent" ? moon : fire;
    const art =
      kind === "moth"
        ? moth
        : kind === "rain"
          ? facet
          : kind === "sword" || kind === "fall"
            ? dagger
            : scythe;
    if (kind === "ember") {
      for (let i = 0; i < 7; i++) {
        const v = round(sin(i * 1.45 + frame * 2)),
          w = round(3.1 * sqrt(i / 7));
        rect(g, v - w, 2 - i, 1 + 2 * w, 1, pal[2 + (i % 2)]);
      }
      for (let i = -4; i <= 4; i++) {
        const w = 4 - floor(i * i * 0.24 + 0.6);
        rect(g, -w, i - 1, 1 + w * 2, 1, pal[0]);
        rect(g, 1 - w, i - 1, w * 2 - 1, 1, pal[i > 0 ? 2 : 3]);
        if (abs(i) < 3) rect(g, -2, i - 1, 5, 1, pal[4]);
      }
      glint(g, 0, -1, 2, pal[6]);
      return;
    }
    if (kind === "moth") {
      const wing = [1, 0.72, 0.42, 0.67][frame];
      for (const d of [-1, 1]) {
        art.forEach((row, y) =>
          [...row].forEach((k, x) => {
            if (k !== ".")
              rect(
                g,
                d * round((7 - x) * wing),
                y - 6 - (frame === 2 ? 1 : 0),
                1,
                1,
                pal[Number(k)],
              );
          }),
        );
        rect(g, d, -5, 1, 2, pal[6]);
        rect(g, d * 2, -5, 1, 1, pal[0]);
      }
      rect(g, -1, -3, 3, 7, pal[0]);
      rect(g, 0, -3, 1, 6, pal[5]);
      rect(g, 0, -3, 1, 2, pal[6]);
    } else {
      art.forEach((row, y) =>
        [...row].forEach((k, x) => {
          if (k !== ".")
            rect(
              g,
              x - (art === scythe ? 5 : 4),
              y - floor(art.length / 2),
              1,
              1,
              pal[+k],
            );
        }),
      );
      if (kind === "sword" || kind === "fall")
        glint(g, 0, -6 + frame * 2, 1, pal[6]);
      else if (kind === "rain") glint(g, -2, -4 + frame, 1, pal[6]);
      else glint(g, -3, frame * 3 - 6, 1, pal[6]);
    }
  });
}
function glow(g: C, wood: boolean, x: number, y: number, d: number) {
  const pic = cel(wood ? "moon" : "sun", 48, (c) => {
    const grad = c.createRadialGradient(0, 0, 0, 0, 0, 24);
    const col = wood ? "#c140ff" : "#ff530d";
    grad.addColorStop(0, col + "dc");
    grad.addColorStop(0.47, col + "4c");
    grad.addColorStop(1, col + "00");
    c.fillStyle = grad;
    c.fillRect(-24, -24, 48, 48);
  });
  g.drawImage(pic, round(x - d), round(y - d), 2 * d, 2 * d);
}
function ring(
  c: C,
  x: number,
  y: number,
  r: number,
  color: string,
  line = 1,
  start = 0,
  end = tau,
) {
  c.beginPath();
  c.arc(x, y, max(0.01, r), start, end);
  c.lineWidth = line;
  c.strokeStyle = color;
  c.stroke();
}
function burst(kind: Hazard["kind"], f: number) {
  return cel("burst" + kind + f, 96, (g) => {
    const wood = kind === "rain" || kind === "root" || kind === "land",
      pal = wood ? moon : fire;
    const u = f / 11,
      rise = min(1, (f + 1) / 3),
      fade = 1 - max(0, 2 * u - 1),
      h = rise * fade;
    if (kind === "rift") {
      for (let i = -3; i <= 3; i++) {
        const height = round((38 - abs(i) * 6 + sin(f * 1.3 + i * 4) * 6) * h);
        for (let j = 0; j < height; j++) {
          const t = j / height,
            x = i * 2 + t * sin(t * 6 + i + f) * 2 + sin(f + i) * t * t * 2,
            w = round(2.4 * (1 - t));
          rect(
            g,
            x - w,
            -j,
            w * 2 + 1,
            1,
            pal[min(5, max(2, 5 - round(3 * t) - floor(abs(i) / 2)))],
          );
          if (w > 0) rect(g, x, -j, 1, 1, pal[6 - round(2 * t)]);
        }
      }
    }
    if (kind === "root" || kind === "rain") {
      for (const d of [-1, 1, 0]) {
        const root = kind === "root";
        const height = round(h * (d === 0 ? 31 : 22));
        for (let j = 0; j < height; j++) {
          const t = j / height;
          const x = d * (4 + 9 * t) + (root ? sin(t * 5 + 0.3 + d * 2) * 3 : 0),
            w = round((1 - t) * (root ? 3 : 4));
          rect(g, x - w - 1, -j, 2 * w + 3, 1, pal[0]);
          rect(g, x - w, -j, w * 2 + 1, 1, pal[root ? 7 : 4]);
          rect(g, x - w, -j, w + 1, 1, pal[root ? 3 : 5]);
          if (j % 9 === 4 && root) {
            for (let k = 0; k < 5; k++)
              rect(g, x - w - k, -j - k + 2, 1, 5 - k, pal[k === 4 ? 6 : 2]);
          }
          if (t > 0.73 || !root) rect(g, x - w, -j, 1, 1, pal[6]);
        }
      }
    }
    for (let i = 0; i < 23; i++) {
      const a = i * 2.4,
        d = sqrt(u) * (15 + (i % 5) * 6),
        x = cos(a) * d,
        y = sin(a) * d * 0.52 - 27 * u * (1 - u) * (i % 4);
      if (i % 3 === 0 && f < 7) glint(g, x, y, 2, pal[5]);
      else rect(g, x, y, f < 7 ? 2 : 1, 1 + (i % 2), pal[2 + (i % 5)]);
    }
    for (let i = 0; i < 9; i++) {
      const w = round((1 - u) * 4),
        x = sin(i * 3.5) * u * 26,
        y = cos(i * 3.5) * u * 9 - 36 * u * (1 - u);
      rect(g, x, y, w, w, pal[0]);
      rect(g, x, y, w, 1, pal[8]);
    }
    if (f < 6) {
      const w = round(12 * (1 - u * 1.8));
      rect(g, -w, 0, w * 2, 2, pal[6]);
      glint(g, 0, 0, w, pal[5]);
    }
  });
}
function area(c: C, h: Hazard, t: number, front: boolean, wood: boolean) {
  const { kind, x, y, r, age, warn, duration } = h,
    wind = age - warn,
    u = min(1, age / max(0.01, warn)),
    v = min(1, max(0, wind / (duration + 0.3))),
    pal = wood ? moon : fire;
  const color = wood ? "#ff82ed" : "#ff5b34";
  if (!front) {
    ring(c, x, y, r, "#271125", 2.6);
    c.fillStyle = color + (wind < 0 ? "50" : "95");
    c.fill();
    if (wind < 0 && kind !== "rift" && kind !== "root") {
      ring(c, x, y, r * u, color, 1.7);
      for (let i = 0; i < 4; i++) {
        const a = i * PI * 0.5 + t * 1.5;
        ring(c, x, y, r * 0.72, pal[6], 1, a, a + 0.65);
        glint(c, x + r * cos(a), y + r * sin(a), 1, pal[6]);
      }
    }
    return;
  }
  // Keep the danger perimeter visible through friendly spells.
  if (kind === "rift" || kind === "root") {
    if (wind < 0) {
      c.save();
      c.translate(x, y);
      c.rotate(h.angle);
      for (let i = -r; i <= r; i++) {
        const yy = sin(x + i * 0.52) * 2 + sin(y + i * 0.9);
        rect(c, i, yy - 1, 2, 4, pal[0]);
        rect(c, i, yy, 2, 2, pal[u > 0.78 ? 5 : 3]);
        if (i % 6 === 0) rect(c, i, yy - (i % 12 ? 0 : 4), 1, 5, pal[2]);
      }
      c.restore();
      for (let i = 0; i < 2; i++) {
        const a = h.angle + i * PI;
        ring(c, x, y, r, color, 1, a + 0.28, a + PI - 0.28);
        ring(c, x, y, r, pal[6], 1, a + 0.28, a + 0.28 + (PI - 0.56) * u);
      }
    }
  } else {
    ring(c, x, y, r, color, 1.5);
    ring(c, x, y, r, "#fffadc", 1.3, -PI * 0.5, tau * u - PI * 0.5);
  }
  if ((kind === "rain" || kind === "fall") && wind > -0.56) {
    const sword = kind === "fall";
    const y1 = round(
      y - (sword ? 16 : 11) - 70 * (1 - min(1, max(0, wind / 0.24 + 1)) ** 2),
    );
    c.save();
    c.globalAlpha *=
      min(1, (wind + 0.56) * 5, 1 - v * v) * (0.8 + 0.2 * cos(t * 14));
    glow(c, wood, x, y1, 23);
    const size = sword ? 72 : 61;
    c.translate(round(x), y1);
    if (sword) c.rotate(PI);
    c.drawImage(
      icon(kind, floor(t * 13) & 3),
      -size * 0.5,
      -size * 0.5,
      size,
      size,
    );
    c.restore();
  }
  if (wind >= 0) {
    glow(c, wood, x, y, r + 12);
    ring(c, x, y, r * (0.5 + 0.8 * v), pal[5], 2);
    c.drawImage(
      burst(kind, min(11, floor(v * 12))),
      round(x) - 48,
      round(y) - 48,
    );
  }
}
function missile(c: C, h: Hazard, t: number, detail: boolean) {
  const { kind, x, y, r, angle, age, warn } = h;
  const wood = kind === "moth" || kind === "crescent",
    pal = wood ? moon : fire;
  const forming = age < warn,
    u = min(1, age / 0.23),
    blade = kind === "blade" || kind === "crescent";
  const size = kind === "blade" ? 48 : kind === "sword" ? 44 : 36;
  if (detail && kind === "blade" && !forming && age - warn < 2.15) {
    // Trace the same expanding orbit as the collision path.
    const a = angle - (h.turn * PI) / 2;
    const q = age - warn;
    c.save();
    for (let i = 1; i <= 15; i++) {
      const dt = i * 0.017;
      if (q < dt) break;
      const d = 32 + (q - dt) * 33;
      const u = a - dt * h.turn * 3.1;
      c.globalAlpha = 0.56 * (1 - i / 16);
      rect(
        c,
        h.origin.x + cos(u) * d - 2,
        h.origin.y + sin(u) * d - 2,
        5,
        5,
        pal[3],
      );
      rect(c, h.origin.x + cos(u) * d, h.origin.y + sin(u) * d, 2, 2, pal[5]);
    }
    c.restore();
  }
  c.translate(round(x), round(y));
  c.rotate(angle + PI / 2);
  if (detail && !forming) {
    for (let i = 1; i < 7; i++) {
      const j = sin(i * 17 + t * 17) * (i + 1) * 0.5;
      rect(c, j, 2 * i + r, 1, (i % 3) + 1, pal[(i % 3) + 2]);
    }
  }
  glow(c, wood, 0, 0, r + 10);
  if (forming) {
    const v = age / warn;
    ring(c, 0, 0, 6 + (1 - v) * 7, pal[5], 1, t * 4, t * 4 + PI * 1.35);
    glint(c, 0, 0, round(5 * (1 - u)), pal[6]);
    c.globalAlpha *= 0.65 + 0.35 * u;
    c.scale(0.45 + 0.55 * u, 0.45 + 0.55 * u);
  }
  if (blade) c.rotate(Math.PI / 2);
  c.drawImage(icon(kind, floor(t * 14) & 3), -size / 2, -size / 2, size, size);
}
function lane(
  c: C,
  h: Hazard,
  front: boolean,
  t: number,
  phase: number,
  wood: boolean,
) {
  const { age, warn, duration, x, y, r, length, angle, kind } = h;
  const fake = kind === "fake",
    clone = kind === "clone" || fake,
    v = min(1, max(0, (age - warn) / duration)),
    u = min(1, age / max(0.01, warn));
  const color = fake ? "#8ea8f3" : wood ? "#ff69c2" : "#ff5b23";
  if (!front && clone) {
    c.save();
    c.globalAlpha *= min(1, age * 4) * (fake ? 0.21 : 0.6);
    drawBoss(
      c,
      wood,
      x + length * v * cos(angle),
      y + length * v * sin(angle),
      t,
      phase,
      v > 0 ? "dash" : "charge",
      v > 0 ? v : u,
      angle,
    );
    c.restore();
  }
  if (age > warn + duration) return;
  c.translate(round(x), round(y));
  c.rotate(angle);
  if (!front) {
    c.globalAlpha *= fake ? 0.08 : 0.23;
    rect(c, v * length, -r, length * (1 - v), r * 2, color);
    return;
  }
  c.globalAlpha *= fake ? 0.38 : 0.95;
  for (const side of [-1, 1]) {
    rect(c, v * length, side * r, length * (1 - v), 1, color);
    rect(
      c,
      v * length,
      side * (r - 1),
      length * (1 - v) * u,
      1,
      fake ? "#98bce7" : "#fff0cf",
    );
  }
  if (fake) return;
  for (let i = (t * 39) % 24; i < length; i += 24) {
    if (i < v * length) continue;
    for (let k = 0; k < 5; k++) {
      rect(c, i - k, k, 2, 1, color);
      rect(c, i - k, -k, 2, 1, "#fffde2");
    }
  }
}
export function drawBossFx(c: C, r: Run, front: boolean) {
  const b = r.encounter;
  if (!b || !r.camera) return;
  const wood = r.forest,
    t = r.time,
    detail = r.save.particles && b.hazards.length < 65;
  const { left, top, width, height } = r.camera;
  if (!front && b.pose === "special") {
    const v = sin(PI * b.p);
    c.save();
    c.globalAlpha = 0.31 * v;
    rect(c, left, top, width, height, wood ? "#170532" : "#310724");
    c.globalAlpha = v;
    for (let i = 0; i < (detail ? 40 : 12); i++) {
      const a = i * 2.4 + t * 0.65,
        d = 18 + ((((i * 0.618 + t * (wood ? 0.6 : -0.83)) % 1) + 1) % 1) * 128;
      glint(
        c,
        b.x + d * cos(a),
        b.y + d * sin(a),
        i % 3 === 1 ? 2 : 0,
        wood ? "#a5fcff" : "#ffdc6d",
      );
    }
    c.restore();
  }
  for (const h of b.hazards) {
    const { kind, x, y, age, duration, warn } = h;
    if (age < 0) continue;
    const laneAttack = kind === "rush" || kind === "clone" || kind === "fake";
    if (
      !laneAttack &&
      (x < left - 54 ||
        x > left + width + 54 ||
        y < top - 50 ||
        y > top + height + 127)
    )
      continue;
    const moving =
      kind === "moth" ||
      kind === "crescent" ||
      kind === "blade" ||
      kind === "ember" ||
      kind === "sword";
    if ((moving && !front) || (kind === "trail" && front)) continue;
    c.save();
    c.globalAlpha *= min(1, max(0, (duration + warn + 0.3 - age) / 0.3));
    if (kind === "trail") {
      c.globalAlpha *= 0.29;
      drawBoss(c, wood, x, y, t, r.phase, "dash", 0.5, h.angle);
    } else if (laneAttack) lane(c, h, front, t, r.phase, wood);
    else if (moving) missile(c, h, t, detail);
    else area(c, h, t, front, wood);
    c.restore();
  }
}
