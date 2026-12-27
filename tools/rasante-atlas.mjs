// Run from project root with node tools/rasante-atlas.mjs.
// Native pixel brush. All anchors are relative to the hunter's grounded feet.
import { PNG } from "pngjs";
import fs from "node:fs";
const size = 112,
  atlas = new PNG({ width: size * 4, height: size * 9 }),
  grip = new PNG({ width: size * 4, height: size * 9 }),
  motes = new PNG({ width: size * 4, height: size * 3 }),
  icon = new PNG({ width: 32, height: 32 });
const ramp =
  "1b1329 342037 552838 873936 b95232 ed8438 ffb948 ffe18a fff7d1 d89260 874839 4a394d 66607b 9d8b89 f5c98a 391e2d 1c4741 448466 8fce73";
const colors = Object.fromEntries(
  [..."ksnroagYwvebldctumi"].map((c, i) => [
    c,
    parseInt(ramp.split(" ")[i] + "ff", 16),
  ]),
);
let target = atlas,
  X,
  Y,
  mirror = 1,
  shade = false;
const shadow = {
  w: "c",
  Y: "v",
  c: "v",
  v: "e",
  a: "o",
  o: "r",
  r: "n",
  n: "s",
  g: "a",
  l: "b",
  b: "s",
};
function dot(x, y, c) {
  if (!c || c === ".") return;
  if (shade) c = shadow[c] ?? c;
  if (!colors[c]) throw Error(c);
  if (target !== icon && (Math.abs(x) > 54 || y < -85 || y > 23))
    throw Error("margin " + [x, y]);
  target.data.writeUInt32BE(
    colors[c],
    4 * ((Y + y) * target.width + X + x * mirror),
  );
}
function stamp(x, y, rows) {
  rows
    .split("/")
    .forEach((line, v) => [...line].forEach((c, u) => dot(x + u, y + v, c)));
}
function line(x, y, u, v, c) {
  const len = Math.max(1, Math.abs(u - x), Math.abs(v - y));
  for (let i = 0; i <= len; i++)
    dot(
      Math.round(x + ((u - x) * i) / len),
      Math.round(y + ((v - y) * i) / len),
      c,
    );
}
function fill(x, y, pts, c, edge = c) {
  const p = pts.map(([a, b]) => [a + x, b + y]);
  const ys = p.map((q) => q[1]);
  for (let v = Math.min(...ys); v <= Math.max(...ys); v++) {
    const cuts = [];
    for (let i = 0; i < p.length; i++) {
      const [a, b] = p[i],
        [u, w] = p[(i + 1) % p.length];
      if (v >= b != v >= w) cuts.push(a + ((u - a) * (v - b)) / (w - b));
    }
    cuts.sort((a, b) => a - b);
    for (let j = 0; j < cuts.length; j += 2)
      for (let u = Math.ceil(cuts[j]); u <= cuts[j + 1]; u++) dot(u, v, c);
  }
  p.forEach(([u, v], i) => line(u, v, ...p[(i + 1) % p.length], edge));
}
const mix = (a, b, t) => a.map((n, i) => Math.round(n + (b[i] - n) * t));
// Long quills curve away from the shaft. Each has a buff band and a split dark tip.
function quill(x, y, root, tip, width, kind, chip = false) {
  const [dx, dy] = [tip[0] - root[0], tip[1] - root[1]],
    length = Math.hypot(dx, dy) || 1;
  const at = (f, d) => [
    Math.round(root[0] + dx * f - (dy * d) / length),
    Math.round(root[1] + dy * f + (dx * d) / length),
  ];
  const p = at(0.84, -width * 0.58);
  fill(
    x,
    y,
    [
      at(0, -width),
      at(0.48, -width),
      p,
      tip,
      at(0.79, width * 0.62),
      at(0.33, width),
      at(0, width),
    ],
    kind ? "e" : "n",
    "k",
  );
  const stroke = (a, b, c) => line(x + a[0], y + a[1], x + b[0], y + b[1], c);
  stroke(at(0.18, -1), at(0.78, -1), kind ? "a" : "r");
  stroke(at(0.55, -width + 0.8), at(0.6, width - 0.8), kind ? "c" : "a");
  stroke(at(0.69, -width + 0.8), at(0.74, width - 0.8), kind ? "s" : "b");
  stroke(at(0.31, -1), at(0.46, -1), kind ? "Y" : "v");
  stroke(at(0.81, 0), at(0.89, 0), "b");
  if (chip) stroke(at(0.81, -width * 0.6), at(0.78, 0.1), "k");
}
// Elbow, wrist, then tips from leading to trailing edge. No transformed wing images.
const wings = [
  [
    [5, -6],
    [9, -10],
    [13, -16],
    [16, -14],
    [16, -10],
    [15, -6],
    [12, -3],
  ],
  [
    [6, -4],
    [14, -6],
    [29, -14],
    [30, -9],
    [28, -4],
    [24, 0],
    [20, 4],
  ],
  [
    [5, -8],
    [8, -15],
    [5, -29],
    [10, -28],
    [14, -25],
    [17, -21],
    [18, -16],
  ],
  [
    [8, -5],
    [16, -9],
    [30, -20],
    [32, -14],
    [31, -8],
    [29, -3],
    [25, 2],
  ],
  [
    [7, 4],
    [14, 11],
    [25, 20],
    [21, 24],
    [16, 25],
    [11, 23],
    [7, 20],
  ],
  [
    [5, 1],
    [14, 2],
    [31, 4],
    [29, 8],
    [25, 11],
    [20, 12],
    [15, 11],
  ],
  [
    [8, -4],
    [13, -10],
    [23, -24],
    [27, -20],
    [28, -15],
    [27, -10],
    [25, -5],
  ],
  [
    [7, -6],
    [17, -8],
    [34, -18],
    [35, -12],
    [34, -6],
    [32, 0],
    [27, 5],
  ],
  [
    [8, 2],
    [15, 8],
    [31, 14],
    [28, 20],
    [23, 23],
    [17, 23],
    [12, 20],
  ],
  [
    [5, -5],
    [12, -8],
    [24, -13],
    [26, -9],
    [25, -4],
    [22, 1],
    [18, 4],
  ],
  [
    [3, 4],
    [7, 8],
    [15, 14],
    [12, 17],
    [8, 19],
    [4, 18],
    [1, 15],
  ],
];
function wing(x, y, n, side, far, back) {
  // The near wing sweeps out behind the hood, leaving the hand exposed.
  const shape =
    n === 4 && side === -1
      ? [
          [10, 3],
          [21, 6],
          [36, 8],
          [34, 12],
          [31, 15],
          [26, 17],
          [20, 16],
        ]
      : n === 5 && side === -1
        ? [
            [7, -1],
            [18, -4],
            [36, -6],
            [34, -2],
            [32, 2],
            [28, 5],
            [24, 7],
          ]
        : n === 10
          ? [
              [5, -2],
              [8, -5],
              [13, -14],
              [16, -11],
              [17, -8],
              [16, -4],
              [13, 0],
            ]
          : wings[n];
  const [el, wr, ...tips] = shape.map(([a, b]) => [a * side, b]);
  const base = [0, 2],
    trailing = [wr[0] - 3 * side, wr[1] + 9];
  shade = far;
  fill(
    x,
    y,
    [[-side, 2], el, wr, tips[3], tips[4], trailing, [4 * side, 8], [0, 6]],
    "r",
    "k",
  );
  for (let j = 4; j >= 0; j--)
    quill(x, y, mix(wr, [3 * side, 4], j * 0.115), tips[j], 2.35, 0, j === 1);
  for (let j = 4; j >= 1; j--) {
    const from = mix(wr, base, j / 5),
      to = mix(tips[4], [side, 8], j / 5);
    quill(x, y, from, to, 2, 1);
  }
  const sign = side;
  fill(
    x,
    y,
    [
      [0, 2],
      el,
      wr,
      [wr[0] + sign, wr[1] + 2],
      [el[0] + sign, el[1] + 6],
      [2 * sign, 6],
    ],
    back ? "r" : "o",
    "s",
  );
  for (let j = 0; j < 5; j++) {
    const [a, b] = j < 2 ? mix([0, 0], el, j / 2) : mix(el, wr, (j - 2) / 2);
    stamp(
      x + a - 1,
      y + b,
      back ? "ago/oro/rnn" : j % 2 ? "Yga/aoo/orn/.s." : "cYa/gao/oro/.n.",
    );
  }
  line(x, y + 1, x + el[0], y + el[1], "g");
  line(x + el[0], y + el[1], x + wr[0], y + wr[1], "Y");
  shade = false;
}
const profile =
  "....kkkkkkkk.../..kkroaaaoorkk./.knoagggggarrk./knoorrwwwwwwYkk/ksrrcwwYggkkggk/ksnvcYnkYkkoYgk/knrvcYskkkkkYwYk/.snvcwrrorrggaok/.knvcwccvrcokkak/..kecwcYYwcsk.k/..kcvvcwccvk.../...kvevvvek....";
