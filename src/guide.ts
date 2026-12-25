import { type Save, weapons, fresh } from "./data.ts";
import {
  passiveInfo,
  recipes,
  slimes,
  fusions,
  evolutions,
} from "./catalog.ts";
import { Run } from "./run.ts";
import { slot } from "./progression.ts";

export type Guide = { v: 1; mode: "ask" | "on" | "off"; done: string[] };
export function preference(save: Save, raw: string | null): Guide {
  try {
    const g = JSON.parse(raw || "null");
    if (
      g?.v === 1 &&
      ["ask", "on", "off"].includes(g.mode) &&
      Array.isArray(g.done)
    )
      return g;
  } catch {}
  const veteran =
    save.runs ||
    save.wins ||
    save.kills ||
    save.best ||
    save.sinos ||
    save.coins ||
    save.perks.some(Boolean) ||
    save.lv > 1 ||
    save.seen.length > 1;
  return { v: 1, mode: veteran ? "off" : "ask", done: [] };
}
export const lessons = [
  [
    "Primeiros passos",
    "Arraste no campo, use WASD, as setas ou o analógico. A arma ataca sozinha quando o alvo entra no alcance. Recolha cristais azuis para encher a barra de experiência e subir de nível.",
  ],
  [
    "Armas e afinidades",
    "A arma inicial dá uma afinidade especial durante a partida. Escolha outra arma para atacar junto ou repita uma para melhorá-la até o nível 8. Certos pactos reduzem os espaços de quatro para dois.",
  ],
  [
    "Passivas e combinações",
    "Você pode levar quatro tipos de passiva. " +
      passiveInfo[0][0] +
      " dá " +
      passiveInfo[0][1] +
      " na hora e prepara a evolução da espada. Confira o que falta em Pausa → Mochila e receitas.",
  ],
  [
    "Evoluções",
    "Leve " +
      weapons[0].name +
      " ao nível 8 e equipe " +
      passiveInfo[recipes[0]][0] +
      ". Abra um baú e escolha " +
      evolutions[0][0] +
      ". Depois de evoluir, a espada não pode mais entrar numa fusão nesta partida.",
  ],
  [
    "Fusões",
    "Leve " +
      weapons[0].name +
      " e " +
      weapons[1].name +
      " ao nível 8, sem evoluir. Em um baú lendário, escolha " +
      fusions[0][0] +
      ". As duas armas viram uma e liberam um espaço. Não é preciso ter uma passiva.",
  ],
  [
    "Slimes",
    "Seu slime recolhe cristais. Aos 05:00 ele muda de forma de acordo com seu equipamento e seus atributos. Veja as formas descobertas no Livro de Relíquias.",
  ],
  [
    "Relíquias e bênçãos",
    "No acampamento, gaste moedas em Relíquias para melhorar as próximas aventuras. As bênçãos e passivas que escolher durante a partida só valem até ela terminar.",
  ],
  [
    "Mercado e maldições",
    "Aproxime-se do mercador e abra o mercado. Leia o ganho e o preço antes de confirmar. A maldição dura até o fim da partida. Você pode sair sem aceitar.",
  ],
  [
    "Chefes e sinos",
    "Na aventura normal o chefe chega aos 09:00. Leia os avisos no chão e observe o movimento antes de desviar. Cada chefe guarda um sino. Confira os que faltam em Sinos, no menu.",
  ],
];
export function hintFor(r: Run, guide: Guide) {
  if (guide.mode !== "on") return;
  for (const [index, o] of r.offers.entries()) {
    let key: string = o.kind,
      text = "";
    if (o.kind === "weapon") {
      const own = r.build.slots.find((s) => s.id === o.id);
      key = own ? "levelUp" : "second";
      text = own
        ? "Repita uma arma para subir o nível dela."
        : "Uma arma nova ataca junto com a sua.";
    } else if (o.kind === "passive") {
      const s = r.build.slots.find(
        (s) => recipes[s.id] === o.id && !s.evolved && s.fusion < 0,
      );
      key = s ? "pair" : "passive";
      text = s
        ? "Esta passiva também prepara a evolução de " +
          weapons[s.id].name +
          "."
        : "Passivas melhoram seu personagem nesta partida.";
    } else if (o.kind === "fusion")
      text = "Duas armas viram uma. Você ganha um espaço.";
    else if (o.kind === "evolution")
      text =
        "Sua arma está pronta para evoluir. Confira se quer guardar o par para uma fusão.";
    else if (o.kind === "blessing")
      text = "Escolha um bônus para o resto da partida.";
    else if (o.kind === "element")
      text = "Um encanto fortalece seus ataques nesta partida.";
    if (text && !guide.done.includes(key)) return { key, text, index };
  }
}
export function liveLesson(r: Run, guide: Guide, input: string) {
  if (
    guide.mode !== "on" ||
    r.boss ||
    r.reaper ||
    r.mode !== "play" ||
    r.lastWarning
  )
    return;
  const show = (key: string) => !guide.done.includes(key);
  if (show("move"))
    return {
      key: "move",
      text:
        input === "touch"
          ? "Arraste no campo para andar."
          : input === "pad"
            ? "Use o analógico para andar."
            : "Use WASD ou as setas para andar.",
      point: r.p,
    };
  if (r.build.morphed && show("slime"))
    return {
      key: "slime",
      text: slimes[r.build.slime].join(" • "),
      point: r.slime,
    };
  if (r.xp > 0 && show("xp"))
    return {
      key: "xp",
      text: "Complete a barra azul para subir de nível.",
      target: "exp",
    };
  if (r.drops.length && show("drop"))
    return {
      key: "drop",
      text: "Pegue o cristal para ganhar experiência.",
      point: r.drops[0],
    };
  if (!r.damage && show("attack"))
    return {
      key: "attack",
      text: "A arma ataca sozinha quando o inimigo se aproxima.",
      target: "mainWeapon",
    };
}
export function rehearsal(id: number, route?: "fusion" | "evolution" | "base") {
  let seed = 831;
  const r = new Run(
    id,
    fresh(),
    [],
    () => {},
    0,
    () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  );
  r.save.shake = r.save.text = false;
  r.enemies = [];
  r.inv = 99;
  r.spawnIn = r.nextChest = r.nextWave = r.nextElite = 999;
  r.need = 1e7;
  if (route) {
    r.build.slots = [0, 1].map((i) => ({ ...slot(i), level: 8 }));
    r.build.passives[recipes[0]] = 1;
    r.stats[0] = 18;
    if (route !== "base") {
      r.build.offer(r, true, true);
      const idx = r.offers.findIndex((o) => o.kind === route && o.id === 0);
      if (idx < 0) throw Error("Receita de treino ausente");
      r.choose(idx);
    }
  }
  for (const [x, y] of [
    [37, 1],
    [62, -21],
    [73, 18],
    [-45, 6],
    [-73, -17],
    [88, -3],
  ]) {
    Object.assign(r.spawn(0), {
      x: r.p.x + x,
      y: r.p.y + y,
      v: 0,
      cd: 99,
      hp: 50000,
      max: 50000,
      face: x > 0 ? -1 : 1,
    });
  }
  return r;
}
