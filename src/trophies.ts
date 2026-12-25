import { clock, type Save } from "./data.ts";
export const metals = ["Bronze", "Prata", "Ouro", "Platina"];
export function trophies(s: Save) {
  const trophy = (
    tier: number,
    name: string,
    hint: string,
    value: number,
    max = 1,
    time = false,
  ) => ({
    tier,
    name,
    hint,
    max,
    earned: value >= max,
    ratio: Math.min(1, value / max),
    progress: time
      ? clock(Math.min(value, max)) + " / " + clock(max)
      : Math.min(max, value) + " / " + max,
  });
  const a = [
    trophy(0, "Primeira partida", "Comece uma aventura.", s.runs),
    trophy(0, "Cem derrotados", "Derrote 100 inimigos no total.", s.kills, 100),
    trophy(
      0,
      "Três minutos",
      "Sobreviva por 3 min em uma partida.",
      s.best,
      180,
      true,
    ),
    trophy(0, "Nível dez", "Chegue ao nível 10.", s.lv, 10),
    trophy(0, "Caça à elite", "Derrote um inimigo de elite.", s.elites),
    trophy(0, "Guardião vencido", "Vença seu primeiro chefe.", s.wins),
    trophy(1, "Lua sem eclipse", "Derrote o Cervo do Eclipse.", s.forestWins),
    trophy(1, "Farol apagado", "Derrote Nauro nas Dunas.", s.duneWins),
    trophy(1, "Asas de marfim", "Derrote Iria na Geleira.", s.iceWins),
    trophy(1, "Último toque", "Derrote Vésper no Campanário.", s.towerWins),
    trophy(
      1,
      "Rastro na areia",
      "Vença os 3 tipos de elite das Dunas.",
      [1, 2, 4].filter((b) => s.duneElites & b).length,
      3,
    ),
    trophy(
      1,
      "Contra a horda",
      "Derrote 1.000 inimigos no total.",
      s.kills,
      1000,
    ),
    trophy(
      2,
      "Quinteto",
      "Reúna os cinco sinos.",
      [1, 2, 4, 8, 16].filter((b) => s.sinos & b).length,
      5,
    ),
    trophy(2, "A sexta badalada", "Derrote o Ceifador.", s.soulWins),
    trophy(2, "Além do fim", "Complete um ciclo no modo Infinito.", s.cycles),
  ];
  a.push(
    trophy(
      3,
      "Lenda de Tiny Relics",
      "Conquiste todos os outros troféus.",
      a.filter((t) => t.earned).length,
      a.length,
    ),
  );
  return a;
}
// Native half-sprites, mirrored outline with a directional light on the left.
const cup = [
  ".............",
  ".............",
  ".............",
  ".............",
  "...##########",
  "...#wwwwwwwww",
  ".###hmmmmmmmd",
  "##m#hhhhhhhhh",
  "#m##hwmmbbbbb",
  "#b##hwmmbbbbm",
  "#bm#hwmmbbbmh",
  "##b#hwmmbbmhh",
  ".#bm#hmmbbbmh",
  "..##b#hmmmbbm",
  "....###hmmmmm",
  ".......##hhmm",
  ".........####",
  "..........#hm",
  ".........#hwm",
  ".........####",
  ".......##hhhh",
  "......#hmmmmm",
  ".....########",
  ".....#nnnnnnn",
  "....#nnnngggg",
  "....#########",
];
const crown = [
  "......#.....#",
  "......##...#w",
  "......#h###wh",
  "......#hmmmhg",
];
const wing = [
  "#............",
  "##...........",
  "#w##.........",
  ".#hw##.......",
  "#.#hhm#......",
  ".##hmm#......",
  "..##hm#......",
  "....##.......",
];
const ramps = [
  ["#fff3ae", "#ffbc78", "#e57948", "#a44239", "#ffd566"],
  ["#ffffff", "#e3f7ff", "#a3c6e6", "#6274ab", "#79f8ff"],
  ["#ffffee", "#ffed86", "#ffbc36", "#cb5832", "#fa4868"],
  ["#ffffff", "#baffff", "#49e0f5", "#4765df", "#f38bff"],
];
const cache: string[] = [];
export function goblet(tier: number) {
  if (cache[tier]) return cache[tier];
  const [w, h, m, b, g] = ramps[tier],
    colors: Record<string, string> = {
      w,
      h,
      m,
      b,
      g,
      d: b,
      n: "#523557",
      "#": "#180e2a",
    };
  const paths: Record<string, string> = {};
  cup.forEach((row, y) => {
    for (let x = 0; x < 25; x++) {
      const i = Math.min(x, 24 - x);
      let c = row[i];
      if (tier >= 2 && y < 4 && crown[y][i] !== ".") c = crown[y][i];
      if (tier === 3 && y >= 10 && y < 18 && wing[y - 10][i] !== ".")
        c = wing[y - 10][i];
      if (tier > 0 && Math.abs(x - 12) + Math.abs(y - 11) <= 2)
        c = y === 10 ? "w" : "g";
      if (x > 13 && y > 5)
        c = ({ w: "m", h: "m", m: "b" } as Record<string, string>)[c] || c;
      if (colors[c]) paths[c] = (paths[c] || "") + `M${x} ${y}h1v1h-1Z`;
    }
  });
  return (cache[tier] =
    '<svg aria-hidden="true" class="goblet" viewBox="0 0 25 26" shape-rendering="crispEdges">' +
    Object.entries(paths)
      .map(([k, d]) => `<path fill="${colors[k]}" d="${d}"/>`)
      .join("") +
    "</svg>");
}
