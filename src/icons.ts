// Each tool uses the same 16-pixel grid as the inventory.
const patterns = [
  [
    "............KKK",
    "...........KYYK",
    "..........KYWYK",
    ".........KYWOKK",
    "........KYWOKK",
    ".......KYWOKK",
    "...KK.KYWOKK",
    "...KYKYWOKK",
    "...KRYOOKK",
    "....KRYKK",
    "....KOYRK",
    "...KOKKRK",
    "..KOK..KK",
    ".KYK",
    ".KK",
  ],
  [
    "..........K",
    ".........KBK",
    ".......KKBWBKK",
    "......KBWWWWWBK",
    ".......KBWWWBK",
    "........KBWBK",
    "......KYKBBKYK",
    "......KYYOYOK",
    "......KROOKK",
    ".....KYRKK",
    "....KORk",
    "...KORk",
    "..KORk",
    ".KYRK",
    ".KKK",
  ],
  [
    "........KKKKKK",
    "......KKGGGOOK",
    "....KKGGOKKKWK",
    "...KGOKKK..KWK",
    "...KKK.....KWK",
    "..KK.......KYK",
    "..KK...KK..KYK",
    ".KK....KYKKKOK",
    ".KK.....KOYOK",
    ".KK......KOK",
    ".KK.....KOK",
    ".KK....KOK",
    "..KKKKKOK",
    "..KWYYOK",
    "...KKKK",
  ],
  [
    "........KKKK",
    ".....KKKLLLYK",
    "..KKKLLLLLOLK",
    ".KYLLLLKLLLOK",
    ".KLLLKYWKLLOK",
    ".KLLKYWKLKLOK",
    ".KLLKYKLKLLYK",
    ".KLLLKYYKLLLK",
    ".KYLLLKKLLLKK",
    ".KLLLLOLLKKWK",
    ".KLLLLKKKWWOK",
    ".KKKKKWWWOKK",
    ".KWWWYOKKK",
    "..KKKK",
  ],
  [
    "......KKK",
    ".....KYYOK",
    "....KYWWYOK",
    "...KYYOYRYOK",
    "...KYOOOOYYOK",
    "....KOOYRWWYOK",
    ".....KROYWWYOK",
    ".....KOROYYOK",
    "....KORKKOOOK",
    "...KORK..KKK",
    "..KORK",
    ".KYRK",
    ".KKK",
  ],
  [
    "......KKK",
    ".....KYRYK",
    ".....KOKOK",
    "...KKKYYYKKK",
    "..KORRYYYRROK",
    "...KYKKKKKYK",
    "...KOMMMMMOK",
    "...KOMMWMMOK",
    "...KOMWWWMOK",
    "...KOMWWW MOK".replace(" ", ""),
    "...KOMMMMMOK",
    "..KKYOOOOOYKK",
    "..KORRYYYRROK",
    "...KKKKKKKKK",
    "......KYK",
  ],
];
const palette: Record<string, string> = {
  K: "#1d152c",
  k: "#39223a",
  Y: "#ffd471",
  W: "#fff9dc",
  O: "#bd693b",
  R: "#823853",
  L: "#9b72dc",
  B: "#5dbafa",
  G: "#8ee692",
  M: "#5bf4c6",
};
export const icons = patterns.map((pattern) => {
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d")!;
  pattern.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (palette[ch]) {
        g.fillStyle = palette[ch];
        g.fillRect(x, y, 1, 1);
      }
    }),
  );
  return c;
});
const iconUrls = icons.map((c) => c.toDataURL());
export const icon = (i: number) =>
  '<img alt="" class="icon" src="' + iconUrls[i] + '">';

// Upgrade badges use horizontal bit masks for crisp outlines at any DPI.
const marks = [
  [8, 12, 14, 15, 79, 126, 60, 54, 99, 192],
  [17, 51, 119, 238, 204, 238, 119, 51, 17],
  [102, 255, 255, 255, 126, 60, 24],
  [195, 195, 0, 195, 195, 231, 126, 60],
  [14, 30, 30, 62, 62, 126, 255, 127, 28],
  [24, 24, 60, 255, 126, 60, 126, 102, 66],
  [24, 126, 255, 255, 255, 126, 126, 60, 24],
  [24, 24, 24, 255, 255, 24, 24, 24],
  [24, 126, 219, 153, 153, 219, 126, 24],
  [153, 90, 60, 255, 255, 60, 90, 153],
  [15, 30, 60, 120, 255, 30, 60, 56, 112, 64],
  [8, 12, 28, 94, 126, 255, 255, 231, 102, 60],
  [36, 102, 51, 153, 204, 102, 51, 17],
];
export function badge(i: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d")!,
    rows = marks[i],
    ink = [
      "#fdb857",
      "#92f7ce",
      "#ff7487",
      "#f67372",
      "#b48ef3",
      "#ffdb68",
      "#75bdfc",
      "#8eeda4",
      "#ffa175",
      "#86e3ff",
      "#ffd757",
      "#ff754f",
      "#e999ea",
    ][i];
  const paint = (x: number, y: number, s: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(x, y, s, s);
  };
  for (const pass of [0, 1])
    rows.forEach((row, y) => {
      for (let x = 0; x < 8; x++)
        if (row & (128 >> x)) {
          const u = x + 4,
            v = y + Math.floor((16 - rows.length) / 2);
          if (!pass) paint(u - 1, v - 1, 3, "#1a122b");
          else paint(u, v, 1, y < rows.length / 3 && x < 4 ? "#fff4cf" : ink);
        }
    });
  return '<img alt="" class="icon" src="' + c.toDataURL() + '">';
}
