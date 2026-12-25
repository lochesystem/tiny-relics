import { curses } from "./pacts";
import { picture } from "./inventory";
import { moves } from "./nauro";
import { camp } from "./camp";
import { studio } from "./studio";
import { reef } from "./reef";
import { naur } from "./naurArt";
import { affinities, enemies, pairs, evolutions, fusions } from "./catalog";
import { slot, discover } from "./progression";
import {
  bag,
  belt,
  book,
  ingredients,
  offerView,
  paint,
  weaponIcon as icon,
} from "./inventory";
import { art } from "./relicArt";
import Phaser from "phaser";
import "./style.css";
import { realms, fresh, unlocked, weapons, clock } from "./data";
import { Run } from "./run.ts";
import { View, hero, mobs, player } from "./draw";
import { Input } from "./input";

import { music, sfx, volume, unlockAudio, needsGesture } from "./audio";

const $ = (id: string) => document.getElementById(id)!;
const app = $("app"),
  ui = $("ui"),
  cover = $("cover"),
  hud = $("hud");
let skipStudio: (() => void) | undefined;
let state = "studio",
  save = fresh(),
  region = 0,
  selected = 0,
  focus = 0,
  run: Run,
  view: View,
  paused = false,
  prior: boolean[] = [],
  track = "",
  savedKills = 0,
  savedElites = 0,
  savedCoins = 0;
const demo = import.meta.env.MODE === "showcase";
const key = demo ? "twin.tiny.dunes.preview" : "twin.tiny.v1";
try {
  Object.assign(save, JSON.parse(localStorage.getItem(key) || "{}"));
} catch {}
if (demo) {
  Object.assign(save, {
    wins: Math.max(save.wins, 2),
    forestWins: Math.max(save.forestWins, 1),
    visitedDunes: true,
    duneElites: 7,
    kills: Math.max(save.kills, 500),
    elites: Math.max(save.elites, 3),
    best: Math.max(save.best, 540),
    lv: Math.max(save.lv, 20),
  });
  region = 2;
  selected = 14;
}
save.v = 2;
if (!Array.isArray(save.seen)) save.seen = [];
discover(save, "slime", 0);
if (save.wins) discover(save, "enemy", 8);
if (save.forestWins) discover(save, "enemy", 17);
let pageNo = 0,
  entryNo = 0,
  banning = false,
  lastArtFrame = -1,
  revealTimer = 0;
function store() {
  try {
    localStorage.setItem(key, JSON.stringify(save));
  } catch {}
  volume(save.music, save.effects);
}
store();
function song(t: string) {
  if (track !== t || t === "menu") {
    track = t;
    music(t);
  }
}
function btn(text: string, action: string, cls = "") {
  return (
    '<button class="btn ' +
    cls +
    '" data-a="' +
    action +
    '">' +
    text +
    "</button>"
  );
}
const back = () => btn("Voltar", "back");
const tag = (s: string) => '<div class="tag">' + s + "</div>";
const title = (s: string) => "<h2>" + s + "</h2>";
const row = (s: string, v: any) =>
  '<div class="row"><span>' + s + "</span><b>" + v + "</b></div>";
const logo = '<h1 class="logo"><span><b>✦</b> TINY <b>✦</b></span>RELICS</h1>';
const padButtons = ["Confirmar", "Voltar", "Pausa", "Anterior", "Próxima"];
const input = new Input(save, app, () => state === "play", navigate);
const list = () =>
  Array.from(ui.querySelectorAll<HTMLButtonElement>("button:not([hidden])"));
