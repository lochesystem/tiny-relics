import {
  surface,
  pixels,
  ink,
  salt,
  brass as B,
  iris as I,
  copper as C,
  jade as J,
  steel as S,
  ruby as R,
} from "./pixels.ts";
export function seaIcon(kind: string, id: number, f: number) {
  const c = surface(32),
    { dot, box, path, line, oval, orb, gem, poly, star } = pixels(c);
  const evo = kind === "evolution",
    fusion = kind === "fusion",
    curse = kind === "curse",
    k = fusion ? -1 : id;
  const a = evo ? I : B;
  if (curse) {
    const colors = [R, B, J, I, B, J, C, I][id];
    orb(16, 16, 13, 13, I);
    orb(16, 16, 11, 11, [ink, ink, I[0], I[1], I[1], I[2], I[3]]);
    path(R[4], 1, 5, 6, 9, 9, 8, 12, 12, 14);
    path(R[4], 1, 20, 19, 24, 20, 23, 23, 27, 27);
    if (id === 0 || id === 6) {
      poly(colors[3], 8, 13, 11, 9, 16, 12, 21, 9, 24, 13, 16, 23);
      path(ink, 2, 16, 11, 14, 15, 18, 16, 15, 22);
      dot(11, 12, salt, 2);
      if (id === 6) star(20, 10, B[4], 4);
    } else if (id === 3) {
      for (let x = 10; x <= 22; x += 6) gem(x, x === 16 ? 13 : 17, 3, 5, I);
    } else if (id === 2 || id === 7) {
      path(colors[4], 2, 10, 9, 22, 9, 11, 22, 21, 22, 10, 9);
      dot(15, 15, salt, 2);
    } else {
      orb(16, 16, 8, 8, colors);
      gem(16, 16, id === 4 ? 3 : 5, 6, id === 5 ? J : R);
    }
  } else if (k === 12 || id === 9) {
    if (id === 9) {
      path(ink, 5, 5, 27, 24, 7);
      path(J[4], 2, 5, 27, 24, 7);
      for (let i = 0; i < 6; i++)
        orb(
          18 + Math.round(6 * Math.cos(i * 1.047)),
          13 + Math.round(6 * Math.sin(i * 1.047)),
          5,
          5,
          R,
        );
      gem(18, 13, 5, 6, B);
    } else {
      for (let s = 0; s < (evo ? 2 : 1); s++) {
        c.save();
        if (s) {
          c.translate(32, 0);
          c.scale(-1, 1);
        }
        poly(ink, 6, 3, 19, 6, 21, 14, 16, 23, 6, 29, 10, 19, 9, 12, 4, 10);
        poly(S[4], 7, 5, 17, 7, 19, 14, 14, 22, 8, 26, 12, 18, 9, 9);
        poly(salt, 8, 6, 14, 9, 16, 16, 9, 25, 12, 16);
        path(a[2], 3, 5, 10, 13, 13, 20, 10);
        path(a[5], 1, 5, 9, 13, 12, 20, 9);
        c.restore();
      }
      gem(evo ? 16 : 13, 9, 6, 6, R);
      gem(23, 21, 3, 5, R);
    }
  } else if (k === 13 || id === 5 || id === 11) {
    if (id === 11)
      for (let i = 0; i < 10; i++)
        orb(
          16 + Math.round(10 * Math.cos(i * 0.628)),
          16 + Math.round(10 * Math.sin(i * 0.628)),
          4,
          4,
          B,
        );
    const b = id === 5 ? R : evo ? I : J;
    poly(ink, 4, 7, 16, 2, 28, 7, 26, 20, 16, 30, 6, 20);
    for (let i = 0; i < 3; i++) {
      const d = i * 2;
      poly(
        [B[3], B[5], b[2]][i],
        5 + d,
        8 + d,
        16,
        4 + d,
        27 - d,
        8 + d,
        25 - d,
        20,
        16,
        28 - d,
        7 + d,
        20,
      );
    }
    for (let j = -1; j <= 1; j++)
      path(b[4], 2, 16, 22, 16 + j * 6, 14, 16 + j * 6, 10);
    gem(16, 15, 5, 7, id === 11 ? B : b);
  } else if (k === 14 || id === 6 || id === 8 || id === 13) {
    const b = id === 6 ? R : id === 8 ? I : J;
    path(ink, 6, 5, 26, 15, 16);
    path(B[3], 3, 5, 26, 15, 16);
    poly(ink, 6, 18, 16, 5, 28, 3, 26, 16, 14, 26);
    poly(b[3], 8, 18, 17, 6, 26, 5, 25, 15, 14, 24);
    poly(b[5], 8, 18, 17, 6, 26, 5, 15, 15);
    poly(b[4], 14, 24, 15, 15, 26, 5, 24, 15);
    path(b[6], 1, 10, 16, 17, 7, 24, 6);
    path(B[2], 3, 6, 14, 10, 22, 17, 26);
    path(B[5], 1, 6, 14, 11, 21, 17, 25);
    if (evo || id === 13)
      for (const [x, y] of [
        [6, 8],
        [24, 24],
        [15, 15],
      ])
        star(x, y, B[5], 4);
    if (id === 8) gem(18, 13, 3, 5, J);
    if (id === 6) path(R[6], 2, 8, 9, 16, 15, 22, 26);
  } else if (id === 10) {
    orb(16, 16, 13, 13, C);
    orb(16, 16, 10, 10, R);
    oval(16, 16, 5, 5, ink);
    for (let i = 0; i < 8; i++) {
      let x = 16 + Math.round(7 * Math.cos(i * 0.785)),
        y = 16 + Math.round(7 * Math.sin(i * 0.785));
      dot(x, y, i % 2 ? salt : B[4], 2);
    }
    poly(salt, 11, 13, 14, 13, 13, 17);
    poly(salt, 18, 13, 21, 13, 19, 17);
  } else if (id === 12) {
    path(ink, 6, 7, 27, 21, 10);
    path(B[3], 3, 7, 27, 21, 10);
    for (let i = 0; i < 3; i++) {
      let x = i * 6 + 9,
        y = 7 + i * 4;
      gem(x, y, 6, 6, B);
      dot(x - 1, y - 1, salt, 2);
    }
    gem(24, 22, 3, 5, C);
  } else {
    const b = evo || id === 14 ? I : J;
    if (id === 14 || id === 7) orb(16, 16, 14, 14, id === 7 ? J : I);
    for (let j of [0, 1]) {
      c.save();
      if (j) {
        c.translate(0, 32);
        c.scale(1, -1);
      }
      poly(ink, 7, 5, 25, 5, 24, 11, 17, 17, 15, 17, 8, 11);
      poly(b[3], 9, 6, 23, 6, 22, 11, 16, 16, 10, 11);
      poly(b[5], 11, 9, 21, 9, 16, 14);
      box(5, 3, 22, 5, ink);
      box(6, 4, 20, 3, B[3]);
      box(7, 4, 18, 1, B[5]);
      c.restore();
    }
    gem(16, 16, 3, 3, a);
    dot(16, 18 + (f % 4), salt);
    if (id === 7 || id === 14 || evo) {
      orb(6, 16, 4, 4, S);
      orb(25, 16, 4, 4, S);
    }
  }
  if (f >= 1 && f <= 5)
    star(6 + ((id * 7) % 21), 5 + (id % 4), salt, 3 - Math.abs(3 - f));
  return c.canvas;
}
