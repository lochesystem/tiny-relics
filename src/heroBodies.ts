// Each row is a native pixel row. Neutral standing pose is grounded at y=29.
type Ink = (x: number, y: number, s: string) => void;
const bodies = [
  `..kkkkkkkk..
.kciiccmmmk.
kicmgwwgmcmk
kmcjgyygjcmk
.kmmctgcmmk.
.kjmaggamjk.
.knooygoonk.
kmccmgjccmmk
kiccmgjmccmk
kcmjggjmmjmk
.kgggjggggk.
..kkk.kkkk..`,
  `..kkkkkkkk..
.kcciiiicmk.
kmjmgcccmjmk
kcmjoogmmcck
.kiimogocmk.
.kmcccoogmk.
.kmjmmjookk.
.koogwygoek.
.kccmoommck.
kmcmjjjmjmmk
.kkk...kkkk.`,
  `..kkkkkkkk..
.kiiiicccck.
kicoggygocck
kccogwyoocmk
.kcmogomcmk.
.kmcnoocmmk.
.kjmmygoomk.
.koogwgoonk.
.kmccmmccmk.
.kookkkookk.
..kk...kkk..`,
  `..kkkkkkkk..
.kdbbbddsdk.
kdbsmmcmjsdk
kdsngrrgosdk
.kmjsggsjmk.
.kdjsrrsjdk.
.ksnoygonsk.
.kmggoogyjk.
kmmjsrrsjmmk
kmjkkskksjmk
kk........kk`,
  `..kkkkkkkk..
.kciicccmmk.
kcmmyggymmck
kmjygwwgyjmk
.kmmjggjmmk.
.kcjjyyjjck.
.kmmjgymmjk.
.kgggygggok.
kicmjggmjcmk
kmjjkgokjjmk
kk...kk...kk`,
];
const arm = [
  `.kkk.
kicck
kccmk
kcmjk
kcmjk
kmmmk
kyggk
kfhfk
kefek
.kkk.`,
  `.kkk.
kicmk
kcmjk
khfek
kffek
kgoonk
koonk
khfek
.keek
..kk.`,
  `.kkk.
kiick
kccmk
kmgok
kffek
koonk
kygok
kffek
.keek
..kk.`,
  `.kkk.
klbdk
kbdsk
kddsk
knrrk
krvrk
kvwpk
krvpk
.knrk
..kk.`,
  `.kkk.
kicmk
kccmk
kmmjk
kcmmk
kgygk
kblak
klwak
.kblk
..kk.`,
];
const flip = (s: string) =>
  s
    .split("\n")
    .map((l) => [...l].reverse().join(""))
    .join("\n");