function select(i: number) {
  const all = list();
  focus = (i + all.length) % all.length || 0;
  all.forEach((b, n) =>
    b.classList.toggle("focus", n === focus && input.last !== "touch"),
  );
  if (input.last !== "touch" && all[focus]?.closest(".panel"))
    all[focus].scrollIntoView({ block: "nearest" });
}
function page(id: string, html: string, idx = 0) {
  input.release();
  state = id;
  cover.hidden =
    (!!run && paused) ||
    [
      "level",
      "chest",
      "win",
      "loss",
      "play",
      "pause",
      "reveal",
      "bag",
    ].includes(id);
  ui.dataset.state = id;
  ui.className = id === "intro" || id === "play" ? "" : "shade";
  ui.innerHTML =
    id === "intro" || id === "play"
      ? html
      : '<section class="panel">' + html + "</section>";
  paint(ui, view.sprites, mobs);
  select(idx);
}
function intro() {
  song("menu");
  page(
    "intro",
    logo +
      '<button class="start plain" data-a="menu">Toque para começar</button><button class="titleSound plain" data-a="sound" hidden>Ativar som</button><footer>TWIN TAILS</footer>',
  );
}
const animateCamp = camp($("living") as HTMLCanvasElement);
function menu() {
  volume(save.music, save.effects);
  paused = false;
  hud.innerHTML = "";
  song("menu");
  page(
    "menu",
    tag("Twin Tails • 0.5.2") +
      title("Tiny Relics") +
      btn("Bioma • " + realms[region].name + " ›", "realms", "region") +
      btn("Jogar", "arsenal", "gold") +
      (demo
        ? btn("Ver ataques", "effects", "gold") +
          btn("Ver monstros", "gallery") +
          btn("Treino • Nauro", "duel") +
          btn("Treino • Pactos", "merchant") +
          btn("Treino • Fusões", "combine")
        : "") +
      btn(
        "Arsenal  ·  " + unlocked(save).filter(Boolean).length + "/16",
        "collection",
      ) +
      btn("Relíquias  ·  " + save.coins + " moedas", "relics") +
      btn("Livro de Relíquias", "book") +
      btn("Conquistas", "ach") +
      btn("Configurações", "settings") +
      btn("Tela inicial", "intro"),
    1,
  );
}
function regions() {
  page(
    "realms",
    tag("Mapa da aventura") +
      title("Escolha o bioma") +
      realms
        .map((r, i) =>
          btn(
            '<div class="landscape"></div><b>' +
              r.name +
              "</b><small>" +
              (i === 2 && !save.forestWins
                ? "Vença o Cervo do Eclipse para liberar"
                : i && !save.wins
                  ? "Vença o Guardião da Brasa para liberar"
                  : r.boss + " • 09:00") +
              "</small>",
            "land" + i,
            "land " +
              ((i === 2 ? !save.forestWins : i && !save.wins) ? "fog" : ""),
          ),
        )
        .join("") +
      (save.duneWins
        ? btn(
            "Mercado em outros biomas • " +
              (save.market ? "Ativo" : "Desligado"),
            "toggleMarket",
          )
        : "") +
      '<small id="mapHint">Aos 15:00, o Ceifador chega em todos os biomas.</small>' +
      back(),
    region,
  );
  ui.querySelectorAll(".landscape").forEach((el, i) =>
    el.append(view.preview(i, !!save.duneWins)),
  );
}
function collection() {
  const flags = unlocked(save);
  page(
    "collection",
    tag("Arsenal • " + flags.filter(Boolean).length + "/16") +
      title("Coleção de armas") +
      weapons
        .map((w, i) =>
          btn(
            icon(i) +
              "<span>" +
              w.name +
              "<small>" +
              (flags[i] ? "Disponível • " + w.desc : w.unlock) +
              "</small></span>",
            "w" + i,
            "choice " + (flags[i] ? "" : "dormant"),
          ),
        )
        .join("") +
      back(),
  );
}
function arsenal() {
  const w = weapons[selected],
    flags = unlocked(save);
  page(
    "arsenal",
    tag(realms[region].name) +
      title("Escolha sua arma") +
      '<canvas id="sample" width="42" height="39"></canvas><h3 style="color:' +
      w.color +
      '">' +
      w.name +
      '</h3><small class="desc">' +
      w.desc +
      '</small><small class="affinity"><b>' +
      affinities[selected][0] +
      " · </b>" +
      affinities[selected][1] +
      "</small>" +
      '<div class="weapons">' +
      weapons
        .map(
          (v, i) =>
            '<button aria-label="' +
            v.name +
            '" data-a="w' +
            i +
            '" class="' +
            (i === selected ? "picked " : "") +
            (flags[i] ? "" : "locked") +
            '">' +
            icon(i) +
            "</button>",
        )
        .join("") +
      "</div>" +
      '<div class="row small"><span>Dano ' +
      w.power +
      "</span><span>" +
      String(w.delay).replace(".", ",") +
      " s</span><span>Alcance " +
      w.range +
      "</span></div>" +
      (flags[selected]
        ? btn(
            region === 2
              ? "Entrar nas dunas"
              : region
                ? "Entrar na floresta"
                : "Entrar nas ruínas",
            "begin",
            "gold",
          )
        : '<p style="color:#ffca8f">Bloqueada<br><small>' +
          w.unlock +
          "</small></p>") +
      back(),
    flags[selected] ? weapons.length : selected,
  );
}
function relics(idx = 0) {
  page(
    "relics",
    tag("Progresso permanente") +
      title("Relíquias") +
      "<p>" +
      save.coins +
      " moedas</p>" +
      ["Rubra • +5 de vida", "Solar • +4% de dano", "Polar • +6 de coleta"]
        .map((n, i) =>
          btn(
            icon([4, 0, 3][i]) +
              "<span>" +
              n +
              "<small>Nv. " +
              save.perks[i] +
              " / 5  •  " +
              (save.perks[i] >= 5
                ? "Completa"
                : (save.perks[i] + 1) * 50 + " moedas") +
              "</small></span>",
            "buy" + i,
            "choice",
          ),
        )
        .join("") +
      '<small id="msg">Bônus válidos a partir da próxima partida.</small>' +
      back(),
    idx,
  );
}
function ach() {
  page(
    "ach",
    tag("Registro da aventura") +
      title("Conquistas") +
      '<div class="list small">' +
      [
        "Primeira partida",
        "Cem derrotados",
        "Três minutos",
        "Nível dez",
        "Caça à elite",
        "Guardião vencido",
      ]
        .map((e, i) =>
          row(e, (i === 0 ? save.runs > 0 : unlocked(save)[i]) ? "★" : "—"),
        )
        .join("") +
      '</div><div class="list small">' +
      row("Cervo do Eclipse", save.forestWins + " vitórias") +
      row("Nauro", save.duneWins + " vitórias") +
      row(
        "Elites das Dunas",
        save.duneElites.toString(2).split("1").length - 1 + " / 3",
      ) +
      row("Melhor tempo", clock(save.best)) +
      row("Maior nível", save.lv) +
      row("Inimigos", save.kills) +
      row("Vitórias / Partidas", save.wins + " / " + save.runs) +
      "</div>" +
      back(),
  );
}
function settings(i = 0) {
  page(
    "settings",
    title("Configurações") +
      [
        "Música",
        "Efeitos",
        "Zona morta",
        "Partículas",
        "Tremor",
        "Dano flutuante",
      ]
        .map((v, n) =>
          btn(
            row(
              v,
              n < 3
                ? Math.round([save.music, save.effects, save.dead][n] * 100) +
                    "%"
                : ["Não", "Sim"][
                    +[save.particles, save.shake, save.text][n - 3]
                  ],
            ),
            "set" + n,
          ),
        )
        .join("") +
      btn("Testar e mapear controle", "pad") +
      btn(
        document.fullscreenElement ? "Sair da tela cheia" : "Tela cheia",
        "full",
      ) +
      back(),
    i,
  );
}
function padPage(i = 0) {
  page(
    "pad",
    title("Controle") +
      '<div id="padInfo"></div>' +
      padButtons
        .map((n, j) =>
          btn(
            n +
              " • " +
              (input.bind === j ? "Aperte um botão" : save.buttons[j]),
            "bind" + j,
          ),
        )
        .join("") +
      btn("Restaurar padrão", "reset") +
      back(),
    i,
  );
}
function sync() {
  save.kills += run.kills - savedKills;
  save.coins += run.coins - savedCoins;
  save.elites += run.elites - savedElites;
  savedKills = run.kills;
  savedCoins = run.coins;
  savedElites = run.elites;
  save.best = Math.max(save.best, run.time);
  save.lv = Math.max(save.lv, run.lv);
  store();
}
function begin() {
  prior = unlocked(save);
  save.runs++;
  savedKills = savedElites = savedCoins = 0;
  store();
  if ((region === 2 && !save.forestWins) || (region === 1 && !save.wins))
    region = 0;
  view.map = view.terrain(region);
  run = new Run(selected, save, view.map.obstacles, sfx, region);
  banning = false;
  view.cx = 540;
  view.cy = 240;
  hud.innerHTML =
    "<header>" +
    '<span id="mainWeapon">' +
    icon(selected) +
    "</span>" +
    '<div><div class="row"><b id="health"></b><small id="level"></small></div><div class="bar"><i id="life"></i></div><div class="bar xp"><i id="exp"></i></div></div><b id="time"></b><span id="kills"></span><button data-a="pause" aria-label="Pausar"><i></i></button></header><div id="belt"></div><button hidden id="visit" data-a="visit">Mercado</button><div id="oath"></div><div id="boss"></div><div id="arrival"></div><div id="toast"></div>';
  run.say(
    input.last === "touch"
      ? "Arraste para andar • Ataque automático"
      : input.last === "pad"
        ? "Analógico para andar • Ataque automático"
        : "WASD ou setas • Ataque automático",
  );
  resume();
}
function resume() {
  clearTimeout(revealTimer);
  paused = false;
  banning = false;
  $("belt").innerHTML = belt(run);
  $("mainWeapon").innerHTML = $("belt").querySelector("span")!.innerHTML;
  paint(hud, view.sprites, mobs);
  uiTick = 0;
  page("play", "");
  hud.style.visibility = "visible";
  volume(save.music, save.effects);
}
function pause() {
  sync();
  paused = true;
  hud.style.visibility = "hidden";
  volume(save.music * 0.32, save.effects);
  page(
    "pause",
    tag(clock(run.time) + " • Nível " + run.lv) +
      title("Pausa") +
      "<h3>" +
      run.w.name +
      "</h3><small>" +
      run.realm.name +
      " • " +
      (run.cleared ? "Vitória garantida" : run.realm.boss + " aos 09:00") +
      ". O Ceifador surge aos 15:00 e mata ao tocar.</small>" +
      btn("Continuar", "resume", "gold") +
      btn("Mochila e receitas", "bag") +
      btn("Configurações", "settings") +
      btn("Encerrar partida", "quit"),
  );
}
function codex() {
  page("book", book(save, pageNo, entryNo) + back(), 2 + entryNo);
}
function choose() {
  sync();
  hud.style.visibility = "hidden";
  const b = run.build,
    chest = run.mode === "chest",
    blessing = run.offers[0]?.kind === "blessing";
  const choices = run.offers
    .map((o, i) => {
      const [label, n, desc, img] = offerView(o, run);
      return btn(
        img +
          '<span><small class="rarity">' +
          label +
          "</small><b>" +
          n +
          "</b><small>" +
          desc +
          "</small></span>",
        "pick" + i,
        "choice type-" + o.kind,
      );
    })
    .join("");
  const special = run.offers.some(
    (o) => o.kind === "evolution" || o.kind === "fusion",
  );
  const actions = special
    ? '<div class="row chance">' +
      btn("Guardar armas sem transformar", "defer") +
      "</div>"
    : chest || blessing
      ? ""
      : banning
        ? btn("Cancelar", "ban")
        : '<div class="row chance">' +
          (b.rerolls ? btn("Sortear · " + b.rerolls, "roll") : "") +
          (b.skips ? btn("Pular · " + b.skips, "skip") : "") +
          (b.bans && run.offers.some((o) => !["heal", "coins"].includes(o.kind))
            ? btn("Banir · " + b.bans, "ban")
            : "") +
          "</div>";
  page(
    run.mode,
    tag(
      blessing
        ? run.cleared
          ? "Vitória garantida • " + run.realm.boss + " vencido"
          : "Bênção " + (b.blessings.length + 1) + " / 3"
        : "Nível " + run.lv + " • " + run.realm.name,
    ) +
      title(
        banning
          ? "Qual opção banir?"
          : blessing
            ? "Escolha uma bênção"
            : chest
              ? b.legendary
                ? "Baú lendário"
                : "Baú encantado"
              : "Subiu de nível!",
      ) +
      "<small>" +
      (banning
        ? "Ela deixará de aparecer nesta partida."
        : blessing
          ? run.cleared
            ? "O baú lendário está no campo. A aventura continua!"
            : "Vale até o fim da partida."
          : chest
            ? run.pacts.id === 0
              ? "+20 moedas • Escolha uma recompensa"
              : "+20 moedas e até 15 de vida • Escolha uma recompensa"
            : "Escolha uma melhoria") +
      "</small>" +
      choices +
      actions,
  );
}
function pick(index: number) {
  const o = run.offers[index];
  if (!o) return;
  if (banning) {
    if (["coins", "heal"].includes(o.kind)) return;
    run.build.alter(run, "ban", index);
    banning = false;
    choose();
    return;
  }
  const [label, n, d, img] = offerView(o, run);
  run.choose(index);
  sync();
  if (o.kind === "fusion" || o.kind === "evolution") {
    page(
      "reveal",
      tag(label) +
        '<div class="alchemy">' +
        ingredients(o) +
        img +
        "</div>" +
        title(n) +
        "<small>" +
        d +
        "</small>" +
        btn("Continuar", "resume", "gold"),
    );
    revealTimer = window.setTimeout(() => {
      if (state === "reveal") resume();
    }, 2450);
  } else resume();
}
function finish() {
  const win = run.cleared;
  sync();
  hud.style.visibility = "hidden";
  song(win ? "win" : "loss");
  const news = weapons
    .filter((_, i) => unlocked(save)[i] && !prior[i])
    .map((w) => w.name);
  if (win && run.region === 0 && !prior[5]) news.push("Floresta da Lua");
  page(
    win ? "win" : "loss",
    tag(run.realm.name) +
      title(
        win
          ? "Aventura concluída"
          : run.reaped
            ? "O Ceifador chegou"
            : "Fim da aventura",
      ) +
      '<div class="endingHero"></div><small>' +
      (win
        ? run.realm.boss +
          " vencido" +
          (run.reaped ? " • Ceifador aos 15:00" : "")
        : run.w.name) +
      '</small><div class="rack">' +
      belt(run) +
      '</div><div class="list small">' +
      row("Tempo", clock(run.time)) +
      row("Nível", run.lv) +
      row("Derrotados", run.kills) +
      row("Dano", run.damage) +
      (run.pacts.id >= 0 ? row("Maldição", curses[run.pacts.id][0]) : "") +
      row("Moedas", "+" + run.coins) +
      "</div>" +
      (news.length
        ? '<small style="color:#ffdb86">Desbloqueio • ' +
          news.join(", ") +
          "</small>"
        : "") +
      (win && run.region < 2
        ? btn(
            run.forest
              ? "Entrar nas Dunas de Vidro"
              : "Entrar na Floresta da Lua",
            "travel",
            "gold",
          )
        : "") +
      btn("Jogar novamente", "begin", win && run.region < 2 ? "" : "gold") +
      btn("Menu principal", "menu"),
  );
}
function market(choice = -1) {
  paused = true;
  hud.style.visibility = "hidden";
  input.release();
  const choices = choice === -1 ? run.pacts.choices : [choice];
  page(
    "market",
    tag("Mercado Submerso • Um único pacto") +
      title(choice === -1 ? "Aceita o preço?" : "Até o fim da partida") +
      choices
        .map((i) => {
          const [name, gain, cost] = curses[i];
          return btn(
            picture("curse", i, true) +
              "<span><b>" +
              name +
              '</b><small class="gain">' +
              gain +
              '</small><small class="cost">' +
              cost +
              "</small><small>" +
              run.pacts.preview(run, i) +
              "</small></span>",
            "oath" + i,
            "choice pact",
          );
        })
        .join("") +
      (choice === -1
        ? btn("Ir embora", "decline")
        : btn("Selar pacto", "seal" + choice, "gold") + btn("Voltar", "visit")),
    choice < 0 ? 0 : 2,
  );
}
// Isolated real combat for the training build. Never write to the player's save.
let demoId = 0,
  slowMo = false,
  studyRun: Run,
  studyStep = 0,
  studyAcc = 0;
