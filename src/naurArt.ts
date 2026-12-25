import {
  type Ctx,
  pixels,
  ink,
  salt,
  brass as B,
  steel as S,
  iris as I,
  jade as J,
  copper as C,
  ruby as R,
} from "./pixels";
const { round: r, sin, cos, max } = Math;
export function tower(
  g: Ctx,
  x: number,
  y: number,
  t: number,
  lit: boolean,
  broken = false,
) {
  g.save();
  g.translate(r(x), r(y));
  const { box, dot, line, path, oval, poly, orb, gem, star } = pixels(g);
  oval(0, 0, 21, 6, "#29183366");
  poly(ink, -19, 0, -13, -12, -9, -43, 9, -43, 13, -12, 19, 0);
  for (let i = 0; i < 40; i++) {
    const w = 15 - Math.floor(i * 0.19),
      a = (i + 2) % 18 < 8 ? C : S;
    box(-w, -i, 2 * w + 1, 1, a[2]);
    box(-w + 2, -i, w * 1.45, 1, a[3]);
    box(-w + 3, -i, w * 0.66, 1, a[4]);
    box(-w + 4, -i, 2, 1, a[5]);
    if (i % 6 === 0) {
      box(-w + 1, -i, 2 * w - 2, 1, a[1] + "75");
      dot(i % 12 ? -5 : 4, -i - 1, a[2], 4);
    }
  }
  for (let i = 0; i < 3; i++) {
    const y = -7 - i * 11;
    box(-2, y - 2, 6, 8, ink);
    oval(1, y - 2, 2, 2, ink);
    box(0, y - 2, 2, 7, B[5]);
    box(0, y, 2, 1, B[2]);
  }
  for (let d of [-1, 1]) {
    path(ink, 3, d * 17, 0, d * 13, -16, d * 9, -37);
    path(B[3], 1, d * 17, 0, d * 13, -16, d * 9, -37);
    path(B[1], 2, d * 15, -9, d * 5, -13, d * -10, -25);
    path(B[5], 1, d * 15, -10, d * 5, -14, d * -10, -26);
  }
  for (let y of [-39, -59]) {
    box(-16, y, 33, 6, ink);
    box(-15, y + 1, 31, 3, B[2]);
    box(-15, y + 1, 28, 1, B[5]);
    for (let i = -13; i <= 13; i += 4) dot(i, y + 3, B[4]);
  }
  box(-12, -54, 25, 15, ink);
  box(-10, -54, 21, 15, J[2]);
  for (let i = -11; i <= 11; i += 22) {
    box(i - 1, -54, 3, 17, B[2]);
    box(i - 1, -54, 1, 16, B[5]);
  }
  const a = lit ? R : J;
  const l = r(3 * sin(t * 2));
  orb(l, -47, 9, 9, B);
  orb(l, -47, 7, 7, a);
  gem(l, -47, 3, 5, lit ? B : J);
  star(l - 1, -48, salt, lit ? 5 : 2);
  if (broken) path(ink, 1, -5, -55, -2, -51, -4, -48, 1, -46, 0, -44, 4, -39);
  for (let i = -16; i <= 16; i += 4) box(i, -42, 1, 5, ink);
  box(-17, -43, 35, 1, B[5]);
  poly(ink, -16, -59, -10, -66, -2, -70, 2, -70, 10, -66, 16, -59);
  poly(C[2], -13, -60, -9, -65, 0, -69, 12, -60);
  poly(C[4], -11, -61, 0, -68, 4, -61);
  for (let i = -1; i <= 1; i++) line(0, -68, 8 * i, -60, C[1]);
  orb(0, -70, 3, 3, B);
  line(0, -71, 0, -81, ink, 2);
  for (let i = 1; i < 17; i++) {
    let h = -81 + r(sin(t * 6 - i * 0.5));
    box(i, h, 1, 6 - r(i * 0.23), C[2]);
    box(i, h, 1, 3 - r(i * 0.13), C[4]);
  }
  g.restore();
}
export function naur(
  g: Ctx,
  x: number,
  y: number,
  t: number,
  phase: number,
  pose: string,
  p: number,
  move: number,
  dir: number,
) {
  const { dot, box, line, path, oval, orb, poly, gem, star } = pixels(g);
  const gone = pose === "death",
    up = pose === "jump",
    z = gone ? 1 - p : pose === "intro" ? p : 1;
  g.save();
  g.translate(r(x), r(y));
  // The anchor lives on the negative X side of the local drawing.
  g.scale(cos(dir) < 0 ? 1 : -1, 1);
  oval(0, 2, 42, 11, "#3b163151");
  oval(0, 2, 32, 7, "#38183270");
  if (up || gone || z < 1) {
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4 + t,
        d = 25 + (i % 5) * 5;
      oval(
        r(d * cos(a)),
        r(8 * sin(a) + 4 + sin(t * 9 + i) * 2),
        4,
        2,
        i % 2 ? "#efa373" : "#ffda99",
      );
    }
  }
  if (gone && p > 0.55) {
    g.translate(r((p - 0.55) * 96), r(sin(t * 20)));
    for (let d of [-1, 1]) {
      line(d * 3, 0, d * 7, 2, ink, 2);
      orb(d * 6, -4, 3, 2, C);
    }
    orb(0, -5, 6, 5, C);
    gem(0, -11, 5, 6, J);
    dot(-2, -7, ink, 2);
    dot(2, -7, ink, 2);
    g.restore();
    return;
  }
  if (up) g.translate(0, -r(42 * sin(p * Math.PI)));
  if (gone || z < 1) {
    g.beginPath();
    g.rect(-90, -180, 180, 191);
    g.clip();
    g.translate(0, r(105 * (1 - z) ** 2));
  }
  const beat = sin(t * (phase === 1 ? 5 : 8)),
    lift = r(beat * 1.5),
    walk = pose === "walk" || pose === "rush";
  const ready = pose === "wind",
    hit = pose === "strike",
    open = pose === "recover",
    change = pose === "transform";
  for (const d of [-1, 1]) {
    g.save();
    g.scale(d, 1);
    for (let i = 0; i < 4; i++) {
      const step = walk ? sin(t * 15 + i * 2 + d) : 0,
        u = 14 + i * 7 + r(3 * step),
        v = -6 - i * 2 + lift,
        h = 9 - i * 2 - r(4 * max(0, step));
      const leg = (color: string, w: number, o: number) =>
        path(color, w, 10, -5 + o, u, v + o, u + 7, h + o);
      leg(ink, 6, 0);
      leg(C[1], 4, 0);
      leg(C[3], 2, -1);
      leg(C[5], 1, -2);
      orb(u, v, 4, 4, i === 3 ? B : C);
      poly(ink, u + 5, h - 1, u + 9, h - 1, u + 8, h + 3);
      line(u + 6, h - 1, u + 7, h + 1, C[4]);
    }
    g.restore();
  }
  const coil = pose === "wind" && [1, 5].includes(move) ? r(p * 5) : 0;
  g.translate(0, lift + (open ? 4 : 0) + coil);
  if (pose === "rush" || (pose === "wind" && move === 1))
    for (let i = 0; i < 14; i++) {
      const u = r((t * 120 + i * 13) % 38),
        y = r(6 * sin(i + t * 8));
      box(-23 - u, y, 6, 2, i % 2 ? B[5] : B[3]);
    }
  if (change)
    for (let i = 0; i < 24; i++) {
      const a = i * 0.764,
        dist = 16 + p * 43;
      star(
        r(dist * cos(a)),
        r(-24 + dist * sin(a) - 18 * p),
        i % 2 ? J[5] : B[5],
        2,
      );
    }
  if (phase === 1 || change) {
    const jump = change ? r(27 * sin(p * Math.PI)) : 0;
    if (change) g.globalAlpha = 1 - p;
    tower(g, -3 + r(sin(t * 4)), -17 - jump, t, ready || change, change);
    g.globalAlpha = 1;
  }
  // Lobstered ridges and ropes, with a light core in the empty socket.
  oval(0, -12, 25, 17, ink);
  oval(0, -13, 24, 15, C[1]);
  for (let i = 0; i < 5; i++) {
    const u = -18 + i * 9,
      h = -17 - r(4 * cos(i * 1.57 - 3.14));
    orb(u, h, 6, 9, i % 2 ? B : C);
  }
  if (phase === 2 || open) {
    orb(0, -23, 12, 10, B);
    orb(0, -23, 9, 8, J);
    gem(0, -23, 5, 7, open ? R : J);
    star(0, -24, salt, open ? 7 : 3);
  }
  // Continuous carapace, raised brow ridges and a sheltered cream mandible.
  oval(0, -9, 23, 13, ink);
  oval(0, -9, 22, 12, C[1]);
  oval(0, -11, 21, 10, C[2]);
  oval(0, -13, 20, 8, C[3]);
  oval(0, -14, 18, 6, C[4]);
  oval(0, -5, 13, 6, C[3]);
  oval(0, -4, 10, 5, C[4]);
  oval(0, -4, 8, 4, C[5]);
  for (const d of [-1, 1]) {
    g.save();
    g.scale(d, 1);
    const eye = ready ? -20 : open ? -14 : -18;
    path(C[1], 8, 9, -11, 12, eye);
    orb(11, eye, 7, 7, C);
    oval(11, eye, 5, 5, ink);
    oval(11, eye, 4, 4, ready ? B[5] : J[5]);
    oval(10, eye + 1, 2, 3, ink);
    box(9, eye - 2, 2, 2, salt);
    dot(12, eye + 2, salt);
    if (open) {
      line(6, eye - 1, 16, eye - 1, C[2], 4);
      line(7, eye + 1, 15, eye + 1, ink, 2);
    }
    const h = ready ? 1 : -1;
    path(ink, 4, 4, eye - 2 + h, 13, eye - 6, 18, eye - 6);
    path(C[3], 2, 4, eye - 2 + h, 13, eye - 6, 18, eye - 6);
    path(C[5], 1, 5, eye - 3 + h, 13, eye - 7, 17, eye - 7);
    path(C[4], 2, 12, -9, 16, -10, 19, -12);
    dot(13, -9, C[5], 2);
    dot(16, -10, C[5]);
    g.restore();
  }
  box(-3, -18, 6, 1, C[5]);
  box(-2, -17, 4, 1, B[5]);
  const jaw = ready || hit ? 2 : 0;
  oval(0, -6, 6, 3 + jaw, ink);
  box(-4, -8 - jaw, 8, 1, salt);
  box(-4, -7 - jaw, 2, 2, salt);
  box(2, -7 - jaw, 2, 2, salt);
  box(-2, -5 + jaw, 4, 1, R[4]);
  for (let d of [-1, 1]) {
    g.save();
    g.scale(d, 1);
    const big = d < 0,
      attack = (move === 0 || move === 4) && (big || phase === 2);
    const power = attack ? (ready ? p : hit ? 1 - p : 0) : 0;
    const xx = 36 + r(2 * cos(t * 4) + power * 6),
      yy =
        -11 +
        lift +
        (big ? -3 : 1) -
        (ready ? r(power * 24) : 0) +
        (hit ? r(power * 19) : 0);
    const elbowX = xx - 6,
      elbowY = r((yy - 9) * 0.5) + 4;
    path(ink, 10, 18, -7, elbowX, elbowY, xx, yy);
    path(C[2], 7, 18, -7, elbowX, elbowY, xx, yy);
    path(C[4], 3, 18, -9, elbowX, elbowY - 2, xx, yy);
    orb(elbowX, elbowY, 6, 6, C);
    orb(xx - 6, yy + 3, 6, 6, B);
    g.translate(xx, yy);
    const a = big ? C : J;
    orb(0, 0, big ? 13 : 10, big ? 11 : 8, a);
    if (big) {
      poly(
        ink,
        -11,
        -5,
        -12,
        -17,
        -6,
        -22,
        4,
        -25,
        12,
        -23,
        17,
        -17,
        6,
        -18,
        0,
        -11,
        -2,
        -4,
      );
      poly(
        C[3],
        -9,
        -6,
        -10,
        -16,
        -5,
        -20,
        4,
        -23,
        11,
        -21,
        13,
        -19,
        5,
        -20,
        -2,
        -11,
      );
      path(C[5], 2, -10, -12, -9, -17, -3, -21, 5, -23, 10, -22);
      path(C[1], 2, -5, -8, -6, -15, -2, -18);
      path(C[4], 2, -10, -13, -5, -17, 1, -21);
      poly(ink, 3, -5, 12, -9, 16, -16, 18, -9, 14, 1, 10, 5);
      poly(C[4], 5, -4, 13, -8, 15, -11, 15, -6, 11, 1);
      path(ink, 2, -11, -12, -12, -17, -6, -22, 4, -25, 12, -23, 17, -17);
      path(C[5], 1, -8, -15, -5, -19, 3, -22, 10, -21);
      box(-6, -19, 3, 2, salt);
      path(ink, 4, -12, 0, -3, 6, 9, 7);
      path(B[4], 2, -12, 0, -3, 6, 9, 7);
      orb(-2, 0, 6, 6, B);
      gem(-2, 0, 3, 4, J);
    } else {
      for (let i = 0; i < 3; i++) {
        let u = i * 6 - 6;
        gem(u, -8 - (i % 2) * 4, 4, 9, J);
      }
      path(B[1], 4, -8, -1, 0, 3, 9, -1);
      path(B[4], 2, -8, -1, 0, 3, 9, -1);
      gem(0, 1, 4, 4, B);
    }
    if (ready) star(1, -13 + lift, salt, 3 + r(p * 3));
    if (ready && move === 2)
      for (let i = 0; i < 3; i++)
        orb(-13 + 5 * i, -16 - r(p * 5) - i * 3, 3, 3, I);
    if (hit && move === 0 && big)
      for (let i = 0; i < 10; i++)
        line(
          0,
          4,
          r(23 * cos(i * 0.6) * p),
          r(4 + 20 * sin(i * 0.6) * p),
          B[5],
          2,
        );
    if (open && d > 0)
      for (let j = 0; j < 4; j++)
        star(
          -32 + r(19 * cos(t * 5 + j * 1.57)),
          -25 + r(15 * sin(t * 5 + j * 1.57)),
          salt,
          2,
        );
    g.restore();
  }
  g.restore();
}
