// Native 24 × 32 pixel drawings. Rebuild using node tools/sprites.mjs.
import fs from "node:fs";
import { PNG } from "pngjs";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
process.chdir(fileURLToPath(new URL("../public", import.meta.url)));

const palette = {
  "#": "201832", // contour
  n: "282138",
  d: "332d48",
  h: "414162",
  u: "586888",
  v: "859abc",
  i: "bfd7e2",
  l: "835052",
  o: "c6755d",
  s: "ffa478",
  a: "ffd69b",
  f: "fff0c6",
  r: "f67576",
  R: "a23649",
  E: "e84b4b",
  C: "ff8556",
  F: "ffba53",
  Y: "ffed8c",
  B: "304485",
  b: "3368bd",
  t: "479fee",
  T: "7de3ff",
  D: "643744",
  m: "97503d",
  c: "ce7648",
  g: "faad60",
  y: "ffda86",
  p: "602f76",
  P: "963da5",
  j: "c764db",
  J: "ffacee",
  w: "fff6e4",
  q: "3e3c73",
  K: "217285",
  G: "28b4a8",
  e: "70efc0",
  z: "c2ffe6",
  x: "c39ea0",
  X: "ffe0ba",
  V: "867080",
  A: "742e3b",
  L: "41579a",
};
const rgba = Object.fromEntries(
  Object.entries(palette).map(([k, v]) => [k, Buffer.from(v + "ff", "hex")]),
);
const blank = (width, height) => new PNG({ width, height, colorType: 6 });
let canvas, x0, y0, cellW;
function pixel(x, y, col) {
  assert.ok(
    x >= 0 && x < cellW && y >= 0 && y < 30,
    "out of bounds: " + [x, y, col],
  );
  assert.ok(rgba[col], "missing color " + col);
  rgba[col].copy(canvas.data, ((y0 + y) * canvas.width + x0 + x) * 4);
}
function stamp(x, y, pattern, flip = false) {
  pattern
    .trim()
    .split(/\s+/)
    .forEach((line, j) => {
      if (flip) line = Array.from(line).reverse().join("");
      Array.from(line).forEach((col, i) => {
        if (col !== ".") pixel(x + i, y + j, col);
      });
    });
}
function scale(image, factor) {
  const out = blank(image.width * factor, image.height * factor);
  for (let y = 0; y < out.height; y++)
    for (let x = 0; x < out.width; x++) {
      const offset =
        4 * (Math.floor(y / factor) * image.width + Math.floor(x / factor));
      image.data.copy(out.data, 4 * (y * out.width + x), offset, offset + 4);
    }
  return out;
}
function write(name, bitmap) {
  fs.writeFileSync(
    name + ".png",
    PNG.sync.write(bitmap, { deflateLevel: 9, deflateStrategy: 0 }),
  );
}
const hair = `
.....##.......##
....#dh#######h#
..##dhhhuuuhhd##
.#dhhhuuhhhdddd#
.#dhuuhhhdddhhd#
#dhhhdddddddhdd#
#dhdddddddhdddn#
#ddddddhdddddnn#
#ddnddddndddnnn#
#dnnsddnsnssssn#
#nnsslnssassasn#
#nsaaaaaaaaaaas#
#nsaaaaaaaaaaas#
.#onaaaaaaaaaao#
..#ossssssssso#.
...###########..`;
const back = `
.....##.......##
....#dh#######h#
..##dhhhuuuhhd##
.#dhhhuuhhhdddd#
.#dhuuhhhdddhhd#
#dhhhdddddddhdd#
#dhdddddddhdddn#
#ddddddhdddddnn#
#ddddnnddddddnn#
#ddnnndddnddnnn#
#dnnndddnnnnnnn#
#nnnnnnnnnnnnnn#
#nsnnnnnnnnnnsn#
.#onnnnnnnnnnno#
..#n##nnnn##n##.
...###########..`;
const profile = `
.....##.......##
....#dh#######h#
..##dhhhuuuhhd##
.#dhhhuuhhhdddd#
.#dhuuhhhdddhhd#
#dhhhdddddddhdd#
#dhdddddddhdddn#
#ddddddhdddddnn#
#ddddnndddddnss#
#ddnnnnddndnsso#
#dnnnnsnnnssaa#
#nnnnsasnnaaaa#
#nnnnnssnsaaaaa#
.#nnnnnooaaaaao#
..#n##oosssssso#
......#########.`;
const eye = `
w#
##
nd`;
const bag = `
.######.
#DggggD#
#cmmDDc#
#mmYYmm#
#DDFFDD#
#mcDDcm#
#DmmmmD#
.######.`;
const body = `
.########.
#BtbbbBtB#
#ctbtbbBc#
#mbbybbBm#
#BbBBBbBB#
#btbbbbbB#
##########`;
const arm = `
.##.
#tb#
#bB#
#sa#
#so#
.##.`;
function boot(x, y, side = false, flip = false) {
  stamp(
    x,
    y,
    side
      ? `
.###.
.#cD#
#omm#
#####`
      : `
.##.
#cm#
#oD#
####`,
    flip,
  );
}
function hero(row, k) {
  cellW = 24;
  x0 = k * cellW;
  y0 = row * 32;
  const side = row === 2,
    away = row === 1,
    idle = row === 3;
  const breath = idle && k >= 2 && k <= 4;
  const foot = (i) => (idle ? 0 : [0, 0, 0, -1, -2, -2, -1, 0][i % 8]);
  const stride = idle ? 0 : [3, 2, 0, -2, -3, -2, 0, 2][k];
  const sway = idle ? 0 : [0, 1, 1, 0, 0, -1, -1, 0][k];
  const motion = idle ? 0 : [1, 1, 0, -1, -1, -1, 0, 1][k];
  const flick = [0, -1, -1, 0, 1, 1, 0, 0][k];
  // The scarf flows independently from the head and shoulders.
  stamp(
    1,
    19 + flick,
    `
.###....
#CEE###.
.#EEEEE#
#ERRRRR#
#######.`,
  );
  stamp(4, 20, "EEER#\nERRR#");
  stamp(8, 25, "#BB##BB# #dd##dd#");
  if (side) {
    stamp(10 + stride, 21, arm);
    boot(10 - stride, 26 + foot(k + 4), true);
    boot(10 + stride, 26 + foot(k), true);
  } else {
    boot(8 + Math.min(0, -motion), 26 + foot(away ? k + 4 : k));
    boot(12 + Math.max(0, -motion), 26 + foot(away ? k : k + 4), false, true);
  }
  stamp(7, 19, body);
  if (side) {
    stamp(5, 20, bag);
    stamp(8, 20, `###.\n#c##\n.#m#\n..##`);
    stamp(10 - stride, 22 + (stride > 1 ? 0 : -1), arm);
  } else {
    stamp(5 - sway, 21 + (idle ? Number(!breath) : motion), arm);
    stamp(15 - sway, 21 + (idle ? Number(!breath) : -motion), arm, true);
    if (away) stamp(8, 18, bag);
  }
  stamp(4, 5, side ? profile : away ? back : hair);
  if (!away) {
    const blink = idle && k === 5;
    const expression = blink ? "##" : eye;
    if (side) {
      stamp(16, 15 + (blink ? 1 : 0), expression);
      stamp(14, 17, "rr");
    } else {
      stamp(8, 15 + (blink ? 1 : 0), expression);
      stamp(15, 15 + (blink ? 1 : 0), expression);
      stamp(6, 17, "rr");
      stamp(17, 17, "rr");
      stamp(12, 18, "l");
    }
  }
  stamp(
    6,
    19,
    away
      ? `
.#RRRRRRRR#.
#ECCEEEEEER#
.##########.`
      : `
.#RRRRRRRR#.
#ECCCCEEEEY#
.#REEEEERR#.
..########..`,
  );
  if (breath) stamp(8, 20, `CCEECEEE\nEEEEERRR`);
  if (!away) stamp(15, 20, `FY\ngc`);
  if (idle && k !== 5) {
    // Secondary motion at the end of the scarf.
    if (k === 0) stamp(1, 21, "#CE");
    if (k === 2 || k === 3) stamp(1, 21, "#ER");
    if (k === 7) stamp(1, 21, "#CC");
    if (k === 6) stamp(2, 21, "CC");
  }
}
canvas = blank(192, 128);
for (let row = 0; row < 4; row++) for (let k = 0; k < 8; k++) hero(row, k);
write("hero-small", canvas);
write("hero", scale(canvas, 8));