function resetCombat() {
  const i = demoId,
    id =
      i < 8
        ? 12 + (i % 4)
        : i < 18
          ? pairs[i - 3][0]
          : [12, 14, 14, 14, 13, 13, 12, 14][i - 18];
  view.map = view.terrain(2);
  view.cx = 540;
  view.cy = 240;
  const local = fresh();
  local.shake = false;
  local.text = false;
  const r = (studyRun = new Run(id, local, view.map.obstacles, sfx, 2));
  r.enemies = [];
  r.inv = 20;
  r.time = 112;
  r.spawnIn = 99;
  r.nextChest = r.nextElite = r.nextWave = 999;
  r.sea.prisms = [];
  r.hp = 50;
  r.need = 1e7;
  Object.assign(r.build.slots[0], {
    evolved: i >= 4 && i < 8,
    level: i < 4 ? 5 : 8,
    fusion: i >= 8 && i < 18 ? i - 3 : -1,
    cooldown: 0.25,
  });
  if (i >= 18) {
    if (i === 25) r.build.slots.push(slot(12));
    r.pacts.choices = [i - 18];
    r.pacts.seal(r, i - 18);
    if (i === 18) r.hp = 12;
    if (i === 20) r.pacts.start -= 3;
  }
  const places = [
    [34, 1],
    [63, -20],
    [73, 26],
    [104, 3],
    [-58, -12],
    [-85, 27],
    [42, 40],
    [-28, -31],
    [104, -42],
  ];
  places.forEach(([dx, dy], j) =>
    Object.assign(r.spawn((j + 1) % 8), {
      x: 540 + dx,
      y: 240 + dy,
      cd: 60,
      face: dx > 0 ? -1 : 1,
      v: 3,
      hp: 5000,
      max: 5000,
    }),
  );
  studyStep = 0;
}
function combatPage(idx = 2) {
  resetCombat();
  const i = demoId;
  const titleText =
    i < 4
      ? weapons[12 + i].name
      : i < 8
        ? evolutions[i + 8][0]
        : i < 18
          ? fusions[i - 3][0]
          : curses[i - 18][0];
  page(
    "effects",
    tag(
      ["Arma", "Evolução", "Fusão", "Maldição"][
        i < 4 ? 0 : i < 8 ? 1 : i < 18 ? 2 : 3
      ] +
        " • " +
        (i + 1) +
        " / 26",
    ) +
      title(titleText) +
      '<canvas id="arenaStudy" width="264" height="146"></canvas><div class="studyControls">' +
      btn("‹", "prevFx") +
      btn(slowMo ? "Velocidade ½×" : "Velocidade 1×", "speed", "gold") +
      btn("›", "nextFx") +
      "</div>" +
      back(),
    idx,
  );
}
function animateCombat(dt: number) {
  studyAcc += Math.min(0.07, dt) * (slowMo ? 0.5 : 1);
  while (studyAcc >= 1 / 60) {
    studyAcc -= 1 / 60;
    if (studyStep >= 240) resetCombat();
    const r = studyRun;
    if (studyStep % 48 === 3 && [1, 5, 8, 10, 14, 15, 22, 23].includes(demoId))
      r.shoot(r.enemies[3], -1, Math.PI + 0.026, 120, 1.6);
    if (demoId === 22 && studyStep % 60 === 33) r.coins += 10;
    if (demoId === 19 && studyStep === 80) {
      r.inv = 0;
      r.hp = r.max;
      r.hurt(1);
      r.inv = 20;
    }
    r.stepGame(1 / 60, 0, 0);
    studyStep++;
  }
  const c = $("arenaStudy") as HTMLCanvasElement;
  view.draw(c.getContext("2d")!, studyRun, c.width, c.height, dt);
}

