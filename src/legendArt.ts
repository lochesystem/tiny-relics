import { bell } from "./bellArt";
export function decorate(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d")!;
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    c: string | CanvasGradient,
  ) {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function light(x: number, y: number, r: number, c: string) {
    let a = g.createRadialGradient(x, y, 0, x, y, r);
    a.addColorStop(0, c);
    a.addColorStop(1, "transparent");
    g.fillStyle = a;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  let seed = 4367;
  function rand(n: number) {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed / 2147483647) * n);
  }
  function hall() {
    let v = g.createLinearGradient(0, 0, 0, 210);
    ["#191734", "#343776", "#915880", "#ec876a"].forEach((c, i) =>
      v.addColorStop(i / 3, c),
    );
    box(0, 0, 426, 240, v);
    for (let i = 0; i < 159; i++) box(rand(426), rand(130), 1, 1, "#ffe8be");
    for (let x = 0; x < 426; x += 11) {
      let y = 114 + rand(50);
      box(x, y, 13, 90, "#4a365e");
      for (let j = 0; j < 4; j++)
        box(x + j * 2, y + 9 + rand(18), 1, 2, "#ffb876");
    }
    for (let x = 0; x < 426; x += 23) {
      let y = 145 + rand(34);
      box(x, y, 22, 75, "#292541");
      box(x + 2, y - 5, 17, 6, "#292541");
      for (let u = 0; u < 6; u++) box(x + u * 4, y - 7, 2, 4, "#292541");
      for (let j = 0; j < 8; j++)
        box(x + 4 + rand(14), y + 4 + rand(23), 2, 4, "#ef9d5b");
    }
    for (let k of [0, 1]) {
      g.save();
      if (k) {
        g.translate(426, 0);
        g.scale(-1, 1);
      }
      for (let i = 0; i < 18; i++) {
        let x = 6 + i * 6,
          y = 90 - Math.round(90 * Math.sqrt(1 - (i / 18 - 1) ** 2));
        box(x, 0, 7, y + 3, "#1b142f");
        box(x, y, 7, 2, "#9e6167");
        box(x, y - 3, 7, 2, "#593651");
      }
      for (let y = 0; y < 205; y += 10) {
        box(0, y, 14, 10, "#151028");
        box(0, y, 12, 9, "#403354");
        box(0, y, 10, 2, "#665075");
        box(12, y, 1, 8, "#a26569");
      }
      for (let y of [51, 58, 85, 122, 183, 196]) {
        box(0, y, 18, 6, "#23162d");
        box(0, y, 17, 2, "#b06a52");
        box(0, y, 16, 1, "#f1b471");
      }
      for (let x = 0; x < 426; x += 21) {
        if (x > 210) break;
        box(x, 185, 20, 21, "#372941");
        box(x, 185, 20, 2, "#8c5660");
        box(x, 188, 20, 2, "#5c425a");
      }
      for (let j = 0; j < 4; j++) {
        let x = 16 + j * 6;
        box(x, 0, 6, 35 - j * 6, "#351933");
        box(x, 0, 4, 33 - j * 6, "#85294b");
        box(x, 32 - j * 6, 5, 2, "#f0a752");
      }
      g.restore();
    }
    for (let y = 198; y < 240; y += 7)
      for (let x = -25; x < 426; x += 28) {
        let a = x + (y % 2) * 14;
        box(a, y, 28, 7, "#140f26");
        box(a, y, 27, 6, ["#362742", "#31233c", "#291d39"][rand(3)]);
        box(a, y, 26, 1, "#5a3950");
      }
    for (let i = 0; i < 4; i++) {
      let x = [26, 64, 362, 400][i],
        y = i === 1 ? 16 : i === 2 ? 25 : 62;
      box(x - 1, 0, 3, y - 7, "#25182d");
      for (let j = 0; j < y - 9; j += 4) box(x, j, 1, 3, "#c78d58");
      light(x, y, 20, "#ffaa5d80");
      bell(g, x, y, i);
    }
    for (let x of [24, 401]) {
      box(x - 7, 155, 15, 43, "#191127");
      for (let y = 156; y < 194; y += 8) {
        box(x - 6, y, 13, 7, "#49324e");
        box(x - 6, y, 11, 1, "#9e5860");
      }
      for (let y of [157, 188, 195]) {
        box(x - 10, y, 21, 4, "#231529");
        box(x - 9, y, 19, 2, "#bb6650");
      }
      for (let j = 0; j < 7; j++)
        box(x - 10 + j, 149 + j, 21 - j * 2, 1, j % 2 ? "#78403b" : "#d07443");
    }
    let c = document.createElement("canvas");
    c.width = 426;
    c.height = 240;
    c.getContext("2d")!.drawImage(g.canvas, 0, 0);
    return c;
  }
  function glow(bg: HTMLCanvasElement, t: number) {
    g.drawImage(bg, 0, 0);
    for (let x of [24, 401]) {
      let a = Math.sin(t * 7 + x);
      light(x, 144, 44 + a * 3, "#ff833698");
      light(x, 143, 19, "#ffbc4299");
      for (let j = 0; j < 16; j++) {
        let w = Math.floor(7 - j * 0.43);
        box(
          x - w + (a * j) / 5,
          148 - j,
          w * 2 + 1,
          1,
          j > 8 ? "#ff7034" : "#ff9634",
        );
        if (j < 10)
          box(x - w + 2, 148 - j, w * 2 - 3, 1, j < 5 ? "#fff4ae" : "#ffcf4a");
      }
      for (let i = 0; i < 15; i++) {
        let u = (i * 7 + t * 8) % 34;
        box(x + Math.sin(t + i) * 8, 147 - u, 1, 2, "#ffca60");
      }
    }
    for (let i = 0; i < 49; i++)
      box(
        (i * 83 + Math.sin(t + i) * 4) % 426,
        200 - ((i * 17 + t * 4) % 190),
        1,
        1,
        "#ffd38abb",
      );
  }
  const bg = hall();
  return (t: number) => glow(bg, t);
}