// The enemy atlas is drawn from the ground up. Top-aligned supports may
// change shape but every creature has the same baseline and pivot.
function base(cx, bottom, sprite, flip = false) {
  const rows = sprite.trim().split(/\s+/);
  const width = Math.max(...rows.map((r) => r.length));
  stamp(Math.floor(cx - width / 2), bottom - rows.length + 1, sprite, flip);
}
function slime(k, step, dy) {
  const top = dy
    ? ".##......##.\n#Gz##..##eG#\n.##Ge##eG##."
    : ".##........\n#Gz##..###.\n.##Ge##eeG#\n...#eGG###.";
  base(16 + step, 17 + dy, top);
  const middle = dy ? "" : "\n..#TiwTtttttttb#..";
  base(
    16,
    29,
    `
......######......
....##TTTttt##....
...#TwwTTTtttt#...${middle}
..#TwTTTttttttb#..
.#tTTTTtttttttbb#.
.#tTt##tttt##ttb#.
#btTt##tttt##ttbb#
#BttJJttddttJJtbL#
#BbbttttttttttbBL#
.#LBbbbbbbbbbbBL#.
..##############..`,
  );
  if (k === 3) stamp(12, 24, "tttttttt");
  if (k === 2) stamp(12, 21, "wT Tt");
}
function bat(k, step, dy) {
  const wing = [
    `
.##......
#PP##....
#PjjP##..
#PpjPPp#.
#ppppPPp#
#.##pppp#
....#ppp#
.....##p#
.......##`,
    `
..####...
.#PjPP###
#PjjPpPPP
#PpppPppp
#..##pppP
....#pppp
.....#..#`,
    `
.....####
...##jjPp
..#PjPPpp
.#PPpPppp
.#Pppp##p
.#p#p#..#
.#..#....`,
  ][[0, 1, 2, 1][k]];
  base(6, [24, 26, 28, 26][k], wing);
  base(26, [24, 26, 28, 26][k], wing, true);
  base(
    16,
    29,
    `
.#..........#.
#P##......##P#
#Pjp######pjP#
#pJPPjjjPPPJp#
.#PPPPPPPPPP#.
.#PppppPPppp#.
#ppYYnppnYYpp#
#ppFFnppnFFpp#
#ppjjppppjjpp#
.#ppwppppwpp#.
..#pppppppp#..
...##jPPj##...
.....####.....`,
  );
  if (k === 2) stamp(14, 28, "pppp");
  if (k === 3) stamp(11, 24, "ppnppnpppp");
}
const skull = `
...######...
.##XwwfXX##.
.#XfXXxXXX#.
#XXxXXXXXXx#
#X###XX###x#
#x#e#XX#e#x#
#x###xx###x#
.#xXX##XXx#.
..#XXXXXX#..
..#x#xV#x#..
...######...`;
function bones(k, step, dy, bow) {
  const move = dy;
  for (let j = 0; j < 2; j++)
    base(
      13 + j * 6 + (j ? step : -step),
      29 - Number(j === k >> 1) * move,
      `
.##.
#Xx#
#xX#
####`,
    );
  base(
    16,
    26,
    `
.########.
#xx#XX#xx#
#XXxXXxXX#
.########.
.#xXxXxx#.
..######..
.#cmFcmc#.
.########.`,
  );
  if (bow) {
    base(
      16,
      24 + dy,
      `
.....####.......
...##CEER###....
..#CEEAERRRR#...
.#CEERRRRRRRR#..
.#ERRRAAAARRR#..
#ERRAA####AARR#.
#ERAA######AAR#.
#RRAnnnnnnnnAA#.
#RAAnnnnnnnnAA#.
#RAAnnnnnnnnAA#.
#RAAnnnnnnnnAA#.
#RAAnnnnnnnnAA#.
.#RAAAAAAAAARR#.
..#RCEEEEEEERR#.
...##########...`,
    );
    base(16, 22 + dy, skull);
    base(
      24,
      29,
      `
.#....
#c#...
#mg#..
#u#g#.
#u#c#.
#u.#c#
#u.#g#
#u.#g#
#u.#c#
#u#c#.
#u#g#.
#mg#..
#c#...
.#....`,
    );
    base(
      20,
      26 + step - (k >> 1),
      `
.........##.
######..#vi#
gyyyyyyycwi#
######..#vi#
.........##.`,
    );
    base(
      12,
      26 + step,
      `
.###.
#xxx#
#XxV#
.###.`,
    );
  } else {
    base(
      16 + step,
      15,
      `
...##....
..#ER#...
.#CCER#..
.#E##R#..
.##..##..`,
    );
    base(16, 21 + dy, skull);
    stamp(7, 22 + dy, "###### .XxXx# .####.");
    base(
      7,
      28 + (k >> 1),
      `
..#..
.#i#.
#ivh#
#ivh#
#ivh#
#ivh#
#ivh#
#ivh#
#ccc#
.#m#.
.#g#.
..#..`,
    );
    base(
      7,
      27 + dy,
      `
.###.
#XXx#
#xVV#
.###.`,
    );
    base(
      23,
      29 - dy,
      `
.#####.
#gyggg#
#cRbRc#
#cRRRc#
#cRFrc#
.#cRc#.
..#c#..
...#...`,
    );
  }
}
function ghost(k, step, dy) {
  base(
    16 + step,
    27 + dy,
    `
....######....
..##zwwzze##..
.#zwwzzeezee#.
.#wzzzzzzzee#.
#zzzzzzzzzzee#
#zzzzzzzzzzee#
#zzz##zz##zee#
#zzz##zz##zee#
#zeezzddzzeee#
#ezzezddzezee#
#ezzzeeeezzze#
#GeeeeeeeeeeG#
#GeeeeeeeeeeG#`,
  );
  base(
    16 + step,
    29,
    dy
      ? `#GGeeGGeeGGeG#\n.#GG#GGGG#GG#.\n..##.####.##..`
      : `#GeeGGeeGGeeG#\n#GGG#GGGG#GGG#\n.###.####.###.`,
  );
  base(9 + step, 27 + step - (k >> 1), `.##.\n#ze#\n#ez#\n.#G#\n..#.`);
  base(23 + step, 27 - step + (k >> 1), `.##.\n#ze#\n#ez#\n.#G#\n..#.`, true);
}
function mage(k, step, dy) {
  base(
    16,
    29,
    `
....########....
...#tttbbbbb#...
...#btgFFgbB#...
..#tbBbgBbBbB#..
..#bbBbbBbBBB#..
.#bBBbBbbBBBbB#.
#btBBBBBBBBBBbB#
#ggCCCCgggggCCC#
################`,
  );
  base(
    15 + step,
    23 + dy,
    `
.......######...
.....##ttttbb##.
....#tTTtbBbbBb#
...#tTttbbb##Bb#
...#ttbbbbB#.###
..#ttbbbBBB#....
..#gygggggg#....
.#bbBBBBBBBB#...
#bbbbbbbbbbbB#..
#BBB########B#..
.##nnnnnnnn##...
..#nnFnnFnn#....
..#nnYnnYnn#....
...#nnnnnn#.....
....######......`,
  );
  base(
    24,
    29,
    `
...#...
..#T#..
.#Twt#.
.#ttb#.
#c#b#c#
.#cgc#.
..#g#..
..#c#..
..#m#..
..#m#..
..#m#..
..#m#..
..#m#..
...#...`,
  );
  base(22, 27 + step, `.###.\n#tbb#\n#Bgg#\n.###.`);
  stamp(23, 16 + dy, k === 2 ? "iw" : "Tw");
}
function mushroom(k, step, dy) {
  for (let j = 0; j < 2; j++)
    base(
      13 + 6 * j + (j ? -step : step) + (k === 2 ? (j ? 1 : -1) : 0),
      29 - Number(j === k >> 1) * dy,
      `.##.\n#xc#\n#om#\n####`,
    );
  base(
    16,
    27,
    `
.########.
#GeeeGGGG#
#GGeeGKeG#
.#KKGGKK#.
.#XffXXx#.
.########.`,
  );
  base(
    16,
    24 + dy,
    `
...############...
..#XXxxxxxxxxxx#..
.#m#XfXXXXXXXx#m#.
.##XfXXXXXXXxx##..
...#X##XXXX##x#...
...#X##XXXX##x#...
...#rrXXnnXXrr#...
....#xxXXXXxx#....
.....########.....`,
  );
  stamp(12, 24, "#GeeeGG#");
  base(
    16,
    18 + dy,
    `
.......####.......
.....##CffX##.....
....#CCXfffXE#....
...#rCCEXXXEER#...
..#CffCCEEEEEXx#..
.#CfffCEEEErrXXE#.
.#CXXCEErXxEEEEE#.
#REEEEEEXXXEERRRR#
#RREERRRERRRRRRRA#
.################.`,
  );
}
function knight(k, step, dy) {
  for (let j = 0; j < 2; j++)
    base(
      12 + 8 * j + (j ? -step : step),
      29 - Number(j === k >> 1) * dy,
      `.###.\n#ivu#\n#uhd#\n#####`,
    );
  base(
    16,
    27,
    `
.####.######.####.
#ivvv#ivvvvv#ivvv#
#vuvv#vuuvuv#uvuu#
#uuhh#vughhu#hhhd#
.####dvuccuhd####.
.#uhh#hhhhhh#uhh#.
..###mmmgmmmD###..
....##########....`,
  );
  base(
    17 + step + (k === 2 ? -1 : 0),
    14 + dy,
    `
..#####..
.#gYggg#.
#ggc##cg#
#cc#..#c#
#cg#...#.
.##......`,
  );
  base(
    16,
    23 + dy,
    `
....######....
..##iivvvu##..
.#iivvuvvuuu#.
.#vvuvvvuuhu#.
#vvuuugguuuhh#
#uuhhhhhhhhhh#
#hh########dd#
#nnEEnnnnEEnn#
#nnFFnnnnFFnn#
.#uuhhhhhhhh#.
.#vhuhuhuhhd#.
..#uhuhuhhd#..
...########...`,
  );
  base(
    24,
    29 - dy,
    `
..#####..
.#ivvvv#.
#ivugguu#
#vugYYgu#
#vuggggu#
#uhugghh#
.#hughhd#
..#hgh#..
...###...`,
  );
  base(
    6,
    29,
    `
..#..
.#i#.
#ivv#
#ivu#
#ivh#
#ivu#
#ivu#
#vvh#
#uhd#
#ggg#
.#m#.
.#c#.
..#..`,
  );
  base(7, 28 + step, `.###.\n#vuh#\n#uhh#\n.###.`);
}
function boss(k, step, dy) {
  const flame = [
    `
.....#.....
....#E#....
..#.##E#.#.
.#E#CECE#E#
.#CEYFYCEE#
.#CFYwYFCC#
..#FFFFFF#.
...######..`,
    `
......#....
.....#E#...
...##EC#...
.#.#ECF#.#.
#E#ECYF##E#
#ECCYwYFCE#
.#FFFYFFF#.
..#######..`,
    `
....#......
...#E#...#.
...#CE###E#
.#.#FCEEEC#
#E##FFCYCC#
#ECFYFwFCE#
.#FFFFYFF#.
..#######..`,
    `
...#.......
..#E#..#...
..#CE##E#..
.#ECFCCCE#.
#ECFYFYFCE#
#CCFYwYFCC#
.#FFFFFFF#.
..#######..`,
  ][k];
  for (let j = 0; j < 2; j++)
    base(
      10 + 12 * j,
      29 - Number(j === k >> 1) * dy,
      `
.######.
.#hhhhd#
#guuhhcg
#cggggc#
#hddddn#
########`,
      j === 1,
    );
  base(
    16,
    27,
    `
...######################...
..#EEEER############REEEE#..
.#ERRA##vhuuuuuuhhuu##ARRE#.
.#RAA#uuuuhhgggghhuuuu#AAR#.
#RRAA#hdddcgyYYygcdddh#AARR#
#RAA##hdddhcFYYFchdddh##AAR#
#AA#.##uhhhdcFFcdhhhu##.#AA#
#A#...#HuuuhhccHhuuuH#...#A#
##.....#cccccyyccccc#.....##
.......#mmmggyyggmmm#.......
......#hhhhhgggghhhhh#......
......##############........`.replaceAll("H", "h"),
  );
  for (let j = 0; j < 2; j++) {
    base(
      7 + 19 * j,
      27 - (j ? step : -step),
      `
...#######.
..#ivuuuhh#
.#vuuhhhhhd
#uhhhdddhhd
#gcccccccc#
#ggyyyyygc#
#dmmmmmmmD#
.#hhddddn#.
.#ccccccc#.
.#hdhhdhd#.
..#######..`,
      j === 1,
    );
  }
  base(16 + step, 7, flame);
  base(
    16,
    20 + dy,
    `
.......##########.......
.....##ivvyYYyvvv##.....
....#viuvvgYYguuuuu#....
.#.#vuuhhhgyyghhhhuu#.#.
#g#uuhhhddcggcddddhhu#g#
#g#hhhhdddcggcdddddhh#g#
#ygghhhhhhcyychhhhhggyg#
.#gygggggggYYgggggggyg#.
..#ccggggggYYggggggcc#..
...#nnnnnnnggnnnnnnn#...
...#nEFFFEnggnEFFFEn#...
...#hnYYYnhgghnYYYnH#...
...#ghnnnhhggHHnnnhg#...
....#guhhdhggHdhhug#....
.....#guhdhggHdhug#.....
......#gdhhggHhdg#......
.......##########.......`.replaceAll("H", "h"),
  );
}
canvas = blank(128, 288);
cellW = 32;
const drawings = [
  slime,
  bat,
  (...a) => bones(...a, false),
  (...a) => bones(...a, true),
  ghost,
  mage,
  mushroom,
  knight,
  boss,
];
drawings.forEach((draw, row) => {
  for (let k = 0; k < 4; k++) {
    x0 = k * 32;
    y0 = row * 32;
    draw(k, [0, 1, 0, -1][k], k % 2);
  }
});
write("enemies", canvas);

// Keep the standalone viewer in sync when updating the drawings.
const html = "sprites.html";
let preview = fs.readFileSync(html, "utf8");
for (const [name, file] of Object.entries({
  native: "hero-small",
  large: "hero",
  enemy: "enemies",
})) {
  const data = fs.readFileSync(file + ".png").toString("base64");
  preview = preview.replace(
    new RegExp(name + ':\\s*"[^"]*"'),
    name + ': "data:image/png;base64,' + data + '"',
  );
}
fs.writeFileSync(html, preview);