let specimen = 1,
  poseIndex = 0;
function gallery(idx = 2) {
  const n = specimen;
  const name = enemies[n === 11 ? 27 : n >= 8 ? n + 20 : n + 19];
  const kind = n === 11 ? "Chefe" : n >= 8 ? "Elite" : "Recife";
  const pose = ["Movimento", "Preparação", "Ataque"][poseIndex];
  page(
    "gallery",
    tag(kind + " • " + (n + 1) + " / 12") +
      title(name) +
      '<canvas id="study" width="240" height="124"></canvas><div class="studyControls">' +
      btn("‹", "prevMob") +
      btn(pose + " ↻", "pose", "gold") +
      btn("›", "nextMob") +
      "</div>" +
      back(),
    idx,
  );
}
function animateGallery() {
  const canvas = $("study") as HTMLCanvasElement;
  const g = canvas.getContext("2d")!;
  g.imageSmoothingEnabled = false;
  g.fillStyle = "#392644";
  g.fillRect(0, 0, 240, 124);
  g.fillStyle = "#53314c";
  g.fillRect(0, 81, 240, 43);
  g.fillStyle = "#855065";
  g.fillRect(0, 81, 240, 1);
  for (let n = 0; n < 48; n++) {
    g.fillStyle = n % 2 ? "#693849" : "#94525d";
    g.fillRect((n * 67) % 240, 85 + ((n * 43) % 39), 1 + (n % 4), 1);
  }
  g.fillStyle = "#281935";
  g.beginPath();
  g.ellipse(
    120,
    105,
    specimen === 11 ? 41 : specimen >= 8 ? 37 : 28,
    6,
    0,
    0,
    Math.PI * 2,
  );
  g.fill();
  if (specimen === 11)
    naur(
      g,
      120,
      104,
      elapsed,
      1,
      ["walk", "wind", "strike"][poseIndex],
      elapsed % 1,
      0,
      0,
    );
  else {
    const zoom = specimen >= 8 ? 2 : 3;
    g.drawImage(
      reef(specimen, elapsed, poseIndex === 1, poseIndex === 2),
      120 - 32 * zoom,
      105 - 56 * zoom,
      64 * zoom,
      64 * zoom,
    );
  }
}

