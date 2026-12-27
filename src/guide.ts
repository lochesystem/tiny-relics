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
    "Arraste na tela para andar. No teclado, use WASD ou as setas. No controle, use o analógico.",
    "Aventureiro • A Última Tralha libera no nível 5. Use o leão, F ou X padrão para eliminar comuns próximos sem saque e afastar os demais em círculo. Elites resistem. Bloqueado em chefes.",
    "Feiticeira • Eclipse Arcano no nível 5. Toque no olho ou use F ou X. Ao fechar, o olho elimina comuns próximos sem saque e empurra os demais. Elites resistem. Bloqueado em chefes.",
    "Amaldiçoado • Pacto Incandescente no nível 5. Toque no punho ou use F ou X. O grito afasta a horda. Por 6 s, siga em movimento enquanto os Punhos do Pacto atacam comuns automaticamente. Sem cura ou saque pelo especial. Elites resistem. Bloqueado em chefes.",
    "Herdeiro • Réquiem da Morte no nível 5. Toque no sino ou use F ou X. O impulso afasta a horda. Durante 30 s você é imortal. A cada 5 s um sino elimina todos os comuns e concede o saque normal, sem baús lendários. Após o sexto, mova-se por 5 s sem atacar. Elites resistem. Bloqueado em chefes.",
    "Domador • Colo de Gigante no nível 5. Toque no slime ou use F ou X. O impacto elimina comuns sem saque e a onda afasta os demais. Seu slime abre espaço. Guie a dupla para fora do cerco antes que as mãos baixem. Você tem 5 s. Elites resistem. Bloqueado em chefes.",
    "Caçadora • Rasante de Outono no nível 5. Mire a saída e toque no açor ou use F ou X. O açor limpa o caminho sem saque e o pouso afasta a horda. Elites resistem. Bloqueado em chefes.",
    "Cavaleiro • Portão da Aurora no nível 5. Com o escudo, F ou X, elimine comuns à frente sem saque e afaste os demais em círculo. Elites resistem. Bloqueado em chefes.",
    "A arma ataca sozinha. Desvie dos inimigos e recolha cristais azuis para subir de nível.",
    "Ao subir de nível, escolha uma melhoria. Sortear troca as opções, Pular recusa a recompensa e Banir remove uma opção da partida. Cada ação gasta uma carga.",
  ],
  [
    "Armas e afinidades",
    "Sua arma inicial dá uma habilidade especial, a afinidade. Confira o efeito ao escolher a arma.",
    "Escolha outra arma para atacar junto ou repita uma para melhorá-la até o nível 8.",
    "Há quatro espaços de arma. Alguns pactos reduzem o limite para dois.",
    "Para pular uma dica, use Q ou Anterior no controle. Para encerrar o guia, use E ou Próxima.",
  ],
  [
    "Passivas e combinações",
    "Equipe até quatro tipos de passiva. Elas melhoram seus atributos durante a partida.",
    `A ${passiveInfo[0][0]} dá ${passiveInfo[0][1]} e prepara a evolução da espada.`,
    "Abra Pausa → Mochila e receitas para ver quais itens faltam.",
  ],
  [
    "Evoluções",
    `Leve a ${weapons[0].name} ao nível 8.`,
    `Equipe a passiva ${passiveInfo[recipes[0]][0]}.`,
    `Abra um baú e escolha ${evolutions[0][0]}. Depois de evoluir, a espada não pode entrar numa fusão nesta partida.`,
  ],
  [
    "Fusões",
    `Leve ${weapons[0].name} e ${weapons[1].name} ao nível 8. Deixe as duas sem evoluir.`,
    `Abra um baú lendário e escolha ${fusions[0][0]}.`,
    "As duas armas viram uma e liberam um espaço. Você pode fazer a fusão sem passiva.",
  ],
  [
    "Slimes",
    "Seu slime recolhe cristais de experiência para você.",
    "Aos 05:00, ele muda de forma de acordo com seu equipamento e seus atributos.",
    "Abra o Livro de Relíquias para ver as formas que já descobriu.",
  ],
  [
    "Relíquias e bênçãos",
    "No acampamento, abra Relíquias e gaste moedas em melhorias permanentes.",
    "As bênçãos e passivas escolhidas durante uma aventura só valem até o fim daquela partida.",
  ],
  [
    "Mercado e maldições",
    "Aproxime-se do mercador e abra o mercado.",
    "Compare o benefício do pacto com o preço da maldição. Os efeitos duram até o fim da partida.",
    "Se o preço for alto demais, saia sem aceitar.",
  ],
  [
    "Chefes e sinos",
    "Na aventura normal, o chefe chega aos 09:00. Observe os avisos no chão e desvie antes do golpe.",
    "Derrote o chefe para ganhar o sino do bioma. Confira os que faltam em Sinos, no acampamento.",
    "Reúna os cinco sinos para desafiar o Ceifador.",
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