const front =
  "....kkkkkkk..../..kkroaaaorkk../.knroagggaornk./krYYYYarogYYYrk/kwwwwYooaYwwwwk/knkggkYgYkggknk/.kskkkYwYkkksk./.kvcwcgagcwcvk./.kccwckokcwcck./..kvccvkvccvk../...kvevcvevk...";
const rear =
  "....kkkkkkk..../..kkroaaaorkk../.knroagYgaornk./knooaarooaoornk/ksvgooreerooavk/knvcornronrocvk/.krnrnnonrnrnk./.kssnrorornssk./..knrnsnsnrnk../...knnsnsnnk...";
const breast =
  "....kkkkkkkk..../..kkrroaaorrkk../.knorvcwwcvrrok./knoocwwwwwwcorkk/krecwwveevwwcerk/krcwvwwccwwvwcsk/ksvccveeeevccvsk/.svcwwccccwwcvk./.knvcveeeevcvnk./..ksccwwwwccsk../...knevvvvvnk.../.....kkkkkk.....";
const mantle =
  "....kkkkkkk...../..kkrraaarrkk.../.knooagYgaoorkk./knoaaorrooaaorkk/knooraaggaorrork/krnrooarroorrrnk/ksnrrorrorrnrrsk/.snnrnrrnrrnnsk./.ksnnrrnrrnnnsk./..ksnsnnnnsnsk../...knssnssnsk.../.....kkkkkk.....";
