import { Frost } from "./glacier.ts";
import type { Ctx } from "./pixels.ts";
const metal = {
  k: "160f25",
  a: "28203e",
  b: "45345e",
  c: "67518a",
  d: "9180c9",
  e: "c3b2f0",
  f: "f6e4ff",
  h: "432038",
  m: "773239",
  n: "b45232",
  o: "e98837",
  p: "ffbf4b",
  q: "ffea8f",
  w: "fff9db",
  r: "6b163b",
  s: "b01945",
  t: "ec3647",
  u: "ff7453",
  v: "ffb082",
  A: "242440",
  B: "374064",
  C: "50618c",
  D: "778bb0",
  E: "a5c4dc",
  F: "def5ff",
  i: "147e90",
  j: "4bdeda",
  l: "befffb",
};
const swing = [0, 1, 2, 1, 0, -1, -2, -1];
const bounce = [0, 1, 1, 0, 0, 1, 1, 0];
export function belfryElite(g: Ctx, k: number, f: number, act: number) {
  const s = new Frost();
  const at = (x: number, y: number, art: string, side = 1) =>
    s.stamp(x, y, art.trim().replaceAll("\n", "/"), side);
  // Joined segments, with the metallic edge on the lit side.
  function link(
    x: number,
    y: number,
    X: number,
    Y: number,
    colors: string,
    side = 1,
  ) {
    const count = Math.max(1, Math.abs(X - x), Math.abs(Y - y));
    for (let i = 0; i <= count; i++) {
      const u = Math.round(x + ((X - x) * i) / count),
        v = Math.round(y + ((Y - y) * i) / count);
      at(u, v, colors, side);
    }
  }
  const step = swing[f],
    rise = bounce[f],
    cast = act === 1,
    hit = act === 2;
  if (k === 6) {
    const y = hit ? 2 : cast ? -2 : -rise;
    // Four independent pairs. The hind pair folds behind the lacquered abdomen.
    for (const side of [-1, 1]) {
      const put = (x: number, v: number, art: string) =>
        at(side * x, v, art, side);
      for (let i = 0; i < 4; i++) {
        const phase = (f + 4 * ((i + (side === 1 ? 1 : 0)) % 2)) % 8;
        const reach = swing[phase],
          lift = [0, 0, 0, 0, 1, 2, 1, 0][phase];
        const x = [14, 20, 22, 16][i] + (hit ? 1 : 0),
          v = [-30, -25, -18, -12][i] + y - (cast && i === 3 ? 6 : 0);
        const toe = [19, 24, 23, 15][i] + reach;
        const bottom = [-16, -10, -4, 0][i] - lift - (cast && i === 3 ? 8 : 0);
        const knee = toe + (i === 2 ? 1 : -1);
        link(side * 5, -16 + y + i * 2, side * x, v, "aCBA", side);
        link(side * x, v, side * knee, bottom - 5, "aDCb", side);
        link(side * knee, bottom - 5, side * toe, bottom - 1, "aBA", side);
        put(toe, bottom - 2, "BA/A/a");
        put(x - 1, v - 1, ".pp/qwon/ponm/.mh");
        put(knee, bottom - 6, "npo/mnh");
      }
    }
    at(
      -11,
      -37 + y,
      `
.........pppp
......mopqwwqonm
....mopqtnmmntupon
...noputssrrsstuvpo
..mpvtsrrraarrsstupn
..outsrcbbaaaabcrsto
.nttsrcdbbaaaaabcrstn
.otrrcdbbaappaaabcrrto
.mrrcdbappqwwqppaabrrm
hrrcdbbantvvvutnaabbrsh
hrcdbbabmstuutsmbaabrrh
hbcbaaaabrtttsrbaaaabch
abcbbaaaabrsrrbaaaabcba
abcbaaaaabsttsbaaaabcba
.abbaaaabstuvusbbaabba
.abbbaabntuvvutnabbbba
..abbbampqwwwwqpmaaba
...acbaaamnnnnmaaaba
....abcbbbaaaabbbca
......aaabbbbbba
`,
    );
    const head = hit ? 1 : cast ? -3 : 0;
    at(
      -10,
      -20 + head,
      `
.......abbbbba
....abccdeeedcba
..abccddcccccddcba
.abddcbaaaonaabbcca
.acbbaakkmpnpmkkaaba
acbakkkkkkmkkkkkkkaba
abbkkppkkkkkkkppkkbba
abakkwwkttkkttkwwkkba
.aaakookvwkkwvkoekaa
.aabakkkuukkuukkabaa
..abcbakkkkkkkabcba
..nppmcbaaaaabcmppn
..mpqwhabbcbbahwqpm
...mFEAaabbbaaAEFm
....DFE..aaa..EFD
.....EF.......FE
......F.......F
`,
    );
    for (const side of [-1, 1]) {
      at(side * 8, -12 + head, "bo/anpo/.mop/.ba/.a", side);
      if (hit) at(side * 4, -14, "tuwt", side);
    }
  } else {
    const knight = k === 5;
    const y = cast ? 2 : hit ? 1 : -rise;
    // Cloak and separate boots behind the breastplate.
    for (let i = 0; i < 19; i++) {
      const len = 7 + Math.floor(i * 0.3),
        x = -len + Math.round((step * i) / 18) - (hit ? 3 : 0);
      at(
        x,
        -23 + y + i,
        (knight ? "rsutt" : "bcdcc") +
          (knight ? "s" : "b").repeat(len - 5) +
          (knight ? "r" : "a").repeat(len - 1),
      );
    }
    for (const side of [-1, 1]) {
      const offset = side * step,
        x = side * 5 + offset + (hit ? side * 2 : 0),
        floor = offset > 0 ? -2 : 0;
      link(side * 5 - 2, -13 + y, x - 2, floor - 3, "aDCBA");
      at(
        x - 3,
        floor - 6,
        "aDEDCa/aBCCAa/.BCBA/.ADECBA/.BCDDCCA/abBBBBAA/.aaaaaa",
      );
    }
    if (!knight) {
      // Embroidered chasuble and hood with a slit mask.
      at(
        -9,
        -22 + y,
        `
....mppppppppm
..bnomnnoooononb
.bcdnmbaomambmndb
acdcbaampoamaabcdca
adcbbaamoqomaabbcda
accbbaampwomaabbcca
.bcbbaamoqomaabbcb
.bcdcbamopomabcddba
.bcdcbbaonmabbcdcca
.acdccbamomabcddcba
.acdccbmopombcddcca
abcddcnopqponcddccba
abcddnoqpmpqondccbaa
acccnpmmbabmmpnccbaa
.mppmhba...abhmppmh
..mm...........mm
`,
      );
      at(
        -10,
        -32 + y,
        `
.......bbbbbbb
.....bcddedddcba
...abdedccbbbcddba
..abcdcbbaaaaabccca
.abdbbaaaakkkaaabcca
.abcaakkkkkkkkkkaaca
.bcaakkkljkkkljkkacba
.abbaakkijkkkijkkaaba
..abbaakkkkkkkkaabaa
...abbcnmmkkmmncbba
....aaonppnnppnoaa
.....mqpomppmnopm
.......mnoqqonm
.........mppm
`,
      );
      at(
        -12,
        -46 + y,
        `
..........npppn
.........nqwmnpm
.........pph.hom
..........mooom
........nppqqponm
......nopqwqqpponmm
.....noqwqpooonnoonm
....npqqponmnnmnnopom
....ppqponnmpommmnoop
...mpwqonmmopqonnmnonm
...oqwponmmpwqpnnmnoon
...pwqoonnmoqpomnmnoon
..mpqponmnmmppmmnnnnonm
..oppponnnnmoomnnnnnnoo
.moqpppppooonnooopppppon
npqwwwwqqpppppppqwwqqppon
omnnnnnnmooooooonnnnnnnom
.hhhmmmmhhhhhhhhmmmmmmhh
`,
      );
      for (const side of [-1, 1]) {
        const v = -16 + step * side + (cast ? -6 : hit ? 3 : 0),
          x = 19;
        link(side * 7, -18 + y, side * 15, v - 3, "acdbb", side);
        at(side * 12, v - 6, "..on/.pwqn/npqpon/mnomm/.ha", side);
        at(
          side * (x - 6),
          v - 6,
          ".....mpo/....nwqpm/...mqppnom/...pqpmnom/..opqpmnnnm/..pwpomnnom/..pqponnnno/.mqponnnoopm/.npqqpppppno/pqwqqppqqqqpo/mnnnmmmmnnnnm/.hhhhppphhhh/.....nqm/.....mom",
          side,
        );
      }
    } else {
      at(
        -10,
        -24 + y,
        `
...mpppppnnnnnnm
..npwwqponnnnppon
.aAnommmhaahmmmoaA
.BCDFEDCCBABCDEDCBA
.BCDDDDCFEEEDCCCCBA
.ABCCCDmnpponmBCCBA
..ABCCmoqwwqonmCBA
..ABBCnpwqqpponBBA
...ADCmoqljponmCBA
...ACCCmpqqpomCCBA
...ABCCBmnopmBCBA
....ACCCBmmBCCCA
...mpppooooopppom
...hnnnomppomnnnh
...aCDCBmnopmBCDa
..aDCCBAhmmhaABCDa
..ABBAAa....aAABBA
`,
      );
      // Crested great helm. The flutter is confined to the loose end.
      at(
        -19,
        -46 + y,
        `
......rrsstttttsr
....rstuuvvvvvuuttr
..rstuvvvuuttttttutr
.rttuutttssrrrrsttutr
rtuutssrrraa...rstutr
rtutssra........rsttr
tttsra...........rtsr
tsra..............rr
`,
      );
      at(-20, -40 + y + step, "..ttss/.tutss/rtutrs/ttssr/tssr/rsr/r");
      at(
        -10,
        -41 + y,
        `
........noppon
.......mpqwqoom
......amnoqponma
....aBCDEqwpCDECBa
...aCDEFDpwoBCCCCDa
..aCDEEDCoqoBCDCBBDa
.aBCDDCCBopoACCBBAACa
.ACDCBBBAonmABBBAAABa
.ABCBonppqwwppppppppon
.ABConqqponnpqwwqqqqpo
.BBCnmnhkkkkhmmmmmmmhm
.ABBhmkkkkkkkkkkkkkkka
.ABCBnkkjllljkkjllljka
..ABCoakkiiikkkkiiikka
..aBCponmmmmmnommmmnoa
...ABmopppppqpqppppom
....aBCAkBCkDEkCBkBA
.....aCBkBCkCDkCBkA
......aBAAAaBCaAAa
.......aaABBBBAaa
`,
      );
      for (const side of [-1, 1]) {
        at(
          side * 7,
          -24 + y,
          "...nommm/..pqqppon/.pqwwqppon/npqpnooopon/nopnnmnnnoo/mnmmBCCBmmm/.aBCDEDCBA/..aBCCCBA/...aABBA",
          side,
        );
      }
      at(
        -16,
        -16 + y,
        ".mppppon/mqwwqqpon/mommmmnno/ACDEDDCBa/ABDCDCBAa/aBCBCCBA/.aAABBA",
      );
      const hand = cast ? -20 : hit ? -14 : -15 + y;
      link(12, -17 + y, 16, hand, "BDEC");
      at(14, hand - 3, ".nppon/mqwwpom/nommnom/aDCBCCa/aBCBBA/.aAAa");
      const x = hit ? 24 : 21 + step,
        top = cast ? -32 : -27 + y;
      link(18, hand, 21, top, "mo");
      link(21, top, x, hand + 3, "no");
      for (let i = 0; i < 4; i++)
        at(21 + Math.round(((x - 21) * i) / 4), top + i * 3, "pq/mn");
      at(
        x - 5,
        hand + 1,
        "....npo/...nqwpn/..npqppon/.nponnnpon/mponcdcnoom/qoneffednop/opndefdcopo/.opncdcnpo/..opnmnpo/...moqom/....non/.....p",
      );
    }
  }
  s.paint(g, metal);
}
