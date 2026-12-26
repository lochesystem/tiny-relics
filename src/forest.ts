// Moonlit woodland. Static terrain and prop stamps are built once per visit.
import type { Body } from "./run";
const { sin, cos, round, abs, sqrt } = Math;
export function* forest() {
  let seed = 38593;
  const rnd = (n: number) =>
    Math.floor(
      ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296) * n,
    );
  const W = 1080,
    H = 1440;
  const floor = document.createElement("canvas");
  floor.width = W;
  floor.height = H;
  const obstacles: Body[] = [];
  const stamps = new Map<number, HTMLCanvasElement>();
  const lights: { x: number; y: number; c: string }[] = [];
  const g = floor.getContext("2d")!;
  let ctx = g;
  const rect = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(round(x), round(y), round(w), round(h));
  };
  const ellipse = (x: number, y: number, w: number, h: number, c: string) => {
    for (let i = -h; i <= h; i++) {
      const half = round(w * sqrt(1 - (i * i) / (h + 0.5) ** 2));
      rect(x - half, y + i, 2 * half + 1, 1, c);
    }
  };
  const ink = "#112137",
    moss = ["#11283a", "#133b41", "#16504b", "#23715c", "#439568", "#7caf78"];
  function tuft(x: number, y: number, col: string) {
    rect(x, y, 4, 1, col);
    rect(x - 1, y - 2, 1, 2, col);
    rect(x + 2, y - 3, 1, 3, col);
    rect(x + 4, y - 1, 1, 1, col);
  }
  function cluster(x: number, y: number, w: number, h: number, p: number) {
    ellipse(x, y, w, h, moss[p]);
    for (let j = 0; j < w * 2; j++) {
      const dx = rnd(w * 2) - w,
        dy = round(sqrt(1 - (dx * dx) / (w * w)) * (rnd(h * 2) - h));
      const tone = p + Number(dy < 2) + Number(dy < -h * 0.45);
      rect(x + dx, y + dy, 2 + rnd(4), 2 + rnd(2), moss[tone]);
      if (rnd(5) === 0) rect(x + dx, y + dy - 1, 2, 1, moss[tone + 1]);
    }
  }
  function trunk(x: number, y: number) {
    ellipse(x, y - 1, 17, 4, ink);
    for (let i = 0; i < 41; i++) {
      const w = i < 8 ? 14 - i : 6 + (i > 25 ? round((i - 25) / 2) : 0),
        dx = round(2 * sin(i * 0.2));
      rect(x - w + dx, y - i, w * 2, 1, ink);
      rect(x - w + dx + 2, y - i, w * 2 - 4, 1, "#433144");
      rect(x - w + dx + 3, y - i, 2, 1, "#815562");
      rect(x + dx, y - i, 2, 1, "#5b4050");
    }
    for (const d of [-1, 1])
      for (let i = 0; i < 13; i++) {
        rect(x + d * (4 + i), y - i - 18, 4, 5, "#342b40");
        rect(x + d * (3 + i), y - i - 19, 2, 2, "#795262");
      }
    for (let i = 0; i < 5; i++) rect(x - 10 + i * 4, y - rnd(4), 3, 2, moss[3]);
  }
  function tree(x: number, y: number) {
    trunk(x, y);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      cluster(x + round(15 * cos(a)), y - 39 + round(9 * sin(a)), 13, 10, 0);
    }
    for (let i = 0; i < 4; i++)
      cluster(x - 16 + i * 10, y - 43 - rnd(10), 11, 9, 1);
    cluster(x - 5, y - 56, 13, 9, 2);
    for (let i = 0; i < 4; i++) {
      let xx = x + rnd(43) - 22,
        yy = y - 40 + rnd(12);
      rect(xx, yy, 1, 11, moss[2]);
      for (let j = 0; j < 5; j++)
        rect(xx + (j % 2 ? 0 : -2), yy + j * 2, 3, 2, moss[2 + rnd(2)]);
    }
  }
  function rock(x: number, y: number, w: number) {
    ellipse(x, y, w + 1, 4, ink);
    ellipse(x, y - 4, w, 6, "#27364a");
    ellipse(x - 1, y - 6, w - 1, 5, "#496072");
    ellipse(x - 2, y - 9, w - 3, 2, "#799593");
    cluster(x - 3, y - 10, 5, 2, 2);
  }
  function mushroom(x: number, y: number) {
    rect(x - 1, y - 5, 3, 6, "#927692");
    rect(x - 1, y - 5, 1, 5, "#d6e7dc");
    ellipse(x, y - 6, 5, 3, "#27183d");
    ellipse(x, y - 7, 4, 2, "#bd528b");
    rect(x - 2, y - 9, 4, 1, "#ff9394");
    rect(x - 3, y - 8, 2, 2, "#ffeeb0");
    rect(x + 2, y - 7, 1, 1, "#ffedc8");
  }
  function shrine(x: number, y: number) {
    for (let i = 0; i < 3; i++) {
      rect(x - 16 + 3 * i, y - 4 - i * 4, 32 - 6 * i, 5, ink);
      rect(x - 15 + 3 * i, y - 4 - i * 4, 30 - 6 * i, 2, "#687b8b");
    }
    rect(x - 9, y - 42, 18, 30, ink);
    rect(x - 7, y - 42, 14, 29, "#435669");
    rect(x - 7, y - 40, 2, 25, "#829899");
    rect(x - 12, y - 44, 24, 6, ink);
    rect(x - 11, y - 44, 22, 3, "#7e9b9b");
    cluster(x - 5, y - 46, 8, 3, 2);
    for (let i = 0; i < 15; i++) {
      const m = round((7 - abs(i - 7)) * 0.67);
      rect(x - m, y - 36 + i, 2 * m + 1, 1, "#41dace");
      if (m > 2) rect(x - m + 2, y - 36 + i, 2 * m - 3, 1, "#284056");
    }
    rect(x, y - 31, 1, 5, "#fffba4");
    tuft(x + 6, y - 10, moss[4]);
  }
  rect(0, 0, W, H, "#20504b");
  const path = (x: number, y: number) =>
    Math.min(
      abs(x - 540 - 29 * sin((y - 240) / 91) - 13 * sin((y - 240) / 48)),
      abs(y - 287 - 30 * sin((x - 540) / 100)),
      abs(y - 973 + 38 * sin(x / 80)),
      abs(x - 189 + 27 * sin(y / 72)),
      abs(x - 891 + 44 * cos(y / 93)),
    );
  const soil = ["#4a4a55", "#545057", "#585861", "#635b60"],
    grass = ["#1c4649", "#20504b", "#23554e", "#295e50", "#2b6555"];
  for (let y = 0; y < H; y += 4)
    for (let x = 0; x < W; x += 4) {
      if (x === 0 && y % 32 === 0) yield;
      const d = path(x, y) + rnd(12) + 3 * sin(x / 7 + y / 8);
      const n =
        sin(x * 0.04 + y * 0.03) +
        sin(x * 0.018 - y * 0.015) +
        sin(x * 0.09) * sin(y * 0.14);
      rect(
        x,
        y,
        4,
        4,
        d < 33
          ? soil[1 + rnd(2)]
          : d < 39
            ? "#3c5753"
            : grass[
                Math.max(0, Math.min(4, round(1.9 + n * 0.6 + rnd(2) - 0.5)))
              ],
      );
    }
  for (let i = 0; i < 33500; i++) {
    if (i % 1000 === 0) yield;
    const x = rnd(W),
      y = rnd(H);
    if (path(x, y) < 28) {
      rect(x, y, 2 + rnd(5), 1, rnd(2) ? "#39344657" : "#ae958944");
      if (!rnd(18)) {
        ellipse(x, y, 4, 2, "#3e4051");
        ellipse(x, y - 1, 3, 1, "#817579");
      }
      continue;
    }
    if (rnd(4)) rect(x, y, rnd(4) + 2, 1, rnd(2) ? "#98e58422" : "#10233444");
    else {
      tuft(x, y, rnd(2) ? "#40745b" : "#163b40");
      if (!rnd(15)) {
        const col = ["#ffb771", "#ff8fa3", "#92d7ff", "#c59aff"][rnd(4)];
        rect(x, y - 4, 2, 2, col);
        rect(x + 4, y - 3, 1, 1, col);
      }
    }
  }
  // A silver moon mosaic and eight inlaid runes at the starting clearing.
  for (const [x, y] of [
    [540, 240],
    [188, 977],
    [873, 305],
    [540, 965],
  ]) {
    ellipse(x, y, 52, 36, "#273747");
    ellipse(x, y, 50, 34, "#718089");
    ellipse(x, y, 47, 32, "#314753");
    ellipse(x, y, 43, 29, "#596572");
    ellipse(x, y, 40, 27, "#3b515e");
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      rect(
        x + round(cos(a) * 45) - 1,
        y + round(sin(a) * 31) - 1,
        3,
        2,
        i % 3 ? "#28354b" : "#91f7d2",
      );
    }
    for (let i = 0; i < 80; i++)
      rect(x + rnd(56) - 28, y + rnd(30) - 15, 2 + rnd(4), 1, "#acc6bc25");
    ellipse(x, y, 17, 14, "#a5eaca");
    ellipse(x + 6, y - 3, 15, 13, "#3b515e");
    for (let i = 0; i < 12; i++)
      tuft(x + rnd(66) - 33, y + 28 + rnd(7), moss[3]);
  }
  function prop(x: number, y: number, k: number) {
    const r = [13, 10, 12, 9][k];
    if (obstacles.some((o) => Math.hypot(x - o.x, y - o.y) < 55)) return;
    obstacles.push({ x, y, r });
    ellipse(x, y, 23, 8, "#0a1e3550");
    ellipse(x, y, 15, 5, "#0b162f70");
    const stamp = document.createElement("canvas");
    stamp.width = 80;
    stamp.height = 84;
    ctx = stamp.getContext("2d")!;
    if (k === 0) tree(40, 74);
    if (k === 1) {
      rock(42, 72, 10);
      mushroom(32, 73);
    }
    if (k === 2) {
      shrine(40, 74);
      lights.push({ x, y: y - 29, c: "#58ffe4" });
    }
    if (k === 3) {
      cluster(40, 68, 12, 7, 1);
      mushroom(36, 71);
      mushroom(44, 75);
    }
    ctx = g;
    stamps.set(x + y * W, stamp);
  }
  for (let x = 0; x < W + 20; x += 32) {
    yield;
    for (const y of [42, 64, H + 20]) tree(x, y + rnd(8));
  }
  for (let y = 90; y < H; y += 39) {
    yield;
    for (const x of [7, W - 7]) tree(x, y + rnd(9));
  }
  for (const d of [-1, 1]) {
    prop(540 + d * 65, 166, 2);
    prop(540 + d * 104, 213, 0);
    prop(540 + d * 99, 352, 0);
    prop(540 + d * 61, 391, 3);
    prop(540 + d * 107, 115, 0);
    prop(540 + d * 47, 108, 1);
  }
  for (let i = 0; i < 180; i++) {
    if (i % 4 === 0) yield;
    const x = 50 + rnd(980),
      y = 97 + rnd(1280);
    if ((abs(x - 540) < 146 && y < 441) || path(x, y) < 43) continue;
    prop(x, y, [0, 0, 0, 1, 2, 3][rnd(6)]);
  }
  for (let i = 0; i < 620; i++) {
    if (i % 20 === 0) yield;
    const x = rnd(W),
      y = rnd(H);
    if (path(x, y) > 42) {
      cluster(x, y, 4 + rnd(5), 3, 1);
      if (!rnd(7)) mushroom(x + 6, y);
    }
  }
  const bugs = Array.from({ length: 370 }, () => ({
    x: rnd(W),
    y: rnd(H),
    phase: rnd(100),
  }));
  function drawFront(c: CanvasRenderingContext2D, x: number, y: number) {
    const stamp = stamps.get(x + y * W);
    if (stamp) c.drawImage(stamp, x - 40, y - 74);
  }
  function draw(
    c: CanvasRenderingContext2D,
    l: number,
    top: number,
    w: number,
    h: number,
    t: number,
  ) {
    c.save();
    c.globalCompositeOperation = "lighter";
    const on = (x: number, y: number) =>
      x > l - 50 && x < l + w + 50 && y > top - 52 && y < top + h + 52;
    for (const { x, y, c: col } of lights)
      if (on(x, y)) {
        const a = c.createRadialGradient(x, y, 1, x, y, 42);
        a.addColorStop(0, col + "88");
        a.addColorStop(1, col + "00");
        c.globalAlpha = 0.65 + 0.14 * sin(t * 2 + x);
        c.fillStyle = a;
        c.fillRect(x - 42, y - 42, 84, 84);
      }
    for (const b of bugs)
      if (on(b.x, b.y)) {
        const x = round(b.x + 9 * sin(t * 0.8 + b.phase)),
          y = round(b.y + 7 * cos(t + b.phase));
        c.globalAlpha = 0.5 + 0.45 * sin(t * 2 + b.phase);
        c.fillStyle = "#ffc83826";
        c.fillRect(x - 3, y - 3, 8, 8);
        c.fillStyle = "#ffdc64";
        c.fillRect(x, y, 2, 2);
      }
    c.restore();
  }
  return { floor, obstacles, drawFront, draw };
}
