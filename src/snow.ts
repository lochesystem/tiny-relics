// One grid for collision-free surface effects and the baked snow. No DOM dependency.
export const seals = [
  [540, 240, 86],
  [291, 611, 54],
  [843, 561, 50],
  [540, 921, 89],
  [233, 1276, 47],
  [823, 1265, 63],
];
export const way = (y: number) =>
  Math.round(540 + Math.sin((y - 240) / 211) * 31);
const width = 540;
let terrain: Uint8Array | undefined;
export function surfaceGrid() {
  if (terrain) return terrain;
  const grid = new Uint8Array(width * 720);
  const { sin, cos, abs } = Math;
  for (let j = 0; j < 720; j++) {
    const y = j * 2;
    const center = way(y);
    for (let i = 0; i < width; i++) {
      const x = i * 2;
      const h =
        sin(x / 65 + y / 49) +
        0.72 * cos(x / 54 - y / 43) +
        0.46 * sin(y / 15 + sin(x / 32)) +
        0.22 * cos(x / 16 + y / 8) +
        0.12 * sin(y / 4 + x / 6);
      const shelf = abs(x - 540) > 455 + 28 * sin(y / 57);
      const drift =
        ((x - 559) / 109) ** 2 + ((y - 382) / 65) ** 2 < 1 + h * 0.14;
      grid[j * width + i] =
        shelf || drift || h > 0.46 ? 1 : abs(x - center) < 53 ? 2 : 0;
    }
  }
  for (const [x, y, r] of seals) {
    for (let j = y - r; j <= y + r; j++)
      for (let i = x - r; i <= x + r; i++)
        if ((i - x) ** 2 + ((j - y) / 0.72) ** 2 <= (r + 2) ** 2)
          grid[(j >> 1) * width + (i >> 1)] = 2;
  }
  return (terrain = grid);
}
export function underfoot(x: number, y: number) {
  return surfaceGrid()[(y >> 1) * width + (x >> 1)] ?? 2;
}
type Mark = {
  x: number;
  y: number;
  side: number;
  dx: number;
  dy: number;
  time: number;
};
export class SnowTravel {
  vx = 0;
  vy = 0;
  marks: Mark[] = [];
  private stride = 2;
  private step = 0;
  steer(dt: number, x: number, y: number, tx: number, ty: number) {
    if (underfoot(x, y) !== 0) {
      this.vx = tx;
      this.vy = ty;
      return;
    }
    const stop = !tx && !ty,
      reverse = tx * this.vx + ty * this.vy < 0;
    const tau = stop ? 0.096 : reverse ? 0.052 : 0.068;
    const weight = 1 - Math.exp(-dt / tau);
    this.vx += (tx - this.vx) * weight;
    this.vy += (ty - this.vy) * weight;
    if (stop && Math.hypot(this.vx, this.vy) < 3) this.vx = this.vy = 0;
  }
  trace(ox: number, oy: number, x: number, y: number, t: number) {
    const dx = x - ox,
      dy = y - oy,
      d = Math.hypot(dx, dy);
    if (!d || d > 25) return;
    while (this.stride <= d) {
      const u = ox + (dx * this.stride) / d,
        v = oy + (dy * this.stride) / d;
      if (underfoot(u, v) === 1) {
        if (this.marks.length >= 640) this.marks.shift();
        this.marks.push({
          x: Math.round(u),
          y: Math.round(v),
          dx: dx / d,
          dy: dy / d,
          side: [1, 0, -1, 0][this.step++ % 4],
          time: t,
        });
      }
      this.stride += 4;
    }
    this.stride -= d;
  }
}
