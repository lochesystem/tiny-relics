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
  // The Twins' observatory. Inlaid astronomical instruments are flush with the floor.
  const brass = "#b47761",
    gold = "#edb575",
    jade = "#43727b",
    patina = "#72ada0";
  function disc(x: number, y: number, r: number, c: string, aspect = 1) {
    const h = Math.round(r * aspect);
    for (let j = -h; j <= h; j++) {
      const d = Math.round(r * Math.sqrt(1 - (j * j) / (h * h)));
      rect(x - d, y + j, 2 * d + 1, 1, c);
    }
  }
  function star(x: number, y: number, r: number, c: string) {
    for (let j = -r; j <= r; j++) {
      const d = Math.round(0.73 * r * (1 - Math.abs(j) / r) ** 2);
      rect(x - d, y + j, 2 * d + 1, 1, c);
    }
  }
  function orbit(
    x: number,
    y: number,
    r: number,
    c: string,
    aspect = 0.79,
    step = 0.008,
  ) {
    for (let a = 0; a < 6.28; a += step)
      rect(
        x + Math.round(r * Math.cos(a)),
        y + Math.round(aspect * r * Math.sin(a)),
        1,
        1,
        c,
      );
  }
  function leaves(x: number, y: number, fire = false) {
    const colors = fire
      ? ["#683954", "#bc5754", "#f89653", "#ffca80"]
      : ["#25304c", "#2b525e", "#448184", "#83b6a3"];
    for (let i = 0; i < 10; i++) {
      const xx = x + roll(22) - 11,
        yy = y + roll(6),
        d = i % 2 ? 1 : -1,
        h = 3 + roll(6);
      for (let j = 0; j < h; j++) {
        const u = xx + d * Math.floor(((j * j) / h) * 0.7);
        rect(u - 1, yy - j, 4, 2, colors[0]);
        rect(u, yy - j, 2, 1, colors[1]);
        if (j >= h / 2) rect(u, yy - j - 1, 2, 1, colors[2]);
        if (j === h - 1 && roll(3) === 0) rect(u, yy - j - 2, 1, 1, colors[3]);
      }
    }
  }
  rect(0, 0, W, H, "#302b49");
  for (let y = 0; y < H; y += 22)
    for (let x = y % 44 ? -21 : 0; x < W; x += 42) {
      const tile = pick([
        "#3b3859",
        "#403959",
        "#403a59",
        "#3d3958",
        "#3e3756",
      ]);
      rect(x + 1, y + 1, 41, 21, tile);
      rect(x + 2, y + 1, 39, 1, "#524866");
      rect(x + 1, y + 2, 1, 18, "#494261");
      rect(x + 2, y + 21, 39, 1, "#39314f");
      for (let k = 0; k < 8; k++)
        rect(
          x + roll(39),
          y + roll(20),
          roll(5) + 1,
          1 + roll(2),
          pick(["#77668a24", "#24213b39"]),
        );
      if (roll(8) === 0) {
        star(x + 20, y + 11, 4, "#544663");
        rect(x + 20, y + 11, 1, 1, "#866078");
      }
    }
  for (let i = 0; i < 380; i++) damage(roll(W), roll(H), 8 + roll(26));
  for (let i = 0; i < 160; i++) {
    let x = roll(W),
      y = roll(H);
    for (let j = 0; j < 6; j++) {
      const dx = roll(5) - 2;
      rect(x, y, dx > 0 ? dx + 1 : dx - 1, 1, "#20193380");
      x += dx;
      y++;
    }
  }
  // Copper orbits link individual star charts.
  for (const [x, y, r] of [
    [540, 240, 183],
    [540, 240, 189],
    [540, 240, 208],
    [216, 572, 215],
    [866, 634, 242],
    [540, 965, 295],
    [540, 965, 302],
    [542, 1334, 178],
  ]) {
    orbit(x, y, r, "#28243f");
    orbit(x, y - 1, r, "#765565");
    orbit(x, y - 4, r, "#a07271", 0.79, 0.084);
    for (let n = 0; n < 12; n++) {
      const u = Math.round(x + r * Math.cos((n * Math.PI) / 6)),
        v = Math.round(y + 0.79 * r * Math.sin((n * Math.PI) / 6));
      disc(u, v, 6, "#29243c");
      disc(u, v, 5, "#91646b");
      disc(u, v, 4, "#35334e");
      star(u, v, 3, "#be856d");
    }
  }
  function dial(x: number, y: number, r: number, twins = false) {
    for (const [offset, c] of [
      [0, "#201d36"],
      [2, "#86606b"],
      [3, "#48364e"],
      [6, "#27233e"],
      [8, "#88626c"],
      [9, "#2a2944"],
      [17, "#60506a"],
      [18, "#332f50"],
    ] as const)
      disc(x, y, r - offset, c, 0.79);
    for (let n = 0; n < 72; n++) {
      const a = (n * Math.PI) / 36,
        l = n % 6 === 0 ? 6 : n % 3 === 0 ? 4 : 2;
      for (let j = 0; j < l; j++)
        rect(
          x + Math.round((r - 10 - j) * Math.cos(a)),
          y + Math.round(0.79 * (r - 10 - j) * Math.sin(a)),
          1,
          1,
          l === 6 ? "#d59973" : "#826174",
        );
      if (n % 9 === 0) {
        const u = x + Math.round((r - 4) * Math.cos(a)),
          v = y + Math.round((r - 4) * 0.79 * Math.sin(a));
        disc(u, v, 7, "#28233a");
        disc(u, v, 6, brass);
        disc(u, v, 5, "#414461");
        star(u, v, 4, "#e4a978");
      }
    }
    for (let j = 0; j < 85; j++)
      rect(
        x - r / 2 + roll(r),
        y - Math.floor(r * 0.46) + roll(Math.floor(r * 0.92)),
        1,
        1,
        "#ae8b885f",
      );
    orbit(x, y, r - 23, "#514467");
    if (!twins) {
      star(x, y, r - 25, "#63516c");
      star(x, y, r - 32, "#352c48");
      star(x, y, 9, "#a46d68");
      return;
    }
    // Hand-plotted curling tails, mirrored around the ember.
    for (const d of [-1, 1]) {
      const path: [[number, number, number], ...number[][]] = [
        [0, 48, 2],
        [17, 45, 5],
        [34, 38, 9],
        [47, 26, 12],
        [53, 10, 14],
        [51, -6, 15],
        [43, -17, 13],
        [32, -24, 10],
        [28, -35, 7],
        [32, -45, 4],
        [40, -52, 0],
      ];
      for (let layer = 0; layer < 4; layer++)
        for (let i = 1; i < path.length; i++) {
          const a = path[i - 1],
            b = path[i];
          for (let j = 0; j < 20; j++) {
            const [u, v, size] = a.map((k, id) =>
              Math.round(k + ((b[id] - k) * j) / 20),
            );
            const width = size + [2, 1, 0, -3][layer];
            if (width > 0)
              disc(
                x + d * u,
                y + v + (layer === 3 ? -2 : 0),
                width,
                [
                  "#251f38",
                  "#a26e69",
                  d > 0 ? "#72445a" : "#385368",
                  i >= 8 ? "#ad786b" : d > 0 ? "#93535a" : "#457882",
                ][layer],
                0.82,
              );
          }
        }
      for (const [u, v] of [
        [38, -6],
        [45, 4],
        [29, 22],
        [13, -41],
        [66, -31],
        [67, 32],
      ])
        star(x + d * u, y + v, 3, "#c18b76");
    }
    for (let j = -53; j < 53; j += 7) {
      rect(x - 69, y + j, 139, 1, "#241e371f");
      for (let i = -64; i < 66; i += 10)
        rect(x + i + (j % 2 ? 4 : 0), y + j, 1, 7, "#241e371f");
    }
    star(x, y, 37, "#8b5760");
    star(x, y, 32, "#3d3052");
    star(x, y, 21, "#ad7269");
    star(x, y, 15, "#513752");
  }
  for (const [x, y, r] of [
    [540, 240, 104],
    [217, 572, 71],
    [866, 634, 83],
    [540, 965, 98],
    [222, 1145, 67],
    [823, 1187, 66],
    [540, 1310, 78],
  ])
    dial(x, y, r, r > 90);
  for (let i = 0; i < 125; i++) {
    const x = 38 + roll(W - 76),
      y = 114 + roll(H - 151);
    if (y < 360 && Math.abs(x - 540) < 135) continue;
    leaves(x, y, roll(5) === 0);
  }
  // Open arcade framing a sunset behind the mountains.
  for (let y = 0; y < 68; y++)
    rect(
      0,
      y,
      W,
      1,
      [
        "#261c43",
        "#392659",
        "#50316a",
        "#734475",
        "#a05576",
        "#d46a69",
        "#fa966b",
      ][Math.floor(y / 10)],
    );
  for (let i = 0; i < 160; i++) star(roll(W), roll(52), 1 + roll(2), "#f6bb94");
  disc(540, 44, 23, "#ffac68");
  disc(540, 44, 19, "#ffe2a0");
  disc(532, 39, 17, "#a05270");
  for (let i = 0; i < 3; i++)
    for (let x = 0; x < W; x += 2) {
      const h = Math.round(
        23 -
          6 * i +
          9 * Math.cos(x * 0.043 + i * 9) +
          4 * Math.sin(x * 0.143 + i) +
          roll(3),
      );
      if (h > 0) rect(x, 68 - h, 2, h, ["#693b68", "#422e56", "#261e40"][i]);
    }
  for (let x = 0; x < W; x += 24) {
    brick(x, 61, 25, 10);
    brick(x, H - 14, 25, 14);
    rect(x, 61, 24, 1, brass);
  }
  for (const x of [0, W - 18])
    for (let y = 62; y < H; y += 24) {
      brick(x, y, 18, 25);
      if (roll(2)) leaves(x ? x - 2 : x + 18, y + 12);
    }
  for (let x = 0; x <= W; x += 120) {
    stroke(x - 11, 0, 22, 65, "#393451");
    rect(x - 7, 0, 4, 60, "#665475");
    for (let i = -60; i < 60; i++) {
      const h = Math.round(
        4 + 44 * (1 - Math.sqrt(1 - ((60 - Math.abs(i)) / 60) ** 2)),
      );
      rect(x + i, 0, 1, h, ink);
      rect(x + i, h, 1, 2, brass);
      rect(x + i, h + 2, 1, 1, dark);
    }
    brick(x - 14, 54, 28, 12);
    brick(x - 16, 49, 32, 6);
    star(x, 33, 8, brass);
    star(x, 33, 5, gold);
    for (const d of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const xx = x + d * (11 + i * 4),
          l = roll(28) + 7;
        rect(xx, 0, 1, l, jade);
        for (let j = 1; j < l; j += 4)
          rect(xx - roll(3), j, 3, 3, pick([jade, patina, "#334662"]));
      }
    leaves(x + 12, 72);
    leaves(x - 10, 73, true);
  }
  function astrolabe(x: number, y: number) {
    shadow(x, y, 15);
    beginProp(x, y - 6);
    stroke(x - 12, y - 8, 25, 10, "#60506a");
    rect(x - 10, y - 7, 21, 2, brass);
    stroke(x - 6, y - 15, 13, 10, jade);
    rect(x - 4, y - 13, 2, 6, patina);
    disc(x, y - 23, 13, ink);
    disc(x, y - 23, 12, brass);
    disc(x, y - 23, 10, "#282842");
    orbit(x, y - 23, 9, "#4d8493", 1);
    star(x, y - 23, 7, gold);
    for (let j = -11; j <= 11; j++)
      rect(x + j, y - 22 - Math.round(j * 0.61), 2, 2, brass);
    star(x, y - 23, 4, "#ffe9a1");
    painting = false;
    obstacles.push({ x, y: y - 6, r: 11 });
  }
  astrolabe(540, 371);
  astrolabe(242, 1110);
  astrolabe(866, 557);
  // Glazed guardians with folded paws, a bright scarf and a votive flame.
  function column(x: number, y: number, fire = true) {
    shadow(x, y, 20);
    leaves(x - 9, y + 1);
    leaves(x + 10, y + 2, true);
    beginProp(x, y - 4);
    stroke(x - 14, y - 8, 29, 11, "#3b3a59");
    rect(x - 13, y - 7, 27, 2, brass);
    rect(x - 11, y, 23, 1, "#695073");
    stroke(x - 12, y - 11, 25, 6, jade);
    rect(x - 11, y - 10, 23, 1, patina);
    const colors: Record<string, string> = {
      k: "#211e38",
      s: "#2f425c",
      m: "#47717c",
      l: "#77a293",
      w: "#b7ce9c",
      g: "#f3b975",
      r: "#b54d55",
      o: "#ee765c",
      b: "#925666",
    };
    const sprite = [
      ".k..........k.",
      ".kk........kk.",
      ".klkk....kklk.",
      ".klglkkkkmgmk.",
      ".klgllmlmmgmk.",
      ".klmlmggmmmmk.",
      "kllmmmlmmmmmsk",
      "klmkkmmmmmkkmk",
      "kmmggmlwlmggsk",
      ".kmllwkkwllsk.",
      "..kkmllwlskk..",
      "..korrrrrrbk..",
      ".kkbrroorgkkk.",
      ".kllmskkmsork.",
      ".klmskgksskrbk",
      ".kwwmkgkmskkok",
      ".kkkkkkkkkk.kk",
    ];
    if (x > 540) {
      Object.assign(colors, {
        l: "#bc826d",
        m: "#945868",
        s: "#5a3855",
        w: "#f2c78e",
        r: "#337682",
        o: "#4bab9b",
      });
      sprite.splice(
        0,
        11,
        "..............",
        "....kkkkkk....",
        "..kkllllllkk..",
        ".kssklmlmkssk.",
        "kssskmllmksssk",
        "ksmskmggmksssk",
        "ksmklmlmmmksmk",
        "kskkkmmmmkkksk",
        "kskggmwwmmggkk",
        ".kkmlwkkwlmkk.",
        "..kkmwwwwmkk..",
      );
    }
    sprite.forEach((row, j) =>
      [...row].forEach((v, i) => {
        if (colors[v]) rect(x - 14 + i * 2, y - 42 + j * 2, 2, 2, colors[v]);
      }),
    );
    star(x, y - 32, 3, gold);
    if (fire) torch(x, y - 41, 0.72);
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
  function urn(x: number, y: number) {
    shadow(x, y, 14);
    beginProp(x, y - 5);
    disc(x, y - 10, 11, ink);
    disc(x, y - 10, 10, jade);
    disc(x - 2, y - 11, 8, "#51818a");
    rect(x - 7, y - 14, 2, 6, patina);
    stroke(x - 8, y - 24, 17, 7, brass);
    rect(x - 6, y - 22, 13, 2, ink);
    rect(x - 7, y - 19, 15, 1, gold);
    stroke(x - 7, y - 3, 15, 5, brass);
    star(x, y - 10, 5, ink);
    star(x, y - 10, 4, gold);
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
    urn(x, y);
    urn(x + 23, y);
    barrel(x + 18, y + 17);
  }
  for (const x of [465, 615]) urn(x, 82);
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

  // Bake the falloff only once. Moving sparks and cores are rendered individually.
  const glow = document.createElement("canvas");
  glow.width = glow.height = 192;
  const g = glow.getContext("2d")!;
  const ramp = g.createRadialGradient(96, 96, 0, 96, 96, 96);
  ramp.addColorStop(0, "#ff94377a");
  ramp.addColorStop(0.12, "#ff74207d");
  ramp.addColorStop(0.36, "#ee542442");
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
    // Faint, stepped star glints on the inlay.
    for (const [cx, cy, r] of [
      [540, 240, 100],
      [217, 572, 67],
      [866, 634, 79],
      [540, 965, 94],
      [222, 1145, 63],
      [823, 1187, 62],
      [540, 1310, 74],
    ]) {
      if (
        cx + r < left ||
        cx - r > left + w ||
        cy + r < top ||
        cy - r > top + h
      )
        continue;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          x = cx + Math.round(Math.cos(a) * r),
          y = cy + Math.round(Math.sin(a) * r * 0.79);
        ctx.globalAlpha =
          Math.max(0, Math.sin(t * 1.8 - i * 0.785)) ** 6 * 0.83;
        ctx.fillStyle = "#ffdb89";
        ctx.fillRect(x - 3, y, 7, 1);
        ctx.fillRect(x, y - 5, 1, 11);
        ctx.fillStyle = "#fffadb";
        ctx.fillRect(x - 1, y - 1, 3, 3);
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
