import { fresh, type Save } from "./data.ts";
export type Profile = "mapas" | "ceifador";
export function testProfile(query: string, validation = false): Profile | null {
  const id = new URLSearchParams(query).get("teste");
  return id === "mapas" || id === "ceifador" ? id : validation ? "mapas" : null;
}
export const profileKey = (id: Profile) => "twin.tiny.validacao." + id;
export function seedProfile(id: Profile): Save {
  const s = fresh();
  if (id === "ceifador")
    Object.assign(s, {
      sinos: 31,
      wins: 5,
      forestWins: 1,
      duneWins: 1,
      iceWins: 1,
      towerWins: 1,
      visitedDunes: true,
      duneElites: 7,
      kills: 500,
      elites: 3,
      lv: 25,
      best: 899,
    });
  return s;
}
