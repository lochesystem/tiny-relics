// Ruínas da Brasa. All artwork is rasterized at game resolution once per scene.
export function dungeon() {
  const floor = document.createElement("canvas");
  const W = (floor.width = 1080),
    H = (floor.height = 1440);
  const p = floor.getContext("2d")!;
  const obstacles: { x: number; y: number; r: number }[] = [];
  const flames: { x: number; y: number; size: number; phase: number }[] = [];
  let seed = 93;
  function roll(n: number) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((n * seed) / 4294967296);
  }
  const pick = (values: string[]) => values[roll(values.length)];
  // Capture each solid prop without its shadow in a packed second layer.
  // The caller can composite it again in depth order with moving actors.
  const atlas = document.createElement("canvas");
  const cellW = 32,
    cellH = 48;
  atlas.width = cellW * 16;
  atlas.height = cellH * 8;
  const fg = atlas.getContext("2d")!;
  const props = new Map<number, [number, number]>();
  let painting = false;
  function beginProp(x: number, y: number) {
    const u = (props.size % 16) * cellW,
      v = Math.floor(props.size / 16) * cellH;
    props.set(y * W + x, [u, v]);
    fg.setTransform(1, 0, 0, 1, u + 16 - x, v + 40 - y);
    painting = true;
  }
  function rect(x: number, y: number, w: number, h: number, c: string) {
    p.fillStyle = c;
    p.fillRect(x | 0, y | 0, w | 0, h | 0);
    if (painting) {
      fg.fillStyle = c;
      fg.fillRect(x | 0, y | 0, w | 0, h | 0);
    }
  }
  function drawFront(ctx: CanvasRenderingContext2D, x: number, y: number) {
    const uv = props.get(y * W + x);
    if (uv)
      ctx.drawImage(
        atlas,
        uv[0],
        uv[1],
        cellW,
        cellH,
        x - 16,
        y - 40,
        cellW,
        cellH,
      );
  }
  const ink = "#2c213b",
    dark = "#392841",
    shade = "#46304e",
    light = "#916582",
    mid = "#744e71",
    line = "#523859";
  function stroke(
    x: number,
    y: number,
    w: number,
    h: number,
    b: string,
    c = ink,
  ) {
    rect(x, y, w, h, c);
    rect(x + 1, y + 1, w - 2, h - 2, b);
  }
  function shadow(x: number, y: number, r: number) {
    rect(x - r + 2, y - 4, 2 * r - 4, 8, "#321f4435");
    rect(x - r, y - 2, 2 * r, 4, "#321f4425");
    rect(x - r + 4, y, 2 * r - 8, 3, "#241d3e42");
  }
  function torch(x: number, y: number, size = 1) {
    flames.push({ x, y, size, phase: roll(100) });
  }
  function brick(x: number, y: number, w: number, h: number) {
    stroke(x, y, w, h, pick([mid, "#70496a", "#684767", "#815578"]), dark);
    rect(x + 1, y + 1, w - 2, 2, light);
    rect(x + 1, y + 2, 1, h - 4, "#875879");
    rect(x + 1, y + h - 2, w - 2, 1, line);
    rect(x + 3 + roll(w - 9), y + 1, 3, 1, "#a5748a");
    if (roll(3) === 0) rect(x + 3, y + 4, 4, 2, "#583e5e69");
  }
  function damage(x: number, y: number, r: number) {
    for (let i = 0; i < r; i++) {
      const ox = x + roll(r) - roll(r),
        oy = y + roll(r) - roll(r);
      const a = pick(["#311f4029", "#935f8526", "#42274a34", "#492e542e"]);
      switch (roll(5)) {
        case 0:
          rect(ox, oy, 6, 1, a);
          rect(ox, oy - 3, 1, 3, a);
          break;
        case 1:
          rect(ox, oy, 2, 2, a);
          rect(ox + 3, oy - 2, 1, 1, a);
          break;
        case 2:
          rect(ox, oy, 4 + roll(4), 2 + roll(3), a);
          break;
        default:
          rect(ox, oy, 2 + roll(3), 2 + roll(3), a);
      }
    }
  }
  rect(0, 0, W, H, "#68496f");
  for (let y = 0; y < H; y += 12)
    for (let x = y % 24 === 0 ? 0 : -12; x < W; x += 24) {
      rect(
        x,
        y,
        24,
        12,
        pick(["#ac859609", "#3b21460c", "#42244c08", "#a56c8b10"]),
      );
      if (roll(8) === 0) {
        rect(x, y, 11 + roll(10), 1, "#38234520");
        rect(x, y + 1, 1, 4 + roll(5), "#38234524");
        rect(x + 1, y + 1, 10, 1, "#a37d9716");
      }
    }
  for (let i = 0; i < 320; i++) damage(roll(W), roll(H), 10 + roll(26));
  for (let i = 0; i < 75; i++) {
    let x = roll(W),
      y = roll(H);
    for (let j = 0; j < 6; j++) {
      const dx = roll(5) - 2;
      rect(x, y, dx > 0 ? dx + 1 : dx - 1, 1, "#45244971");
      x += dx;
      y++;
    }
  }

  // Worn floor seals distinguish the galleries without adding collision geometry.
  function seal(
    x: number,
    y: number,
    r: number,
    sign: "star" | "moon" | "sun" | "eye",
  ) {
    const hill = "#93608288",
      valley = "#40254484";
    const stamp = (dx: number, dy: number, w = 1, h = 1) => {
      rect(x + dx, y + dy + 1, w, h, hill);
      rect(x + dx, y + dy, w, h, valley);
    };
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const a = Math.atan2(dy, dx);
        if (Math.cos(21 * a + dx * 0.12) > 0.94) continue;
        if (
          d > r - 1.5 ||
          Math.abs(d - r + 8) < 0.75 ||
          (d > r - 7 && Math.cos(a * 24) > 0.95)
        )
          stamp(dx, dy);
      }
    }
    for (let a = -16; a <= 16; a++) {
      const n = Math.abs(a);
      if (sign === "star") {
        const b = Math.round((16 - n) ** 2 / 16);
        stamp(a, -b, 1, 2 * b + 1);
      } else if (sign === "moon") {
        const b = Math.floor(Math.sqrt(256 - a * a));
        const c = Math.floor(Math.sqrt(Math.max(0, 196 - (a + 4) ** 2)));
        stamp(-b, a, Math.min(b + 6 - c, 2 * b + 1), 1);
      } else if (sign === "eye") {
        const b = Math.floor((256 - a * a) / 28);
        stamp(a, b, 1, 2);
        stamp(a, -b, 1, 2);
        if (n < 3) stamp(a, -6 + 2 * n, 1, 13 - 4 * n);
      } else {
        const angle = (a * Math.PI) / 16;
        if (a % 4 === 0)
          for (let k = 10; k <= 15; k++)
            stamp(
              Math.round(Math.cos(angle) * k),
              Math.round(Math.sin(angle) * k),
              2,
              2,
            );
        if (n <= 7) {
          const b = Math.round(Math.sqrt(49 - a * a));
          stamp(a, -b, 1, 2 * b + 1);
        }
      }
    }
  }
  seal(223, 421, 47, "moon");
  seal(540, 1050, 57, "star");
  seal(875, 814, 47, "eye");
  seal(863, 1280, 50, "sun");

  // Masonry, battlements and vault.
  rect(0, 0, W, 70, shade);
  for (let y = 7; y < 65; y += 9)
    for (let x = 0; x < W; x += 22) {
      if (roll(4) === 0)
        rect(
          x + roll(6),
          y,
          12 + roll(8),
          7,
          pick(["#72476675", "#93638345", "#3d294470"]),
        );
    }
  rect(0, 9, W, 10, "#28193535");
  rect(0, 9, W, 4, "#29193b34");
  rect(0, 66, W, 12, "#29163932");
  rect(0, 65, W, 8, "#341f402d");
  for (let x = 0; x < W; x += 24) {
    brick(x, 0, 25, 11);
    brick(x, 59, 25, 10);
    brick(x, H - 22, 25, 14);
    brick(x - 12, H - 11, 25, 12);
  }
  for (const x of [0, W - 18]) {
    rect(x ? W - 33 : 16, 0, 17, H, "#36214748");
    rect(x ? W - 24 : 15, 0, 9, H, "#36214766");
    for (let y = 0; y < H; y += 25) brick(x, y, 18, 26);
  }
  function chain(x: number, y: number, n: number) {
    rect(x + 2, y + 2, 5, n * 5 + 3, "#271e3a72");
    for (let i = 0; i < n; i++) {
      const k = y + i * 5;
      stroke(x, k, 5, 7, "#667196");
      rect(x + 2, k + 2, 1, 3, dark);
      rect(x + 1, k + 1, 1, 3, "#9c94bb");
      rect(x + 2, k - 2, 1, 5, "#303255");
    }
  }
  function flag(x: number, y: number) {
    rect(x + 2, y + 2, 18, 25, "#22193254");
    stroke(x, y, 17, 25, "#903959");
    rect(x + 2, y + 2, 1, 21, "#d79063");
    rect(x + 14, y + 2, 1, 21, "#bc7359");
    rect(x + 4, y + 2, 3, 16, "#a94359");
    rect(x + 11, y + 2, 2, 16, "#732e51");
    for (let a = 0; a < 6; a++) {
      rect(x + 3 + a, y + 23 - a, 11 - 2 * a, 1, "#f7b973");
      rect(x + 3 + a, y + 24 - a, 11 - 2 * a, 1, ink);
      rect(x + 3 + a, y + 25 - a, 11 - 2 * a, a + 1, shade);
    }
    stroke(x - 1, y - 1, 19, 4, "#765773");
    rect(x, y, 17, 1, "#a17386");
  }
  function sconce(x: number, y: number) {
    stroke(x - 4, y + 5, 9, 5, "#654561");
    stroke(x - 2, y, 5, 9, "#795071");
    stroke(x - 4, y - 2, 9, 5, "#883950");
    rect(x - 3, y - 1, 7, 1, "#dc8164");
    torch(x, y - 2, 1);
  }
  for (let x = 60; x < W - 40; x += 160) {
    if (x === 540) continue;
    sconce(x, 40);
    chain(x + 36, 18, 4);
    chain(x + 46, 31, 3);
    if (x < 390 || x > 600) flag(x + 72, 13);
  }
  chain(429, 15, 5);
  chain(444, 33, 4);
  chain(424, 44, 3);
  flag(522, 12);
  flag(541, 12);
  sconce(493, 42);
  sconce(587, 42);
  rect(510, 40, 60, 30, ink);
  rect(518, 45, 44, 23, "#211e33");
  rect(521, 62, 38, 3, "#382844");
  rect(518, 65, 44, 3, "#533651");
  rect(517, 68, 46, 2, "#80526f");
  for (const x of [509, 559]) {
    stroke(x, 43, 12, 25, "#563859");
    rect(x + 2, 47, 2, 17, "#8a5974");
    brick(x - 2, 62, 16, 8);
    brick(x - 1, 39, 14, 10);
  }
  for (let i = 0; i < 3; i++) brick(510 + 20 * i, 37, 21, 9);
  brick(533, 36, 14, 13);
  rect(539, 39, 2, 7, "#d2886b");
  rect(537, 41, 6, 2, "#d2886b");
  // Each side of the runner frays independently.
  function runner(cx: number, start: number, length: number) {
    for (let j = 0; j < length; j++) {
      const edge = Math.max(0, j - length + 14);
      const fringe = j % 14 === 3 ? 1 : 0;
      const l =
        fringe +
        Math.max(0, 8 - Math.abs(j - 66)) +
        Math.max(0, 5 - Math.abs(j - 125)) +
        roll(edge);
      const r =
        (j % 23 === 7 ? 1 : 0) +
        Math.max(0, 6 - Math.abs(j - 34)) +
        Math.max(0, 8 - Math.abs(j - 153)) +
        roll(edge);
      const y = start + j;
      rect(cx - 18 + l, y, 36 - l - r, 1, ink);
      rect(cx - 17 + l, y, 34 - l - r, 1, "#692e52");
      rect(cx - 13 + l, y, 26 - l - r, 1, "#793656");
      for (const x of [-15, 13])
        if ((x < 0 ? l : r) < 3) rect(cx + x, y, 2, 1, "#b06b62");
      if (roll(4) === 0)
        rect(cx - 10 + roll(18), y, 2 + roll(3), 1, "#54294a60");
    }
    for (const j of [start + 9, start + length - 40]) {
      rect(cx - 12, j, 24, 1, "#9c5458");
      for (let x = -5; x <= 5; x++) {
        rect(cx + x, j - 5 + Math.abs(x), 1, 11 - 2 * Math.abs(x), "#733051");
        rect(cx + x, j - 5 + Math.abs(x), 1, 1, "#bb725d");
        rect(cx + x, j + 5 - Math.abs(x), 1, 1, "#bb725d");
      }
      rect(cx - 1, j - 1, 3, 3, "#be6a59");
    }
  }
  runner(540, 70, 196);
  // Recessed iron grates with chipped bars.
  function grate(x: number, y: number) {
    const w = 52;
    rect(x + 2, y + 3, w, w, "#3722497f");
    stroke(x, y, w, w, "#30243f");
    for (let k = 0; k < 8; k++) {
      rect(x + 1, y + 3 + k * 6, 50, 4, "#435072");

      rect(x + 1, y + 3 + k * 6, 50, 1, "#66719a");
    }
    for (let k = 0; k < 8; k++) {
      rect(x + 3 + k * 6, y + 1, 3, 50, "#4c557e");
      rect(x + 3 + k * 6, y + 1, 1, 50, "#63709c");
    }
    for (let k = 0; k < 5; k++) {
      const a = x + 6 + roll(39),
        b = y + 4 + roll(41);
      rect(a, b, 3, 4, "#7d4960");
      rect(a - 3, b + 3, 3, 2, "#492941");
    }
    for (const a of [x + 1, x + 47])
      for (const b of [y + 1, y + 47]) stroke(a, b, 4, 4, "#8491ad");
  }
  for (let i = -1; i < 2; i++) grate(514 + i * 66, 288);
  function rails(x: number, y: number, n: number) {
    for (let i = 0; i < n; i++) {
      const b = y + i * 13;
      if (roll(6) !== 0) {
        stroke(x - 12, b, 25, 6, "#63445b");
        rect(x - 11, b + 1, 23, 1, "#996478");
      }
      for (const a of [x - 7, x + 6]) {
        rect(a - 2, b - 5, 6, 13, ink);
        rect(a - 1, b - 5, 4, 13, "#50577a");
        rect(a, b - 5, 2, 13, "#a691ac");
        rect(a - 1, b + 2, 3, 2, "#39304e");
      }
    }
  }
  rails(540, 369, 8);
  rails(540, 507, 9);
  rails(540, 642, 6);
  rails(242, 848, 17);
  rails(242, 1090, 9);
  rails(866, 403, 13);
  rails(866, 610, 5);
  function cart(x: number, y: number) {
    shadow(x, y, 15);
    beginProp(x, y - 6);
    for (const dx of [-9, 5]) {
      stroke(x + dx, y - 7, 6, 9, "#807394");
      rect(x + dx + 2, y - 5, 2, 4, dark);
    }
    stroke(x - 10, y - 15, 21, 12, "#655277");
    rect(x - 9, y - 12, 19, 2, "#846b91");
    rect(x - 9, y - 5, 19, 1, "#554163");
    stroke(x - 12, y - 22, 25, 10, "#90769b");
    rect(x - 11, y - 21, 23, 1, "#bd9ab0");
    rect(x - 9, y - 19, 19, 4, "#352a46");
    for (const dx of [-8, 6]) {
      rect(x + dx, y - 10, 2, 5, dark);
      rect(x + dx, y - 10, 2, 1, "#968399");
    }
    painting = false;
    obstacles.push({ x, y: y - 6, r: 11 });
  }
  cart(540, 371);
  cart(242, 1110);
  cart(866, 557);
  function column(x: number, y: number, fire = true) {
    shadow(x, y, 20);
    beginProp(x, y - 4);
    brick(x - 14, y - 8, 28, 11);
    stroke(x - 11, y - 29, 22, 24, shade);
    rect(x - 9, y - 22, 4, 16, "#875777");
    rect(x + 6, y - 22, 3, 16, mid);
    rect(x - 3, y - 21, 5, 12, "#624162");
    rect(x - 11, y - 28, 21, 6, "#38233f9a");
    brick(x - 14, y - 37, 28, 15);
    brick(x - 13, y - 42, 26, 14);
    rect(x - 11, y - 40, 20, 1, "#b2818d");
    rect(x + 7, y - 31, 3, 2, "#55305570");
    rect(x - 12, y - 31, 2, 6, "#a67b91");
    rect(x - 9, y - 23, 2, 12, "#a2657850");
    if (fire) sconce(x, y - 19);
    painting = false;
    obstacles.push({ x, y: y - 4, r: 14 });
  }
  function brazier(x: number, y: number) {
    shadow(x, y, 13);
    beginProp(x, y - 2);
    for (const k of [-6, 0, 6]) stroke(x + k - 2, y - 10, 5, 12, "#a06474");
    stroke(x - 7, y - 12, 15, 7, "#753d55");
    stroke(x - 9, y - 14, 19, 6, "#a85c59");
    rect(x - 7, y - 13, 15, 2, "#ffae68");
    torch(x, y - 13, 1.26);
    painting = false;
    obstacles.push({ x, y: y - 2, r: 9 });
  }
  for (const x of [431, 649]) column(x, 181);
  for (const x of [490, 590]) column(x, 409);
  for (const x of [145, 336, 744, 932])
    for (const y of [169, 382, 736, 1030, 1320]) column(x, y, roll(4) > 0);
  for (const x of [443, 637]) for (const y of [786, 1282]) column(x, y);
  for (const x of [49, 1030]) for (let y = 264; y < H; y += 242) brazier(x, y);
  for (const pos of [
    [345, 518],
    [690, 556],
    [391, 616],
    [75, 599],
    [455, 1046],
    [596, 1014],
    [740, 910],
    [244, 290],
    [885, 1005],
    [880, 239],
    [541, 1361],
    [258, 1351],
  ])
    brazier(pos[0], pos[1]);
  runner(540, 1112, 169);
  for (const x of [334, 680])
    for (let i = 0; i < 2; i++) grate(x + i * 64, 885);
  for (const x of [170, 235, 813, 884]) grate(x, 556);
  function crate(x: number, y: number) {
    shadow(x, y, 14);
    beginProp(x, y - 5);
    stroke(x - 10, y - 22, 21, 23, "#6d4258");
    stroke(x - 10, y - 23, 21, 10, "#805168");
    rect(x - 9, y - 22, 19, 1, "#be817a");
    for (const k of [-6, 0, 6]) rect(x + k, y - 21, 1, 7, "#533451");
    for (const k of [-9, 7]) rect(x + k, y - 12, 3, 11, "#a26b75");
    for (let j = 0; j < 11; j++) rect(x - 6 + j, y - 2 - j, 3, 1, "#ae7374");
    rect(x - 9, y - 13, 19, 2, "#b57979");
    painting = false;
    obstacles.push({ x, y: y - 5, r: 10 });
  }
  function barrel(x: number, y: number) {
    shadow(x, y, 11);
    beginProp(x, y - 4);
    stroke(x - 8, y - 17, 17, 17, "#854e59");
    rect(x - 6, y - 1, 13, 2, ink);
    for (const k of [-5, 0, 5]) rect(x + k, y - 14, 2, 13, "#59344b");
    for (const k of [-12, -4]) {
      rect(x - 8, y + k, 17, 3, ink);
      rect(x - 7, y + k, 15, 1, "#8582a2");
    }
    stroke(x - 7, y - 21, 15, 7, "#a56565");
    rect(x - 6, y - 20, 13, 1, "#cb8577");
    rect(x - 5, y - 18, 11, 2, "#5b344e");
    painting = false;
    obstacles.push({ x, y: y - 4, r: 8 });
  }
  for (const [x, y] of [
    [316, 96],
    [730, 88],
    [112, 283],
    [124, 884],
    [836, 1391],
    [349, 1163],
    [955, 682],
    [612, 722],
    [58, 1354],
    [510, 905],
  ]) {
    crate(x, y);
    crate(x + 23, y);
    barrel(x + 18, y + 17);
  }
  for (const x of [465, 615]) crate(x, 82);
  function boards(x: number, y: number) {
    rect(x + 2, y + 2, 44, 44, "#422b4c80");
    for (let i = 0; i < 6; i++) {
      const a = x + roll(5) - 2,
        b = y + 7 * i;
      stroke(a, b, 44, 8, pick(["#956777", "#996777", "#865a70"]));
      rect(a + 1, b + 1, 42, 1, "#b6838a");
      rect(a + 4, b + 3, 2, 2, line);
      rect(a + 38, b + 3, 2, 2, line);
      rect(a + 10 + roll(8), b + 4, 6 + roll(7), 1, "#70485c");
      if (roll(4) === 0) {
        rect(a + 17, b + 2, 10, 6, ink);
        rect(a + 15, b + 4, 13, 2, ink);
      }
    }
  }
  for (const [x, y] of [
    [373, 422],
    [658, 290],
    [720, 614],
    [546, 808],
    [171, 1127],
    [754, 1180],
    [80, 470],
    [940, 925],
    [290, 240],
    [833, 130],
  ])
    boards(x, y);
  function stone(x: number, y: number) {
    const w = 4 + roll(6);
    rect(x - 2, y, w + 4, 3, "#36214442");
    rect(x, y - w + 3, w, w - 2, ink);
    rect(x + 1, y - w + 2, w - 2, w, ink);
    rect(x + 1, y - w + 3, w - 2, w - 2, "#665277");
    rect(x + 2, y - w + 3, w - 3, 1, "#92809d");
    rect(x + 1, y - w + 4, 1, w - 4, "#7d7198");
    if (w >= 7) rect(x + 4, y - 2, 2, 3, "#503658");
  }
  for (let i = 0; i < 48; i++) {
    const x = 40 + roll(W - 80),
      y = 92 + roll(H - 140);
    if (Math.abs(x - 540) < 160 && y < 465) continue;
    for (let k = 0; k < 4; k++) stone(x + roll(25), y + roll(9));
  }
  for (const x of [421, 632])
    for (let k = 0; k < 3; k++) stone(x + roll(16), 78 + roll(5));
  function crystals(x: number, y: number) {
    shadow(x, y, 12);
    for (const dx of [-3, 4, -8]) {
      const h = 8 + roll(14);
      stroke(x + dx, y - h, 7, h, "#5261ae");
      rect(x + dx + 1, y - h - 2, 5, 4, "#716bd1");
      rect(x + dx + 2, y - h - 4, 3, 3, "#b996fc");
      rect(x + dx + 1, y - h, 2, h - 3, "#8da0e5");
      rect(x + dx + 1, y - h, 2, 4, "#c3ecff");
    }
    for (let j = 0; j < 3; j++) stone(x - 11 + roll(16), y);
  }
  for (const [x, y] of [
    [264, 150],
    [288, 660],
    [230, 761],
    [881, 322],
    [724, 464],
    [928, 1190],
    [485, 1353],
    [693, 1349],
    [124, 1247],
    [97, 731],
    [422, 880],
  ])
    crystals(x, y);

  function remains(x: number, y: number) {
    rect(x - 4, y + 2, 11, 3, "#3a29483e");
    rect(x - 4, y - 3, 9, 6, dark);
    rect(x - 3, y - 5, 7, 9, dark);
    rect(x - 2, y - 4, 5, 6, "#ab8896");
    rect(x - 3, y - 3, 7, 4, "#ab8896");
    rect(x - 2, y - 4, 4, 1, "#ca9e9d");
    rect(x - 1, y + 1, 3, 2, "#8f738c");
    for (const dx of [-2, 1]) rect(x + dx, y - 1, 2, 2, "#583956");
    for (const [dx, dy] of [
      [7, 4],
      [-11, 8],
      [-6, 11],
    ]) {
      rect(x + dx, y + dy, 6, 3, dark);
      rect(x + dx + 1, y + dy + 1, 5, 1, "#ab8794");
      rect(x + dx, y + dy, 1, 2, "#a58796");
      rect(x + dx + 5, y + dy, 1, 2, "#a58796");
    }
  }
  for (const [x, y] of [
    [314, 411],
    [710, 220],
    [73, 352],
    [602, 590],
    [105, 1098],
    [971, 1298],
    [432, 956],
    [670, 1113],
    [894, 748],
    [263, 1236],
    [328, 815],
    [104, 558],
    [999, 231],
  ])
    remains(x, y);

  // Bake the falloff only once. Moving sparks and cores are rendered individually.
  const glow = document.createElement("canvas");
  glow.width = glow.height = 192;
  const g = glow.getContext("2d")!;
  const ramp = g.createRadialGradient(96, 96, 0, 96, 96, 96);
  ramp.addColorStop(0, "#ff943796");
  ramp.addColorStop(0.12, "#ff74207d");
  ramp.addColorStop(0.36, "#ee542459");
  ramp.addColorStop(0.7, "#ec42131a");
  ramp.addColorStop(1, "#db372400");
  g.fillStyle = ramp;
  g.fillRect(0, 0, 192, 192);

  function draw(
    ctx: CanvasRenderingContext2D,
    left: number,
    top: number,
    w: number,
    h: number,
    t: number,
  ) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const { x, y, size, phase } of flames) {
      if (
        x < left - 96 ||
        x > left + w + 96 ||
        y < top - 96 ||
        y > top + h + 96
      )
        continue;
      const k = phase + t * 6;
      const r = Math.round(
        (74 + 2 * Math.sin(k) + 1.4 * Math.cos(k * 3)) * size,
      );
      ctx.globalAlpha =
        0.85 + 0.07 * Math.sin(k * 1.8) + 0.04 * Math.cos(k * 4.3);
      ctx.drawImage(glow, x - r, y - r, 2 * r, 2 * r);
    }
    ctx.globalCompositeOperation = "source-over";
    for (const { x, y, size, phase } of flames) {
      if (
        x < left - 18 ||
        x > left + w + 18 ||
        y < top - 36 ||
        y > top + h + 36
      )
        continue;
      const k = phase + t * 6,
        f = Math.floor(k * 1.5);
      ctx.globalAlpha = 1;
      for (let n = 0; n < (size > 1 ? 3 : 1); n++) {
        const fx = x + (size > 1 ? (n - 1) * 4 : 0),
          b = y - Math.round(Math.cos(f + n) * 1.5);
        const s = Math.sign(Math.sin(f + n * 2));
        ctx.fillStyle = "#fc6040";
        ctx.fillRect(fx - 3, y - 6, 7, 5);
        ctx.fillRect(fx - 2, b - 9, 4, 6);
        ctx.fillRect(fx + s - 1, b - 12, 2, 5);
        ctx.fillStyle = "#ffb34e";
        ctx.fillRect(fx - 2, y - 5, 5, 6);
        ctx.fillRect(fx - 1 + s, b - 8, 2, 6);
        ctx.fillStyle = "#fff4a1";
        ctx.fillRect(fx - 1, y - 4, 3, 4);
      }
      for (let j = 0; j < 4; j++) {
        const a = (k * 0.11 + j * 0.27) % 1;
        ctx.fillStyle = j % 2 ? "#ffb469" : "#ff6b43";
        ctx.globalAlpha = 1 - a;
        ctx.fillRect(
          x + Math.round(Math.sin(k * 0.5 + j * 4) * 9 * a),
          y - 8 - Math.round(a * 25),
          (j % 2) + 1,
          2,
        );
      }
    }
    ctx.fillStyle = "#ffc7a9";
    for (let i = 0; i < 96; i++) {
      ctx.globalAlpha = 0.17 + 0.15 * Math.cos(t + i * 2);
      const x = (i * 137 + 12 * Math.cos(t * 0.55 + i) + W) % W,
        y = (H + i * 97 - ((t * 4) % H)) % H;
      if (x < left || x > left + w || y < top || y > top + h) continue;
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    ctx.restore();
  }
  return { floor, obstacles, draw, drawFront };
}
