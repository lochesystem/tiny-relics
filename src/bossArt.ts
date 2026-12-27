import { artCache } from "./recovery.ts";
// Native pixel cutouts, articulated around local joints before nearest-neighbour blitting.
type C = CanvasRenderingContext2D;
const cache = artCache<string>();
const { sin, cos, PI, round: r, max } = Math;
const N = 128,
  K = "#15132c",
  W = "#fffbea";

export function drawBoss(
  c: C,
  forest: boolean,
  x: number,
  y: number,
  t: number,
  phase: number,
  pose: string,
  p: number,
  angle: number,
) {
  const frame = Math.floor(t * 16) % 32,
    beat =
      pose === "idle" || pose === "walk" ? 0 : r(Math.min(1, max(0, p)) * 16);
  const key = [forest, phase, pose, beat, frame].join("/");
  let img = cache.get(key);
  if (!img) {
    if (cache.size >= 160) {
      const oldest = cache.keys().next().value!;
      img = cache.get(oldest);
      cache.delete(oldest);
    }
    if (!img) {
      img = document.createElement("canvas");
      img.width = img.height = N;
    }
    const g = img.getContext("2d")!;
    g.clearRect(0, 0, N, N);
    g.save();
    g.translate(N / 2, N / 2);
    render(g, forest, (frame * PI) / 16, phase, pose, beat / 16);
    g.restore();
    cache.set(key, img);
  }
  c.save();
  c.imageSmoothingEnabled = false;
  c.translate(r(x), r(y));
  if (cos(angle) < 0) c.scale(-1, 1);
  if (pose === "death") c.globalAlpha *= max(0, Math.min(1, 2 - 2 * p));
  if (pose === "intro") c.globalAlpha *= max(0, Math.min(1, 2 * p));
  c.drawImage(img, -N / 2, -N / 2);
  c.restore();
}

