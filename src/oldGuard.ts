import { artCache } from "./recovery.ts";
import {
  surface,
  pixels,
  ramp,
  ink,
  brass,
  salt,
  steel,
  jade,
  copper,
} from "./pixels.ts";
const bark = ramp("25172c 482036 743830 a95130 d58641 f9b957 fff0ab");
const moss = ramp("191b33 213139 245643 34813f 83bf3b c5ed65 fff599");
const cache = artCache<number>();
// The knight winds up before charging. The two casters bloom when a zone opens.
export function guardCel(id: number, frame: number, action: number) {
  const key = id * 12 + frame + action * 4;
  const cached = cache.get(key);
  if (cached) return cached;
  const g = surface(72, 48);
  g.translate(35, 43);
  const { line, box, dot, path, oval, poly, star } = pixels(g);
  function stamp(x: number, y: number, p: string[], rows: string) {
    rows
      .trim()
      .split("\n")
      .forEach((r, j) => {
        for (let i = 0; i < r.length; i++)
          if (r[i] !== ".") dot(i + x, j + y, p[Number(r[i])]);
      });
  }
  const step = [0, 1, 0, -1][frame],
    rise = frame % 2;
  const a = id === 0 ? steel : id === 1 ? brass : bark;
  if (!id) {
    const hem = -15 + rise * 2;
    poly(ink, -4, -20, -14, hem, -19, -5, -13, -6, -14, -3, 0, -6, 4, -15);
    path("#962036", 4, -6, -16, -11, hem + 3, -14, -8, -6, -10);
    path("#f64a3f", 1, -6, -18, -13, hem + 1, -16, -8);
  }
  for (const s of [-1, 1]) {
    const x = s * (5 + (action === 2 ? 2 : 0)) + s * step * 2;
    const y = -6 - (step === s ? 2 : 0);
    stamp(
      x - 3,
      y,
      a,
      `011110..
0233200.
01234310
03455520
01222210
.000000.`,
    );
  }
  g.translate(action === 2 ? 2 : 0, -6 - rise + (action === 1 ? 2 : 0));
  oval(0, -6, 10, 9, ink);
  oval(0, -6, 9, 8, a[1]);
  oval(2, -7, 7, 7, a[3]);
  if (!id) {
    g.save();
    g.translate(12, -6);
    g.rotate(action === 2 ? 1.42 : action === 1 ? -0.08 : 0.31 + 0.05 * step);
    stamp(
      -3,
      -19,
      steel,
      `...0...
..060..
.05640.
.05640.
.05630.
.05630.
.05630.
.05630.
.05630.
.05630.
.05630.
.05630.
.04630.
.03420.
..030..`,
    );
    path(ink, 4, -4, -6, 0, -4, 4, -6);
    path(brass[4], 2, -4, -6, 0, -4, 4, -6);
    box(-2, -3, 5, 7, ink);
    box(-1, -2, 3, 4, steel[3]);
    dot(0, 2, brass[4], 2);
    if (action === 1) star(0, -14 + frame, copper[5], 3);
    g.restore();
    for (const s of [-1, 1]) {
      oval(s * 8, -9, 5, 5, ink);
      oval(s * 8, -9, 4, 4, a[2]);
      path(a[4], 2, s * 11, -10, s * 9, -12, s * 7, -12);
      line(s * 11, -7, s * 7, -6, brass[4], 2);
    }
    box(-3, -4, 10, 2, brass[1]);
    box(0, -4, 4, 2, brass[4]);
    const tail = -24 + step;
    path(ink, 6, 0, -21, -2, -26, -8, tail - 1, -14, tail + 4);
    path(copper[2], 4, 0, -21, -2, -26, -8, tail - 1, -14, tail + 4);
    path(copper[4], 2, -1, -26, -7, tail - 2, -11, tail);
    line(-5, tail - 2, -8, tail - 2, copper[5]);
    stamp(
      -7,
      -23,
      a,
      `.....0000000....
...00455554300..
..0455433344430.
.045432223334430
.054322222223330
0443333333333440
0344445555555550
0232100000000010
0232100000000010
0123100000000010
0123431222213430
.01243121212320.
..0123121212320.
....0011111100..
......000000....`,
    );
    box(2, -23, 2, 6, brass[4]);
    line(2, -22, 2, -19, brass[5]);
    for (const x of [-1, 5]) {
      box(x, -15, 3, 2, copper[3]);
      dot(x + 1, -15, salt);
    }
    stamp(
      -15,
      -11,
      brass,
      `.....0000.....
...00455400...
.004532235400.
04532111123540
04211122111240
03211244211230
03212465421230
.032125521230.
.032112211230.
..0321111230..
...04322340...
....043340....
.....0330.....
......00......`,
    );
  } else if (id === 1) {
    for (const s of [-1, 1]) {
      const y = -5 + step * s - (action ? 4 : 0);
      oval(10 * s, y, 3, 4, ink);
      oval(10 * s, y, 2, 3, brass[4]);
      dot(10 * s - 1, y - 2, salt, 2);
    }
    oval(1, -7, 8, 7, brass[3]);
    oval(2, -6, 7, 5, brass[5]);
    for (const x of [-1, 5]) {
      box(x, -9, 2, 4, ink);
      dot(x, -9, salt);
    }
    box(2, -4, 2, 1, copper[2]);
    function cap(x: number, y: number) {
      g.save();
      g.translate(x, y);
      stamp(
        -15,
        -13,
        copper,
        `...........00000000............
........0004555555400..........
......00455444444444300........
.....0455644433333333430.......
....045665333333555533430......
...04555533333356666533430.....
...05433333333356666533330.....
..0443333333333355553333230....
..0433335555333333333322230....
.043333566665333332222255230...
044332256666522222222256652230.
043322225555222211111125521120.
032221111111111144444411111110.
011144455555555566665555544410.
.00454323243434545434323435400.
...001111112222222222111100....
.....00000000000000000000......`,
      );
      g.restore();
    }
    const lift = action === 1 ? 3 : action === 2 ? 1 : 0;
    cap(0, -14 - lift);
    for (const s of [-1, 1]) {
      const x = s * 11,
        y = -23 - lift + step * s;
      line(x, y, x - s * 2, y + 4, ink, 4);
      line(x, y, x - s * 2, y + 4, brass[5], 2);
      oval(x, y, 5, 3, ink);
      oval(x, y, 4, 2, copper[3]);
      dot(x - 2, y - 1, salt, 2);
      line(x - 4, y + 1, x + 4, y + 1, copper[5]);
      if (action) star(x + s * 5, -19 - frame * 2, copper[5]);
    }
  } else {
    for (const s of [-1, 1]) {
      const y = -8 + step * s - (action ? 5 : 0);
      const limb = [s * 6, -10, s * 13, y - 2, s * 14, y + 4];
      path(ink, 7, ...limb);
      path(bark[3], 5, ...limb);
      line(s * 12, y - 3, s * 14, y, bark[5], 2);
      for (let j = -1; j < 2; j++) {
        box(14 * s + j * 3 - 2, y + 1, 4, 7, ink);
        box(14 * s + j * 3 - 1, y + 2, 2, 4, bark[3]);
        dot(14 * s + j * 3 - 1, y + 2, bark[5]);
      }
      const branch = [s * 5, -16, s * 12, -22, s * 13, -28];
      path(ink, 5, ...branch);
      path(bark[3], 3, ...branch);
      path(bark[5], 1, s * 5, -17, s * 11, -22, s * 12, -28);
      path(ink, 4, s * 11, -22, s * 17, -23, s * 18, -26);
      path(bark[4], 2, s * 11, -22, s * 17, -23, s * 18, -26);
    }
    stamp(
      -9,
      -21,
      bark,
      `..00..........00....
.0430000000000430...
.0324555555544320...
032334333333333430..
034321111122333320..
043223333333322340..
032430002342000230..
043200000200000130..
032210000200001230..
032332112341123430..
.04323324443233420..
.03234233333324230..
.04323210001232430..
.0324322333223420...
..032343242434230...
...0324324234230....
....03232423230.....
.....020342020......
........030.........
.........0..........`,
    );
    for (const x of [-4, 4]) {
      box(x, -14, 3, 2, jade[4]);
      dot(x + 1, -14, salt);
      if (action) star(x + 1, -14, jade[5]);
    }
    for (const x of [-15, -7, 1, 8, 16]) {
      const y = (Math.abs(x) > 10 ? -27 : -22) + step + (action ? -2 : 0);
      stamp(
        x - 4,
        y - 4,
        moss,
        `....00....
..005400..
.05654400.
0565433540
0454334430
.03233220.
..002200..
....00....`,
      );
      dot(x + 1, y, brass[4], 2);
    }
  }
  cache.set(key, g.canvas);
  return g.canvas;
}
