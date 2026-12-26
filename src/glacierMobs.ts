import { type Ctx } from "./pixels.ts";
import { Frost } from "./glacier.ts";
// Neutral, gathering force, lunging. Ground contact stays at the origin.
export function glacierMob(
  g: Ctx,
  k: number,
  elite: boolean,
  f: number,
  act: number,
) {
  const s = new Frost(),
    put = s.stamp.bind(s);
  const step = [0, 1, 2, 1, 0, -1, -2, -1][f],
    flap = [0, 2, 3, 2, 0, -2, -3, -2][f],
    rise = [0, 1, 1, 0, 0, 1, 1, 0][f];
  const y = act === 1 ? 1 : act === 2 ? -2 : -rise,
    eye = act === 1 ? "s" : "w";
  const legs = (
    rear: number,
    front: number,
    h: number,
    fur: string,
    hoof: string,
  ) => {
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const x = (i < 0 ? rear : front) + j * (h >= 8 ? 3 : 2),
          stride = i * j * (h >= 8 ? Math.round(step * 1.5) : step);
        const bottom = -(stride > 0 ? 1 : 0);
        for (let a = 0; a < h; a++)
          put(
            x + Math.round((stride * a) / h),
            a - h + bottom,
            j === 1 ? fur : "abc",
          );
        put(x + stride - 1, bottom - 2, j === 1 ? hoof : "abbb/kaack");
      }
  };
  if (elite) giant(s, k, y, step, flap, eye, f, act);
  else
    switch (k) {
      case 0: {
        const hop = act ? y : -Math.max(0, flap);
        if (hop < 0) put(-12, hop - 4, "efff/deee/ced/de/e");
        put(-13, -9 + hop, "..ww/.wffw/wfffee/feeeed/.edcc");
        put(3 + step, hop - 5, "acde/abde/.cee/.effw");
        put(
          -9,
          hop - 11,
          "....fffffee/..wfweeefeed/.wffeedddeeed/ffeddbccdeeffd/feedcbbcceeffe/eedcbaabbdeeee/edcbaaaaabcddd/dcbabbbcccbba/.baaabbaba",
        );
        put(
          -10,
          hop - 9,
          ".wwfff/wfffeed/ffeedddc/feeddccc/eeddcccc/dccbbcc/.cbabbb/..acdeeeffw/....bcdeefe",
        );
        put(
          -4,
          hop - 24 + (act === 1 ? 3 : 0) + Math.round(step / 2),
          ".ww/wftw/fstw/etsfw/.estfw/..estfe/...etfe/....ede/.....dc",
        );
        put(
          4,
          hop - 25 + Math.abs(step),
          ".ww/wffw/wttf/fstf/ettf/estf/estf/etfd/efd/ed",
        );
        put(
          0,
          hop - 17,
          ".....w/..wwffeef/.wffeffffed/wffeeedeffed/feeeddddebed/eeddddek" +
            eye +
            "kdd/deffcdekrrkffts/effffedkkkwwws/.feettfffwkff/.defffffffee/..cdeeeeeed/..abccddcb/..arnnopqom/...mrompom/..srmaam/.rr",
        );
        break;
      }
      case 1: {
        const up = flap >= 0;
        for (const j of [-1, 1]) {
          const wing = up
            ? "...........e/.........efe/......eefdcu/....efdccbj/..eecbbaaj/.dcavxxvab/dbaxwzzxbc/cbvzwfzxbc/bavaxzvabc/abbbvbbcd/abcccddc"
            : "..cdeee/.dcbaace/cbvxxvaad/bvxwzzxvbe/avxzzzxvbc/abvxxvabbd/.abcdcbbad/..bdecabaj/....bdcaj/......cu";
          put(2 * j, -18 - flap, wing, j);
          put(
            2 * j,
            -11 - Math.round(flap / 2),
            "aaabbaa/avxccdda/bxzvaabe/avvabe..l/babdc/ccbd/dec/.e",
            j,
          );
          put(j, -21, "...l/..j/.u/u", j);
        }
        put(
          -3,
          -18,
          "..ll/.lffl/awkkwa/ajkkja/.bzxb/axwzxv/.vzxv/.bxxb/..vv/..ab/..j",
        );
        break;
      }
      case 2: {
        put(
          -17,
          -16 + Math.round(step / 2),
          "ww/fffw/efffw/eefeeed/.fefedddc/.edddcccb/..dccbcbaa/...cbbaaa/.....aaa",
        );
        legs(-8, 4, 6, "bde", "befw/ccde");
        put(
          -11,
          -12 + y,
          "...eefffeeeeed/.eefedddccdddeee/feeeddccccbedeeef/eeddccbbbaacdeffe/dccbbbaabbcddeffe/cbbbbaabdefffeee/bbbaaacdeffedcc/.baaabcddcba",
        );
        put(
          -2,
          -21 + y,
          "f.........e/efw....w.ef/fbef..feefdf/ebcefffeecae/dbadeeeedabe/.cbeedcdeecd/..bdddcbcdde/dffeecbbadde/effedcdeaakkff/.eeeffebk" +
            eye +
            "rfffkk/wfffeddbbkkwwwka/.ffeedeeeewwwff/ffeddfffffakkw/.eecdeefewkw/.dcdcefecb/..bdcdeca/..cabjba/...auj/....i",
        );
        break;
      }
      case 3: {
        const a = Math.round(step / 2);
        put(-15, -9 + a, "...ed/..def/.cdef/ebcde/edbcdde/.dccbeee/..bcbbc");
        put(
          -10,
          -10,
          "......fff/..effffeeef/.ffeeeeedfff/efeeddddeeffff/eddddcdeeeffffe/dcccceeeeffffeee/.bcdeeeeeeeeddc/..abcdddddccba/....abbbbbba",
        );
        put(
          -2,
          -17 + y,
          "....ffff/...fwwwffe/.ffwfeeeffe/.feeeedddeed/feeeddddeeed/feddddekkkddk/eeddddk" +
            eye +
            "akefk/defeebkkkffwk/.edtttewwwkkff/.eefeeffbffaff/.efecffeefafee/..cddeeeeeee/....bbcccc",
        );
        put(-3 + a, -7, ".ddde/eddddc/dccbbc/ccbbba/bba");
        put(6, -7 + y, "ff....ee/..fee/..e..f");
        break;
      }
      case 4: {
        for (const j of [-1, 1])
          put(
            j * 5 - 2,
            -5 + (j * step > 0 ? -1 : 0),
            "bccb/acda/acba/bdeed/abbba",
          );
        put(
          -10,
          -13 + y,
          "..rrrrr/.rsrrmmmaab/rrmmacddeedca/rmmbedcbbbcdee/mmabdcbaijubda/mabccbaujljuba/mabcbaaujiuab/mabbbbbauubbb/aacdeedcbccde/abbaabbbbbba",
        );
        put(
          -9,
          -24 + y,
          "..f/..ef......ee/..edf..efeef/...cdfffeeec/....fweeedce/...fceedcbade/..ecbeddbcabde/..cbbddccbbabc/..baapqqpoopom/..baaaaaaaaaaa/..dcakkjllkklj/..cdbakijjakiu/...cdbbaaaaaab/....bcddeecbb/.....bbbccc",
        );
        put(
          -12,
          -14 + y,
          "...ef/.efffee/efeddddc/dcccbbba/abbbbbba/.opqqpo/.bcccb/abdeec/abccba",
        );
        put(
          7 + Math.round(step / 2),
          -23 + y,
          "...l/..lj/..wji/.fwji/.ejju/..iu/.pqo/..h/..h/..h/..h/..h/.bccc/bdeed/abccc/.aab/..h/..h/..h/..h/..h/..o",
        );
        break;
      }
      case 5: {
        put(
          -14,
          -11 - flap,
          "....cc/..bcdcb/.abbbccb/abcbbaaa/bbaabbbc/..abacc/..bbba",
        );
        put(
          -10,
          -13,
          "...bcccba/.bccddccbba/abbbbbbbccbb/bbaabbcccbbba/abbbbbbaaabbba/aabbbaabccbaa/..abbbcbbba/...baaaamo/.....m.m",
        );
        put(
          0,
          -18,
          "....de/..cedddcb/.dccccccba/cbcbaaaabbb/abcbbak" +
            eye +
            "rka/bbaaaakrrkoppq/abbaaabkkmoooppo/ababbbbaaaamm..n/.bbaaaabc/..rrrsrr/..mrrmm",
        );
        put(
          -12,
          -17 - 2 * flap,
          flap > 0
            ? "cc/cdc/bcde/.bcde/.bccddb/..baccccb/cbabbbcccb/..baaaabccc/.bbabbbbbbba/...baaaaaab/..abbababa/.....aaab"
            : "...cccdddcb/..cddccbbbb/.dccbbbbaab/cbcbaabbaa/bbaabbaaab/baabbaaba/a.ab.aba/..a..aa",
        );
        break;
      }
      case 6: {
        const a = Math.round(flap / 2);
        put(-15, -14 + a, "ef/fee/.ejju/.djiuu/..uiuua/.ejiuu/.lju/ljj/ji");
        put(-8, -19 + a, "....f/..lej....j/.ljju..jju/ejjiu.jjiu/iiuuuuuuua");
        put(
          -10,
          -16 + a,
          "........lljjj/.....llljiiijj/...lljjiiuuuiijj/..ljijiiuaauuuiil/.ijijiuuakkkauuilj/juijuijuak" +
            eye +
            "pkajjjj/jiiuuuuuakookaffee/uuuiiuuuabkkakwwkw/.ubbuudddbbbaakakk/..abbbeefffeekwwfw/...aubcdeeeeffff/....uabccccdddcc/......abbbaaa",
        );
        put(-4, -10 + a, ".iijl/ijjli/jjiu/iu");
        break;
      }
      case 7: {
        legs(-9, 3, 7, "hgy", "gBBh/ahhh");
        put(
          -13,
          -16 + y,
          "...fff...ww/..fwwwwffwwfff/.ffweeffwwfeeef/fweeffeeffeeefff/feeefwwfeeeeeffe/eeffeeeeffeddded/edeeeeddeeedccdb/ddeedddccddcccbb/ccddcbbccbbbbba/.bbbbcbbaabbba/..aaaabbaa",
        );
        put(
          1,
          -16 + y,
          "...eefff/..effeeeef/.efeeccbbe/.dcbbbaacbc/.baaaaak" +
            eye +
            "ka/abcbbbakrkaa/.baaaaabbbba/.abbaacccabk/..abbbcbbbba/...aabbaaa/..ropqprr/...momo/....p",
        );
        put(
          -6,
          -20 + y,
          "....pppo/..pqqqppo/.pqwpopoon/pqponnmnop/qponmpqomn/qomopoonmn/pomopmmnon/ponnonnnom/npoommopm/.nopppon/..mnnnm",
        );
        break;
      }
    }
  s.paint(g);
}
function giant(
  s: Frost,
  k: number,
  y: number,
  step: number,
  flap: number,
  eye: string,
  frame: number,
  act: number,
) {
  winterStride(s, k, frame, act, y);
  const put = s.stamp.bind(s);
  if (k === 1) {
    // Back ridge and snow gathered on the guard hairs.
    put(
      -19,
      -40 + y,
      "............f/...........wfe/..........wfjed/.....e....fljed/....fe...fljied..f/....few..fljied.ef/...wfed..fljiedefed/.f.wfed.fljjiudfeed/.efwfeddfljjiudfeed...ef/.efffeddfliiucdeecdd.eed/..eeeddedduuccdecdccedcd/..cddeeeeddddeeeddcddccc",
    );
    put(
      -23,
      -29 + y,
      "............wwwwfffffff/........wwfffwwfffffeeeff/.....wffffeeeeeeffeddddeeef/...wwffeeeddceedddccccddddef/..ffeedccddccccbbccbbcbddccde/.fedddcbbcBccBycbbyBybBcccbeed/.edccbbyBWBByBBByByyyBBByyyBybc/dcbyBWWBBBBByyyByyyygyyByyByygh/byBWWBByyyyBgyyygyggygyyygygygh/yBBBByyyggyyggyggggyggygggygghh/yBByyygygghyggggghggghgghgyhghh/yByyyggyghghggghghghhghhhggghah/yyygyggghhhggghhhghhhhahhghhaah/yyggyghhhhhghghhhahhhhaahhhhaaa/ggggghhghhhhhahghahhaaaaahhaaa/gghghhhgghhhhaaahaaaahhaahaaaa/ghhhgghhghhhaahaaaaaaahaaaaaa/hahhghhhhaahhaahaaaaaaahaaaha/a.hhahhhaaahaaahaaaahaaaa.ha/...hah.haaaaha.aaah.aha...a/....a...ah..a...aa...a",
    );
    put(
      0,
      -32 + y,
      "......wffffff/....ffeeffffeef/...fedeeedddeeeef/..edddcbcccbcddee/.cbbccByBWWByyccbb/.gByBWWWWBBBBByyyg/.yBWWBBByyBByyyggg/yBBBBygyygByygghhh/yyByyggyggggghghgg/ggyyggyghhhgghhyBy/ghgygghhhhhaahyByy/hhggghhhhggghhgyyy/hahhhhyggkkkaghggg/.hhahgyhkk" +
        eye +
        "skahgyy/.ahhaghhakrrkhhgyy/..ahhhggahkahhhyyg/...ahhggggghhhhggg/....ahhhhhhhahhyyg/......ahhhhaahhggg",
    );
    put(
      -6,
      -26 + y,
      "....yByyy/..yBWWBByg/.yBWBBByyyg/Byyygggyyyg/yyyghhhgggg/yyghhmhhggg/ygggmnnmhgg/gghgmrrmhgh/ghhgmrmghhh/ghhhgmgghha/hhghhgghha/hahhhhhha/.ahhaaha/..aaaa",
    );
    put(
      5,
      -33 + y,
      "....q/...opo/..pqwpom/.pqopoqom/mpoujiuom/monjwliom/.moujiom/..monom/...mpm/....o",
    );
    put(
      13,
      -16 + y,
      "hgyByg/hgyygh/hgggyg/hgyByg/hyyggh.......hy/hgggyg......gyBg/hgyByg.....gyyyg/hgyyyg.....ggghg/hhgggyg...gyyygg/.hgyByyyggyByygh/.hhgyygggyyyggh/..ahggggggghhh/...aahhhhhha/.....aaaa",
    );
    const shift = Math.round(flap / 3);
    put(
      6,
      -19 + y + shift,
      "..................w/.................wf/................wwf/.hh.............wfe/hWWWh..........wwfe/hWwwwW........wwfed/.WwwwwwW....Wwwffed/.hWwwwwwwwwwwwffed/..heffwwwwwwfffed/...adeffffffffed/....abdeeeeeddb/......abcccbba/........aaa",
    );
  } else if (k === 6) {
    const tail =
      "w/ffw/efffw/.fweefw/.efeeeef/.deeeeffe/..deefwwWo/..ceedfWBon/..bcdeWBBoon/...bcdBoooonm/....abbnonnnm/......ammmmma";
    put(-14, -31 + step, tail.replaceAll("e", "z").replaceAll("d", "x"));
    put(-24, -24 - step, tail);
    put(
      -26,
      -12 + Math.round(step / 2),
      "effe...fwwwWWBBBo/.dfwwffwwWBBooooppn/.ceeffwwWBooppoooonn/..cdeeeWBoopoonnnnmm/...bcdWBooponnmmmmma/....bbyoonnnmmmmaa/......ammmmaaa",
    );
    put(
      -10,
      -21,
      "....nomma/...nooonma/..nnooonma/..ooonnmma/.ooonmmma/nonnmmmaa/nnnmmma/mmmaa",
    );
    put(-16, -17, "oomma/ooooma/nnonomma/mnnnoonnma/mnnnnonnoom/.mmmnnnnmm");
    put(
      -12,
      -17 + y,
      ".....BBpBpppBBBBB/..BBppqppppppBpBBoo/.BpppppppppBBoooooo/BppBBoooooooBoBoooBo/BBoooonoooononnoooon/oBoonnoonnoonononnnn/oonnmnonnnnnnnnmmmnn/onnmmmmmnnmmBBWWWWWo/nnmmamaammBWWWWffee/mnmmmaaabWffeeddcb/ammmaaaaabccbaaa",
    );
    put(
      0,
      -30 + y,
      "o...................o/Bo.................op/Bpo...............opB/Bonno.......w....onop/Bonmno.....Wp..Bppmnp/Bonnmno..WpppWppoamnB/BonnmmooppqppppBommno/.oonmBppqpppBppppBnoo/.onBpppBBppoooooBpoo/..BppppBooonoonooBoo/..Bpopoononwwfnnoopoo/.Booonnmmonffennmmoon/.oooohkkknoefenomkkno/ffBoomak" +
        eye +
        "rmefeem" +
        eye +
        "rkoff/.efWWBmkkkffwffkkmWfe/..efwwWWffffwwwWWwfee/.fffeewwwwwwkkkwwef/..deefffwwwfakkffed/...cdefeeeeeffeedc/..efdeefffffeddba/...cddeeeeedcba/....bcdeffeda/....amopqom/.....pujup/.....ujwju/......uju/.......u",
    );
  } else {
    put(
      -20,
      -24 + y,
      "....ffffeeffffeeefeee/..eefeeeeddeeeeeddddde/.fefeddccdddcddccbbccde/ffedccbbccbbccbbbbaabcde/fedcbbaebbebbbbcbbbacdee/edcbbdebdcbbccdeebbbcdfef/dcbbbabbbaabbcddcbbabcedd/cbbaaaaaaaabbbcccbbaabddc/bbaabbbbaaabbcccbbbaabbca/aaaabcbbbbbccccbbbaaaaba/..abcddcccdddcbaaaaabaa/..abbcccbbbbaa...aabba/....aaaaaa.........a",
    );
    put(
      0,
      -33 + y,
      "........eef/.......effff/......feffeee/.....feeddddee/.....edccbbced/....decbbaaabe/...edcbbaaaabc/..edcbbabbbbba/.eedcbbbcccbbba/.edcbbccdeecbb/feecbcefffdccba/edcbdeffeedcba/edcdeefeedccba/dcdeeffedccba/ccdeeedcccbb/bcdeedccabba/abceedcbbaa/..bcdcbba/...abcba/....aba",
    );
    put(
      13,
      -48 + y,
      "...........f/..e.......wf/..ef.....wfd/..ef....wfe/..efd...fe...w/..efed.ef....e/...defef....ee/.e..eee....efd/.ef.eed..efec/.efdefeeffed/..feeeeedcc/..deeeddcb/...eedcb/...edcb/..dcba/.dcba",
    );
    put(
      -9,
      -49 + y,
      "......w/..w...wf.....e/.wf...wfe....fe/.fe...efe....ffe...w/.fe...dee....efe...f/.efe..dee...eff...ef/..eff.defe..efe...ef/..defefffe..efe..efe/..cdefefffeeffeefee/....cdeeewffffeeed/.....ccddeeefeedc/........ccdeefd/...........deefd/............deefd/.............deefd/...............eee",
    );
    put(
      1,
      -36 + y,
      "ef...........ee/fee....wfffffee/efef.ewweeeeef/.defefeeddddef/..cdeeddddcbde/..cdddcbbbbcdee/...dcbaakkkbcde/...cbaabk" +
        eye +
        "rkbcde/...babbakjkbcdeee/...abbbaaaaadefffee/....bbbbaabcdeeeaakk/....abbbaabbccdebbkk/....aabbcaabcbcccca/.....abbccbaaaaaaa/......abccba/.......abbb/.......aab/........a",
    );
    put(
      6,
      -21 + y,
      "bbbbcdeeed/abbcdeeffe/abbdeeeffe/abbccdeeedc/bbbccdeedc/bbcccdeec/bbcedcedcb/bbcddcddc/abbdccdc/abbcbbc/.abcbab/.aab..a/..ab",
    );
    put(
      1,
      -24 + y,
      "o/oop/oppqpo/.moopqqpom/..mmooppqqpo/.....mmopom/......mjuim/.....ujllju/.....ujwjiu/......ujiu/.......u",
    );
  }
}

