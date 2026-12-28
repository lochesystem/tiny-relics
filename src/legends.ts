export type Mark = {
  id: string;
  mode: number;
  hero: number;
  ms: number;
  cycles: number;
  survival: number;
  at: number;
};
export type Attempt = {
  id: string;
  mode: number;
  hero: number;
  owner: string;
  best: number;
  last: number;
};
export const keys = [
  "all",
  "aventureiro",
  "cavaleiro",
  "feiticeira",
  "cacadora",
  "domador",
  "amaldicoado",
  "herdeiro",
];
export function board(mode: number, hero: number) {
  if (
    !Number.isInteger(hero) ||
    hero < -1 ||
    hero > 6 ||
    ![0, 1].includes(mode)
  )
    throw Error("Placar inválido");
  return (mode ? "carry_" : "classic_") + keys[hero + 1];
}
export function score(cycles: number, openMs: number) {
  if (![cycles, openMs].every((n) => Number.isSafeInteger(n) && n >= 0))
    throw Error("Ciclo inválido");
  const ms = cycles * 300000 + Math.min(299990, Math.floor(openMs / 10) * 10);
  if (!Number.isSafeInteger(ms)) throw Error("Marca inválida");
  return ms;
}
export function stamp(ms: number) {
  const p = (n: number) => String(Math.floor(n)).padStart(2, "0");
  return (
    (ms >= 3600000 ? p(ms / 3600000) + ":" : "") +
    p((ms / 60000) % 60) +
    ":" +
    p((ms / 1000) % 60) +
    "," +
    p((ms / 10) % 100)
  );
}
// The same UTC-7 boundary as Play Games, including Sunday at midnight.
export function periodKey(at: number, period: number) {
  const day = Math.floor((at - 7 * 3600000) / 86400000);
  return period === 0 ? day : period === 1 ? Math.floor((day + 4) / 7) : 0;
}
export function localRows(
  rows: Mark[],
  mode: number,
  hero: number,
  period: number,
  at = Date.now(),
) {
  return rows
    .filter(
      (m) =>
        m.mode === mode &&
        (hero < 0 || hero === m.hero) &&
        periodKey(m.at, period) === periodKey(at, period),
    )
    .sort((a, b) => b.ms - a.ms || a.at - b.at)
    .slice(0, 5);
}
export function retain(rows: Mark[], mark: Mark) {
  const previous = rows.find((m) => m.id === mark.id);
  if (previous && previous.ms >= mark.ms) return rows;
  const all = [mark, ...rows.filter((m) => m.id !== mark.id)],
    keep = new Set<Mark>();
  for (const mode of [0, 1])
    for (let hero = -1; hero < 7; hero++)
      for (let period = 0; period < 3; period++)
        for (const row of localRows(all, mode, hero, period, mark.at))
          keep.add(row);
  return [...keep];
}
export function readList<T>(key: string, valid: (item: T) => boolean): T[] {
  try {
    const a = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(a) ? a.filter((x) => x && valid(x)) : [];
  } catch {
    return [];
  }
}
export function writeList(key: string, rows: unknown[]) {
  try {
    localStorage.setItem(key, JSON.stringify(rows));
    return true;
  } catch {
    return false;
  }
}
export function records(key: string) {
  return readList<Mark>(
    key,
    (m) =>
      typeof m.id === "string" &&
      [0, 1].includes(m.mode) &&
      Number.isInteger(m.hero) &&
      m.hero >= 0 &&
      m.hero < 7 &&
      [m.ms, m.at, m.cycles, m.survival].every(
        (n) => Number.isSafeInteger(n) && n >= 0,
      ) &&
      m.ms > 0,
  );
}
export type Delivery = Mark & { owner: string; target: number };
export function enqueue(queue: Delivery[], m: Mark, owner: string) {
  if (!owner || m.ms <= 0) return queue;
  const keep = queue.filter(
    (q) => q.at <= m.at && periodKey(q.at, 0) === periodKey(m.at, 0),
  );
  for (const target of [-1, m.hero]) {
    const i = keep.findIndex(
      (q) => q.owner === owner && q.target === target && q.mode === m.mode,
    );
    const item = { ...m, owner, target };
    if (i < 0) keep.push(item);
    else if (keep[i].ms < m.ms) keep[i] = item;
  }
  return keep.slice(-64);
}