function action(a: string, dir = 1) {
  if (demo && ["effects", "prevFx", "nextFx", "speed"].includes(a)) {
    sfx("select");
    if (a === "speed") {
      slowMo = !slowMo;
      ui.querySelector('[data-a="speed"]')!.textContent = slowMo
        ? "Velocidade ½×"
        : "Velocidade 1×";
    } else {
      if (a !== "effects") demoId = (demoId + (a === "nextFx" ? 1 : 25)) % 26;
      combatPage(a === "prevFx" ? 0 : 2);
    }
    return;
  }
  if (demo && ["gallery", "prevMob", "nextMob", "pose"].includes(a)) {
    sfx("select");
    if (a === "gallery") {
      specimen = 1;
      poseIndex = 0;
    } else if (a === "pose") poseIndex = (poseIndex + 1) % 3;
    else specimen = (specimen + (a === "prevMob" ? 11 : 1)) % 12;
    gallery(a === "prevMob" ? 0 : a === "pose" ? 1 : 2);
    return;
  }

  sfx("select");
  const n = Number(a.slice(-1));
  if (demo && ["duel", "merchant", "combine"].includes(a)) {
    region = 2;
    selected = a === "combine" ? 12 : 14;
    begin();
    run.lv = 22;
    run.need = 160;
    run.enemies = [];
    run.time = a === "duel" ? 539.5 : a === "merchant" ? 210 : 360;
    run.nextChest = run.nextWave = run.nextElite = run.time + 35;
    run.spawnIn = 1.8;
    run.build.blessings = [0, 4];
    run.stats[0] = 36;
    run.stats[1] = 28;
    run.build.slots = (
      a === "duel"
        ? [14, 13, 12, 15]
        : a === "combine"
          ? [12, 13, 14, 15]
          : [14, 12]
    ).map((id) => ({ ...slot(id), level: a === "merchant" ? 5 : 8 }));
    run.pacts.step(run);
    if (a === "merchant") {
      run.build.blessings = [0];
      run.pacts.merchant = { x: run.p.x + 30, y: run.p.y };
      market();
      return;
    }
    if (a === "combine") {
      run.build.offer(run, true, true);
      choose();
      return;
    }
    run.say("Treino • Nauro");
    resume();
    return;
  }
  if (
    a === "visit" &&
    (state === "play" || state === "market") &&
    run.pacts.nearby(run)
  ) {
    market();
    return;
  }
  if (state === "market") {
    if (a.startsWith("oath")) market(n);
    else if (a.startsWith("seal")) {
      run.pacts.seal(run, n);
      sync();
      resume();
    } else if (a === "decline" || a === "back") {
      run.pacts.decline();
      resume();
    }
    return;
  }
  if (state === "shore" && a === "back") return;
  if (a === "back") {
    input.bind = -1;
    if (state === "reveal") {
      resume();
      return;
    }
    if (state === "book" && paused) {
      action("bag");
      return;
    }
    if (state === "bag") {
      pause();
      return;
    }
    if (banning && state === "level") {
      banning = false;
      choose();
      return;
    }
    if (state === "play") pause();
    else if (state === "pause" || state === "quit") resume();
    else if (state === "pad") settings(6);
    else if (state === "menu") intro();
    else if (state === "settings" && paused) pause();
    else if (!["intro", "chest", "level"].includes(state)) menu();
    return;
  }
  if (a === "bag") {
    page("bag", bag(run) + btn("Livro de Relíquias", "book") + back());
    return;
  }
  if (a === "book") {
    pageNo = 0;
    entryNo = 0;
    codex();
    return;
  }
  if (a === "prevPage" || a === "nextPage") {
    pageNo = (pageNo + (a === "prevPage" ? 7 : 1)) % 8;
    entryNo = 0;
    codex();
    return;
  }
  if (a.startsWith("entry")) {
    entryNo = Number(a.slice(5));
    codex();
    return;
  }
  if (a === "defer" && run.mode === "chest") {
    run.mode = "play";
    run.offers = [];
    resume();
    return;
  }
  if (a === "ban") {
    banning = !banning;
    choose();
    return;
  }
  if (a === "roll" || a === "skip") {
    run.build.alter(run, a);
    if (run.mode === "play") resume();
    else choose();
    return;
  }
  if (a === "realms") regions();
  if (a === "land1" && !save.wins) {
    $("mapHint").textContent = "O Guardião está nas Ruínas da Brasa.";
    return;
  }
  if (a === "toggleMarket" && save.duneWins) {
    save.market = !save.market;
    store();
    regions();
    return;
  }
  if (a === "land2" && !save.forestWins) {
    $("mapHint").textContent = "Vença o Cervo na Floresta da Lua.";
    return;
  }
  if (/^land[012]$/.test(a)) {
    region = n;
    if (!unlocked(save)[selected]) selected = 0;
    arsenal();
    return;
  }
  if (a === "travel" && save.wins && state === "win") {
    region = run.region + 1;
    begin();
    return;
  }
  if (a === "menu") menu();
  if (a === "intro") intro();
  if (a === "collection") collection();
  if (a === "arsenal") {
    if (!unlocked(save)[selected]) selected = 0;
    arsenal();
  }
  if (/^w\d+$/.test(a)) {
    selected = Number(a.slice(1));
    arsenal();
  }
  if (a === "relics") relics();
  if (a.startsWith("buy")) {
    const price = (save.perks[n] + 1) * 50;
    if (save.perks[n] === 5) $("msg").textContent = "Relíquia completa.";
    else if (save.coins < price)
      $("msg").textContent = "Faltam " + (price - save.coins) + " moedas.";
    else {
      save.coins -= price;
      save.perks[n]++;
      store();
      relics(n);
    }
  }
  if (a === "ach") ach();
  if (a === "settings") settings();
  if (/^set\d/.test(a)) {
    if (n < 3) {
      const k = (["music", "effects", "dead"] as const)[n],
        max = n === 2 ? 0.4 : 1,
        step = n === 2 ? 0.05 : 0.1;
      let v = Math.round((save[k] + dir * step) * 100) / 100;
      save[k] = v > max ? 0 : v < 0 ? max : v;
    } else {
      const k = (["particles", "shake", "text"] as const)[n - 3];
      save[k] = !save[k];
    }
    store();
    settings(n);
  }
  if (a === "pad") padPage();
  if (a.startsWith("bind")) {
    input.bind = n;
    padPage(n);
  }
  if (a === "reset") {
    save.buttons = fresh().buttons;
    input.bind = -1;
    store();
    padPage();
  }
  if (a === "full") void fullscreen();
  if (a === "begin" && unlocked(save)[selected]) begin();
  if (a === "resume") resume();
  if (a === "sail") {
    resume();
    return;
  }
  if (a === "shore") {
    finish();
    return;
  }
  if (a === "pause" && state === "play") pause();
  if (a === "quit")
    page(
      "quit",
      title("Sair da aventura?") +
        "<small>Suas moedas e conquistas serão mantidas.</small>" +
        btn("Continuar partida", "resume", "gold") +
        btn("Sair", "menu"),
    );
  if (a.startsWith("pick")) {
    pick(Number(a.slice(4)));
  }
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else {
      await document.documentElement.requestFullscreen();
      try {
        screen.orientation?.unlock?.();
      } catch {
        // Some browsers manage rotation themselves.
      }
    }
    settings(7);
  } catch {
    if (state === "settings")
      list()[7].textContent = "Indisponível neste navegador";
  }
}
function navigate(a: string) {
  if (state === "studio") {
    if (["ok", "pause", "back"].includes(a)) skipStudio?.();
    return;
  }
  if (state === "ending") return;
  if (a === "bound") {
    store();
    padPage(focus);
    return;
  }
  if (input.bind !== -1 && a !== "back") return;
  if (a === "back" || (a === "pause" && ["play", "pause"].includes(state))) {
    action("back");
    return;
  }
  if (state === "play") {
    if (a === "ok" && run.pacts.nearby(run)) action("visit");
    return;
  }
  if (a === "ok") {
    unlockAudio();
    list()[focus]?.click();
    return;
  }
  const horizontal = ["left", "right", "prev", "next"].includes(a),
    dir = ["left", "prev", "up"].includes(a) ? -1 : 1;
  if (state === "book" && (a === "prev" || a === "next")) {
    action(a === "prev" ? "prevPage" : "nextPage");
    return;
  }
  if (state === "arsenal" && horizontal) {
    selected = (selected + weapons.length + dir) % weapons.length;
    arsenal();
    return;
  }
  if (state === "settings" && horizontal && focus < 6) {
    action("set" + focus, dir);
    return;
  }
  if (state === "arsenal" && a === "up" && focus === weapons.length) {
    select(selected);
    return;
  }
  if (state === "arsenal" && a === "down" && focus < weapons.length) {
    select(Math.min(weapons.length, list().length - 1));
    return;
  }
  if (["up", "down", "left", "right"].includes(a)) select(focus + dir);
}
app.addEventListener("pointerdown", (e) => {
  input.last = "touch";
  if (!(e.target as Element).closest(".titleSound")) unlockAudio();
});
app.addEventListener("click", (e) => {
  const a = (e.target as Element).closest("button")?.dataset.a;
  if (a === "sound") {
    music("menu");
    select(0);
    return;
  }
  if (a) action(a);
  else if (state === "intro") action("menu");
});
function updateHud() {
  const o = run.pacts;
  $("visit").hidden = !o.nearby(run);
  $("visit").textContent =
    input.last === "touch"
      ? "Ver pactos"
      : "Mercado • " + (input.last === "pad" ? "A" : "Enter");
  $("oath").textContent =
    o.id === 2
      ? (o.silent(run) ? "Silêncio " : "Surto ") +
        Math.ceil((o.silent(run) ? 8 : 5) - o.cycle(run)) +
        "s"
      : o.id === 4
        ? "Moedas • " + o.bonus + "/10"
        : o.resting
          ? "Pavio apagado"
          : "";

  $("health").textContent = "♥ " + Math.ceil(run.hp) + "/" + run.max;
  $("level").textContent = "Nv. " + run.lv;
  $("life").style.width = (run.hp / run.max) * 100 + "%";
  $("exp").style.width = Math.min(100, (run.xp / run.need) * 100) + "%";
  $("time").textContent = clock(run.time);
  $("belt").classList.toggle(
    "ready",
    run.time < 840 && run.build.upgrades(run.time >= 540).length > 0,
  );

  $("arrival").textContent = run.reaper
    ? "Toque fatal"
    : run.cleared || run.time >= 840
      ? "Ceifador em " + clock(Math.ceil(900 - run.time))
      : run.boss
        ? ""
        : run.time >= 480
          ? (run.dunes
              ? "Nauro em "
              : run.forest
                ? "Cervo em "
                : "Guardião em ") + clock(Math.ceil(540 - run.time))
          : run.time < 7
            ? run.realm.boss + " • 09:00"
            : "";

  $("kills").textContent = "⚔ " + run.kills;
  $("toast").textContent = run.toastTime > 0 ? run.toast : "";
  const bar = $("boss");
  if (run.reaper || !run.boss) bar.replaceChildren();
  else {
    if (!bar.firstElementChild) {
      bar.className = run.dunes ? "nacre" : run.forest ? "lunar" : "solar";
      bar.innerHTML =
        "<strong>" +
        (run.dunes ? "Nauro" : run.realm.boss) +
        '</strong> <span></span><div class="bar"><i></i><b></b></div>';
    }
    const fight = run.encounter;
    bar.querySelector("span")!.textContent =
      run.dunes && fight && ["special", "wind", "recover"].includes(fight.pose)
        ? fight.pose === "recover"
          ? "Núcleo exposto"
          : moves[fight.move]
        : run.phase === 2
          ? "II"
          : "I";
    bar.classList.toggle("awakened", run.phase === 2);
    bar.style.setProperty(
      "--remaining",
      Math.max(0, run.boss.hp / run.boss.max) * 100 + "%",
    );
  }
}
let elapsed = 0,
  acc = 0,
  uiTick = 0;
