// Only module-level caches live for the lifetime of the game. Terrain-local
// atlases belong to their generator and are discarded along with its floor.
const caches: { clear(): void }[] = [];
export function artCache<K>() {
  const cache = new Map<K, HTMLCanvasElement>();
  caches.push(cache);
  return cache;
}
export function resetArt() {
  for (const cache of caches) cache.clear();
}

let lost = false;
export function watchFloor(floor: HTMLCanvasElement) {
  // Detached canvases don't bubble events to the game board.
  floor.addEventListener?.("contextlost", () => {
    lost = true;
  });
  floor.addEventListener?.("contextrestored", () => {
    lost = true;
  });
}
export function takeFloorLoss() {
  const result = lost;
  lost = false;
  return result;
}

// A restored 2D context can report healthy while its bitmap is empty.
// All five floors have opaque, non-black ground at the center.
export function missingFloor(floor: HTMLCanvasElement) {
  const g = floor.getContext("2d");
  if (!g || g.isContextLost?.()) return true;
  const pixels = g.getImageData(floor.width / 2, floor.height / 2, 3, 3).data;
  return !pixels.some((v, i) => i % 4 !== 3 && v > 0);
}
