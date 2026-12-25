import { bell } from "./bellArt";
import { pixels } from "./pixels";
export function chimes(
  g: CanvasRenderingContext2D,
  bits: number,
  t: number,
  focus: number,
  rise = false,
) {
  const { box, oval, line, poly, star } = pixels(g);
  box(0, 0, 270, 86, "#17152b");
  for (let i = 0; i < 5; i++) {
    const x = i * 52 + 31,
      y = 41 + Math.round(Math.cos(2 * t + i) * 1.1),
      lit = !!(bits & (1 << i)),
      on = i === focus;
    g.save();
    g.translate(x, 0);
    poly("#43304a", -25, 75, -25, 27, -19, 15, 0, 2, 19, 15, 25, 27, 25, 75);
    poly(
      on ? "#70445b" : "#302442",
      -22,
      75,
      -22,
      27,
      -15,
      16,
      0,
      6,
      15,
      16,
      22,
      27,
      22,
      75,
    );
    poly("#181831", -20, 75, -20, 27, -13, 17, 0, 9, 13, 17, 20, 27, 20, 75);
    for (let j = 0; j < 10; j++) {
      box(
        -19,
        24 + j * 5,
        38,
        5,
        lit
          ? ["#1e203b", "#282844", "#323050", "#403250", "#503654"][
              Math.floor(j / 2)
            ]
          : "#26213b",
      );
    }
    for (const k of [-1, 1]) {
      line(0, 3, k * 18, 16, "#ac625c");
      line(k * 18, 16, k * 23, 26, "#de9262");
      box(21 * k - 2, 31, 5, 38, "#5b3853");
      box(21 * k - 3, 26, 7, 4, "#9c5a55");
      box(21 * k - 3, 27, 7, 1, "#efad6d");
      box(21 * k - 4, 68, 9, 6, "#8a4c52");
    }
    for (let j = 0; j < 5; j++)
      box(-1, 7 + 4 * j, 3, 3, lit ? "#d48858" : "#574159");
    let q = rise && on ? Math.max(0, 1 - t) : 0;
    if (lit)
      for (let j = 0; j < 8; j++) {
        const h = (j * 19 + Math.floor(t * 14)) % 46;
        box(((j * 11) % 35) - 17, 68 - h, 1, 1, h < 26 ? "#ffde94" : "#a25769");
      }
    g.save();
    g.translate(0, y + Math.round(36 * q * q));
    g.scale(1.45, 1.45);
    bell(g, 0, 0, i, lit ? t : 0, lit);
    g.restore();
    if (on) {
      star(0, 65, "#ffdf87", 4);
      if (lit && t < 1.5) star(10, 30, "#fffbd4", 5);
    }
    box(-25, 74, 51, 2, on ? "#ffcc76" : "#80465b");
    oval(0, 80, lit ? 4 : 2, 2, lit ? "#ffcd76" : "#63425a");
    g.restore();
  }
}