function tick(g: CanvasRenderingContext2D, dt: number) {
  elapsed += dt;
  if (demo && state === "effects") animateCombat(dt);
  if (demo && state === "gallery") animateGallery();
  const artFrame = Math.floor(elapsed * 7);
  if (artFrame !== lastArtFrame && state !== "play" && state !== "studio") {
    lastArtFrame = artFrame;
    paint(ui, view.sprites, mobs, artFrame, true);
  }
  if (state === "intro") {
    const sound = ui.querySelector<HTMLButtonElement>(".titleSound")!;
    const hide = !save.music || !needsGesture();
    if (sound.hidden !== hide) {
      sound.hidden = hide;
      if (hide) select(0);
    }
  }
  if (!cover.hidden && state !== "studio") animateCamp(elapsed);
  input.poll(performance.now());
  if (state === "pad") {
    const p = input.pad;
    $("padInfo").textContent = p
      ? p.id.slice(0, 45) +
        "\nEixos " +
        p.axes
          .slice(0, 4)
          .map((v) => v.toFixed(2))
          .join(" ") +
        "\nBotões " +
        p.buttons.flatMap((b, i) => (b.pressed ? [i] : [])).join(" ")
      : "Conecte o controle e aperte A";
  }
  if (state === "arsenal") {
    const c = ($("sample") as HTMLCanvasElement).getContext("2d")!;
    c.clearRect(0, 0, 42, 39);
    c.imageSmoothingEnabled = false;
    c.save();
    c.translate(20, 35);
    c.fillStyle = "#190f29";
    c.fillRect(-9, -2, 18, 4);
    player(c, elapsed, selected);
    c.restore();
    c.drawImage(art("slime", 0, Math.floor(elapsed * 7) % 8), 1, 19, 16, 16);
  }
  if (state === "play") {
    acc += dt;
    const [x, y] = input.vector();
    if (
      !run.camera ||
      run.camera.width !== g.canvas.width ||
      run.camera.height !== g.canvas.height
    )
      view.draw(g, run, g.canvas.width, g.canvas.height, 0);
    while (acc >= 1 / 60) {
      run.stepGame(1 / 60, x, y);
      acc -= 1 / 60;
    }
    song(
      run.boss || run.reaper
        ? "boss"
        : run.time > 240 || (run.dunes && run.time > 55)
          ? "battle"
          : "dungeon",
    );
    uiTick -= dt;
    if (uiTick <= 0) {
      updateHud();
      uiTick = 0.08;
    }
    if (run.mode === "win") {
      sync();
      run.continueRun();
      $("boss").innerHTML = "";
      run.say(
        run.forest && save.forestWins === 1
          ? "Dunas de Vidro liberadas!"
          : run.region === 0 && save.wins === 1
            ? "Floresta da Lua liberada!"
            : "Vitória garantida • Encontre o baú!",
      );
    }
    if (
      run.dunes &&
      run.cleared &&
      !run.encounter &&
      !run.reaper &&
      run.mode === "play" &&
      !run.victorySeen
    ) {
      run.victorySeen = true;
      paused = true;
      hud.style.visibility = "hidden";
      sync();
      song("win");
      page(
        "shore",
        tag("Dunas de Vidro • Vitória") +
          title("O farol voltou a brilhar") +
          picture("fusion", 13, true) +
          "<small>Nauro fugiu! Continue para abrir o baú lendário e receber a última bênção ou volte ao acampamento com suas recompensas.</small>" +
          btn("Continuar até o Ceifador", "sail", "gold") +
          btn("Concluir aventura", "shore"),
      );
      return;
    }
    if (
      run.mode === "play" &&
      !run.reaper &&
      run.encounter?.pose !== "death" &&
      run.build.blessings.length <
        (run.cleared ? 3 : run.time >= 360 ? 2 : run.time >= 180 ? 1 : 0)
    )
      run.build.bless(run);
    if (run.mode === "level" || run.mode === "chest") choose();
    if (run.mode === "loss") {
      if (run.reaped) discover(save, "enemy", 18);
      sync();
      state = "ending";
      hud.style.visibility = "hidden";
      input.release();
      const end = run.p;
      run.effect(end, "burst", run.cleared ? "#ffd077" : "#ff8581", 0.85, 62);
      run.effect(end, "ring", run.cleared ? "#ffe792" : "#ff8581", 0.85, 54);
      window.setTimeout(finish, 900);
    }
  }
  if (state === "ending") {
    run.fx = run.fx.filter((f) => (f.age += dt) < f.ttl);
    run.shake -= dt;
  }
  if (cover.hidden && run)
    view.draw(g, run, g.canvas.width, g.canvas.height, dt);
}
async function init() {
  await Promise.all([hero.decode(), mobs.decode()]);
  app.style.setProperty("--hero", 'url("' + hero.src + '")');
  view = new View();
  let game: Phaser.Game;
  game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: "board",
    width: 270,
    height: 480,
    pixelArt: true,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    scene: {
      create() {
        const resize = () => {
          if (!app.clientWidth || !app.clientHeight) return;
          const ratio = app.clientWidth / app.clientHeight;
          input.release();
          if (ratio > 1) {
            // Keep a usable short axis and stay inside the world on ultrawide screens.
            const height = Math.min(
              360,
              Math.max(270, 480 / ratio),
              1080 / ratio,
            );
            game.scale.resize(Math.round(height * ratio), Math.round(height));
            return;
          }
          game.scale.resize(
            ratio > 0.5625 ? Math.round(480 * ratio) : 270,
            ratio > 0.5625 ? 480 : Math.min(760, Math.round(270 / ratio)),
          );
        };
        new ResizeObserver(resize).observe(app);
        resize();
        game.events.on("postrender", () =>
          tick(
            game.context as CanvasRenderingContext2D,
            Math.min(0.075, game.loop.delta / 1000),
          ),
        );
        skipStudio = studio(intro, save.effects);
      },
    },
  });
}
init().catch((e) => {
  $("studio")?.remove();
  ui.textContent = "Não foi possível carregar a aventura. Reabra o jogo.";
  console.error(e);
});
if (
  import.meta.env.PROD &&
  location.protocol !== "file:" &&
  "serviceWorker" in navigator
)
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .catch(console.warn);