const tails = [0, 4, 5, 7, 4, 3, 9, 12, 9, 6, 2, 0];
function tail(x, y, n, dir) {
  const fan = tails[n];
  for (const j of [2, -2, 1, -1, 0]) {
    const side = dir === 2;
    quill(
      x,
      y,
      [0, 0],
      side
        ? [
            -20 + Math.abs(j) * 2,
            Math.round(j * fan * 0.42) +
              [0, -2, 3, 2, -4, -3, -1, 5, 2, 4, 1, 0][n],
          ]
        : [
            Math.round(j * fan * 0.52),
            (dir === 1 ? 1 : -1) * (16 - Math.abs(j) * 2),
          ],
      2.55,
      1,
    );
  }
}
const lift = [0, 0, 2, 0, -3, -5, -3, 0, 1, 0, 0, 0];
const hook = [
  [-2, -14],
  [10, -20],
  [11, -18],
  [12, -22],
  [15, -26],
  [16, -27],
  [15, -26],
  [11, -19],
  [10, -17],
  [8, -12],
  [6, -11],
  [5, -11],
];
const bird = [
  [0, 0],
  [14, -41],
  [11, -31],
  [13, -35],
  [19, -42],
  [18, -42],
  [14, -39],
  [11, -35],
  [10, -42],
  [3, -53],
  [-7, -65],
  [0, 0],
];
function falcon(n, dir) {
  let [x, y] = bird[n];
  if (dir !== 2) x = n === 9 ? -4 : 5;
  const back = dir === 1,
    side = dir === 2;
  if (!n || n === 11) return;
  if (n === 10) {
    wing(x, y - 3, n, -1, true, true);
    wing(x, y - 3, n, 1, false, true);
    stamp(
      x - 4,
      y - 2,
      "knraargnk/knrooron k/.kvoaovk./..kaoak../..koeok../.krnonrk./konnknnok/krrkkkrrk/kk.....kk".replace(
        " ",
        "",
      ),
    );
    stamp(
      x - 5,
      y - 7,
      "..kkkkkkk../.krooggoork/krnrorrrrnk/knnrrrnrrnk/.ksnnrnssk./..ksnrnsk../...ksssk...",
    );
    return;
  }
  const turn = side && n !== 7 && n !== 8;
  if (!back || side)
    tail(x - (turn ? 5 : 0), y + (turn ? 1 : 2), n, turn ? 2 : dir);
  if (turn) wing(x + 1, y - 1, n, 1, true, back);
  else wing(x + 4, y - 1, n, 1, false, back);
  stamp(x - 8, y - 4, back ? mantle : breast);
  if (back) tail(x, y + 3, n, dir);
  if (turn) stamp(x - 1, y - (n === 5 ? 7 : 10), profile);
  else stamp(x - 7, y - 10, back ? rear : front);
  wing(x - 4, y - 1, n, -1, turn ? false : back, back);
  if (n === 8 || n === 9) {
    for (const sign of [-1, 1])
      stamp(x + sign * 3 - 2, y + 5, ".kgk./kgYok/akkak/.k.k.");
  }
  if (turn && n === 4) stamp(x - 5, y + 1, "rcwwc/veevc/ccwwv");
}
function glove(n, dir) {
  let [x, y] = hook[n];
  if (dir !== 2) x = n === 0 ? 2 : 10;
  if (n === 0 && dir === 2) x = 7;
  if (n > 7) return;
  const a = dir === 2 ? 6 : 7,
    b = -10 + lift[n];
  for (let pass = 0; pass < 2; pass++)
    for (let i = 0; i <= 12; i++) {
      const u = Math.round(a + ((x - a) * i) / 12),
        v = Math.round(b + ((y - b) * i) / 12);
      if (pass) stamp(u - 1, v - 1, i < 6 ? "iga/vum/uum" : "vgo/oeo/onn");
      else
        stamp(
          u - 2,
          v - 2,
          i < 6
            ? "kkkks/kuimk/kmmuk/kuumk/.kkk."
            : "kkkkk/kveok/koonk/knnsk/.kkk.",
        );
    }
  stamp(x - 3, y - 2, "..kkkk./.kgYgok/kevoork/knaagnk/.ksssk.");
  if (n > 0 && n < 8) {
    const gap = n === 1 ? 8 : n === 7 ? 6 : 0;
    const bx = dir === 2 ? bird[n][0] : 5,
      by = bird[n][1] + 4;
    for (const s of [-1, 1]) {
      const end = x + s * 2,
        ey = y - gap;
      line(bx + s * 2, by, end, ey - 3, "n");
      line(bx + s * 2 + 1, by, end + 1, ey - 3, "g");
      stamp(
        end - 2,
        ey - 4,
        s < 0
          ? "kgak./kgYgk/kakkg/kak.k/.k..."
          : ".kagk/kgYgk/akgak/k.kgk/...k.",
      );
    }
    for (let j = 0; j < 2; j++) {
      const u = x - 2 + j * 3,
        v = y - gap - 2,
        lag = [0, -3, -2, -7, -10, -13, -9, 1][n];
      line(u, v, u + lag, v + 3 + j * 2, "u");
      line(u + lag, v + 3 + j * 2, u + lag - 3, v + 4 + j, "m");
      dot(u + lag - 3, v + 4 + j, "Y");
    }
  }
}
function leaves(n) {
  if (n < 3 || n > 9) return;
  const sites = [
    [
      [-11, -3],
      [6, -3],
    ],
    [
      [-20, -6],
      [-11, -3],
      [9, -6],
    ],
    [
      [-31, -11],
      [-20, -7],
      [-14, -4],
    ],
    [
      [-37, -9],
      [-24, -5],
      [-14, -2],
    ],
    [
      [-28, -4],
      [-13, -1],
      [13, -3],
      [18, -6],
    ],
    [
      [-28, -9],
      [-17, -6],
      [17, -6],
      [28, -8],
    ],
    [
      [-32, -4],
      [-22, -12],
      [24, -9],
      [36, -6],
    ],
  ][n - 3];
  sites.forEach(([x, y], i) =>
    stamp(x, y, ["..gY/ago./or..", "go/or", ".Y/ag", ".ao/gg."][(i + n) % 4]),
  );
}
function down(n) {
  if (n < 7) return;
  const feathers = [
    ".kg.../kYgk../.koo../..kak./...kak/....kg",
    "...kgk/..kYok/.kark./kgok../.k....",
    "..kYk/.kavk/.kkok/kagk./.k...",
    "kggakok./.kookoak/.....kk.",
    "...k/..kg/..ko/.kgk/.kk./.k..",
  ];
  stamp(
    [18, 23, 21, 15, 18][n - 7],
    [-33, -27, -20, -13, -6][n - 7],
    feathers[n - 7],
  );
}
for (let dir = 0; dir < 3; dir++)
  for (let n = 0; n < 12; n++) {
    X = (n % 4) * size + 56;
    Y = (dir * 3 + (n >> 2)) * size + 86;
    target = atlas;
    falcon(n, dir);
    target = grip;
    glove(n, dir);
    if (dir === 0) {
      target = motes;
      down(n);
      leaves(n);
    }
  }
