import { artCache } from "./recovery.ts";
import { contact, stamp } from "./talentArt";
import { body } from "./heroBodies";
// 24 × 32 native cells. Paint into cached sheets, never rescale individual parts.
const palette: Record<string, string> = {
  k: "#1a1129",
  s: "#362744",
  d: "#393963",
  b: "#566596",
  l: "#8aa8d4",
  a: "#c6e8fc",
  w: "#fffce7",
  y: "#ffe987",
  g: "#f7ad48",
  o: "#ac5440",
  n: "#623044",
  r: "#aa2444",
  v: "#ee4450",
  p: "#ff9769",
  t: "#47fff1",
  u: "#2082a3",
  f: "#f29967",
  h: "#ffdb9f",
  e: "#ad6046",
};
type Ink = (x: number, y: number, rows: string) => void;
const shield = `...kkk...
.kkwyggkk
kwwgggook
kygbdbdgk
kglladdok
kgdlyddok
kgddgddok
.kybddok.
.kgybok..
..kgok...
...kk....`;
function knight(
  draw: Ink,
  dir: number,
  f: number,
  bob: number,
  swing: number,
  alt: boolean,
  lowered = false,
  released = 0,
) {
  const side = dir === 2,
    back = dir === 1;
  const y = 6 + bob;
  draw(
    4,
    y + 10,
    `..kkkkkkkkkkkk..
.kllbdkkddbbbdk.
kalbdbyggyblabdk
kbbdkdllllbdbbdk
.kkdkbabbddkddk.
.kldkgggyggkblk.
.kbdknnognnkbdk.
..kkbvdddvbkkk..
....krdkkdrk....
....kkk..kkk....`,
  );
  draw(
    side ? 1 : 3,
    y - 5 + (f >= 4 ? 1 : 0),
    `....kkkkkk..
..kkppppvvk.
.kppvvvvrvrk
kpvvrrrkkvrk
kvrrkkk.krrk
krkk....kggk
kk......kkkk`,
  );
  draw(
    4,
    y,
    back
      ? `.....kkkkkk....
...kkaalabbkk..
..kallllblbbdk.
.kalllblblbbbdk
.kllbbblbbdbddk
kblbbddbdddbddk
kbdbbdddddddddk
kdbdddddddddssk
.kddsssssssssk.
.kssnngggnnnsk.
..krrvvvvvrrk..
...krrrrrrrk...
....kkkkkkk....`
      : side
        ? `.....kkkkkkk....
...kkaawwaalkk..
..kalalllaabbk..
.kalllllllabbdk.
.kllbbbbllygggkk
kbbbbbbbygokkkkk
kbblbbdgokkkttkk
kbwaybdgkkkktkkk
kblgbbbgdbblllak
.kdbbddkblakbkak
..kddssskblkblbk
...kkrrrkdldbldk
.....kkk.kkkkkk.`
        : `.....kkkkkk.....
...kkaawywalkk..
..kalllagalbbdk.
.kallllayalbbbdk
.kllbllayalblbdk
kblbyyggyggyybbk
kbbgkkkkkkkkogdk
klbktwkkkkwtkkbk
kgbkktkllktkkbgk
kdbkkblwwlbkkbdk
.kddblkaaklbddk.
..kkbdkllkdbkk..
....kkkbbkkk....
.......kk.......`,
  );
  if (alt)
    draw(
      2,
      y + 2,
      "y.................y\ngy...............yg\n.ggy...........ygg.\n..kg...........gk..",
    );
  if (released) {
    const brace = released === 2,
      out = released === 3;
    const glove = brace
      ? `...kkk...
..kalak..
.kalbbdk.
kggygobdk
kllbbdddk
kabdkdkdk
.kbdbbdk.
..kkkkk..`
      : out
        ? `...kkkk..
..kylabk.
kkgllbbdk
kalbkkdkk
kbbkbbdk.
kdkkdkdk.
.kk.kkk..`
        : `..kkk..
.kalabk
kalbbdk
klbbbdk
.kdkdk.
.kygok.
..kkk..`;
    draw(
      side ? 15 : back ? 14 : 1,
      y + (brace ? 11 : out ? 10 : 12) + swing,
      glove,
    );
    return;
  }
  if (!back)
    draw(
      side ? 15 : 1,
      y + 11 + swing + (lowered ? 2 : 0),
      lowered ? shield.replace(/[wy]/g, "l") : shield,
    );
  else
    draw(
      14,
      y + 11 + swing + (lowered ? 2 : 0),
      lowered ? shield.replace(/[wy]/g, "l") : shield,
    );
}
import { hero as baseHero } from "./actorImages";
const sheets = artCache<string>();
export function sheet(id: number, alt = false, lowered = false, released = 0) {
  const key = id + "-" + alt + "-" + lowered + "-" + released;
  const existing = sheets.get(key);
  if (existing) return existing;
  const c = document.createElement("canvas");
  c.width = 192;
  c.height = 128;
  const g = c.getContext("2d")!;
  for (let row = 0; row < 4; row++)
    for (let f = 0; f < 8; f++) {
      const dir = row === 3 ? 0 : row;
      const bob = row === 3 ? (f > 3 ? 1 : 0) : [0, 0, 1, 0, 0, 0, 1, 0][f];
      const swing = row === 3 ? 0 : [-1, -1, 0, 1, 1, 1, 0, -1][f];
      const dyes = [
        "",
        "blads",
        "fd9ffc a066ed 6031a0 3e215e",
        "b7fa85 49b787 1e725f 173e46",
        "ffefa4 ffad43 c75a2e 783136",
        "ffac75 aa273f 6a2044 331932",
        "96ffff 36b3b9 206481 173352",
      ];
      const colors = { ...palette };
      if (id > 1) {
        const ramp = (
          alt
            ? [
                "",
                "",
                "9cffff 529deb 4747a0 1d2857",
                "ffe18b ff8c45 b94231 671b39",
                "edff96 a0da50 549243 245540",
                "faa3ff 944df7 65298b 281737",
                "ffe5b2 f68674 94436d 4e2149",
              ]
            : dyes
        )[id];
        ramp.split(" ").forEach((v, i) => (colors["icmj"[i]] = "#" + v));
      } else if (alt)
        Object.assign(colors, {
          l: "#ffbb56",
          b: "#ba653c",
          a: "#fff9ab",
          v: "#71ffdf",
          r: "#17638b",
        });
      const draw: Ink = (x, y, rows) =>
        rows.split("\n").forEach((line, j) =>
          [...line].forEach((p, i) => {
            if (p === ".") return;
            if (i + x < 0 || i + x >= 24 || j + y < 0 || j + y >= 32)
              throw Error(
                "hero outside atlas " + [id, row, f, p, x + i, y + j],
              );
            if (!colors[p]) throw Error(p);
            g.fillStyle = colors[p];
            g.fillRect(24 * f + x + i, 32 * row + y + j, 1, 1);
          }),
        );
      if (id === 1)
        for (const sign of [-1, 1]) {
          const stride = row === 3 ? 0 : sign * [0, 1, 2, 1, 0, -1, -2, -1][f];
          draw(
            9 + sign * 3 + (dir === 2 ? stride : 0),
            24 - Math.max(0, stride),
            id !== 1
              ? `kmmmk
kccck
kjnjk
koonk
knnnk
kkkkk`
              : `kbbbk
kllbk
kdddk
kbbbk
klddk
kkkkk`,
          );
        }
      if (!id) {
        g.drawImage(
          baseHero,
          24 * f,
          32 * row,
          24,
          32,
          24 * f,
          32 * row,
          24,
          32,
        );
        draw(
          5,
          3 + bob,
          "g......y......g\nyg....ywy....gy\nogggggyaggggggo\n.kgooottooogok.\n..kkkkkkkkkkk..",
        );
      } else if (id === 1)
        knight(draw, dir, f, bob, swing, alt, lowered, released);
      else body(draw, id, row, f, alt, id === 5 && released === 1);
    }
  if (!id) {
    const fabric = g.getImageData(0, 0, 192, 128),
      p = fabric.data;
    const cloth: Record<number, number> = {
      0xa23649: 0x145d83,
      0xe84b4b: 0x1cc5bc,
      0xff8556: 0x92ffe9,
      0x479fee: 0xecbb50,
      0x3368bd: 0x975140,
      0x304485: 0x51253b,
    };
    for (let j = 0; j < p.length; j += 4) {
      const next = cloth[(p[j] << 16) | (p[j + 1] << 8) | p[j + 2]];
      if (next) {
        p[j] = next >> 16;
        p[j + 1] = (next >> 8) & 255;
        p[j + 2] = next & 255;
      }
    }
    g.putImageData(fabric, 0, 0);
  }
  sheets.set(key, c);
  return c;
}
import type { Run } from "./run.ts";
const emblems = [
  ".w./ywy/.w.", // Estrela
  ".w.w./.gyg./..g..", // Insígnia do escudo
  ".a../aa.w/baa./.ab.", // Lua
  "..yy/.ygo/yg../o...", // Folha
  ".t.t./twwwt/.uuu.", // Slime
  "..p../.pvv./vwrvr/.rrr.", // Gota
  ".ggg./gkwkg/.ooo./..y..", // Sino
];
export function signals(g: CanvasRenderingContext2D, r: Run) {
  const h = r.talent,
    t = r.time;
  const ink = (x: number, y: number, rows: string) => {
    rows.split("/").forEach((line, j) =>
      [...line].forEach((p, i) => {
        if (p !== ".") {
          g.fillStyle = palette[p];
          g.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1);
        }
      }),
    );
  };
  const x = r.p.x,
    y = r.p.y - 9;
  if (r.save.seals[h.id] & 2 && r.save.particles) {
    const u = (t * 1.35) % 1;
    ink(
      x - 11 + Math.round(4 * Math.sin(t * 7)),
      y - 6 - u * 17,
      u < 0.6 ? emblems[h.id] : u < 0.82 ? ".w./ywy/.w." : "a",
    );
  }
  if (!h.id) return;
  if (h.id === 2 && !h.seal && h.ready < t)
    for (let j = 0; j < h.charge; j++)
      ink(x - 10 + j * 4, y - 20, ".a./twt/.a.");
  if (h.id === 3 && h.charge >= 120)
    ink(x - 7, y - 24, ".........ty/.......tyg/.....tygg/..ttwwgy/..tygg/..yy");
  if (h.id === 4 && !r.colo?.cast && h.charge > 0 && h.charge < 5) {
    for (let j = 0; j < h.charge; j++)
      ink(r.slime.x - 8 + j * 4, r.slime.y - 19, ".t./twt/.u.");
  }
  if (h.id === 5 && r.hp < r.max * 0.5)
    ink(x + 6, y - 7, "..v./.vp./.pwv/vwhp/.pv./.v..");
  contact(g, r);
  if (h.id === 1 && !r.reaper) {
    g.save();
    g.translate(Math.round(x + h.dx * 14), Math.round(y + h.dy * 13));
    g.rotate(Math.atan2(h.dy, h.dx));
    if (t >= h.ready)
      ink(
        -1,
        -6,
        "gy/.yw/..yw/...ya/...gw/...gy/...gw/...gy/...gw/...ya/..yw/.yw/gy",
      );
    g.restore();
  }
  if (h.echo) {
    const q = h.echo,
      age = t - q.at;
    g.save();
    g.translate(Math.round(q.x), Math.round(q.y - 8));
    g.globalAlpha = age < 0 ? 0.54 : 0.7 * (1 - age / 0.3);
    g.drawImage(
      sheet(6, !!r.save.suits[6]),
      24 * (Math.floor(t * 8) % 8),
      96,
      24,
      32,
      -12,
      -22,
      24,
      32,
    );
    g.globalAlpha = 1;
    if (age < 0) stamp(g, 14, (age + 0.65) * 18, 0, -26);
    else stamp(g, 6, age * 40, 0, 0, q.angle);
    g.restore();
  }
}