// Each leg has a planted heel, a swing phase and a separate upper joint.
// Paint the shadow side first. Near and far feet never trade lanes.
function winterStride(
  s: Frost,
  k: number,
  f: number,
  act: number,
  bob: number,
) {
  const mammoth = k === 1,
    fox = k === 6;
  const stride = [0, -1, -2, -1, 0, 1, 2, 1];
  const hop = [0, 0, 0, 0, 0, 1, 2, 1];
  for (const near of [false, true])
    for (const fore of [false, true]) {
      const phase = (f + (fore ? 0 : 4) + (near ? 0 : 2)) % 8;
      const hip = mammoth
        ? fore
          ? near
            ? 0
            : 8
          : near
            ? -18
            : -9
        : fox
          ? fore
            ? near
              ? 3
              : 10
            : near
              ? -11
              : -4
          : fore
            ? near
              ? 2
              : 10
            : near
              ? -14
              : -7;
      const reach =
        act === 1 ? (fore ? 1 : -1) : act === 2 ? (fore ? 2 : -2) : 0;
      const dx =
        (act === 1
          ? 0
          : Math.sign(stride[phase]) *
            Math.min(Math.abs(stride[phase]), act === 2 ? 2 : 1)) + reach;
      const base = near ? 0 : -1;
      const foot = base - (act === 1 ? 0 : hop[phase]);
      const ankle = hip + dx;
      const stamp = (x: number, y: number, rows: string) =>
        s.stamp(
          x,
          y,
          near
            ? rows
            : rows.replace(/[^.\/]/g, (c) =>
                "wfW".includes(c)
                  ? "d"
                  : "eBpy".includes(c)
                    ? "c"
                    : "dgoh".includes(c)
                      ? "b"
                      : "a",
              ),
        );
      if (mammoth) {
        for (let y = -16 + bob; y < foot - 2; y++) {
          const x = hip + Math.round(dx * Math.min(1, (y + 17 - bob) / 10));
          stamp(x - 3, y, y < foot - 6 ? "hhgyByg" : "hgyByyg");
        }
        stamp(ankle - 3, foot - 4, "hhgyByg/hggyygg/hmBBBBg/amWyyBg/.ahhhha");
      } else {
        const h = fox ? -11 : -17;
        const joint = hip + (fore ? 0 : -1) + Math.round(dx / 2);
        const bend = foot - (fox ? 4 : 6);
        for (let y = h + bob; y < foot - 1; y++) {
          const t = (y - h - bob) / (bend - h - bob);
          const x = Math.round(
            y < bend
              ? hip + (joint - hip) * t
              : joint + ((ankle - joint) * (y - bend)) / (foot - 1 - bend),
          );
          stamp(
            x - 1,
            y,
            fox ? (y < bend ? "mnBon" : "mno") : y < bend ? "abcdc" : "abc",
          );
        }
        stamp(
          ankle - 1,
          foot - 3,
          fox ? "mno/mWBB/aWeef/.aaa" : "abc/abea/abcca/.aaak",
        );
      }
    }
}