function render(
  c: C,
  forest: boolean,
  a: number,
  phase: number,
  pose: string,
  p: number,
) {
  const intro = pose === "intro" ? 1 - p : 0,
    death = pose === "death" ? p : 0,
    surge = pose === "transform" ? sin(p * PI) : 0,
    hot = pose === "transform" ? p >= 0.5 : phase === 2,
    dash = +(pose === "dash"),
    walk = +(pose === "walk"),
    wind = pose === "charge" ? p : dash,
    cast =
      pose === "cast" ? sin(p * PI * 0.75) : pose === "special" ? 1 : surge,
    slam = pose === "slam" ? sin(PI * 1.5 * p) : 0,
    jump = pose === "jump" ? sin(PI * p) : 0,
    tired = pose === "recover" ? 1 - p : death;
  function dot(col: string, x: number, y: number, w = 1, h = w) {
    c.fillStyle = col;
    c.fillRect(r(x), r(y), w, h);
  }
  function joint(x: number, y: number, fn: () => void, s = 1) {
    c.save();
    c.translate(r(x), r(y));
    c.scale(s, 1);
    fn();
    c.restore();
  }
  function sides(fn: (s: number) => void) {
    for (const s of [-1, 1]) joint(0, 0, () => fn(s), s);
  }
  function line(col: string, w: number, ...v: number[]) {
    const d = Math.floor(w / 2);
    for (let i = 2; i < v.length; i += 2) {
      const x = v[i - 2],
        y = v[i - 1],
        dx = v[i] - x,
        dy = v[i + 1] - y,
        n = max(1, Math.ceil(max(Math.abs(dx), Math.abs(dy))));
      for (let j = 0; j <= n; j++)
        dot(col, x + (dx * j) / n - d, y + (dy * j) / n - d, w);
    }
  }
  // Scan conversion without browser edge smoothing.
  function shape(col: string, ...v: number[]) {
    const rows = v.filter((_, i) => i % 2);
    const last = max(...rows);
    for (let y = Math.ceil(Math.min(...rows)); y < last; y++) {
      const xs: number[] = [];
      for (let i = 0, j = v.length - 2; i < v.length; j = i, i += 2) {
        if (v[i + 1] > y !== v[j + 1] > y)
          xs.push(
            r(v[i] + ((y - v[i + 1]) * (v[j] - v[i])) / (v[j + 1] - v[i + 1])),
          );
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i < xs.length; i += 2)
        dot(col, xs[i], y, xs[i + 1] - xs[i], 1);
    }
  }
  function gem(x: number, y: number, w: number, h: number, col: string) {
    shape(col, x, y - h, x + w, y, x, y + h + 1, x - w, y);
  }
  function star(x: number, y: number, col: string) {
    dot(col, x - 2, y, 5, 1);
    dot(col, x, y - 2, 1, 5);
    dot(W, x, y);
  }

  const growth = pose === "transform" ? p * p * (3 - 2 * p) : hot ? 1 : 0;
  if (!forest) {
    const breakage = max(0, (death - 0.15) * 1.2);

    const dark = "#253050",
      blue = "#36547a",
      edge = "#64a1aa",
      gold = "#ffcb69",
      copper = "#af5541",
      shine = "#fff1ad",
      ivory = "#ffe5b8",
      shade = "#bd8475",
      ember = "#fc5834",
      fire = hot ? "#ffad26" : "#fe8631";
    c.translate(0, r(2 * sin(a) + 5 * wind + 9 * tired));
    // Two sweeping ribbons of flame, each with its own travelling wave.
    sides((s) => {
      for (let layer = 0; layer < 4; layer++)
        for (let j = 49; j >= 0; j--) {
          const f = j / 49,
            b = sin(3 * a + f * 9 + s),
            x =
              7 +
              (32 + 8 * growth) * sin((2 + growth * 0.54) * f) +
              b * (3 + growth * 2),
            y =
              12 +
              17 * sin(4.8 * f) -
              f * (12 + growth * 25) +
              3 * cos(a + f * 10) +
              wind * f * 12,
            w = r(((1 - f) * (6 + growth * 4) + 1) * (1 - breakage));
          if (hot && death < 0.5 && layer === 0 && j % 5 === 0) {
            const h = 6 + 4 * sin(a * 4 + j + s);
            shape(
              ember,
              x,
              y,
              x + 5,
              y - h,
              x + 6,
              y - 4,
              x + 10,
              y - h - 5,
              x + 8,
              y + 1,
              x + 2,
              y + 5,
            );
            gem(x + 4, y - 2, 2, h * 0.55, gold);
          }
          if (w > layer)
            gem(
              x,
              y,
              w - layer,
              w - layer + 1,
              ["#be2943", ember, fire, shine][layer],
            );
          if (layer === 0 && j % 8 === 0) dot(gold, x + 7 + b * 2, y - 7, 2);
        }
    });
    // Astrolabe with plate breaks and rotating stars.
    for (let i = 0; i < 120; i++) {
      const u = (i * PI) / 60 + a * (hot ? 2 : 1),
        q =
          26 +
          surge * 6 +
          death * 17 +
          growth * (6 + 4 * sin(Math.floor(i / 15) * 3 + a));
      if (hot && i % 15 < 6) continue;
      dot(copper, q * cos(u) - 1, q * sin(u) - 13, 3);
      dot(gold, (q - 1) * cos(u), (q - 1) * sin(u) - 12, 2);
    }
    for (let i = 0; i < 8; i++) {
      const u = (i * PI) / 4 + a * (hot ? 2 : 1);
      const q = 26 + growth * (5 + 3 * sin(i * 3 + a)) + death * 17;
      const x = q * cos(u),
        y = q * sin(u) - 12;
      gem(x, y, 4, 4, K);
      gem(x, y, 3, 3, copper);
      star(x, y, gold);
    }
    // Mantle, floating abdominal plates and sun.
    sides((s) => {
      shape(K, -1, -5, 21, -9, 20, 7, 12, 21, 6, 28, -1, 31);
      shape(dark, 0, -4, 18, -6, 18, 6, 9, 20, 0, 24);
      for (let j = 0; j < 3; j++)
        joint(
          breakage * (8 + 5 * j),
          23 - j * 6 + intro * 16 + breakage * (16 + 4 * j),
          () => {
            const w = 7 + 3 * j;
            shape(blue, 0, 0, w, -5, w - 1, -1, 0, 5);
            line(copper, 2, 0, 5, w, 0);
            line(gold, 1, 0, 4, w - 1, 0);
          },
        );
      joint(
        13 + intro * 27 + death * 23 + 5 * growth,
        -4 + death * 12 - growth * 3,
        () => {
          shape(K, -6, -4, 4, -9, 13, -5, 10, 6, 1, 11, -6, 8);
          shape(blue, -4, -3, 4, -7, 11, -4, 8, 4, 2, 8, -4, 7);
          line(edge, 2, -4, -2, 4, -6, 9, -4);
          line(copper, 3, -4, 6, 2, 8, 9, 3);
          line(gold, 1, -4, 5, 2, 7, 8, 3);
          gem(4, 0, 4, 5, K);
          gem(4, 0, 2, 3, gold);
          dot(shine, 3, -1, 2);
        },
      );
      if (hot) {
        const flick = sin(4 * a + s);
        shape(
          "#bb293f",
          0,
          11,
          8,
          -18,
          11,
          -10,
          18,
          -26 + 4 * flick,
          17,
          -8,
          24,
          -13,
          16,
          9,
          19,
          8,
          10,
          20,
        );
        shape(
          ember,
          4,
          10,
          12,
          -12,
          12,
          -3,
          17,
          -19 + 5 * flick,
          15,
          0,
          21,
          -8,
          12,
          13,
        );
        shape(shine, 5, 10, 13, -8 + flick * 4, 12, 4, 16, -1, 12, 11);
        line(ember, 2, 6, 12, 14, 10, 11, 16, 16, 15);
      }
    });
    joint(0, 10, () => {
      const w = 9 + (hot ? 2 : 0) + r(surge * 4);
      if (hot) {
        for (let i = 0; i < 12; i++) {
          const u = (i * PI) / 6 + a,
            d = 14 + 3 * sin(3 * a + i);
          gem(d * cos(u), d * sin(u), 3, 4, ember);
        }
        for (let j = -w; j <= w; j++) {
          const width = Math.floor(Math.sqrt(w * w - j * j));
          dot(fire, -width, j, width * 2 + 1, 1);
          if (width > 1) dot(gold, -width + 1, j, width * 2 - 1, 1);
          if (width > 4) dot(shine, -width + 4, j, width * 2 - 7, 1);
        }
        gem(0, 0, 5, 9, W);
        gem(0, 0, 10, 3, W);
        return;
      }
      gem(0, 0, w + 3, w + 3, K);
      gem(0, 0, w + 1, w + 1, copper);
      gem(0, 0, w, w, gold);
      gem(0, 0, w - 2, w - 2, "#9a2942");
      gem(0, 0, w - 3, w - 3, ember);
      gem(0, 0, 3 + r(sin(3 * a)), 6, shine);
      star(0, 0, W);
    });
    // Twin-eared porcelain mask, ink sockets and gold whisker ridges.
    joint(0, -13 + r(sin(a + 1)) - 5 * cast + 3 * wind + 5 * tired, () => {
      sides((s) => {
        const broken = hot && s === 1;
        shape(
          K,
          -1,
          -11,
          8,
          -10,
          18,
          -20,
          18,
          -5,
          15,
          0,
          18,
          5,
          9,
          6,
          10,
          10,
          0,
          15,
          -1,
          14,
        );
        shape(copper, 7, -8, 17, -17, 16, -5, 13, 0);
        shape(gold, 10, -9, 16, -15, 14, -6);
        shape(K, 11, -8, 15, -13, 13, -6);
        shape(
          broken ? blue : shade,
          -1,
          -9,
          7,
          -9,
          15,
          -5,
          13,
          1,
          16,
          4,
          8,
          4,
          8,
          9,
          -1,
          13,
        );
        shape(
          broken ? dark : ivory,
          -1,
          -9,
          6,
          -9,
          14,
          -5,
          10,
          2,
          7,
          3,
          6,
          8,
          0,
          12,
          -1,
          12,
        );
        line(broken ? ember : W, 1, 1, -9, 6, -9, 11, -6);
        shape(K, 1, -2, 8, -4, 14, -4, 9, 2, 3, 4);
        line(ember, 2, 3, 2, 10, -2);
        line(shine, 1, 4, 1, 8, -1);
        line(copper, 1, 4, 5, 11, 3);
        dot(gold, 7, 5, 2);
        if (broken) {
          shape(
            ember,
            6,
            -8,
            11,
            -12,
            13,
            -19,
            15,
            -14,
            20,
            -22 + 3 * sin(4 * a),
            16,
            -7,
            19,
            -8,
            12,
            -2,
          );
          shape(gold, 8, -7, 14, -13, 13, -9, 16, -12, 13, -5);
          line(fire, 2, 8, -8, 6, -5, 9, -5, 7, 0, 8, 3, 5, 5, 6, 9);
          line(shine, 2, 3, 2, 10, -2);
          gem(6, 1, 2, 3, W);
          shape(K, 12, 0, 21, -3, 18, 4, 14, 6);
          shape(shade, 13, 1, 20, -2, 17, 3, 15, 4);
          line(ivory, 1, 13, 1, 18, -1);
        } else if (hot) line(copper, 1, 7, -9, 6, -6, 9, -6, 8, -3);
      });
      gem(0, -8, 5, 8, K);
      gem(0, -8, 4, 6, gold);
      gem(0, -8, 2, 4, ember);
      dot(W, -1, -10, 2);
      gem(0, 5, 3, 2, K);
      line(K, 1, 0, 6, 0, 8);
      line(K, 1, -3, 9, 0, 8, 3, 9);
    });
    sides((s) => {
      const lift = cast * (s === 1 ? 1 : 0.74) + slam;
      joint(
        26 + 5 * lift + 9 * surge + intro * 21 - wind * 6 + death * (s * 3 + 6),
        7 +
          sin(a * 2 + s) * 2 -
          23 * lift +
          14 * tired +
          dash * 6 +
          Math.min(14, death * death * (48 + 15 * s)),
        () => {
          // Independent joint and four articulated fingers.
          gem(0, -6, 6, 8, K);
          gem(0, -6, 4, 6, ember);
          gem(0, -6, 2, 4, gold);
          shape(K, -10, -3, -5, -9, 6, -7, 10, 0, 9, 10, -6, 12, -10, 8);
          shape(dark, -8, -3, -5, -7, 5, -5, 8, 0, 7, 8, -5, 9, -8, 7);
          line(copper, 4, -7, -3, 6, -1);
          line(gold, 2, -7, -4, 6, -2);
          for (let i = 0; i < 4; i++)
            joint(
              -6 + 4 * i + (i - 1) * (cast + breakage * 4),
              6 + sin(i + a * 2) + 3 * breakage * i,
              () => {
                dot(K, -2, -2, 5, 9);
                dot(shade, -1, -1, 3, 7);
                dot(ivory, -1, -1, 3, 4);
                dot(W, -1, 0, 2, 1);
              },
              1,
            );
          gem(-8, 4, 5, 6, K);
          gem(-8, 4, 3, 5, shade);
          gem(-9, 3, 2, 4, ivory);
          if (cast > 0.2) {
            gem(0, 1, 6, 6, ember);
            gem(0, 1, 4, 4, gold);
            star(0, 1, W);
          }
        },
      );
    });
    if (death > 0) {
      sides((s) => {
        for (let j = 0; j < 12; j++) {
          const x = breakage * (18 + 22 * Math.cos(j * 5 + s)) + j;
          const y =
            -16 + j * 3 + breakage * breakage * 45 - 20 * breakage * sin(j);
          const size = 1 + r(3 * breakage);
          gem(x, y, size + 1, size + 2, K);
          gem(x, y, size, size + 1, j % 2 ? blue : shade);
          dot(j % 2 ? edge : ivory, x - 1, y - 1, size, 1);
        }
      });
    }
  } else {
    const body = hot ? "#4c328d" : "#323477",
      light = hot ? "#9167ec" : "#5364bd",
      fur = hot ? "#f098ff" : "#96cbff",
      cyan = hot ? "#ffcae6" : "#63ffed",
      aqua = hot ? "#ff62c7" : "#2395b4",
      night = "#241e57";
    const stride = a * (dash ? 3 : 2),
      pace = max(
        walk * 0.82,
        dash,
        pose === "cast" && p > 0.12 ? 0.52 * sin(PI * p) : 0,
      ),
      rear = max(0, cast * 0.7 + slam),
      bob = r(sin(a) + 2 * pace * cos(stride * 2) + 7 * tired + 4 * wind);
    c.translate(0, bob);
    // Bent hocks behind, knees ahead. Opposing diagonals share the same gait.
    function leg(front: boolean, near: boolean) {
      const u = stride + (front === near ? 0 : PI),
        foot =
          pace * (front ? 10 : 8) * cos(u) +
          (near ? 3 : -4) +
          dash * (front ? 6 : -3) +
          (front ? 8 : -6) * jump,
        up = pace * 9 * max(0, sin(u)) + jump * 8 + (front ? rear * 9 : 0),
        knee =
          (front ? -2 + dash * 3 : -6) +
          foot * 0.4 +
          (front ? 6 : -5) * (jump + rear + tired),
        end = 29 - up - bob - (near ? 0 : 3) + rear * (front ? 7 : 0);
      joint(front ? 9 + dash * 4 : -18, front ? 5 - 7 * rear : 5, () => {
        for (let i = 0; i < 2; i++) {
          const ink = i === 0 ? K : near ? body : night;
          line(ink, i ? 7 : 9, 0, -4, front ? 0 : 3, 6);
          line(ink, i ? 4 : 6, front ? 0 : 3, 5, knee, 15 - up * 0.5);
          line(ink, i ? 3 : 5, knee, 15 - up * 0.5, foot, end);
        }
        if (near)
          line(light, 2, 2, -2, front ? 2 : 5, 6, knee + 1, 14 - up * 0.5);
        line(aqua, 3, foot, end - 2, foot + 1, end);
        dot(K, foot - 2, end, 7, 4);
        dot(cyan, foot - 1, end, 4, 2);
        dot(W, foot + 3, end + 1);
      });
    }
    leg(false, false);
    leg(true, false);
    // Flowing star plume.
    for (let j = 0; j < 3; j++) {
      const y = -9 + j * 7 + sin(a) * 3;
      const tip = -46 + 3 * j;
      shape(
        night,
        -17,
        1,
        -31,
        y,
        -40,
        y + 1,
        tip,
        y - 8,
        tip + 2,
        y + 4,
        -32,
        y + 9,
        -18,
        8,
      );
      line(
        j === 0 ? cyan : light,
        2,
        -20,
        2,
        -32,
        y + 1,
        -40,
        y + 3,
        tip + 2,
        y - 3,
      );
      line(fur, 1, -22, 3, -32, y + 3, -37, y + 4);
    }
    shape(
      K,
      -27,
      6,
      -25,
      -3,
      -20,
      -7,
      -7,
      -5,
      8,
      -8,
      17,
      -4,
      19,
      8,
      11,
      16,
      -4,
      11,
      -20,
      13,
    );
    shape(
      body,
      -25,
      5,
      -24,
      -2,
      -20,
      -5,
      -7,
      -3,
      8,
      -6,
      15,
      -3,
      17,
      8,
      11,
      14,
      -4,
      9,
      -20,
      11,
    );
    shape(light, -24, 2, -20, -5, -7, -3, 8, -6, 7, -2, -8, 3, -16, -1);
    line(fur, 1, -24, -1, -20, -5, -7, -3, 4, -6);
    leg(false, true);
    leg(true, true);
    for (let i = 0; i < 6; i++)
      dot(cyan, -20 + 4 * i, 1 + 2 * sin(i * 2), (i % 2) + 1);
    star(-11, 4, W);
    const hx = 16 + wind * 10 - 5 * rear,
      hy = -14 + wind * 14 - 6 * rear + 6 * tired;
    // Breast and layered ruff.
    shape(K, -6, 1, hx - 7, hy - 5, hx + 7, hy + 2, 19, 12, 11, 20, 6, 14);
    shape(body, -4, 1, hx - 6, hy - 4, hx + 5, hy + 2, 18, 11, 11, 18, 6, 12);
    shape(
      fur,
      hx - 2,
      hy,
      hx + 5,
      hy + 3,
      17,
      10,
      11,
      17,
      12,
      10,
      8,
      13,
      10,
      6,
      6,
      7,
    );
    shape(W, hx + 2, hy + 1, hx + 6, hy + 2, 16, 9, 14, 5, 11, 9);
    for (let j = 0; j < 5; j++) {
      const x = hx - 6 - j * 2,
        y = hy + j * 4,
        u = sin(a * 2 + j * 0.7) * 2;
      shape(
        night,
        x + 6,
        y - 2,
        x - 8,
        y - 4 + u,
        x - 3,
        y + 1,
        x - 12,
        y + 3 + u,
        x - 3,
        y + 6,
        x + 3,
        y + 5,
      );
      shape(
        light,
        x + 4,
        y - 2,
        x - 6,
        y - 3 + u,
        x,
        y + 1,
        x - 9,
        y + 3 + u,
        x - 2,
        y + 4,
        x + 4,
        y + 2,
      );
      line(fur, 1, x - 9, y + 3 + u, x, y + 1, x - 5, y - 3 + u);
    }
    gem(13, 6, 5, 7, K);
    gem(13, 6, 4, 6, aqua);
    gem(13, 6, 2, 4, cyan);
    star(13, 5, W);
    joint(hx, hy, () => {
      // Branches flex forward as the stag bows.
      sides((s) => {
        const reach = 21 + 10 * growth - max(s * wind * 9, 0),
          h = 27 + 10 * growth - r(death * 9);
        // The branches break free as ascending motes, outer tines first.
        if (death > 0) {
          for (let j = 0; j < 16; j++) {
            const u = death * (j + 1) * 0.14;
            star(7 + j + u * 9 * sin(3 * j + s), -10 - j - 16 * u, W);
          }
          if (death > 0.48) return;
        }
        for (let j = 0; j < 3; j++) {
          const col = death > 0.2 ? [aqua, cyan, W][j] : [K, aqua, cyan][j];
          const w = 5 - j * 2;
          line(col, w, 4, -4, 9, -11, reach - 3, -16, reach, -24);
          line(col, max(1, w - 1), 10, -11, 12, -20, 10, -24);
          line(
            col,
            max(1, w - 1),
            reach - 3,
            -16,
            reach - 5,
            -23,
            reach - 3,
            -h,
          );
          if (growth > 0.2 && death < 0.24) {
            line(
              col,
              max(1, w - 1),
              13,
              -13,
              14,
              -20,
              14 + growth * 5,
              -20 - 10 * growth,
            );
            line(
              col,
              max(1, w - 1),
              reach - 3,
              -16,
              reach + growth * 3,
              -16 - 3 * growth,
              reach + growth * 4,
              -16 - 8 * growth,
            );
          }
        }
        if (hot && death < 0.25) {
          gem(19, -29, 3, 6, aqua);
          gem(19, -29, 2, 4, cyan);
          star(19, -31, W);
          gem(reach - 4, -14, 2, 5, fur);
        }
        gem(reach, -24, 2, 4, cyan);
        gem(10, -24, 2, 4, fur);
        star(reach - 3, -h, W);
        star(11, -13, W);
        for (let j = 0; j < 3; j++)
          gem(reach - j * 4, -14 + j * 2, 1, j === 0 ? 4 : 2, fur);
      });
      const my = -21 + r(sin(a * 2)) - 5 * growth - 19 * death;
      gem(0, my, 8, 9, aqua);
      for (let j = 0; j < 8; j++)
        line(
          cyan,
          2,
          6 * cos(j * 0.785),
          my + 6 * sin(j * 0.785),
          6 * cos((j + 1) * 0.785),
          my + 6 * sin((j + 1) * 0.785),
        );
      for (let j = -5; j <= 5; j++) {
        const half = r(Math.sqrt(33 - j * j));
        dot(hot ? night : W, -half, my + j, half * 2 + 1, 1);
        if (!hot && j < 4) {
          const w = r(Math.sqrt(27 - (j + 2) ** 2));
          dot(body, 2 - w, my + j, half + w - 1, 1);
        }
      }
      sides((s) => {
        const e = sin(a * 2 + s) * 2;
        shape(K, 4, -5, 17, -9 + e, 12, -1, 5, 0);
        shape(fur, 5, -4, 15, -8 + e, 11, -2, 6, -1);
        line(light, 1, 7, -3, 12, -5 + e);
      });
      shape(
        K,
        -9,
        -4,
        -4,
        -10,
        5,
        -10,
        10,
        -5,
        10,
        0,
        16,
        3,
        15,
        8,
        6,
        9,
        -4,
        6,
        -9,
        2,
      );
      shape(
        body,
        -7,
        -4,
        -4,
        -8,
        5,
        -8,
        9,
        -5,
        9,
        2,
        14,
        4,
        13,
        7,
        7,
        8,
        -4,
        4,
        -7,
        1,
      );
      shape(
        fur,
        -6,
        -6,
        -2,
        -10,
        6,
        -8,
        9,
        -4,
        7,
        0,
        13,
        4,
        11,
        6,
        5,
        4,
        0,
        -4,
        -7,
        -1,
      );
      shape(W, -3, -8, 1, -10, 6, -7, 7, -3, 2, -6);
      shape(K, -4, -3, 4, -2, 6, 2, 1, 3);
      line(cyan, 2, -1, -1, 3, 1);
      dot(W, 2, 0, 2);
      dot(K, 12, 3, 4, 3);
      dot(fur, 13, 3, 2, 1);
      gem(6, -6, 2, 4, aqua);
      dot(W, 5, -7, 2);
      line(cyan, 1, -5, 1, -2, 3, 0, 3);
    });
    for (let i = 0; i < (hot ? 12 : 6) + death * 24; i++) {
      const u = a + i * 2.4;
      star((40 + death * 16) * cos(u), 23 * sin(u * 2) - 9 - death * 18, cyan);
    }
  }
}
