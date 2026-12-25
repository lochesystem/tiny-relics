// Native pixel layers. Each pose is baked once into a 32 × 32 atlas cell.
const fur: Record<string, string> = {
  k: "#1b1429",
  d: "#392033",
  b: "#633037",
  r: "#98443b",
  a: "#c86842",
  h: "#f89c58",
  m: "#48263a",
  s: "#a35a5c",
  p: "#ec8981",
  n: "#ffb69b",
  w: "#fff5ce",
  t: "#d9b88a",
  y: "#ffcf61",
  g: "#b36b39",
  G: "#fff3a1",
  u: "#293052",
  v: "#455585",
  l: "#8b99ce",
  c: "#66ffe4",
  e: "#1c9ba7",
  f: "#fc4642",
};
// Keep the ordinary walk in the original bestiary slot. Extra poses follow the Reaper.
export function boarRow(elite: boolean, pose: number) {
  return elite ? 12 + pose : pose === 0 ? 7 : 9 + pose;
}
export function paintBoar(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  frame: number,
  elite: boolean,
  pose: number,
) {
  const brace = pose === 1,
    run = pose === 2;
  const bob = brace ? 1 : [1, 0, 1, 0][frame];
  const swing = [0, 1, 0, -1][frame];
  const head = bob + (brace || run ? 2 : 0);
  const px = new Map<number, string>();
  function stamp(left: number, top: number, pattern: string) {
    pattern.split("\n").forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (fur[ch]) px.set((j + top + 10) * 32 + left + i, ch);
      }),
    );
  }
  // Far legs, bristly tail, high shoulders and a low belly.
  for (const foot of [9, 19])
    stamp(
      foot + (foot === 8 ? 1 : -1) * swing,
      14,
      `ddd
dbd
.dd
.dd
.ddd
.kkk`,
    );
  stamp(
    1,
    8 + bob + (swing > 0 ? 1 : 0),
    `bb
.brb
..dbb
.b..b`,
  );
  stamp(
    4,
    -1 + bob,
    `..........m...m
.......m..mm.mm
.....m.mmmsmmmsmm
......msmsmsmmsmsm
...bmmsmsmmmmmmmmdm
..brarrrbrrbbmmmddd
.brahhharrrrbbrrbddd
.rahhaaarrrbraaarrbd
.raaaarrrrbbaahaarbd
braarrrrbbbraaarrrbd
brrrrrrbbbbrarrrbbbd
brrrbbrbbdbrrrbbbbd
bbbbbbbbddbbbbbbddd
.bbbbbdddddabbddmd
..bbrbdddddbbdd`,
  );
  for (const foot of [5, 15]) {
    const dx = (foot === 5 ? -1 : 1) * (run ? 2 : 1) * swing;
    const lift = brace ? (foot === 15 && swing > 0 ? 1 : 0) : Number(dx > 0);
    stamp(
      foot + dx,
      14 - lift,
      `brrb
brbb
.bb
.bb
.ddd
.kkk`,
    );
  }
  // Side profile. The far tusk peeks out just above the snout.
  stamp(
    16,
    3 + head,
    `......b
.....brb
....brrb
..brraarb
.braahaarb
brraarrrrab
brrbrkkkkrab..w
brbbbkywkbraatw
bbbbbbkkbrrratt
dbrrrabbrbbpnnn
.dbrrrbbddbpkpk
..dbbrrbbbbrppp
...ddbbbbbbbb
.....ddddddd`,
  );
  stamp(
    15,
    1 + head,
    `bb
brbb
.brarrb
.brssrb
..bppbb
...bdb
....d`,
  );
  // Near tusk and the elite moon pauldron.
  stamp(
    18,
    9 + head,
    `w
wt
ww
.ww...t
.wwt.tw
..wwwt
...tt`,
  );
  if (elite) {
    stamp(
      7,
      2 + bob,
      `....Gy
..Gyyyg
.Gyvvvyg
GyvllvvyG
yvlGuvvyg
yvuGuuGyg
yvuGGGvyg
gyvuuuyg
.gyyyyg
..gggg`,
    );
    stamp(
      17,
      3 + head,
      `....Gy
..Gyyyg
.Gyvcvyg
gyvecuvy
gvyuvvvyG
gygyyygggy
.ggg...gg`,
    );
    stamp(
      20,
      6 + head,
      `..c
.cwc
..e`,
    );
    stamp(
      20,
      9 + head,
      `.kkkk
..kfwk
...kk`,
    );
    stamp(
      17,
      9 + head,
      `w
wt
wwt
.wwt
.wwt
..wwt
...wwwt
....wwtt
.....tt`,
    );
    stamp(
      7,
      -2 + bob,
      `......h...h
...a..ha.ah
...ah.hahah
.h.araraarr`,
    );
  }
  stamp(
    25,
    11 + head,
    `..w
..w
.wt
wwt
wt
t`,
  );
  stamp(
    27,
    11 + head,
    `ppnn
pnnp
pkpk
sppp`,
  );
  stamp(
    14,
    head - 2,
    `kk
kbkk
karkkk
.krparbk
.kappabr
..krssb
..kbbb
...db`,
  );
  stamp(
    5,
    12 + bob,
    `brrb......brbb
brbb......brbb
.bb........bb`,
  );
  // Outline the union so moving joints stay connected.
  c.fillStyle = fur.k;
  for (const key of px.keys()) {
    const u = x + (key % 32),
      v = y + Math.floor(key / 32);
    c.fillRect(u - 1, v, 3, 1);
    c.fillRect(u, v - 1, 1, 3);
  }
  for (const [key, ch] of px) {
    c.fillStyle = fur[ch];
    c.fillRect(x + (key % 32), y + Math.floor(key / 32), 1, 1);
  }
}