fs.writeFileSync("src/rasante.png", PNG.sync.write(atlas));
fs.writeFileSync("src/rasante-grip.png", PNG.sync.write(grip));
fs.writeFileSync("src/rasante-down.png", PNG.sync.write(motes));
target = icon;
X = 0;
Y = 0;
stamp(
  4,
  7,
  ".......kkkkkkkkkkkkk..../....kkkroaaaaggggoorkk../...kroaaggggYYYYYgaarok./..knoaaaaaaaorrooooonnk./.knoorrnvcwwwwwwwwwwwwk./.knrrvcwwwwYYYggggYYYYk./knrvwwwYYvskkkkkkkogggk./knccYYrrskkgagggkgYgYggk/krvcvvnskYgYkkggkgYwwYgk/knvcwneskggkkkakkoYYgagk/ksvcwwvrskgaakkrokgggrok/.knvcwcernksnnrnnaorokok/.knvccwcurrrrrrvcoonk.k./..knvevcwwwwwwYwcnsk..k./..knccvveeecwccvck....../...knvcccwwccvvnk......./...ksnevvcevensk......../....kkssnnsskkk.........",
);
stamp(5, 22, ".kkk.../kgYak../kakgk../.k.k...");
stamp(12, 22, ".kkk.../.kYgk../.kokgk./..k.k..");
stamp(
  3,
  25,
  ".kkkkkkkkkkkkkkk./kgYgvvrovvoggagok/koknoonrorrkronnk/.kssnngggnnssssk./..kkkkkkkkkkkkk..",
);
fs.writeFileSync("src/rasante-icon.png", PNG.sync.write(icon));
