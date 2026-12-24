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
export const icon = (i: number) =>
  '<img alt="" class="icon" src="' + icons[i].toDataURL() + '">';
