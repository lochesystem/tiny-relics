import { artCache } from "./recovery.ts";
import { surface, type Ctx } from "./pixels.ts";
const { round: R, sin, cos } = Math;
const ice: Record<string, string> = {
  k: "17132e",
  a: "2c2451",
  b: "42417a",
  c: "546db0",
  d: "74a7d9",
  e: "ade1fa",
  f: "def9ff",
  w: "fffcf1",
  u: "115178",
  i: "1299ac",
  j: "2ce7d5",
  l: "affff2",
  m: "5d283e",
  n: "a3493e",
  o: "ee853e",
  p: "ffcb58",
  q: "fff0a0",
  r: "a02452",
  s: "ff5370",
  t: "ffa898",
  v: "6d428e",
  x: "b569d4",
  z: "f8b6ff",
  h: "56344b",
  g: "885066",
  y: "c37a69",
  B: "eea979",
  W: "ffe0b6",
};
const polar = {
  ...ice,
  N: ice.n,
  O: ice.o,
  P: ice.p,
  Q: ice.q,
  b: "49317e",
  c: "8054bd",
  d: "b883e6",
  e: "ebbafb",
  f: "ffecfa",
  n: "16549b",
  o: "0eadbb",
  p: "3bfbe3",
  q: "caffe9",
};
// Each stamp has a local pivot. Keep the contour on the outside of the assembled sprite.
export class Frost {
  cells = new Map<number, string>();
  stamp(x: number, y: number, rows: string, side = 1) {
    rows.split("/").forEach((row, j) => {
      for (let i = 0; i < row.length; i++)
        if (row[i] !== ".")
          this.cells.set((y + j) * 256 + x + i * side, row[i]);
    });
  }
  paint(g: Ctx, palette: Record<string, string> = ice) {
    const pixel = (key: number, ch: string) => {
      const y = Math.floor((key + 128) / 256);
      g.fillStyle = "#" + palette[ch];
      g.fillRect(key - y * 256, y, 1, 1);
    };
    for (const [n, ch] of this.cells) {
      for (const delta of [-256, 256, -1, 1])
        if (!this.cells.has(n + delta)) pixel(n + delta, "k");
      pixel(n, ch);
    }
  }
}
const face = [
  "....................w",
  "..................wwf",
  "...............wwwwe",
  "...........wwwwffed",
  "........wwwwfffedc..f",
  "......wwwffffeedbaff",
  "..wwwwfffeedddbaaff",
  "effffeeedcbaaaaafed",
  "dfedcbaakkkkkkabfe",
  "cdbakkkkoppqqkkbfe",
  "bakkopkkkwwqpokbec",
  "akkopqkkkwkopokbef",
  "akknpqkkkkkppokbeff",
  "akknopkkkkqppnkbed",
  "bakknooppqqonakce",
  "dcbakkmnooomkaceef",
  "eedcbakkkkkabceef",
  "ffeedcbaaabcdfee",
  "deffeedccdeffwwe",
  "bdeffffffffwwed",
  "abdeffwwwwffdc",
  "..abcdeffedc",
  "....abceec",
].join("/");
const mantle = [
  "eeeeeeeeedd",
  "ffffffffeeedc",
  "wwffffffffffeda",
  "ffwwweeffwwffedb",
  "deffeeedceefffeec",
  "cdeffdcbadeffeedb",
  "edddeebcdfwffedca",
  "ffeeddeffwfeedbba",
  "fwwffffffeecbeeec",
  "effffeedddcaceedb",
  "deffedcbedcdeedba",
  "cdeedbabdeeeedcb",
  "bcddcbceffedbcd",
  "ecccdeeffedabc",
  "feeeeffeecbbc",
  "ffeffeedcbab",
  "ceeeedbcbbb",
  "bcdddcabcc",
  "aabbcbabc",
  "..aaabb",
].join("/");
const eyeClosed =
  "baaaaaaaaaaab/baabbcccccbab/bbaabbbbbbaac/cbbaaaaaaabce/dccbbbbbccde/feeddccdeeff";
