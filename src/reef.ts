import { artCache } from "./recovery.ts";
import { surface, type Ctx } from "./pixels.ts";
import { officers } from "./tide.ts";
// Indexed cels, one character per pixel. Each stamp has its own pivot.
const swatches: Record<string, string> = {};
for (const [keys, hex] of [
  ["#DBb", "20152f 372043 4e385e 805277"],
  ["rROoYy", "762440 b83342 f0523e ff874d ffc366 ffe996"],
  ["aAsSWw", "293154 485782 748db3 a7cadd dcf6ef fffbe6"],
  ["tTgGm", "153859 18667c 18a5a2 43e1b8 b3ffdb"],
  ["vVlpP", "422458 70398b a15cbd e792d2 ffccde"],
])
  hex.split(" ").forEach((v, i) => (swatches[keys[i]] = "#" + v));
const cache = artCache<number>();
const wave = [0, 1, 2, 2, 1, 0, -1, -1];
export function reef(id: number, time: number, wind = false, strike = false) {
  const f = Math.floor(time * (strike ? 16 : 9)) % 8;
  const key = id * 24 + (strike ? 16 : wind ? 8 : 0) + f;
  const saved = cache.get(key);
  if (saved) return saved;
  const c = surface(64),
    u = wave[f],
    b = u > 0 ? 1 : 0;
  const put = (x: number, y: number, k: string) => {
    c.fillStyle = swatches[k];
    c.fillRect(32 + x, 56 + y, 1, 1);
  };
  function stamp(x: number, y: number, rows: string[], d = 1, edge = true) {
    if (edge)
      rows.forEach((s, j) => {
        for (let i = 0; i < s.length; i++)
          if (s[i] !== " ") {
            const X = x + d * i,
              Y = y + j;
            put(X - 1, Y, "#");
            put(X + 1, Y, "#");
            put(X, Y - 1, "#");
            put(X, Y + 1, "#");
          }
      });
    rows.forEach((s, j) => {
      for (let i = 0; i < s.length; i++)
        if (s[i] !== " ") put(x + d * i, y + j, s[i]);
    });
  }
  function pair(x: number, y: number, rows: string[], edge = true) {
    if (!x) {
      const w = Math.max(...rows.map((s) => s.length)) - 1;
      stamp(
        -w,
        y,
        rows.map(
          (s) => s.slice(1).split("").reverse().join("").padStart(w) + s,
        ),
        1,
        edge,
      );
    } else for (const d of [-1, 1]) stamp(x * d, y, rows, d, edge);
  }
  function eyes(x: number, y: number, angry = false) {
    for (const d of [-1, 1]) {
      const X = x * d;
      stamp(
        X - d,
        y,
        angry
          ? ["  YY", " yww", "w##w", "w##Y", " yy "]
          : [" ww ", "ww#w", "w##w", "S##S", " SS "],
        d,
      );
      if (f === 6 && !wind && !strike)
        stamp(X - d, y + 1, ["SSSS", "####", "SSSS"], d, false);
    }
  }
  if (id === 1 || id === 8) {
    const adm = id === 8,
      guard = wind,
      snap = strike;
    const y = (guard ? 0 : -1) - b;
    // Roots remain under the shell during every alternating step.
    for (const d of [-1, 1]) {
      const step = (f + (d === 1 ? 4 : 0)) % 8,
        lift = step < 3 ? 1 : 0,
        x = adm ? 9 : 5;
      stamp(
        d * x,
        -6 - lift,
        [" ROOOO", "RRr RYo", "rr   OR", "      R", "      r"],
        d,
      );
      stamp(
        d * (x - 2),
        -5 + lift,
        ["  oOo", " ROroO", "Rr  OR", "    rR", "    r"],
        d,
      );
      stamp(d * (x - 4), -4 - lift, ["  RO", "rR oR", "r  OR", "   r"], d);
    }
    if (adm) {
      pair(0, y - 31, [
        "Y",
        "o",
        "R    YY",
        "yYYYoYo",
        "oRRRoYo",
        "rtaAAROoo",
        "raasaAYoo",
        "rasAaAROYo",
        "yaAaaAROYoo",
        "oAAaaarORRo",
        "rtaaaAROo",
        "raaaARROo",
        "RrrrRoOo",
        "oOOooOo",
        "rrRRrr",
      ]);
      pair(
        0,
        y - 29,
        ["Y", "o", "R", "R", "O", "YoooOOO", "o", "R", "O", "Y", "o"],
        false,
      );
      stamp(-2, y - 26, [" yyy ", "ywmGo", "omGgR", " gTr "]);
    }
    pair(
      0,
      y - (adm ? 17 : 13),
      adm
        ? [
            "OOOOOooo",
            "ooOOoyYYYo",
            "YYYYYyyYYOO",
            "ssSWWWWssARO",
            "AassssssAARO",
            "RRrraaaarrRO",
            "OOOOOOOOORRo",
            "OoYYoooOORR",
            "OOOOOOoooRO",
            "ORRRRROORR",
            "YoooOOORR",
            "yyYYooOR",
            "YyyYooR",
            "oooORR",
            "RRR",
          ]
        : [
            "OOOO",
            "ooYyo",
            "yyYYoO",
            "SSWWssA",
            "assssAA",
            "RRrrrRR",
            "oOOOORR",
            "ooooOR",
            "yyYoOR",
            "YYooR",
            "Rrrr",
          ],
    );
    const ex = adm ? 5 : 3,
      ey = y - (adm ? 19 : 15);
    pair(ex - 1, ey + 2, ["Yo", "oO", "OR", "RR"], false);
    eyes(ex, ey, adm || guard);
    stamp(
      -2,
      y - (adm ? 10 : 6),
      adm ? ["#####", "#w#w#", " rpR "] : ["#   #", " ### "],
      1,
      false,
    );
    if (adm) {
      pair(0, y - 5, ["ooYYOoR", "YoOoRR", "Rrrr"], false);
      stamp(-2, y - 7, [" yyy ", "ymGgo", "oGgTR", " gTr "]);
    }
    for (const d of [-1, 1]) {
      const big = adm ? d < 0 : d > 0;
      const x = (adm ? 13 : 7) + (guard ? -1 : snap ? 2 : 0);
      const h = y - (adm ? 11 : 8) + (big ? (guard ? -2 : snap ? 2 : -u) : b);
      stamp(
        d * (adm ? 8 : 4),
        y - (adm ? 9 : 7),
        ["rROOOoo", "ROoYooOR", "rrROORR", "   rr"],
        d,
      );
      if (adm && big) {
        stamp(
          d * x,
          h - 10,
          [
            "    yYo",
            "  oYwwYYo",
            " oYyYoooOo",
            " oYYoORrrr",
            " oOoR      Y",
            "  ROr     YO",
            " oOoO    YoO",
            "oYooOOooYoOR",
            "YOoOOOooOORR",
            "oOOORROOORR",
            " OORRRRRrr",
            "  RoYYoRr",
            "   rRRr",
          ],
          d,
        );
      } else if (big) {
        stamp(
          d * x,
          h - 6,
          snap
            ? ["   oo", " yYYOo", "oYoOOR", "oOrRRr", "oOOooR", " OOOR", " RRR"]
            : [
                "   oY",
                "  YyYo",
                " oYoOR",
                " YoR   Y",
                "oOOR  yo",
                "oOOOooOR",
                " OOooOR",
                " RROOR",
                "  rr",
              ],
          d,
        );
      } else
        stamp(
          d * x,
          h - 3,
          ["  YY", " Yo  o", "oOO oo", "oOooOR", " OORR", "  rr"],
          d,
        );
    }
    if (adm) {
      const x = snap ? 22 : 20,
        h = y - (guard ? 23 : 18) - b;
      stamp(15, y - 11, ["  sW", " sAs", "sS", "s"], 1);
      stamp(x - 2, h, [
        " YYo",
        "Y##o",
        "o##R",
        " oo ",
        " SS ",
        " ss ",
        "WSSSW",
        " as ",
        " Ss ",
        " Ss ",
        " ss ",
      ]);
      stamp(x - 6, h + 8, [
        "W    Ss    W",
        "SS   Ss   SS",
        "ssS  Ss  Sss",
        "A SWWSsSSs A",
        "   sssssA",
        "    aAAa",
        "     aa",
      ]);
    }
  } else if (id === 0) {
    const y = -12 - b;
    stamp(-11, y + u, ["GG", "mGGg", " gGGg", "  ggt", " TgG", "gGg", "gg"]);
    stamp(-5, y - 4, ["YY", "oYY", "oYYo", "RooOo", "RRROOR"]);
    stamp(-7, y, [
      "    GGGGG",
      "  GGmmmGGGg",
      " GmmwmmGGGgg",
      "GmGgGGggggTg",
      "GggTGggTtTggg",
      "ggTgGgTSSWwwW",
      "TtGGgSwwwwWW",
      " TggGmWWWWSS",
      "  tTTsSSssa",
      "    ttttt",
    ]);
    stamp(0, y + 1, [" www ", "ww##w", "w###w", "S###S", " SSS "]);
    stamp(-6, y + 5 + b, ["oYYYo", " Yyo", " oR"]);
    stamp(5, y + 4, ["Yo", "oR"], 1, false);
  } else if (id === 2) {
    const y = wind ? -11 : -13 - b;
    for (const d of [-1, 1]) {
      stamp(
        d * 5,
        y + 4,
        [" pp", "lppl", "ll  V", "V  V", "  lV", " lV", " lV", " VV"],
        d,
      );
      stamp(d * 5, -3, ["lV", "lppP", "VVVl"], d);
    }
    stamp(-6, y - 6, [
      "   PP",
      " p pp    P",
      "Pp pp p pp",
      "pp pp p pO",
      " OpOOpOOp",
      "  ROROOR",
      "   RRRR",
    ]);
    stamp(-6, y, [
      "   PPPpp",
      "  PwwPpppl",
      " PwpPppllll",
      "ppppplllVVV",
      "ppllllVVvvv",
      "llVVvvvvvVV",
      "lVvvaaaaavV",
      "lVvaaaaavVl",
      " VvvvvvvVl",
      "  lpppppl",
      "   VVVVV",
    ]);
    stamp(
      -2,
      y + 4,
      wind
        ? ["   yy", "  yww", " y##w", "w###y", " yyy "]
        : [" www ", "wwm#w", "w###w", "m###G", " GGG "],
    );
  } else if (id === 3) {
    const y = -16 - b;
    const r = wind ? 2 : 0;
    for (const d of [-1, 1]) {
      stamp(d * 5, y - 1 - r, ["   w", "  ww", " WWS", "SSS"], d);
      stamp(d * (6 + r), y + 7, ["  SS", " WWW", "SSSS", "   S"], d);
      stamp(d * 4, y + 11 + r, ["WWS", " SS", "  S"], d);
    }
    if (wind)
      pair(0, y - 2, [
        "YYYY",
        "yyyYYO",
        "yyyyYYo",
        "YYYoYYoo",
        "oooOOoooO",
        "oOoooOooO",
        "ooOoYYoOO",
        "OoYYoYoOR",
        "yyYYoOoOR",
        "yyyYYyYoo",
        "WwwyyYYYy",
        "WwwwyyyYW",
        "wwwwwWWWW",
        "wWWWWWWW",
        "WWWWWWS",
        "WWWSSS",
        "SSSSS",
        "SS",
      ]);
    pair(0, y, [
      "YYY",
      "yYYYo",
      "yyyYYo",
      "YYoYYoO",
      "oYYoooO",
      "YoooOOO",
      "yYYoYoO",
      "yyYYooO",
      "wyyyYYY",
      "wwwwwwW",
      "wWWWWW",
      "WWWSS",
      "SSSS",
    ]);
    stamp(-1, y - 3 - r, [" w", " W", "WWS", "WWS"]);
    eyes(4, y + 4, wind);
    stamp(-2, y + 7, [" ooo ", "o#r#R", " oOR "]);
  } else if (id === 4) {
    // A travelling wave along the back keeps the belly continuous through the turn.
    const z = (i: number) =>
      -8 +
      Math.round((strike ? 1 : 2.7) * Math.sin(((i + f * 1.5) * Math.PI) / 6));
    for (let i = 0; i < 16; i++) {
      const y = z(i);
      stamp(i - 14, y - 3, [
        i % 5 < 2 ? "Y" : "t",
        i % 5 < 2 ? "y" : "G",
        "g",
        "T",
        "t",
        "a",
        "a",
      ]);
    }
    for (let i = 0; i < 16; i++)
      stamp(
        i - 14,
        z(i) - 3,
        [
          i % 5 < 2 ? "y" : "t",
          i % 5 < 2 ? "Y" : "G",
          i % 5 < 2 ? "o" : "g",
          "T",
          "t",
          "a",
          "S",
        ],
        1,
        false,
      );
    stamp(-16, z(0) - 2, [" Y", "yYo", " Yo"]);
    const y = z(15) - 7;
    stamp(-3, y, ["o   Y", "Yo yY", " yYYO", "  ooR"]);
    stamp(-2, y + 3, [
      "  mmmGGG",
      " mwwmGGGgg",
      "gmmGGGTgggT",
      "gGGGTttTgTTT",
      "ggGTtttttTTg",
      "TgTttttttttt",
      "TTtSSS##w##",
      " tSwwwwSSSS",
      "  tSSSSSsss",
    ]);
    stamp(
      2,
      y + 4,
      wind ? ["yYYY", "y##o", "Y##R"] : [" yyY", "yY##", "Y###", " oOR"],
    );
    stamp(9, y + 5, ["    Y", "  yy", "YY"], 1, false);
    stamp(9, y + 8, ["YY", "  Y", "   oo"], 1, false);
  } else if (id === 5 || id === 10) {
    const holy = id === 10,
      dy = wind ? 1 : b,
      x = holy ? 5 : 3;
    const y = holy ? -15 + dy : -10 + dy;
    stamp(
      holy ? -16 : -11,
      -6,
      holy
        ? [
            "   GGGGGGGGGGGGGGGGGGGGGGG",
            " GmGGgggggggggggggggggggggg",
            "GGgggttTTTTTTTTTTTTTTTTTTTgg",
            "gTTTTTgGGGGGGggggggGGGGGGggg",
            "TttttTTTTTTTTTTTTTTTTTTTTTT",
            "  ttttttttttttttttttttttt",
          ]
        : [
            " GGGGGGGGGGGGGGGG",
            "Gggggggggggggggggg",
            "TgTTTTTTTTTTTTTTgg",
            "tTgggggGGGGGggggg",
            " tTTTTTTTTTTTTTT",
            "    tttttttttt",
          ],
    );
    if (holy) {
      // Rosette window with a scalloped gilt frame, spire and hanging bells.
      const h = -31 + dy;
      const disc = (r: number, rows: string[]) => {
        for (let j = -r; j <= r; j++)
          for (let i = -r; i <= r; i++) {
            const q = Math.round(Math.hypot(i, j));
            if (q <= r) put(i - 4, h + 11 + j, rows[r - q]);
          }
      };
      disc(13, [
        "#",
        "r",
        "Y",
        "o",
        "B",
        "v",
        "v",
        "v",
        "v",
        "v",
        "v",
        "v",
        "v",
        "v",
      ]);
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        stamp(
          -6 + Math.round(8 * Math.cos(a)),
          h + 9 + Math.round(8 * Math.sin(a)),
          j % 2
            ? [" YYY ", "yPPpo", "Ypllo", "olVVR", " oRo "]
            : [" YYY ", "ymGGo", "YGggo", "ogTTR", " oRo "],
        );
      }
      stamp(-9, h + 5, [
        "     y",
        "    ywy",
        "   ywmGY",
        "  YwmGGgo",
        " YwmGGggTo",
        "YwmmGggTTTo",
        " YGGgggTTo",
        "  YgggTTo",
        "   ogTTR",
        "    oTR",
        "     R",
      ]);
      stamp(-6, h - 5, ["  Y", " ywy", " YYo", "  o", " YYY"]);
      for (const d of [-1, 1])
        stamp(-6 + d * 12, -12 + (u > 0 ? 1 : 0) * d, [
          "  o",
          "  o",
          " yyY",
          " YYo",
          "yYYoo",
          "  R",
        ]);
    } else {
      stamp(-11, -20 + dy, [
        "      P",
        "     PwP",
        "    Pwwpl",
        "   Pwwppll",
        "  PPwppplll",
        " PPppplllVll",
        " pllllVVVVllV",
        "plllVPPplVVlV",
        "pllVPwPllVvlV",
        "llVPPllVlVvvV",
        "lVlpplVVVVvv",
        "lVllllllVvvv",
        " VVVVVVVvvv",
        "  vvvvvvvv",
      ]);
      stamp(-8, -17 + dy, ["  m", " mWG", "mwGGg", " Ggg", "  T"]);
    }
    for (const d of [-1, 1]) {
      const a = x + 4 + d * (holy ? 4 : 3);
      stamp(a, y - 4 + (d < 0 ? 1 : 0), ["G", "g", "g", "T", "T"]);
      stamp(
        a - 1,
        y - 5 + (d < 0 ? 1 : 0),
        holy ? [" Y", "yYo", " Y"] : [" m", "mGg", " G"],
      );
    }
    stamp(
      x - 1,
      y,
      holy
        ? [
            "   yyyyy",
            "  yYoooYY",
            " YoYllllpO",
            "YoVvvvvvvlO",
            "oVvvvvvvvvvO",
            "VvvvyyvvvyyV",
            "VvvvyYvvvyYV",
            "VvvvvvvvvvvV",
            "lVvvtggggtV",
            "VlvtGmmGGg",
            "VllVtggTgg",
            "lVllVtttt",
            "olVllYYYo",
            "YoVVVoOo",
            " oYoorR",
          ]
        : [
            "  mmmmm",
            " mwwmmGG",
            "mmGGGGGGg",
            "mGG##GG##",
            "GGG##GG##",
            "GggGGGGGg",
            "gggoGGGog",
            "Tggg###gg",
            "Tggggggg",
            "TTTTTTT",
          ],
    );
    if (holy) stamp(x + 2, y - 4, ["  Y", " YyY", "YyGYo", " Ygo", "  R"]);
  } else if (id === 6 || id === 9) {
    const royal = id === 9;
    const y = (royal ? -17 : -11) - b;
    // Trailing streamers are drawn behind the pectoral fins.
    for (let k = royal ? -1 : 0; k <= (royal ? 1 : 0); k++) {
      const L = royal ? 24 : 14;
      const tail = (i: number) =>
        y + 5 + Math.round(k * i * 0.39 + 2 * Math.sin((f + i * 0.5) * 0.78));
      for (let i = 0; i < L; i++)
        stamp(-i, tail(i), [royal ? "p" : "G", royal ? "V" : "T"]);
      for (let i = 0; i < L; i++)
        stamp(-i, tail(i), [royal ? "p" : "G", royal ? "V" : "T"], 1, false);
      if (royal) stamp(-L - 1, tail(L) - 1, [" yY", "yYo", " oR"]);
    }
    for (const d of [-1, 1]) {
      const n = royal ? 27 : 15;
      for (let pass = 0; pass < 2; pass++)
        for (let i = 2; i <= n; i++) {
          const q = i / n,
            top =
              y +
              Math.round(
                q *
                  q *
                  (wind
                    ? -15
                    : 5 * Math.sin((f - i * 0.12) * 0.79) - (royal ? 10 : 6)),
              );
          const depth =
            Math.ceil((royal ? 17 : 11) * (1 - q) * (1 + q * 0.68)) -
            (royal && [14, 15, 21].includes(i) ? 2 : 0);
          for (let j = 0; j <= depth; j++) {
            const X = d * i,
              Y = top + j;
            if (!pass) {
              put(X - d, Y, "#");
              put(X + d, Y, "#");
              put(X, Y + 1, "#");
              put(X, Y - 1, "#");
              continue;
            }
            const edge = j === 0 || j === depth;
            const glint = (i + j * 2) % 9 === 0 && j < depth - 2;
            put(
              X,
              Y,
              royal
                ? edge
                  ? "Y"
                  : j < 2
                    ? "y"
                    : j < 4
                      ? "P"
                      : glint
                        ? "w"
                        : j > depth - 3
                          ? "V"
                          : i % 7 < 2
                            ? "l"
                            : "p"
                : edge
                  ? "t"
                  : j < 2
                    ? "m"
                    : j < 4
                      ? "G"
                      : glint
                        ? "m"
                        : j > depth - 3
                          ? "T"
                          : "g",
            );
          }
        }
      if (royal)
        stamp(d * 18 - 1, y - 2 + Math.round(2 * Math.sin((f - 2) * 0.79)), [
          " Y",
          "yYo",
          " o",
        ]);
    }
    if (royal) {
      pair(0, y + 8, [
        "Vlpp",
        "Vlpp",
        "Vlp",
        "Vl",
        "lY",
        "Y",
        "o",
        "Y",
        "o",
        "R",
      ]);
      pair(0, y - 5, [
        "pppp",
        "PPppl",
        "pplllll",
        "lVVVVVl",
        "VVvvVVVl",
        "VvvvvvvVV",
        "vvvvvvvvv",
        "vvvvvvvvV",
        "vvvvvvvV",
        "VvvvvvV",
        "lVVVVVl",
        "Pppppl",
        "YYPPp",
        "ooYo",
        "RR",
      ]);
      pair(2, y, ["   yyy", " yyyY", "yYYo", "YYo"], false);
      pair(3, y + 3, [" yyY", " YYo", "  R"], false);
      stamp(-3, y - 10, [
        "   Y",
        "  yyy",
        " YywmY",
        "YymGGgo",
        " YoGgo",
        "  YTo",
        "   o",
      ]);
    } else {
      pair(0, y + 4, ["gggg", "TTTT", "Tggg", "mgg", "mgg", "mm", "T"]);
      pair(
        0,
        y - 2,
        [
          "GGG",
          "mmGG",
          "GGGGg",
          "ggGggg",
          "gggggg",
          "gTgggg",
          "TTggg",
          "WmWmm",
          "WWWS",
          "SSS",
          "ss",
        ],
        false,
      );
      eyes(3, y + 1, wind);
      stamp(-1, y + 6, ["# #", " # "], 1, false);
    }
  } else {
    // Squid ink quill. The front curl comes over the shaft to grip it.
    for (const d of [-1, 1]) {
      stamp(
        d * 4,
        -7 + wave[(f + (d > 0 ? 4 : 0)) % 8],
        ["lp   pP", "pl  lppl", "lp  lV V", " pllllV", "  VVV"],
        d,
      );
    }
    stamp(7, -10, ["    g", "   g ", "  g", " g", "g"]);
    stamp(9, -20 - u, [
      "     m",
      "   mGG",
      "  mGGg",
      " mGGgT",
      "mGGgT",
      "mGgT",
      "GgTT",
      "gT",
      "T",
      "T",
    ]);
    stamp(-7, -19 - b, [
      "     PPPPP",
      "   PPwwwPPpp",
      "  PwPPppppppl",
      " PPPppppllppll",
      " PPpppllllllll",
      "ppppllllllllVV",
      "pplllVVVVVVVVV",
      "llllVVvvvvvvvV",
      "llVVvvwwvvvwwv",
      "lVVvvvwwvvvwwv",
      "lVVvvvSSvvvSSv",
      "VlVVvvvvvvvvvV",
      " VlVVvvvvvvvV",
      "  VllVVVVVVl",
      "   lllpppll",
    ]);
    stamp(0, -9 - b, [" pp", "p##l", " ll"]);
    for (const d of [-1, 1]) {
      stamp(2 * d, -6 + b, [" pp", "ppl", "plV", "plVp", "lppl", " Vl"], d);
    }
    stamp(7, -7, ["ppp", "plV", "VV"]);
    stamp(-1, -5, ["ll", "lp", "pl", "ll"], 1, false);
  }

  cache.set(key, c.canvas);
  return c.canvas;
}
export function reefMob(
  g: Ctx,
  k: number,
  elite: boolean,
  t: number,
  charge: number,
) {
  const id = elite ? 8 + officers.indexOf(k) : k;
  g.drawImage(
    reef(id, t, charge > 0.36, charge > 0 && charge <= 0.36),
    -32,
    -56,
  );
}
