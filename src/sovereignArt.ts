import { artCache } from "./recovery.ts";
import {
  type Ctx,
  pixels,
  surface,
  ramp,
  ink,
  salt,
  brass as b,
  ruby as r,
  steel as s,
  iris as v,
} from "./pixels.ts";
import type { Point } from "./run.ts";
const { round: R, PI, sin, cos, min, max } = Math;
const ice = ramp("20163f 32356c 4354a7 348cda 57ddfc bafaff fffeff");
const slots = artCache<number>();
// Native 80px cels. The origin is the point of contact, even during anticipation.
export function insignia(
  g: Ctx,
  id: number,
  x: number,
  y: number,
  p: number,
  a = 0,
) {
  const f = max(0, min(11, Math.floor(p * 12))),
    key = id * 12 + f;
  let frame = slots.get(key);
  if (!frame) {
    const c = surface(80);
    c.translate(40, 40);
    paint(c, id, f);
    frame = c.canvas;
    slots.set(key, frame);
  }
  g.save();
  g.translate(R(x), R(y));
  if (a) g.rotate(a);
  g.drawImage(frame, -40, -40);
  g.restore();
}
function paint(g: Ctx, id: number, f: number) {
  const { dot, line, box, poly, path, gem, oval, star, orb } = pixels(g);
  const t = f / 11,
    beat = sin(t * PI),
    turn = PI * t * 2;
  const mirror = (draw: (k: number) => void) => {
    for (const k of [-1, 1]) {
      g.save();
      g.scale(k, 1);
      draw(k);
      g.restore();
    }
  };
  function crystal(x: number, y: number, h: number, d: number, w: number) {
    const u = x + d,
      z = y - h;
    poly(ice[0], x - w, y, x - w + 1, z + 7, u, z, x + w, z + 6, x + w, y);
    poly(
      ice[2],
      x - w + 1,
      y,
      x - w + 2,
      z + 7,
      u,
      z + 2,
      x + w - 1,
      z + 7,
      x + w - 1,
      y,
    );
    poly(
      ice[4],
      x - w + 1,
      y - 2,
      x - w + 2,
      z + 7,
      u,
      z + 2,
      x + 1,
      z + 9,
      x - 1,
      y,
    );
    poly(ice[5], x - w + 2, z + 7, u, z + 2, x + w - 1, z + 7, x, z + 10);
    path(
      ice[6],
      1,
      x - w + 1,
      y - 6,
      x - w + 2,
      z + 7,
      u,
      z + 1,
      x + w - 1,
      z + 6,
    );
    line(x, z + 10, x - 1, y - 1, ice[5]);
    line(x + 2, z + 9, x + w - 1, z + 7, ice[3]);
  }
  // Raking talons, three curved ivory hooks and torn frost.
  if (id === 0) {
    for (let j = -1; j <= 1; j++) {
      const end = R(-11 + 32 * t) - Math.abs(j) * 5,
        y = j * 9;
      for (let i = 0; i < 25; i++) {
        let x = end - i,
          h = y + R(i * i * 0.016) - j * i * 0.1;
        if (x < -38 || i > 23 - t * 8) break;
        dot(x, h, ice[1], 4);
        dot(x, h, ice[4], 3);
        dot(x, h, i < 17 ? salt : ice[3], 1);
      }
      path(ink, 4, end - 7, y - 4, end - 1, y - 3, end + 3, y, end, y + 2);
      path(b[4], 2, end - 7, y - 4, end - 1, y - 3, end + 3, y, end, y + 2);
      line(end - 5, y - 4, end, y - 3, salt);
      if (f > 4) star(end - 7, y + 4, ice[5], 2);
    }
  } else if (id === 1) {
    // Ivory pinion. Split vanes, sapphire eye, golden quill.
    let h = R(sin(turn) * 2);
    poly(ink, -12, 5, -8, 0, -7, -3, 0, -6 + h, 11, -5 + h, 6, 1, 0, 4, -7, 4);
    poly(v[3], -9, 3, -6, -2, 1, -5 + h, 9, -4 + h, 4, 1, -1, 3);
    poly(ice[5], -7, 0, 0, -5 + h, 10, -4 + h, 3, 0, -4, 2);
    path(ice[6], 1, -8, 2, 0, -4 + h, 9, -4 + h);
    line(2, -2 + h, 0, -5 + h, ink);
    line(0, 2, 3, 3, ink);
    path(b[4], 1, -14, 6, -4, 1, 7, -3 + h);
    gem(-4, 0, 2, 2, ice);
    dot(-13 - h, 1, ice[4], 2);
    star(4, -4 + h, salt, 1 + (f % 3));
  } else if (id === 2) {
    // A fissure opens along a spine of interlocking ice.
    oval(0, 2, 15, 4, ice[0]);
    path(ice[4], 2, -18, 4, -10, 0, -5, 2, 4, -3, 10, 2, 19, -2);
    mirror(() => crystal(8, 3, 10 + R(beat * 11), 5, 5));
    crystal(0, 5, 10 + R(beat * 32), -2, 7);
    mirror(() => {
      line(4, 5, 14, 2, ice[5], 2);
      star(12, 1 - 16 * beat, ice[5], 2);
    });
  } else if (id === 3) {
    // The echo blooms like a frozen magnolia and sheds faceted petals.
    const spread = R(beat * 11 + 5 * t);
    oval(0, 3, 17, 5, ice[1]);
    mirror(() => {
      for (let j = 0; j < 3; j++) {
        let x = 5 + spread + j * 4,
          y = -27 + spread + j * 6;
        poly(ink, 1, 3, x - 8, y + 3, x, y, x - 2, y + 8, 2, 5);
        poly(v[3], 2, 2, x - 7, y + 4, x - 1, y + 2, x - 3, y + 8, 2, 4);
        path(v[5], 2, 2, 1, x - 6, y + 5, x - 1, y + 1);
        line(3, 2, x - 2, y + 4, salt);
      }
    });
    gem(0, -6, 6, 10, ice);
    star(-2, -10, salt, 2 + R(beat * 3));
  } else if (id === 4) {
    // Rotating six-point hoarfrost, each tine has two barbs.
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3 + turn;
      for (const w of [3, 1]) {
        const col = w === 3 ? ice[0] : ice[5];
        line(0, 0, cos(a) * 10, sin(a) * 10, col, w);
        for (let k of [-1, 1])
          line(
            5 * cos(a),
            5 * sin(a),
            8 * cos(a + 0.36 * k),
            8 * sin(a + 0.36 * k),
            col,
            w,
          );
      }
    }
    gem(0, 0, 3, 4, v);
    star(-1, -1, ice[6], 2);
  } else if (id === 5) {
    // Two jaws of the lake curl into a breaking wave.
    mirror(() => {
      for (let i = 0; i < 5; i++) {
        const x = 3 + i * 5,
          h = R((8 + i * 5) * sin(PI * (0.11 + 0.73 * t)) + 4);
        crystal(x, 6 - i, h, i - 2, 4);
      }
      path(
        ice[6],
        2,
        1,
        6,
        12,
        3,
        21,
        -5,
        26,
        -14,
        25,
        -23 * beat,
        20,
        -27 * beat,
        15,
        -22 * beat,
      );
      for (let j = 0; j < 6; j++)
        gem(9 + j * 4, 4 - ((j * 7 + f * 2) % 33), 1, 2, ice);
    });
    star(0, 2, salt, 5);
  } else if (id === 6) {
    // A hammer strike punches a trail of hot masonry out of the ground.
    oval(0, 2, 22, 6, ink);
    oval(0, 1, 18, 4, r[3]);
    oval(0, 1, 11, 2, b[5]);
    mirror(() => {
      for (let i = 0; i < 5; i++) {
        let x = 5 + i * 4 + R(t * 9),
          y = 3 - R((28 - i * 4) * beat);
        path(b[3], 3, 2, 2, x - 4, y + 5, x, y);
        line(4, 2, x, y + 1, b[5]);
        poly(
          ink,
          x - 4,
          y,
          x - 1,
          y - 4,
          x + 4,
          y - 2,
          x + 2,
          y + 3,
          x - 3,
          y + 2,
        );
        path(s[3], 3, x - 2, y, x, y - 2, x + 3, y - 1);
        line(x - 1, y + 1, x + 2, y + 1, b[4]);
      }
    });
    star(1, 0, salt, 6);
  } else if (id === 7) {
    // Flying handbell, moving clapper and a hot enamel lip.
    const dx = R(2 * cos(turn));
    orb(-6, dx, 3, 3, b);
    orb(6, 0, 3, 3, b);
    poly(ink, -6, -7, -2, -4, 4, -4, 7, 0, 4, 4, -2, 4, -6, 7);
    poly(b[2], -5, -5, -2, -3, 4, -3, 6, 0, 4, 3, -2, 3, -5, 5);
    path(b[5], 2, -4, -4, -1, -2, 4, -2, 5, 0);
    line(-5, -5, -5, 5, b[4], 2);
    gem(0, 0, 2, 2, r);
    line(-11, dx - 3, -8, dx - 4, b[4]);
    line(-11, dx + 3, -8, dx + 4, b[4]);
  } else if (id === 8) {
    // Axe pendulum, double gilded bevel and a clock face.
    mirror(() => {
      poly(ink, -1, -4, 9, -7, 15, -13, 16, 0, 12, 9, 5, 15, -1, 16);
      poly(b[3], 0, -3, 10, -6, 14, -10, 14, 1, 11, 8, 5, 13, 0, 14);
      poly(s[2], 1, -1, 10, -5, 13, -7, 12, 1, 9, 7, 5, 10, 0, 12);
      path(s[5], 2, 0, 14, 5, 13, 12, 7, 15, 0);
      path(b[5], 1, 2, 10, 8, 7, 11, 2);
    });
    orb(0, -2, 9, 9, b);
    oval(0, -2, 7, 7, ink);
    for (let i = 0; i < 12; i++)
      dot(6 * cos((i * PI) / 6), -2 + 6 * sin((i * PI) / 6), b[5]);
    line(0, -2, 5 * cos(turn), -2 + 5 * sin(turn), salt);
    line(0, -2, -3, -4, b[3], 2);
    gem(0, -2, 2, 2, r);
  } else if (id === 9) {
    // Ribbed portcullis weight with an embossed eclipse.
    orb(0, -22, 5, 6, b);
    oval(0, -23, 2, 3, ink);
    mirror(() => {
      poly(ink, 0, -20, 9, -18, 13, -10, 13, 1, 8, 6, 0, 6);
      poly(s[2], 0, -18, 8, -16, 11, -9, 11, 0, 8, 4, 0, 4);
      path(b[3], 3, 3, -16, 7, -13, 9, -8, 9, 1, 6, 3);
      path(b[5], 1, 4, -17, 8, -13, 10, -7);
      line(1, 2, 11, 2, b[4], 2);
    });
    gem(0, -7, 6, 8, b);
    gem(0, -7, 3, 5, r);
    star(-1, -9, salt, 1 + R(beat * 2));
  } else if (id === 10) {
    // A three-prong grapnel folds shut on the return stroke.
    line(-13, 0, 6, 0, ink, 6);
    line(-13, 0, 6, 0, b[4], 3);
    mirrorHook();
    function mirrorHook() {
      for (let k of [-1, 1]) {
        const d = k * (12 - R(beat * 4));
        for (let w of [6, 4, 1])
          path(
            w === 6 ? ink : w === 4 ? b[3] : salt,
            w,
            7,
            0,
            4,
            d * 0.67,
            -2,
            d,
            -10,
            d * 0.83,
            -6,
            d * 0.47,
          );
      }
    }
    gem(6, 0, 6, 4, r);
    line(8, -1, 13, 0, salt);
  } else {
    // A broken cathedral bell split down the middle by the last toll.
    orb(0, -28, 5, 6, b);
    orb(0, 2, 5, 5, r);
    mirror(() => {
      poly(ink, 0, -26, 8, -24, 13, -17, 15, -7, 21, 0, 17, 3, 0, 2);
      poly(b[2], 0, -24, 7, -22, 11, -17, 13, -7, 18, 0, 0, 0);
      path(b[4], 4, 2, -22, 7, -19, 10, -13, 11, -6, 15, -2);
      path(b[5], 1, 1, -24, 7, -21, 10, -17, 12, -8);
      line(0, -4, 15, -4, ink, 3);
      line(0, -4, 16, -4, b[4]);
      line(0, 0, 18, 0, b[5], 2);
      gem(8, -12, 2, 3, r);
    });
    path(ink, 4, 1, -24, -4, -17, 1, -13, -4, -8, 2, 1);
    path(r[4], 2, 1, -24, -4, -17, 1, -13, -4, -8, 2, 1);
    star(0, -13, b[5], 2 + R(beat * 4));
  }
}
export function tether(g: Ctx, a: Point, bp: Point, q: number, hook: boolean) {
  const { oval, dot } = pixels(g),
    dx = bp.x - a.x,
    dy = bp.y - a.y,
    n = Math.ceil(Math.hypot(dx, dy) / 6);
  g.save();
  g.translate(R(a.x), R(a.y));
  g.rotate(Math.atan2(dy, dx));
  for (let i = 0; i < n; i++) {
    const x = i * 6;
    oval(x, 0, 5, 3, ink);
    oval(x, 0, 4, 2, b[2]);
    oval(x, 0, 3, 1, ink);
    dot(x - 2, -2, b[5], 3);
    if (i % 2) oval(x, 0, 5, 1, b[4]);
  }
  g.restore();
  insignia(
    g,
    hook ? 10 : 8,
    bp.x,
    bp.y,
    q,
    Math.atan2(dy, dx) - (hook ? 0 : PI / 2),
  );
}