const atlas = artCache<string>();
export function iria(
  g: Ctx,
  t: number,
  phase: number,
  wind: number,
  hit: number,
  open: boolean,
  bank = 0,
) {
  const magic = phase > 1,
    beat = R(sin(t * 5) * 5),
    raise = R(wind * 6),
    strike = R(hit * 8);
  const arc = open ? 22 : beat * 3 - raise * 2 + strike * 3 - (magic ? 6 : 0);
  const bob = (open ? 8 : 0) + R(beat * 0.65 - raise * 0.7 + strike * 0.6);
  const dive = R(strike * 0.8),
    key = [magic, R(bank * 2), arc, dive, open, raise > 2].join();
  let frame = atlas.get(key);
  if (!frame) {
    const p = surface(150, 160);
    p.translate(75, 100);
    const s = new Frost();
    for (const side of [-1, 1]) {
      const put = (x: number, y: number, rows: string) =>
        s.stamp(side * x, y, rows, side);
      // Flight feathers bend towards the tips. Fan the primaries apart on the upstroke.
      function plume(
        root: number,
        y: number,
        tip: number,
        end: number,
        thick: number,
        layer: number,
      ) {
        const start = root * side;
        let last = 0;
        for (let i = 0; i <= tip - root; i++) {
          const a = i / (tip - root),
            x = root + i;
          const top = R(
            y +
              (end - y) * a -
              3 * sin(Math.PI * a) +
              (arc + side * R(bank * 2) * 6) * (x / 66) ** 1.55,
          );
          const width = Math.max(1, R(thick * (1 - a ** 3)));
          let col =
            layer === 0
              ? "deedccbabak"
              : layer === 1
                ? "fffeedcbak"
                : "wwffedcbak";
          if (layer === 0 && a > 0.49 && a < 0.62) col = "ccbaaaabakk";
          if (a > 0.72)
            col = magic && layer < 2 ? "wljjiubakkk" : "wffedcbakkk";
          if (layer === 2 && a > 0.38 && a < 0.55) col = "eedcbabakk";
          for (let j = 0; j < width; j++)
            s.cells.set(
              (top + j) * 256 + start + side * i,
              col[Math.floor((j * col.length) / width)],
            );
          if (i && Math.abs(last - top) > 1)
            for (let z = Math.min(last, top) + 1; z < Math.max(last, top); z++)
              s.cells.set(z * 256 + side * x, "c");
          last = top;
        }
      }
      for (const [i, end] of [15, 11, 6, 0, -7, -15, -24, -34].entries())
        plume(8, -1 - i * 2, [26, 34, 41, 48, 54, 59, 63, 66][i], end, 12, 0);
      for (let i = 0; i < 6; i++)
        plume(8, -4 - i * 3, 24 + i * 5, 7 - i * 6, 10, 1);
      for (let i = 0; i < 4; i++)
        plume(8, -9 - i * 3, 21 + i * 5, -2 - i * 6, 9, 2);
      const shoulder = R((arc + side * R(bank * 2) * 6) * 0.16);
      put(
        11,
        -19 + shoulder,
        ".....aaammm/..aamoppqqpom/.ampqwwqpoomma/ampqponmaabbbba/mpqomabccdeedcba/ponabcdffwffeedba/omabdeffedcbccbaa/mabceefebaamoomma/abcefeebampqqpoom/aceffecaopoommaam/adefdcbmooma...mn/adeecbamoma....mpm/bddcba.mna.....mqm/cccba..mpm......m/baa....mqm/........m",
      );
      put(17, -6 + shoulder, "..m/.mpm/mqwm/mppom/monm/.mm/.a/.d");
      put(20, -16 + shoulder, "..m/.mom/mpqpm/moqom/.mnm/..m");
      // Tail, leggings and hooked toes
      put(
        0,
        8,
        "aaaabbbccca/ccbcccdeeedba/eeddddefffecba/ffedcdefeeedcbba/eeedbcddccddeedca/cccbaabbbaabceefeda/bbbaabcbcbbaabdeffec/cccbadeeecbbaabcdeef/dedcbefffdcba..abcd/eeedbdeefedcb/ffeeccdeeeedba/wwfedbcdddeeeed/fffedcba..abcc/efeeedcb/.deeedc/..cddc",
      );
      put(0, -9, mantle);
      put(
        6,
        5 + dive,
        "..abbbbbba/.accdeeedba/abdeffeeddba/bdeefffddcca/adeeeddeedba/.bcdaabddba/..amnomma/.mopqqppom/mopmmmoopom/mpmaoqmapom/mpkamomampm/omkammkammk/akak.kk.akb/kb.k..k..kb/k..k..k..k",
      );
      put(
        0,
        -13,
        "aaaaaa..amm/ccccbaamopom/eedcbamopqom/eedbamopqom/dcbamopqom/cbamopqom/bamopqom/amopqom/mopqom/opqom/pqom/qom/om/m",
      );
      if (magic)
        put(
          10,
          -46,
          "...........l/..........lj/.........ljj/........ljji/......lljji/.....ljjiiu/...lljjiiu..j/..ljjiiuu.ll/lljjiiuullj/jiuuuuuiji/uuuuuuiiu",
        );
      const hy = -37 + (open ? 5 : raise > 2 ? 2 : 0);
      put(0, hy, face);
      if (open)
        put(
          1,
          hy + 9,
          eyeClosed
            .split("/")
            .map((r) => r + "ab")
            .join("/") + "/babbbbaaaabbace",
        );
      put(
        0,
        hy - 4,
        "......o/p....mpm/po..mpom/qpomqom/oqppoma/monmma/caabcc/dcdeff/eeffed/ffdcb/edcb/daab/baa",
      );
    }
    s.stamp(
      -4,
      -13,
      "....m/...mpm/..mpwpm/.mpmumom/mpmuijumm/momuwwium/.mmuljiu/..aujiu/...uiu/...aua/....a",
    );
    const fy = -37 + (open ? 5 : raise > 2 ? 2 : 0);
    s.stamp(-3, fy + 12, "..aka/.amoma/ampqpma/.mpqom/.moomn/..mom/...m");
    s.stamp(
      -4,
      fy - 9,
      "....q/...mpm/...mqm/..mpwpm/..mojom/.mpujupm/mpulwjuom/moujjiuma/.mouiuom/..mpuom/...mpm/....m",
    );
    if (magic)
      for (const [n, ch] of s.cells) {
        const y = Math.floor((n + 128) / 256);
        if (
          "nopq".includes(ch) &&
          (y >= -14 || y <= -31 || Math.abs(n - y * 256) > 16)
        )
          s.cells.set(n, ch.toUpperCase());
      }
    s.paint(p, magic ? polar : ice);
    frame = p.canvas;
    if (atlas.size >= 96) atlas.delete(atlas.keys().next().value!);
    atlas.set(key, frame);
  }
  g.drawImage(frame, -75, bob - 100);
}
