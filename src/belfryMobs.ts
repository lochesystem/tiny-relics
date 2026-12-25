import type { Ctx } from "./pixels.ts";
// Individual colour clusters on an integer grid. Every moving part has its own pivot.
const palette: Record<string, string> = {
  k: "170f29",
  a: "2d1d40",
  b: "493059",
  c: "70517e",
  d: "a782a7",
  e: "edccd2",
  f: "552135",
  g: "972e43",
  h: "db4946",
  i: "ff8552",
  j: "ffbf69",
  l: "fff2b3",
  m: "613540",
  n: "905247",
  o: "c78050",
  p: "efaf63",
  q: "4d3651",
  r: "835566",
  s: "bd8684",
  t: "f6bfb0",
  u: "503783",
  v: "8252bf",
  w: "bc83ee",
  x: "ff7991",
  y: "ffdf82",
  z: "fffaf0",
  A: "243256",
  B: "3e507a",
  C: "637da7",
  D: "93b6cc",
  E: "d3eeef",
  F: "187083",
  G: "39c6b9",
  H: "99ffdc",
};
const tile = (s: string) => s.trim().split("/");
type Stamp = string[];
const wings = [
  tile(
    "...........pj/.........opi/.......opihg/......ojihgg/....nojihghh/..mnpohhghhh/.mopnhiighhg/poongiiighgg/nnmgihhggff./mmghhhgf..f./fggghggf/fffgff.f/...ff",
  ),
  tile(
    "............ojp/.........oppoh/.......opoiihh/.....opoiihhgh/..noppohihhggh/.onnohihhhhghh/poomhiihhggghg/mngihhhggf..fg/fgihhggff....g/fghggf..f/ffgf....f/...f",
  ),
  tile(
    ".........j/......noppop/..nopppohiiono/opoonnhiihghhno/nmngiiihhghhhgg/mghihhhhgggffggg/fghhhggffgf...fg/fgggf....f.....g/ff..f....f",
  ),
  tile(
    "...ppp/.oponjpo/nomiihhpo/mhiiihhhno/ghhhgihhhno/fghggghhhgn/fgf.fghhhfgm/ff...fggf..f/......ff...f/......f",
  ),
  tile(
    ".oppo/onhijp/mghihpo/fgihhno/fhghihno/fgfghhgn/f.fghhggn/...fgfgfg/...ff..fg/...f....f/........f",
  ),
];
const bat = tile(
  "p.........p/oo.......oo/nhn.....nhn/mxobccdboxm/mgcdcccccgm/.mbbcccbbm./.bbkkbkkbb./.akzykzykka./.akiykiyka./abcagxgacba/.aekkkkkea./..azhhkhza../...zbgbz.../....aba..../...nojon.../....mym....",
);
const rat = tile(
  "..........rrr/.........sdddr..rm/........sdxxgsrrsr/..rrssrrsrxhgrcbb/.rsddssrrsgrccbbr/.sdssrrrqrrcckkbrr/rssrrrrqopbcckzkrrs/rrrqqrroqobbbkkbbrrs/rrqqbbbyknbrsstttttx/qbbrbbbpokqsttttttm/qbbqbbqnymmrsteezk/.qqaaqqknpqqqqqqk/..qq....km",
);
const tails = [
  tile("..rx/.xs/...s....qr/..sr...rs/..rxrrrs/...rxxr"),
  tile(".rxs/rx..s/s.......r/r......rs/.sr...sr/..xrrxr/...rrr"),
  tile(".......rr/.......s/.rr...sr/xssr.rx/s..rsx/r...r"),
  tile(".......rs/......sr/....rxr/...rx/..sr/.xr/sr"),
];
const robe = tile(
  "......ooojj/....ooplllpno/...npyzzlllypo/..npyllyylpljp/..ojlpyyyyoplp/.moypkkaakknypo/.nypkaakkakknpo/.oymkaykkaykkyo/.pyakajkkajkapn/npokaakkkkaakpn/mookbbaaaabbkop/.mvkuvojpjovukm/.bukwwvonoowvk/.ubkvcuvyuvvbk/.uakubuvpnvukk/ubaukbuvooubav/ubabubvubnvuabu/uuvububvkpuvbuuv/bvuwbavbkmubauvub/.ubaaubk.kbuauub",
);
const flames = [
  tile("...h/..hh/.hihh/.ijjh/hjyih/ijlji/.yly/.ojo"),
  tile(".h/.hh/..ih/.hjih/.iyji/hjlji/.jly/.ojo"),
  tile("....h/...h/..ih/.hjii/hiyji/hjlji/.yly/.ojo"),
];
const stoneWing = tile(
  ".........D/.......CDC/......DCCBB/.....DCAABBC/....DCAbaABBC/...CCAbba..AB/..BCAbbca...A/.BCAbbbba/BCAabbba./BAabbba/Abbaaa/aaa",
);
const gargoyle = tile(
  "C.............C/BC...........CB/ACD...CCC...DCB/.BDDCDEDDCCDDC/.ABCDBCDCBCBBA/C.ABDCCBCCDBA.C/BCABDDCCCDDCABC/.BAAADBCBDAAAB/.AkkkABCBAnkkA/..BHGkkAkkGHB/..AAGFBCBFGAA/..BABCkBkCBAA/...ADAAAAADA/...AEkDCDkEA/....ABBBBBA/.....ACCCA",
);
const claw = tile("..DC/.CECB/.BCBA/.ABA/.BCB/CDDCB/EBDBC");
const carillon = tile(
  "......opo/.....pykop/.....nonon/...nopyyypon/..oplljppppon/.opljpooonnnom/.oljomnopnoonm/.plpmnopyponom/.pponnopyponom/.opomnnopnonnm/npponmmnonmmnon/ojpppoooooooopn/pyylllyyypppppo/mnnnooooonnnnnm",
);
const spider = tile(
  "...bbccbb/.bccccbcbbb/.bhbihbhbhb/bakkbbakkbab/akzykkkzykka/akihkkkihkka/.afgkabgfaa/..tykakyt/..s.....s",
);
const helmet = tile(
  ".....pop/...CDypoBC/..DECyjoBCB/.DEDCpjoBCCB/.ECCCopnBBBB/CDCBCoooooooB/BBDEEDDDDCCCCC/ACAkkkkkkkkkA/.BAkkyykkylk/.BBBAijAAjiA/.ACDCBBAAABB/..ABCCCBABCA/...AABBBAAA",
);
const shield = tile(
  ".....jlj/...opyyypo/.opyonmnoopop/npomcuwuvumon/pomwvvuvvuvmo/ponvuvpuvuumo/yonvulyjuuamo/jomuylllpbamo/opmuvpyoubam/.ponuvpubaon/.opmbuuuamno/..opmaabmno/...ojonmnp/....opnno/.....non/......o",
);
const plume = tile(
  ".....ghihiihg/...ghijiihhhgg/..ghhggffghhgf/.ghgf.....fgf/fggf......fg/.gf/f",
);
const owl = tile(
  "y.............y/olz.........zlo/.olzzlllllzzlo/.pllpytetypllp/..pmmplllpmmp/.tmkkmpltmkkmt/.ekzykmlmkzyke/.ekyikmymkiyke/.tmggmokpmggmt/..etttpopttte/...tzzzozzzt/...mztezetzm/..gftettletfg/...gntelttng/....fntetnf/....jnmtmnj/...opj...jpo",
);
const quills = [
  tile(
    "............z/..........zzl/........zzeet/......zzletst/....zzleetsr/..zzleettrr/.zleettssrgf/lleettsrggfg/lettsrggfgf/ettsrmfgf/ttsrffg/srmfg/rg",
  ),
  tile(
    ".......zzzzzzzz/....zzzlllleett/..zzlleeeeetss/.zlleetttssrrr/lllettssrrrghhg/lettssrggghggg/tttsrgggffgg/tsrrgfff/rrfg",
  ),
  tile(
    "..zlzzz/.lzlllezz/llleeeelzz/leetttteelz/etssrrsttelz/tsrghgsrtttl/srgffghgstte/rgf..ffggstt/f......ffgst/.........ffr/...........f",
  ),
  tile(
    ".zle/.llez/leetlz/lettel/etstelz/tsrtstl/srrrstt/rggrrst/gfggrst/f.fggrs/...fgrs/....fgr/.....ff",
  ),
];
const key = tile(".jy...jp/p..p.p..o/p..p.p..o/.ponpnon/....po/....on/....no");
const clock = tile(
  "....nooppno/...oplyppopo/..npljoooonno/.opjooonnmmnno/npjonmAFFFFAmon/oplomAFGHHHGFAo/pyponAGHGGFGGAn/ononnAGHFGAFGAm/mmnomAFGGGFGFAn/.oonnmAFFFFAmo/.npyppoooooppo/..mnooooonnnm/....mnnnnmm",
);
const boot = tile(".ABBA/.CDBB/.BBBCC/CDDDCCB/ABBBBBB");
const coil = tile("..bbbnnnnoo/bnnnnooppyo/opyppoonmm/ommm");
export function belfryMob(g: Ctx, k: number, f: number, act: number) {
  const grid = new Map<number, string>();
  function put(a: Stamp, x: number, y: number, flip = false) {
    a.forEach((row, j) => {
      for (let i = 0; i < row.length; i++)
        if (row[i] !== ".")
          grid.set((y + j) * 64 + x + (flip ? -i : i), row[i]);
    });
  }
  const step = [0, 1, 2, 1, 0, -1, -2, -1][f],
    bob = [0, 1, 1, 0, 0, 1, 1, 0][f],
    sway = [0, 1, 2, 1, 0, -1, -2, -1][f];
  if (k === 0) {
    const pose = [0, 1, 2, 3, 4, 3, 2, 1][f],
      y = -20 - [0, 0, 1, 2, 3, 3, 2, 1][f];
    for (let side of [1, -1])
      put(wings[pose], side * 4, y + [0, 2, 5, 7, 8][pose], side < 0);
    put(bat, -5, y);
  } else if (k === 1) {
    const y = -14 + bob;
    put(tails[[0, 1, 2, 3, 3, 2, 1, 0][f]], -17, y + 6);
    for (let i of [-1, 1]) {
      put(tile("qq/brr/.sxx"), -7 + i * step, -3 + (i < 0 ? -1 : 0));
      put(tile("q/rx/.xx"), 4 - i * step, -3 + (i > 0 ? -1 : 0));
    }
    put(rat, -9, y);
    put(tile("p/lyp/om"), -2, y + 9);
    put(tile("tt"), 9, y + 9);
  } else if (k === 2) {
    const y = -20 - bob;
    put(tile("mm..mm/po..no"), -3, -2);
    put(robe, -8, y);
    put(flames[f % 3], -2, y - 7);
    put(tile("mmn/olj/np/..n"), 5, y + 12);
    put(tile("..o/.pm/ojm/.m"), -7, y + 11 - bob);
    put(tile("vg/.gvv/..uuv"), 6, y + 13 + sway);
  } else if (k === 3) {
    const y = act === 1 ? -18 : act === 2 ? -23 : -21 + bob;
    for (const s of [-1, 1]) {
      put(stoneWing, 3 * s, y - 2 + (act === 1 ? 3 : step), s < 0);
      put(
        tile(".BBC/CCDCB/BBCCBA/ABBBBBA/.ABCBA/..ABBA/..BBCD/..CDDCD"),
        2 * s,
        -9,
        s < 0,
      );
    }
    put(
      tile("..CCCCC/.CBDCDBC/ABBCDCCBA/AACDBCDAB/ABBCBCBBA/.AABBBAA"),
      -4,
      y + 12,
    );
    put(gargoyle, -7, y);
    if (act === 1) put(tile("ji.....ij/.hg...gh"), -4, y + 9);
    for (const s of [-1, 1])
      put(
        claw,
        4 * s + (act === 2 ? 3 : 0),
        act === 2 ? -12 : -8 + (s * step > 0 ? -1 : 0),
        s < 0,
      );
  } else if (k === 4) {
    const y = -21 + bob;
    for (const s of [-1, 1]) {
      const a = s * step;
      put(
        tile("....no/..ronqb/.rq..ab/qa...aa/.....a"),
        s * 6,
        y + 4 + a,
        s < 0,
      );
      put(
        tile(
          "......op/....ronqb/..qrq..ab/qrq.....a/........qa/.........a/.........a/.........a/.........a/.........a",
        ),
        s * 5,
        -13 - a,
        s < 0,
      );
      put(
        tile(
          ".....op/..qronqb/qqq...ab/.......b/.......qa/........a/........a/........a",
        ),
        s * 5,
        -10 + a,
        s < 0,
      );
      put(
        tile("....jp/..ronob/qqq...b/......qa/.......a/.......a/.......a"),
        s * 3,
        -8 - (a > 0 ? 1 : 0),
        s < 0,
      );
    }
    put(carillon, -7, y);
    put(spider, -6, y + 11);
  } else if (k === 5) {
    for (const s of [-1, 1])
      put(boot, s * (3 + step) - 4, -5 - (s * step > 0 ? 1 : 0));
    const y = -22 + bob;
    put(
      tile(
        "...BBBBBB/.CBCCCDCCC/CECBhihgABB/CCBghhgfgAB/BAApgfgffBA/ABonfgfgfBA/ABBAgfgfAAA/.AA.fffg",
      ),
      -7,
      y + 12,
    );
    put(plume, -11, y - 4 + bob);
    put(helmet, -7, y);
    put(shield, 0, y + 6 + (step > 0 ? 1 : 0));
  } else if (k === 6) {
    const pose = [0, 1, 2, 3, 3, 2, 1, 0][f],
      y = -21 - step;
    for (const s of [-1, 1])
      put(quills[pose], s * 5, y + [-5, 2, 5, 6][pose], s < 0);
    put(owl, -7, y);
  } else if (k === 7) {
    const y = act === 1 ? -18 : act === 2 ? -27 : -23 + step;
    for (const s of [-1, 1])
      put(boot, s * (3 + step) - 4, -5 - (s * step > 0 ? 1 : 0));
    for (let i = -7; i > y + 8; i -= 3) put(coil, -6, i);
    put(key, -12, y - 2 + bob);
    put(clock, -7, y);
    if (act === 1) put(tile("fhhjhhf/hijjhfh/ijhgfgh/hihhhh."), -1, y + 5);
  }
  for (const [pos] of grid) {
    const y = Math.floor((pos + 32) / 64),
      x = pos - 64 * y;
    g.fillStyle = "#170f29";
    for (const offset of [-64, 64, -1, 1])
      if (!grid.has(pos + offset))
        g.fillRect(x + (offset % 64), y + Math.trunc(offset / 64), 1, 1);
  }
  for (const [pos, color] of grid) {
    const y = Math.floor((pos + 32) / 64);
    g.fillStyle = "#" + palette[color];
    g.fillRect(pos - 64 * y, y, 1, 1);
  }
}
