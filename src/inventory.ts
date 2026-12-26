import { heroes } from "./heroes";
import { bells, clues } from "./ritual";
import { realms } from "./data";
import { sovereign, deathArt, bell } from "./bellArt";
import { mist } from "./mist";
import { curses } from "./pacts";
import { reef } from "./reef";
import { naur } from "./naurArt";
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
  "Maldições",
  "Sinos",
];
const kinds = [
  "weapon",
  "evolution",
  "fusion",
  "passive",
  "blessing",
  "slime",
  "enemy",
  "curse",
  "bell",
] as const;
type Category = (typeof kinds)[number];
const info = {
  bell: bells.map((n, i) => [n, realms[i].name + " • " + clues[i]]),
  weapon: weapons.map((w) => [w.name, w.desc]),
  passive: passiveInfo,
  evolution: evolutions,
  fusion: fusions,
  blessing: boons,
  curse: curses.map(([n, p, c]) => [n, p + " " + c]),
  slime: slimes,
  enemy: enemies.map((name, i) => [
    name,
    i >= 31
      ? (i >= 43 ? "Campanário do Ocaso" : "Geleira dos Ecos") +
        ((i - 31) % 12 === 8 ? " • Chefe" : (i - 31) % 12 > 8 ? " • Elite" : "")
      : i >= 19
        ? "Dunas de Vidro" +
          (i === 27 ? " • Chefe aos 09:00" : i >= 28 ? " • Elite" : "")
        : i === 18
          ? "Às 15:00, fuja da foice. Com cinco sinos e o chefe vencido, conduza a lâmina ao sino."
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
      if (k === "bell") bell(g, 16, 17, id, frame / 7);
      else if (k === "enemy" && (id === 18 || id >= 31)) {
        const n = (id - 31) % 12,
          zone = id >= 43 ? 4 : 3;
        g.save();
        g.translate(16, n === 8 || id === 18 ? 18 : 28);
        if (id === 18) {
          g.scale(0.42, 0.42);
          deathArt(g, -5, 4, frame / 7);
        } else if (n === 8) {
          const scale = zone === 3 ? 0.22 : 0.27;
          g.scale(scale, scale);
          sovereign(g, zone - 2, 0, 0, frame / 7, 1, 0, 0);
        } else {
          if (n > 8) {
            const scale = zone === 3 ? 0.5 : 0.56;
            g.scale(scale, scale);
          } else g.scale(0.76, 0.76);
          mist(g, zone, n > 8 ? [1, 6, 5][n - 9] : n, n > 8, frame / 7);
        }
        g.restore();
      } else if (k === "enemy" && id >= 19) {
        if (id === 27) {
          g.save();
          g.scale(0.28, 0.28);
          naur(g, 54, 103, frame / 7, 1, "idle", 0, 0, 0);
          g.restore();
        } else {
          const s = id > 27 ? (id === 30 ? 48 : 32) : 64;
          g.drawImage(
            reef(id > 27 ? id - 20 : id - 19, frame / 7),
            16 - s / 2,
            (id > 27 ? 28 : 26) - s * 0.875,
            s,
            s,
          );
        }
      } else if (k === "enemy" && (id === 8 || id === 17)) {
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
    rack(b.slots.map(slotIcon), r.pacts.limit) +
    rack(
      b.passives.flatMap((v, i) => (v ? [picture("passive", i)] : [])),
      4,
    ) +
    rack(
      [
        ...b.blessings.map((id) => picture("blessing", id)),
        ...(r.pacts.id >= 0 ? [picture("curse", r.pacts.id)] : []),
      ],
      r.pacts.id >= 0 ? 4 : 3,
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
    line(
      `<canvas data-portrait="${r.talent.id}" data-alt="${+r.save.suits[r.talent.id]}" width="24" height="32"></canvas>`,
      heroes[r.talent.id][0] + " · " + heroes[r.talent.id][1],
      heroes[r.talent.id][2] + "<br>Maestria · " + r.talent.progress(r),
    ) +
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
                : b.passives[recipes[id]]
                  ? "✓ " + passiveInfo[recipes[id]][0] + " • alcance o nível 8"
                  : "Falta " + passiveInfo[recipes[id]][0])
            : info[kind][id][1];
        if (kind === "weapon") {
          for (const pair of pairs) {
            if (!pair.includes(id)) continue;
            const partner = b.slots.find(
              (v) =>
                v.id !== id &&
                pair.includes(v.id) &&
                v.fusion < 0 &&
                !v.evolved,
            );
            if (partner)
              hint +=
                "<br>Fusão com " +
                name(partner) +
                (partner.level === 8 && s.level === 8
                  ? " • abra um baú lendário"
                  : " • leve as duas ao nível 8 sem evoluir");
          }
        }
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
    (r.pacts.id >= 0
      ? line(
          picture("curse", r.pacts.id),
          ...(info.curse[r.pacts.id] as [string, string]),
        )
      : "") +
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
    if (b.passives[recipes[id]]) sub += " • Passiva equipada";
  } else if (kind === "passive") {
    const v = b.passives[id],
      s = b.slots.find(
        (s) => !s.evolved && s.fusion < 0 && recipes[s.id] === id,
      );
    top = v ? "Passivo • " + v + " → " + (v + 1) : "Novo passivo";
    if (s) sub += " • Combina com " + name(s);
  } else if (kind === "fusion") top = "Fusão • libera 1 espaço";
  else if (kind === "evolution") {
    top = "Evolução";
    const blocked = pairs.flatMap((pair, i) =>
      pair.includes(id) &&
      b.slots.some(
        (s) => s.id !== id && pair.includes(s.id) && !s.evolved && s.fusion < 0,
      )
        ? [fusions[i][0]]
        : [],
    );
    if (blocked.length) sub += " • Impede " + blocked.join(", ");
  } else top = "Bênção";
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
    kind === "bell"
      ? !!(s.sinos & (1 << id))
      : kind === "weapon"
        ? flags[id]
        : s.seen.includes(kind + ":" + id);
  const count = kinds.reduce(
    (n, kind) => n + info[kind].filter((_, id) => known(kind, id)).length,
    0,
  );
  const total = kinds.reduce((n, kind) => n + info[kind].length, 0);
  let [n, d] = entries[i],
    hint =
      k === "curse"
        ? "Visite o Mercado Submerso nas Dunas."
        : "Continue explorando os biomas.";
  const seen = known(k, i);
  if (k === "bell")
    hint = "Vença " + realms[i].boss + " em " + realms[i].name + ".";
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
