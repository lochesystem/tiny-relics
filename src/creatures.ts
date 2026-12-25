import { paintBoar, boarRow } from "./boar.ts";
// Four poses per creature. Roots, feet, ears, wings and antlers use separate pixel rows.
const colors: Record<string, string> = {
  k: "#18152e",
  d: "#372344",
  p: "#674176",
  l: "#b375de",
  v: "#f2b4ff",
  b: "#733949",
  r: "#bf5545",
  o: "#fa8c45",
  y: "#ffd774",
  w: "#fff4d5",
  t: "#17525a",
  a: "#259a92",
  c: "#7df7d5",
  g: "#37623c",
  h: "#73a946",
  i: "#c6ec60",
  m: "#fe4973",
  f: "#fff3ae",
  u: "#5281b7",
  s: "#b5def7",
};
const bodies = [
  `......ii..h
...ihhhi.hh
....hhhggh
.......g
....ghhhhg
..ghiiihhhg
.ghihhhhhhhg
.ghhhkhhhkhh
.ghhhkhhhkhg
..ghhhyhhhg
...ggghggg
....bb..bb`,
  `..v.........v
...p.......p
.ll.p.....p.ll
.lvl.ppppp.lvl
.lllpssussppll
.pllpskskspplp
..pppsssssspp
...llputupll
..vlpptatpplv
..lp..tct..pl
......ata`,
  `....o.......o
....ro.....or
....rwooooowr
.o..rooyyooor
.oo.rookookor
.wwoorwkwwkwr
.wworowwwkww
..orrrbowwob
...roorrwoo
....rb...rb`,
  `..y.........y
..by.......yb
..boobbbbboob
..boyyyyyyyob
..bywwbywwwyb
..bwykkwkykwb
..bwykkwkkkwb
...bwwoyowwb
..rbbbojobbbb
.brbyyyyyyybrb
.byboowwwoobyb
..b.bbyyybb.b
.....o...o`.replace("j", "y"),
  `........c
.......ac
....c..aa.c
....accaaac
...acccccaa
..accwwcccaa
..accctcctca
..accctcctca
...acccccaa
...tacwcct
....taact
...at..a
..c`,
  `......mlm
...lpmmvmlpl
..lvpllmllpvl
..pllpppppllp
...plpyyyplp
..lmpykykypml
..pvpykykypvp
...llpyyypll
....plppplp
.hh..pglgp..hi
.gihh.ggg.hhig
..ghhhggghhhg
....ggghggg
.....b...b`,
  `...b...ih....b
.b.bb..hh...bb.b
.bbbbbghhggbbb.b
...bghiiihhggbb
..ghihiiihhhhg
..ghhhggghhhhg
...ggbbrrbbgg
...brcyrrycrb
.ghbrkkrrkkrbhg
.hgbrrrbbrrrbgh
.bbbrrbbbbrrbbb
.brbbrbrrbrbbrb
.bb.brrrrrrb.bb
....bbggggbb
....rb....rb`,
  "", // boar artwork is composed separately
  `....y...............y
.y..y...............y..y
.y..oy...c.....c...yo..y
.yy..oy..c.....c..yo..yy
..yyyyoy.a.....a.yoyyyy
.....yoyya.....ayyo y
...y...yoy.....yoy...y
...oyyyyyoy...yoyyyyyo
.....ooooyycccyyoooo
....ggaaatccwcctaaagg
..gchihaatcwfwctaa hicg
...tgghaatccwcctaahggt
......ttacaaaacatt
.....tatwwttttwwtat
....tattcwkttkwcttat
....taatkkattakktaat
...taacattcwwcttacaat
...tccatttwkkwtttacct
..tcatttatwwwattttact
..tat..taaccca at..tat
..at..tttaacaatt t..ta
.....tatttacatttat
....tatttttatttttat
....ctt.tta.att.ttc
.....at.ata.ata.ta
.....cy..ty.yt..yc
.....yy..yy.yy..yy`.replaceAll(" ", ""),
  `.............mm
..........mmmppl
.........mpplldpp
........mppdddppp.......ss
.......mpddddddppp....ssww
......mpddkkkkddppp..swp
.....mpdkkkkkkkkdpp.swp
.....mpdkkmmkkmmdppsw
......pdkkrmkkmrdpsw
......pddkkkkkkddpw
.....mpplddkkddlpdp
....mppllpppppllpdd
...mppldddmymddddpp
...mpdddddmmmdpdpp
..mpddddpdmmdpddp
..ppdddpddddpdppp
.ppdddpddddpdppdp
.ppddpdppdpdpp..p
.pdp..ppdp.pp
.p....pd....p
.....p`,
];
export function creatures() {
  const img = document.createElement("canvas");
  img.width = 128;
  img.height = 15 * 32;
  const c = img.getContext("2d")!;
  bodies.forEach((body, k) => {
    if (k === 7) {
      for (let frame = 0; frame < 4; frame++)
        for (let i = 0; i < 6; i++) {
          const row = boarRow(i >= 3, i % 3);
          paintBoar(c, frame * 32, row * 32, frame, i >= 3, i % 3);
        }
      return;
    }
    const lines = body.split("\n"),
      width = Math.max(...lines.map((s) => s.length));
    for (let frame = 0; frame < 4; frame++) {
      const beat = [0, 1, 0, -1][frame],
        pixels: [number, number, string][] = [];
      lines.forEach((row, j) =>
        [...row].forEach((ch, i) => {
          if (!colors[ch]) return;
          const foot = j === lines.length - 1,
            flying = [1, 3, 4, 9].includes(k);
          let x = i - Math.floor(width / 2),
            y = j - lines.length;
          if (flying) y += beat - 2;
          if ((k === 1 || k === 3) && Math.abs(x) > 4) y += beat * 2;
          if (k === 4 && j < 4) x += beat;
          if (k === 9 && j > 13) x += beat;
          if (!flying && !foot && beat === 1) y++;
          if (foot && !flying && beat * x > 0) y--;
          if (k === 8 && j < 8 && beat === -1) x++;
          pixels.push([frame * 32 + 16 + x, k * 32 + 30 + y, colors[ch]]);
        }),
      );
      c.fillStyle = colors.k;
      for (const [x, y] of pixels) {
        c.fillRect(x - 1, y, 3, 1);
        c.fillRect(x, y - 1, 1, 3);
      }
      for (const [x, y, color] of pixels) {
        c.fillStyle = color;
        c.fillRect(x, y, 1, 1);
      }
    }
  });
  return img;
}
