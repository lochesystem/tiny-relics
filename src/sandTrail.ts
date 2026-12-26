// Anchors in world coordinates. Only actual walking distance contributes to a stride.
export const pools = [
  [182, 955],
  [490, 1180],
  [921, 1335],
];
export const bearings = [
  [547, 247],
  [284, 779],
  [834, 1174],
];
export function water(x: number, y: number) {
  return pools.some(([u, v]) => {
    const j = y - v + 6;
    if (Math.abs(j) > 30) return false;
    const half = Math.round(
      Math.sqrt(900 - j * j) * 1.8 + Math.cos(j * 0.25) * 4,
    );
    return (
      half > 18 &&
      Math.abs(x - u - Math.round(Math.sin(j * 0.18) * 6)) < half - 10
    );
  });
}
export function sandAt(x: number, y: number) {
  if (x < 28 || x > 1052 || y < 56 || water(x, y)) return false;
  for (const [u, v] of bearings) {
    const dx = x - u,
      dy = (y - v) / 0.72,
      d = Math.hypot(dx, dy);
    if (d > 78) continue;
    if (
      d < 16 ||
      d > 64 ||
      Math.abs(Math.sin(4 * Math.atan2(dy, dx))) < Math.max(0, (52 - d) / 40)
    )
      return false;
  }
  return ![
    [163, 392],
    [861, 324],
    [579, 651],
  ].some(([u, v]) => Math.abs(x - u) < 54 && Math.abs(y - v) < 22);
}
export type Print = {
  x: number;
  y: number;
  a: number;
  time: number;
  side: number;
};
export class SandTrail {
  marks: Print[] = [];
  private stride = 5;
  private side = 1;
  walk(ox: number, oy: number, x: number, y: number, t: number) {
    const dx = x - ox,
      dy = y - oy,
      d = Math.hypot(dx, dy);
    if (!d || d > 25) return;
    const a = Math.atan2(dy, dx);
    while (this.stride <= d) {
      const px = Math.round(ox + (dx * this.stride - dy * this.side * 2.5) / d);
      const py = Math.round(oy + (dy * this.stride + dx * this.side * 2.5) / d);
      if (sandAt(px, py)) {
        if (this.marks.length >= 42) this.marks.shift();
        this.marks.push({ x: px, y: py, a, time: t, side: this.side });
      }
      this.side *= -1;
      this.stride += 11;
    }
    this.stride -= d;
  }
}