export function body(
  draw: Ink,
  id: number,
  row: number,
  f: number,
  alt: boolean,
  pulling = false,
) {
  const i = id - 2,
    side = row === 2,
    back = row === 1,
    idle = row === 3;
  const stride = idle ? 0 : [0, 1, 2, 1, 0, -1, -2, -1][f],
    b = +(idle ? f > 4 : f === 2 || f === 6);
  const lag = +(f > 2 && f < 7),
    blink = idle && f === 6;
  const p = (x: number, y: number, s: string) =>
    draw(x, y + b, s.replaceAll("/", "\n"));
  const rear = side && stride < 0 ? 1 : -1;
  for (const sign of [rear, -rear]) {
    const shift = sign * stride,
      lift = idle ? 0 : Math.max(0, sign * [2, 1, 0, -1, -2, -1, 0, 1][f]);
    const boot = side
      ? "ksssk./kdssk./kmmjk./kccmk./koonk./keookk/knnoek/kkkkkk"
      : "ksssk/kdssk/kcmjk/kccmk/koonk/keook/knnnk/kkkkk";
    draw(
      (side ? 10 : 9 + sign * 3 + (sign === 1 ? 1 : 0)) +
        (side ? shift * 2 : 0),
      22 - lift,
      boot
        .replaceAll("/", "\n")
        .replaceAll("o", id === 5 ? "d" : "o")
        .replaceAll("e", id === 5 ? "b" : "e"),
    );
  }
  const sleeve = arm[i];
  if (side) p(14 + stride, 17, sleeve);
  if (id === 2)
    p(
      2,
      11 + lag,
      "...kkk.../..kcmkk../.kccmmk../.kcmjjk../.kcmjmk../kccmjjk../kcmjmk.../kmjmk..../kjmk...../kjk....../kk.......",
    );
  if (id === 3 || (id === 5 && !pulling))
    p(
      0,
      15 + lag,
      id === 3
        ? "....kkkkkk/..kkyyyygo/kkggggooek/kgoekkkokk/kekk..kggk/kk....koo."
        : ".....kkk../...kkrvrkk/..kvvrrnnk/.kvrnnrrnk/krrnknnnk./knnk.knk../kk...kk...",
    );
  if (id === 6)
    p(
      1,
      15 + lag,
      ".....kkkk/...kicmmk/..kicmmjk/.kccmjjjk/kccmjjmk./kcmjjjk../kmjjkk.../kjkk...../kk.......",
    );
  p(
    side ? 7 : 6,
    15,
    back
      ? "..kkkkkkkk../.kiccccccmk./kccmmmmmmmck/kcmjjjjjjmmk/.kmjjjjjjmk./.kmjmgomjmk./.kmmjgojmmk./.kgggggggok./kmcmmjjmmcmk/kmmjjjjjjmmk/.kkk....kkk."
      : bodies[i],
  );
  if (id === 4 && (side || back))
    p(
      side ? 2 : 6,
      14,
      "..kkkkkkkk../.kgoyyygook./kygggggggoek/kgnoooooonok/kooggwyggook/konnoognnnok/koooooooonok/konnnnnnnnok/.kkkkkkkkkk.",
    );
  if (!side) {
    if (!pulling) p(3, 16 + Math.trunc(stride / 2), sleeve);
    p(16, 16 - Math.trunc(stride / 2), flip(sleeve));
  }
  if (id === 2) {
    // Silver hair and temple curls. The profile has an ear and a pointed nose.
    if (back)
      p(
        4,
        9,
        "..kkkkkkkkkkkk../.kaaaaawwwwlaak./kalalllaaaaalllk/kalalbbllaalbblk/klallbblalllbbbk/kllbbbbllablbbdk/klbbbblbbllbbbdk/klbdbbdbblbdbbdk/kbbdbbdbbbddbbdk/kbdkbbddbddkbbdk/kdk.kddkddk.kbdk/kk...kk.kk...kk.",
      );
    else if (side)
      p(
        4,
        9,
        `..kkkkkkkkkkkkk.
.kllaaawwwwwaal k
kaabllaaaaalaafk
kllbblllaalkffhk
klbdbbbllaehnnhk
klbdbbleblfh${blink ? "hh" : "kw"}hk
kbbddbhfkbhh${blink ? "nn" : "km"}hk
kbddkbeekhfhfphhk
kddkkbdkk.hfhhek
kk..kbbk..keekk.
....kdk....kk...
....kk.......... `.replaceAll(" ", ""),
      );
    else
      p(
        4,
        9,
        `..kkkkkkkkkkkk..
.kallaawwwwwaak.
kalllallaaalallk
klbblaklaalkllak
klblknfkllkfnbbk
kllf${blink ? "hh" : "kw"}hhkf${blink ? "hh" : "kw"}hblk
kblh${blink ? "nn" : "km"}hhhh${blink ? "nn" : "km"}hlbk
kbafpphhfhppflbk
kdllkfhhehhfklbk
kdbbkkeeffekkbbk
.kbdk.kkkk..kdk.
..kk.........k..`,
      );
    p(
      0,
      0,
      side
        ? "......kkkkkkk/....kkciiicmmk/...kicmmmmmccmk/..kccjjjkmmmcmmk/..kmjk.kmmmcmmjmk/..kk..kicmmjjjjjmk/.....kccmmjjjjjjjmk/....kggoooggyyygook/...kccmjjmmmkgwgkmkk/.kkicmmjjjmmmkokmmcmkk/kcmmjjmmccciiiicccmmjjjk/kjjmmcckkkkkkkkkkkkkkkmk/.kkkkkk...............kk"
        : `.......kkkkkkk
.....kkciiaaamk
....kcimmmmiicmk
...kmmjjjkcmmmimk
...kjjkkkcmmmmjcmk
...kk..kcmjmmjjjmk
......kimmjjjjjjjmk
.....kgoygggygggoook
...kkmmmjkgwtgkjjmmikk
.kkimmjjjjkgokjjjjjmmikk
kimmmjjmmcciiiccmmjjjjmk
kmmjmmckkkkkkkkkkccmmjjk
.kkkk..............kkkk.`,
    );
    p(2, 5 + lag, ".g./gwg/.g.");
    if (alt) p(16, 1, "..gyygg/.gyw..y/.yy..../gyw..../.gyg..g/..gyyg.");
  }
  if (id === 3) {
    p(
      2,
      4,
      "...kkkkkkkkkkk.../..kiccccmmmmmmkk./.kiccmmmmccmmjmmk/kiccmmmmmmmmjjmmk/kccmmmccmmmmjjjmk/kcmmmcmmmmjjjjjmk/kmcmmmmjjjjjjjjmk/kjmmmcmmjjjjjjjmk/kjmmjjjjjjjjjjjmk/.kmjjjjjjjjjjjmk./.kkmjjjjjjjjjmk../..kkmjjjjjjjmk.../...kkkkkkkkkk....",
    );
    if (!back)
      p(
        side ? 7 : 4,
        6,
        side
          ? `...kkkkkkkkkk..
..kcccciiiccmkk
.kcmjjmmmcmmccmk
kcmjoggggookkkmk
kmjooooggookffk
kmjooookoggkhhk
kjjneoonkkonnhk
kjnhfoofehh${blink ? "hh" : "kw"}hk
kjneekoofhh${blink ? "nn" : "kd"}hk
kjjookeofhpphhk
.kook.keehhhek.
..kk...kkkkkk..`
          : `....kkkkkkkkk...
..kkciiiiiccckk.
.kcmcmmmcmmmmcmk
kcmjoooggooookmk
kmjogoogooonnokk
kmjooookookffnok
kjooknnkokhnnhok
kjof${blink ? "hh" : "kw"}fkhhh${blink ? "hh" : "kw"}fok
kooh${blink ? "nn" : "kd"}hhhhh${blink ? "nn" : "kd"}hok
konfpphhhfhppfok
kokkeffhhhhfekok
kk..kkeeekk..kk.`,
      );
    p(
      1,
      2 + lag,
      alt
        ? "w......./aww...../.aaaw..w/..alawa./...alw../....g..."
        : "...yy/..yyg/.yggo/.ggo./go.../o....",
    );
    p(side ? 7 : 5, 16, "kkggggggggggkk/.koyyyyyyggok./..kkooggookk..");
  }
  if (id === 4) {
    p(
      side ? 4 : 3,
      5,
      back
        ? ".....kkk..kkk.../...kkicckkicckk./.kkicccciiccccmk/kiicccccccmmmkck/kicccmmccmmmmmkk/kccmmmccmmmmmmmk/kmmmmmcmjjjmmmjk/kmjmjjjjmmjjjjjk/kkjmmjjjjjjjmmjk/.kjjjmmjjjjjmjkk/.kkjjjjjjjjjkk../...kkjkkkkkk...."
        : side
          ? `....kkkk..kkk....
..kkiccckkicckk..
.kicciccciicccckk
kiccmmcccccmmccckk
kcccmmmmmccmmkccmk
kcmmmccmmmcmkfkmkk
kmjmcmjjmcjkffhk.
kjmjjjeekmkfnnfk.
kjjmmkhfenff${blink ? "ff" : "kw"}fk.
kjjmjkfekeff${blink ? "nn" : "ks"}fk
.kkjjkek.efppffk.
..kkjk...keffek..
....k.....kkkk...`
          : `....kkkk..kkk.....
..kkiccckkicckk...
.kicciccciicccckk.
kiccmmcccccmmccckk
kcccmmmmmccmmkccmk
kcmmmccmmmcmkfkmkk
kmjmcmjjmcjkffhmk.
kjmjnonnmkffnnfmk.
kjmff${blink ? "ff" : "kw"}fkfff${blink ? "ff" : "kw"}fmk.
kekff${blink ? "nn" : "ks"}fffff${blink ? "nn" : "ks"}ffek
.kefppffefffppfeek
..kkkefffeffffekk.
.....kkeeefeeek...`,
    );
    p(5, 17, "kuttwwwttttttuk/.kuuuttuuuuuuk./....kgwgk....../.....kok.......");
    p(
      11,
      2 + lag,
      "..kkkkkk./.kwatt t uk/katt ttttuk/ktkt tkt tuk/kutttttukk/.kkkkkkk.".replaceAll(
        " ",
        "",
      ),
    );
    if (alt) p(12, lag, "y..y..y/gyygyyg/.ggggg.");
  }

  if (id === 5) {
    p(
      3,
      5,
      back
        ? "...kkkkkkkkkkk.../..ksdblllbsdssk../.kdbllllddbbdssk./kdlbbddbbbsdddssk/kbbdddbddsssssssk/kdbddsddssssssssk/kdddsdssssssssssk/kdssssssssssssssk/ksssssssssssssssk/.ksssssssssssssk./..ksssssssssssk../...kkkkkkkkkkk..."
        : side
          ? `....kkkkkkkkkkk...
..kkdbblllbbbdkk..
.kdblbbbbbdbbbddk.
kdbbbbbbdddddsssdk
kbbdddbddssddssssk
kbdddddsssdkdskksk
kdddbdssssdskkkskk
kdsddssssdskkrywk.
kssssdsssdkknrvvk.
.ksssdssskssnnnssk
..ksssskssssddsdk.
...kkk.kkkkkkkkk..`
          : `...kkkkkkkkkkk....
..kdbllbbdbbbdkk..
.kdblbbdddblbbbdk.
kdbbbdbbbdddbbdddk
kbbdddssddsssdsssk
kdssddksdssskssssk
kdsskkskskskkksssk
ksskywrkkkkrwykkdk
kskkvrrksskrvvkksk
.ksksnnssddnnsssk.
..kkdsddbbddddkk..
....kkkkkkkkkk....`,
    );
    p(4, 15, "kkrrrvvvrrrnnnkk/.krvvrrrrrnnnnk./..knnrrgggrrnk..");
    if (alt && !pulling) p(9, 16, "..w../.wwa./wagaw/.awa./..a..");
    p(
      2,
      1,
      "..k..../.kdk.../.kbk.../.kbk.../.kldk../.kdbbk./.kdbbdk/..ksddk/...kkk.",
    );
    if (alt)
      p(16, 1, "....k./...kdk/..kbk./..kblk/.kbldk/kbldsk/kbdsk./kkk...");
  }
  if (id === 6) {
    const y = 7 + b,
      q = side ? 2 : 0;
    p(
      12,
      20,
      "..kgggggk./..kyyyygk./...kwygk../...kgook../....kkk.../.....g....",
    );
    draw(
      2,
      y - 4,
      `.....kkk....kkk.....
....kgwgk..kgygk....
.....koygygygok.....
....kkmgoyyogmkk....
...kimmmmmmcmmmck...
..kimcccmjjjmmmcmk..
.kicmmjjjjjjjmmcmck.
kimcjjjjjjjjjjmmcmck
kcmjjjjjjjjjjjjmcmjk
kmjjjjjjjjjjjjjjmmjk
kjjjjjjjjjjjjjjjjmjk
.kjjjjjjjjjjjjjjjjk.
.kmjjjjjjjjjjjjjjck.
..kmjjjjjjjjjjjjmk..
...kkkkkkkkkkkkkk...`,
    );
    if (!back) {
      draw(
        5 + q,
        y + 1,
        side
          ? `....kkwwwwwak.
...kawwwwwwwak
..kamawwawwawk
..klamawwaaakw
..kblamwkkkkkw
..kbbamwkkttkw
..kblawwakkkaw
...kblawwamwak
....kblaawmwak
.....kblawwak.
......kkkalk..`
          : `...kkwwwwkk...
..kawwwwamwk..
.kawwwwwmawak.
kawwwwwmaawawk
kakkkkwwkkkkak
kaktwtwwtwtkak
klakkkwwkkklak
.klaawwawwaak.
..klaamwaalk..
...klawwalk...
....kallaak...
.....kkkkk....`,
      );
    } else
      draw(
        6,
        y,
        `cmmccimmmccm
mmcccmccmmjm
jmmmccmcmmjj
jjmmmccmmjjj
jjjmmgmmjjjj
jjjmgwgmmjjj
jjmmogoimjjj
jmmjjgjjmjjj
mmjjjjjjjmmm`,
      );
    if (alt) {
      draw(
        1,
        y - 5,
        "kg.................gk\nkyg...............gyk\n.kgyy...........yygk.\n..koogg.......ggook..",
      );
      draw(9, y + 1, "..y..\n.ywy.\n..g..");
    }
  }

  if (side) {
    // Keep shoulder on the torso while elbow and fist swing across it.
    const reach = idle ? 0 : [0, -1, -2, -1, 0, 1, 2, 1][f];
    sleeve.split("\n").forEach((line, j) => {
      const shift = Math.round((j / 9) * reach * 2) + (j >= 7 ? 1 : 0);
      p(
        9 + shift,
        16 + j - Math.max(0, Math.abs(reach) - 1) * (j > 6 ? 1 : 0),
        line,
      );
    });
  }
}
