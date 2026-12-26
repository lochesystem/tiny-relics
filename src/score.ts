import type { Strike } from "./run.ts";
import { weapons } from "./data.ts";
import { evolutions, fusions, boons, slimes } from "./catalog.ts";

// The origin travels with the attack even if a child projectile changes its behaviour.
export const origin = (w: Pick<Strike, "fusion" | "evo" | "k">) =>
  w.fusion >= 0 ? 200 + w.fusion : w.evo ? 100 + w.k : w.k;

export function labelFor(id: number): [string, number, string] {
  if (id === 601 || id === 603 || id === 604)
    return [
      "weapon",
      id === 601 ? 13 : id === 603 ? 2 : 11,
      id === 601
        ? "Guarda de retorno"
        : id === 603
          ? "Passo de vento"
          : "Vem comigo!",
    ];
  if (id === 606) return ["weapon", 20, "Eco da sexta badalada"];
  if (id === 500) return ["passive", 11, "Reflexos"];
  if (id >= 400 && boons[id - 400])
    return ["blessing", id - 400, boons[id - 400][0]];
  if (id >= 300 && slimes[id - 300])
    return ["slime", id - 300, slimes[id - 300][0]];
  if (id >= 200 && fusions[id - 200])
    return ["fusion", id - 200, fusions[id - 200][0]];
  if (id >= 100 && evolutions[id - 100])
    return ["evolution", id - 100, evolutions[id - 100][0]];
  if (weapons[id]) return ["weapon", id, weapons[id].name];
  return ["", 0, "Outros"];
}
export function breakdown(amounts: Map<number, number>, total: number) {
  return [...amounts]
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([id, amount]) => {
      const [kind, index, name] = labelFor(id);
      return {
        kind,
        index,
        name,
        amount,
        share: total ? (100 * amount) / total : 0,
      };
    });
}
