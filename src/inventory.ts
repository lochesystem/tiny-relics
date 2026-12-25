import { drawBoss } from "./bossArt.ts";
import { art, type ArtKind } from "./relicArt";
import {
  affinities,
  passiveInfo,
  evolutions,
  boons,
  slimes,
  fusions,
  recipes,
  pairs,
  enemies,
} from "./catalog";
import { type Save, unlocked, weapons, stats, labels } from "./data";
import { type Slot, type Offer } from "./progression";
import type { Run } from "./run";
import { badge } from "./icons";
const pages = [
  "Armas",
  "Evoluções",
  "Fusões",
  "Passivos",
  "Bênçãos",
  "Slimes",
  "Bestiário",
];
const kinds = [
  "weapon",
  "evolution",
  "fusion",
  "passive",
  "blessing",
  "slime",
  "enemy",
] as const;
type Category = (typeof kinds)[number];
const info = {
  weapon: weapons.map((w) => [w.name, w.desc]),
  passive: passiveInfo,
  evolution: evolutions,
  fusion: fusions,
  blessing: boons,
  slime: slimes,
  enemy: enemies.map((name, i) => [
    name,
    i === 18
      ? "Aparece aos 15 minutos. Um toque encerra a partida."
      : (i >= 9 ? "Floresta da Lua" : "Ruínas da Brasa") +
        (i % 9 === 8 ? " • Chefe aos 09:00" : ""),
  ]),
};
export function picture(kind: Category, id: number, animate = false) {
  return (
    '<canvas width="32" height="32" aria-hidden="true" class="icon" data-ink="' +
    kind +
    ":" +
    id +
    '"' +
    (animate ? " data-glint" : "") +
    "></canvas>"
  );
}
export const weaponIcon = (id: number) => picture("weapon", id);
export function paint(
  root: HTMLElement,
  forest: HTMLCanvasElement,
  mobs: HTMLImageElement,
  frame = 0,
  animated = false,
) {
  root
    .querySelectorAll<HTMLCanvasElement>(
      animated ? "canvas[data-glint]" : "canvas[data-ink]",
    )
    .forEach((c) => {
      let [k, n] = c.dataset.ink!.split(":"),
        id = +n,
        g = c.getContext("2d")!;
      g.clearRect(0, 0, 32, 32);
      g.imageSmoothingEnabled = false;
      if (k === "enemy" && (id === 8 || id === 17)) {
        g.save();
        g.scale(0.31, 0.31);
        drawBoss(g, id === 17, 52, 55, frame / 7, 1, "idle", 0, 0);
        g.restore();
      } else if (k === "enemy")
        g.drawImage(
          id < 9 ? mobs : forest,
          32 * (frame % 4),
          32 * (id < 9 ? id : id - 9),
          32,
          32,
          0,
          0,
          32,
          32,
        );
      else g.drawImage(art(k as ArtKind, id, frame % 8), 0, 0, 32, 32);
    });
}
function equipped(s: Slot): [ArtKind, number] {
  return s.fusion >= 0
    ? ["fusion", s.fusion]
    : [s.evolved ? "evolution" : "weapon", s.id];
}
function name(s: Slot) {
  const [kind, id] = equipped(s);
  return info[kind][id][0];
}
function slotIcon(s: Slot) {
  return picture(...equipped(s));
}
export function belt(r: Run) {
  const b = r.build;
  const rack = (a: string[], n: number) =>
    "<div>" +
    Array.from(
      { length: n },
      (_, i) => "<span>" + (a[i] || "") + "</span>",
    ).join("") +
    "</div>";
  return (
    rack(b.slots.map(slotIcon), 4) +
    rack(
      b.passives.flatMap((v, i) => (v ? [picture("passive", i)] : [])),
      4,
    ) +
    rack(
      b.blessings.map((id) => picture("blessing", id)),
      3,
    )
  );
}
export function bag(r: Run) {
  let b = r.build;
  const line = (img: string, n: string, d: string) =>
    '<div class="entry">' +
    img +
    "<div><b>" +
    n +
    "</b><small>" +
    d +
    "</small></div></div>";
  return (
    '<div class="tag">Afinidade • ' +
    affinities[r.weapon][0] +
    "</div><h2>Mochila</h2><small>" +
    affinities[r.weapon][1] +
    '</small><div class="bag">' +
    b.slots
      .map((s) => {
        let [kind, id] = equipped(s);
        let hint =
          kind === "weapon"
            ? "Nv. " +
              s.level +
              "/8 • " +
              (s.level === 8 && b.passives[recipes[id]]
                ? "Abra um baú para evoluir"
                : "Evolui no nível 8 com " + passiveInfo[recipes[id]][0])
            : info[kind][id][1];
        return line(slotIcon(s), name(s), hint);
      })
      .join("") +
    b.passives
      .map((v, i) =>
        v
          ? line(
              picture("passive", i),
              passiveInfo[i][0] + " • " + v + "/5",
              passiveInfo[i][1] + " por nível",
            )
          : "",
      )
      .join("") +
    b.blessings
      .map((id) =>
        line(
          picture("blessing", id),
          boons[id][0],
          id === 9 && r.revived ? "Já utilizado" : boons[id][1],
        ),
      )
      .join("") +
    line(
      picture("slime", b.slime, true),
      slimes[b.slime][0],
      slimes[b.slime][1],
    ) +
    "</div><small>" +
    r.kills +
    " abates • " +
    r.damage +
    " de dano • " +
    r.coins +
    " moedas</small>"
  );
}
export function offerView(o: Offer, r: Run) {
  const { kind, id } = o,
    b = r.build;
  if (kind === "element")
    return ["Encanto", stats[id], "+" + o.bonus + "% " + labels[id], badge(id)];
  if (kind === "coins" || kind === "heal")
    return [
      "Reserva",
      kind === "coins" ? "Bolsa de moedas" : "Fruta da floresta",
      "+" + o.bonus + (kind === "coins" ? " moedas" : " de vida"),
      badge(kind === "coins" ? 5 : 2),
    ];
  const [n, d] = info[kind][id];
  let sub = d,
    top = pages[kinds.indexOf(kind)];
  if (kind === "weapon") {
    const w = b.slots.find((s) => s.id === id);
    top = w ? "Arma • " + w.level + " → " + (w.level + 1) : "Arma nova";
    if (w)
      sub =
        "+21% de dano base e +5% de velocidade" +
        ([2, 4, 6].includes(w.level) ? " • " + weapons[id].special : "");
    if (b.passives[recipes[id]]) sub += " • Par equipado";
  } else if (kind === "passive") {
    const v = b.passives[id],
      s = b.slots.find(
        (s) => !s.evolved && s.fusion < 0 && recipes[s.id] === id,
      );
    top = v ? "Passivo • " + v + " → " + (v + 1) : "Novo passivo";
    if (s) sub += " • Combina com " + name(s);
  } else if (kind === "fusion") top = "Fusão • libera 1 espaço";
  else if (kind === "evolution") top = "Evolução";
  else top = "Bênção";
  return [top, n, sub, picture(kind, id, true)];
}
export function ingredients(o: Offer) {
  if (o.kind === "evolution")
    return weaponIcon(o.id) + picture("passive", recipes[o.id]);
  if (o.kind === "fusion") return pairs[o.id].map(weaponIcon).join("");
  return "";
}
export function book(s: Save, p: number, i: number) {
  const k = kinds[p],
    entries = info[k],
    flags = unlocked(s);
  const known = (kind: Category, id: number) =>
    kind === "weapon" ? flags[id] : s.seen.includes(kind + ":" + id);
  const count = kinds.reduce(
    (n, kind) => n + info[kind].filter((_, id) => known(kind, id)).length,
    0,
  );
  const total = kinds.reduce((n, kind) => n + info[kind].length, 0);
  let [n, d] = entries[i],
    hint = "Continue explorando os dois biomas.";
  const seen = known(k, i);
  if (k === "weapon") {
    hint = weapons[i].unlock;
    d += " • " + affinities[i][0];
  }
  if (k === "evolution") {
    hint = flags[i]
      ? weapons[i].name +
        " no nível 8 + " +
        (known("passive", recipes[i]) || seen
          ? passiveInfo[recipes[i]][0]
          : "passivo desconhecido") +
        " • Abra um baú."
      : "Libere a arma correspondente no arsenal.";
    if (seen) d += " " + hint;
  }
  if (k === "fusion") {
    hint =
      pairs[i]
        .map((id) => (flags[id] || seen ? weapons[id].name : "???"))
        .join(" + ") + " • Nível 8, sem evoluir. Abra um baú lendário.";
    if (seen) d += " " + hint;
  }
  if (k === "passive") hint = "Escolha este passivo ao subir de nível.";
  if (k === "blessing")
    hint = "Escolha uma bênção aos 3 ou 6 minutos, ou após o chefe.";
  if (k === "slime")
    hint =
      i === 6
        ? "Combine três encantos antes dos 5 minutos."
        : "Sua combinação de itens transforma o slime aos 5 minutos.";
  return (
    '<div class="tag">Livro de Relíquias • ' +
    count +
    " / " +
    total +
    '</div><div class="row turn"><button class="btn" aria-label="Página anterior" data-a="prevPage">‹</button><h2>' +
    pages[p] +
    '</h2><button class="btn" aria-label="Próxima página" data-a="nextPage">›</button></div><div class="shelf">' +
    entries
      .map(
        ([title], id) =>
          '<button aria-label="' +
          (known(k, id) ? title : "Desconhecido " + (id + 1)) +
          '" class="' +
          (i === id ? "picked " : "") +
          (known(k, id) ? "" : "secret") +
          '" data-a="entry' +
          id +
          '">' +
          picture(k, id) +
          "</button>",
      )
      .join("") +
    '</div><div class="entry feature ' +
    (seen ? "" : "secret") +
    '">' +
    picture(k, i, true) +
    "<div><h3>" +
    (seen ? n : "???") +
    "</h3><small>" +
    (seen ? d : hint) +
    "</small></div></div>"
  );
}
