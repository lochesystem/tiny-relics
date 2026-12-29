import { topics as aboutTopics, aboutText, licenses } from "./about";
import iceCardURL from "./ice-card.png?inline";
import shrineURL from "./ice-shrine.png?inline";
import { prepareIce } from "./heights.ts";
import { resetArt, takeFloorLoss } from "./recovery.ts";
import { mountTralha, updateTralha, tralhaReady } from "./tralhaArt.ts";
import "./tralha.css";
import biomeURL from "./biomes.webp?inline";
import { neighbor, scrollMenu } from "./navigation";
import { cardFlip, fxSheet, stamp } from "./talentArt";
import { token } from "./progression";
import { heroes, available, normalize } from "./heroes";
import { sheet } from "./heroArt";
import { portraits, hall, heroBar } from "./company";
import "./company.css";
import { goblet, trophies, metals } from "./trophies";
import "./trophies.css";
import { FieldLesson } from "./fieldLesson";
import "./field.css";
import { mark } from "./campMenu";
import { breakdown } from "./score";
import { preference, liveLesson, hintFor, lessons, rehearsal } from "./guide";
import { passiveInfo, recipes } from "./catalog";

import { migrate, count, clues, bells } from "./ritual";
import { chimes } from "./chimes";
import { mist } from "./mist";
import { sovereign } from "./bellArt";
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
import "./readability.css";
import "./campMenu.css";
import "./folio.css";
import { realms, fresh, unlocked, weapons, clock } from "./data";
import { Run } from "./run.ts";
import { View, hero, mobs } from "./draw";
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
import {
  testProfile,
  profileKey,
  seedProfile,
  type Profile,
} from "./validation";
let profile = testProfile(
  location.search,
  import.meta.env.MODE === "validation",
);
const demo = !profile && import.meta.env.MODE === "showcase";
let key = profile
  ? profileKey(profile)
  : demo
    ? "twin.tiny.dunes.preview"
    : "twin.tiny.v1";
function switchProfile(id: Profile, reset = false) {
  profile = id;
  key = profileKey(id);
  Object.assign(save, seedProfile(id));
  if (!reset)
    try {
      Object.assign(save, JSON.parse(localStorage.getItem(key) || "{}"));
    } catch {}
  if (reset)
    try {
      localStorage.removeItem(key + ".guide");
    } catch {}
  normalize(save, true);
  prepareSheet();
  guide = readGuide();
  region = selected = 0;
  discover(save, "slime", 0);
  store();
  menu();
}
if (profile) Object.assign(save, seedProfile(profile));
try {
  const old = JSON.parse(localStorage.getItem(key) || "{}");
  Object.assign(save, old);
  if (!old.v && (old.wins || old.forestWins || old.duneWins)) save.v = 1;
  const migrating = save.v < 3;
  migrate(save);
  if (migrating) store();
} catch {}
if (demo) {
  Object.assign(save, {
    wins: Math.max(save.wins, 2),
    forestWins: Math.max(save.forestWins, 1),
    visitedDunes: true,
    sinos: 31,
    duneWins: 1,
    iceWins: 1,
    towerWins: 1,
    soulWins: 1,
    cycles: 1,
    duneElites: 7,
    kills: Math.max(save.kills, 500),
    elites: Math.max(save.elites, 3),
    best: Math.max(save.best, 540),
    lv: Math.max(save.lv, 20),
  });
  region = 2;
  selected = 14;
}

normalize(save, !!profile || demo);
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
const padButtons = [
  "Confirmar",
  "Voltar",
  "Pausa",
  "Anterior",
  "Próxima",
  "Especial",
];
const input = new Input(
  save,
  app,
  () => state === "play" || state === "field" || state === "tryout",
  navigate,
);
const list = () =>
  Array.from(
    (ui.querySelector("#legend")?.shadowRoot ?? ui).querySelectorAll<
      HTMLButtonElement | HTMLInputElement
    >('button:not([hidden]),input[type="range"]'),
  );
function select(i: number) {
  const all = list();
  focus = (i + all.length) % all.length || 0;
  all.forEach((b, n) =>
    b.classList.toggle("focus", n === focus && input.last !== "touch"),
  );
  if (input.last !== "touch" && all[focus]?.closest(".panel,.folioBody"))
    all[focus].scrollIntoView({ block: "nearest", inline: "nearest" });
}
function page(id: string, html: string, idx = 0) {
  input.release();
  state = id;
  cover.hidden =
    (!!run && paused) ||
    [
      "tryout",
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
  ui.className = ["intro", "play", "field", "tryout"].includes(id)
    ? ""
    : "shade";
  ui.innerHTML =
    id === "about" ||
    id === "legends" ||
    id === "intro" ||
    id === "play" ||
    ["settings", "help", "lesson", "ach", "party", "tryout"].includes(id) ||
    (id === "menu" && !demo)
      ? html
      : '<section class="panel">' + html + "</section>";
  paint(ui, view.sprites, mobs);
  if (id === "bag" || id === "pause") portraits(ui, elapsed);
  select(idx);
}
function intro() {
  animateCamp(0);
  song("menu");
  page(
    "intro",
    logo +
      '<button class="start plain" data-a="menu">Toque para começar</button><button class="titleSound plain" data-a="sound" hidden>Ativar som</button><footer>TWIN TAILS</footer>',
  );
}
const animateCamp = camp($("living") as HTMLCanvasElement);

let endless = false,
  ringAt = 0,
  ringId = 0;
let fastBoss = false,
  shortcut = "";
const unlockedMap = (i: number) =>
  !!profile || !i || !!(save.sinos & (1 << (i - 1)));
const chimeArt =
  '<canvas id="chimes" width="270" height="86" style="width:100%;image-rendering:pixelated"></canvas>';
function belfry(i = 0) {
  ringAt = elapsed;
  ringId = i;
  const has = !!(save.sinos & (1 << i)),
    full = count(save) === 5;
  if (has) sfx(i === 4 && !full ? "hit" : "sino" + i);
  page(
    "bells",
    tag(
      count(save) +
        "/5 peças • " +
        (full ? "Sexta Badalada desperta" : "A Sexta Badalada"),
    ) +
      title("Coleção de sinos") +
      chimeArt +
      '<div style="display:flex;gap:4px">' +
      bells
        .map((_, k) =>
          btn(
            ["I", "II", "III", "IV", "V"][k],
            "ring" + k,
            i === k ? "gold" : "",
          ),
        )
        .join("") +
      "</div><h3>" +
      (has ? bells[i] : realms[i].name) +
      "</h3><small>" +
      (has
        ? clues[i]
        : "Vença " + realms[i].boss + " para encontrar este sino.") +
      "</small><small>" +
      (full
        ? "Vença o chefe local e resista até 15:00. Um golpe fatal será perdoado."
        : "Os cinco sinos permitem desafiar a Morte.") +
      "</small>" +
      back(),
    i,
  );
}
function menu() {
  fastBoss = false;
  shortcut = "";
  endless = false;
  volume(save.music, save.effects);
  paused = false;
  hud.innerHTML = "";
  song("menu");
  if (demo) {
    page(
      "menu",
      title("Tiny Relics") +
        btn("Jogar", "realms", "gold") +
        btn("Sinos", "bells") +
        btn("Infinito", "endless") +
        btn("Treino • Chefes e Morte", "trials") +
        btn("Ver ataques", "effects") +
        btn("Ver monstros", "gallery") +
        btn("Treino • Nauro", "duel") +
        btn("Treino • Pactos", "merchant") +
        btn("Treino • Fusões", "combine") +
        btn("Arsenal", "collection") +
        btn("Relíquias", "relics") +
        btn("Livro de Relíquias", "book") +
        btn("Troféus", "ach") +
        btn("Configurações", "settings") +
        btn("Como jogar", "help") +
        btn("Tela inicial", "intro"),
    );
    return;
  }
  const complete = profile && count(save) === 5;
  const play = profile ? (complete ? "finalFight" : "bossSelect") : "realms";
  const tools =
    '<div class="campTools">' +
    '<span class="wallet" aria-label="' +
    save.coins +
    ' moedas">' +
    mark("coin") +
    save.coins.toLocaleString("pt-BR") +
    "</span>" +
    btn(
      picture("bell", 0) +
        "<span>Sinos <strong>" +
        count(save) +
        "/5</strong></span>",
      "bells",
    ) +
    '<button data-a="help" title="Como jogar" aria-label="Como jogar">' +
    mark("help") +
    "</button>" +
    '<button data-a="settings" title="Configurações" aria-label="Configurações">' +
    mark("settings") +
    "</button></div>";
  const shortcuts =
    (profile
      ? btn("Jogar do início", "realms") +
        (complete ? btn("Chefes", "bossSelect") : "") +
        btn("Perfis", "profiles")
      : "") +
    (save.soulWins
      ? btn("Infinito", "endless") + btn("Salão das Lendas", "openHall")
      : "");
  const dock =
    '<nav class="campDock" aria-label="Coleções">' +
    btn(icon(0) + "Arsenal", "collection") +
    btn(picture("passive", 1) + "Relíquias", "relics") +
    btn(picture("weapon", 3) + "Livro", "book") +
    btn(mark("cup") + "Troféus", "ach") +
    "</nav>";
  page(
    "menu",
    '<div class="campMenu">' +
      tools +
      logo +
      (profile
        ? '<div class="campTest">Teste · ' +
          (profile === "mapas" ? "Mapas livres" : "Confronto final") +
          "</div>"
        : "") +
      '<div class="campActions">' +
      btn(
        (complete
          ? "Enfrentar o Ceifador"
          : profile
            ? "Ir direto ao chefe"
            : "Jogar") + ' <i aria-hidden="true"></i>',
        play,
        "gold",
      ) +
      (shortcuts ? '<div class="campModes">' + shortcuts + "</div>" : "") +
      dock +
      "</div></div>",
    3,
  );
  ui.querySelector("[data-a=book]")!.setAttribute(
    "aria-label",
    "Livro de Relíquias",
  );
  ui.querySelector("[data-a=collection]")!.setAttribute(
    "aria-label",
    "Arsenal, " + unlocked(save).filter(Boolean).length + " de 23 armas",
  );
}
// Decode the six small crops during the intro. Never build levels to show the menu.
const iceCard = new Image();
iceCard.src = iceCardURL;
const biomeAtlas = new Image();
biomeAtlas.src = biomeURL;
void biomeAtlas.decode().catch(() => {});
function regions() {
  view.pausePreparation();
  page(
    "realms",
    tag(
      fastBoss
        ? "Teste • Chefe às 09:00"
        : endless
          ? "Infinito • Nível 1"
          : "Mapa da aventura",
    ) +
      title(fastBoss ? "Escolha o chefe" : "Escolha o bioma") +
      realms
        .map((r, i) =>
          btn(
            '<div class="landscape"></div><b>' +
              r.name +
              "</b><small>" +
              (!unlockedMap(i)
                ? "Vença " + realms[i - 1].boss
                : r.boss +
                  " • " +
                  (fastBoss
                    ? save.sinos & (1 << i)
                      ? "Sino obtido"
                      : "Sino pendente"
                    : endless
                      ? "04:00"
                      : "09:00")) +
              "</small>",
            "land" + i,
            "land " + (!unlockedMap(i) ? "fog" : ""),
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
      '<small id="mapHint">' +
      (endless
        ? "Recordes • Início " +
          clock(save.infinite[0]) +
          " • Continuação " +
          clock(save.infinite[1])
        : "Aos 15:00, o Ceifador chega em todos os biomas.") +
      "</small>" +
      (endless ? btn("Salão das Lendas", "openHall") : "") +
      back(),
    region,
  );
  ui.querySelectorAll(".landscape").forEach((el, i) => {
    const card = document.createElement("canvas");
    card.width = 250;
    card.height = 65;
    el.append(card);
    const atlas = i === 3 ? iceCard : biomeAtlas;
    const row = i === 3 ? 0 : i === 2 && save.duneWins ? 5 : i;
    const paintCard = () => {
      if (!card.isConnected) return;
      if (!atlas.naturalWidth) {
        card.replaceWith(view.preview(i, !!save.duneWins));
        return;
      }
      card
        .getContext("2d")!
        .drawImage(atlas, 0, row * 65, 250, 65, 0, 0, 250, 65);
    };
    if (atlas.complete) paintCard();
    else void atlas.decode().then(paintCard, paintCard);
  });
}
let inspected = 0;
function collection() {
  const flags = unlocked(save);
  page(
    "collection",
    '<div class="shelfHead">' +
      title("Coleção de armas") +
      "<strong>" +
      flags.filter(Boolean).length +
      " de " +
      weapons.length +
      "</strong>" +
      back() +
      '</div><div class="armGrid">' +
      weapons
        .map(
          (w, i) =>
            '<button aria-label="' +
            w.name +
            (flags[i] ? "" : " bloqueada") +
            '" class="socket plain ' +
            (flags[i] ? "" : "sealed") +
            '" data-a="inspect' +
            i +
            '">' +
            icon(i) +
            (flags[i] ? "" : "<i></i>") +
            "</button>",
        )
        .join("") +
      '</div><div id="sheet"></div>',
    inspected + 1,
  );
  inspectWeapon(inspected);
}
function inspectWeapon(id: number) {
  inspected = id;
  const w = weapons[id],
    ok = unlocked(save)[id];
  ui.querySelectorAll(".socket").forEach((el, i) =>
    el.setAttribute("aria-pressed", String(i === id)),
  );
  $("sheet").innerHTML =
    '<div class="relicPortrait">' +
    picture("weapon", id, true) +
    "</div><h3>" +
    w.name +
    "</h3><p>" +
    w.desc +
    "</p>" +
    (ok
      ? '<div class="numbers"><span>Dano <b>' +
        w.power +
        "</b></span><span>Intervalo <b>" +
        w.delay.toLocaleString("pt-BR") +
        " s</b></span><span>Alcance <b>" +
        w.range +
        "</b></span></div>"
      : '<p class="req"><b>Como liberar</b><br>' + w.unlock + "</p>") +
    btn("Ver combinações", "connections", "gold");
  paint($("sheet"), view.sprites, mobs);
}
function connections() {
  const id = inspected,
    pass = recipes[id],
    flags = unlocked(save);
  const line = (image: string, name: string, text: string) =>
    '<div class="formula">' +
    image +
    "<div><b>" +
    name +
    "</b><small>" +
    text +
    "</small></div></div>";
  page(
    "connections",
    tag("Combinações") +
      title(weapons[id].name) +
      '<div class="folioBody recipeList">' +
      line(
        picture("passive", pass),
        passiveInfo[pass][0],
        passiveInfo[pass][1],
      ) +
      line(
        save.seen.includes("evolution:" + id)
          ? picture("evolution", id)
          : icon(id),
        save.seen.includes("evolution:" + id) ? evolutions[id][0] : "Evolução",
        "Leve a arma ao nível 8, equipe a passiva acima e abra um baú.",
      ) +
      pairs
        .map((pair, i) => {
          if (!pair.includes(id)) return "";
          const other = pair.find((n) => n !== id)!,
            known = save.seen.includes("fusion:" + i);
          return line(
            icon(other),
            flags[other] ? weapons[other].name : "Parceira bloqueada",
            (known ? fusions[i][0] : "Fusão") +
              " • " +
              (flags[other]
                ? "Duas armas no nível 8, sem evoluir, e um baú lendário."
                : weapons[other].unlock),
          );
        })
        .join("") +
      "</div>" +
      back(),
  );
}
let browsing = 0,
  costume = false,
  showGoals = false,
  swapping = false,
  swapMsg = "";
let trial: Run | undefined,
  trialTimer = 0,
  trialNext = 0,
  trialDone = false,
  turnBack = false;
function tryHero() {
  const id = browsing;
  trainingView ??= new View(view);
  trainingView.cx = 540;
  trainingView.cy = 240;
  const r = (trial = new Run(
    id === 3 ? 2 : 0,
    { ...fresh(), hero: id, shake: false, particles: save.particles },
    [],
    sfx,
  ));
  r.save.suits[id] = +costume;
  r.enemies = [];
  r.inv = r.nextWave = r.nextChest = r.nextElite = r.spawnIn = r.need = 1e8;
  const x = [44, 88, 62, 88, 72, 64, 68][id];
  Object.assign(r.spawn(id === 1 ? 3 : 0), {
    x: r.p.x + x,
    y: r.p.y,
    v: 0,
    cd: 1e8,
    hp: 99999,
    max: 99999,
  });
  if (id === 0) {
    r.offer();
    r.offers = [token("weapon", 0), token("weapon", 1), token("weapon", 2)];
  }
  if (id === 4) {
    r.slime.x = r.p.x + 55;
    r.slime.y = r.p.y;
    r.talent.charge = 4;
    r.drops.push({ x: r.slime.x + 1, y: r.slime.y, value: 1 });
  }
  if (id === 5) r.hp = 24;
  trialTimer = 0;
  trialNext = 1;
  trialDone = false;
  turnBack = false;
  const cards =
    id === 0
      ? '<div class="trialCards">' +
        r.offers
          .map((o, i) => btn(offerView(o, r)[3], "replace" + i))
          .join("") +
        "</div>"
      : "";
  page(
    "tryout",
    `<div class="fieldGuide"><div class="fieldText"><b>Treino · ${heroes[id][1]}</b><span id="tInstruction">Experimente seu talento.</span></div><div id="fieldPointer" hidden><i></i></div><div class="fieldFoot">${cards}<div class="fieldNav">${btn("Repetir", "retryHero")}${btn("Voltar", "back")}</div></div></div>`,
  );
}
function trialAction(a: string) {
  const r = trial!;
  if (a === "back") {
    trial = undefined;
    party(browsing);
    return;
  }
  if (a === "retryHero") {
    tryHero();
    return;
  }
  if (a.startsWith("replace") && !trialDone) {
    const i = +a.slice(7);
    if (r.talent.swap(r, i)) {
      const el = list()[i];
      el.innerHTML = offerView(r.offers[i], r)[3];
      el.classList.add("gold");
      paint(el, view.sprites, mobs);
      cardFlip(el);
      trialDone = true;
    }
  }
}
function drawTrial(g: CanvasRenderingContext2D, dt: number) {
  const r = trial!,
    h = r.talent,
    id = h.id,
    v = trainingView!,
    movement = input.vector(),
    e = r.enemies[0];
  trialTimer += dt;
  while (trialTimer >= 1 / 60) {
    trialTimer -= 1 / 60;
    if (id === 4 && !h.count) r.slime.x = 595;
    if (id === 1 && r.time >= trialNext && !h.defenses) {
      r.shoot(e, -1, Math.atan2(r.p.y - e.y, r.p.x - e.x), 75, 3);
      trialNext = r.time + 2;
    }
    r.stepGame(1 / 60, ...movement);
    if (id === 3 && r.p.x >= 599) turnBack = true;
    r.p.x = Math.max(470, Math.min(624, r.p.x));
    r.p.y = Math.max(196, Math.min(284, r.p.y));

    if (id !== 1) {
      e.x = 540 + [44, 88, 62, 88, 72, 64, 68][id];
      e.y = 240;
    }
  }
  const w = g.canvas.width,
    height = g.canvas.height;
  r.inv = 0;
  v.draw(g, r, w, height, dt);
  r.inv = 1e8;
  const ok = trialDone || !!(h.earned & 1);
  const target = ok
    ? null
    : [null, e, h.seal ?? e, turnBack ? { x: 493, y: 240 } : e, r.slime, e, e][
        id
      ];
  const arrow = $("fieldPointer");
  arrow.hidden = !target;
  if (target && r.camera) {
    arrow.style.left = (100 * (target.x - r.camera.left)) / w + "%";
    arrow.style.top = (100 * (target.y - r.camera.top)) / height + "%";
  }
  const msg = ok
    ? [
        "Só essa carta mudou. As outras ficaram.",
        "Você devolveu o tiro!",
        "Selo completo! Recarga adiantada.",
        "Flecha de vento no alvo!",
        "O slime saltou e acertou!",
        "Você roubou vida!",
        "O eco acertou o inimigo!",
      ][id]
    : [
        "Toque em uma carta para trocá-la.",
        "Dê um passo em direção ao atirador e pare.",
        h.seal
          ? "Fique sobre o selo até ele fechar."
          : "Chegue perto do slime e pare.",
        turnBack
          ? "Volte para a esquerda e dispare."
          : "Corra até a marca à direita.",
        "Volte até seu slime para fazê-lo saltar.",
        "Aproxime-se do inimigo e ataque.",
        h.echo
          ? "Recue e observe o corte da sombra."
          : "Aproxime-se e ataque o slime.",
      ][id];
  const el = $("tInstruction");
  const text =
    msg +
    (id === 5 ? "  ♥ " + r.hp.toFixed(1).replace(".", ",") + "/" + r.max : "");
  if (el.textContent !== text) el.textContent = text;
}

const partySize = () => (available(save, 6, !!profile || demo) ? 7 : 6);
function party(i: number, at = i) {
  if (i !== browsing) {
    costume = !!save.suits[i];
    showGoals = false;
  }
  browsing = i;
  page("party", hall(save, !!profile || demo, i, costume, showGoals), at);
  portraits(ui, elapsed);
}
function prepareSheet() {
  const id = save.hero;
  const src =
    id || save.suits[id] ? sheet(id, !!save.suits[id]).toDataURL() : hero.src;
  app.style.setProperty("--hero", 'url("' + src + '")');
}
function partyAction(a: string) {
  if (a === "party") {
    browsing = -1;
    party(save.hero);
    return true;
  }
  if (state === "tryout") {
    trialAction(a);
    return true;
  }
  if (state !== "party") return false;
  if (a === "back") {
    arsenal();
    return true;
  }
  if (a.startsWith("recruit")) party(+a.slice(7));
  if (a === "goals") {
    showGoals = !showGoals;
    party(browsing, partySize());
  }
  if (a === "outfit") {
    costume = !costume;
    party(browsing, partySize() + 1);
  }
  if (a === "acceptHero" && available(save, browsing, !!profile || demo)) {
    save.hero = browsing;
    save.suits[browsing] = Number(costume);
    store();
    prepareSheet();
    arsenal();
  }
  if (a === "tryHero") tryHero();
  return true;
}

function arsenal() {
  view.prepare(region);
  sample(selected);
  const w = weapons[selected],
    flags = unlocked(save);
  page(
    "arsenal",
    tag((endless ? "Infinito • " : "") + realms[region].name) +
      heroBar(save) +
      '<canvas id="sample" width="148" height="65"></canvas><h3 style="color:' +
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
            (endless ? "Infinito" : "Entrar") + " • " + realms[region].name,
            "begin",
            "gold",
          )
        : '<p style="color:#ffca8f">Bloqueada<br><small>' +
          w.unlock +
          "</small></p>") +
      back(),
    flags[selected] ? weapons.length + 1 : selected + 1,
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
let beforeTrophies = new Set<string>();
function ach(tab = -1) {
  const all = trophies(save),
    won = all.filter((t) => t.earned),
    total = won.length;
  if (tab < 0) tab = total === all.length ? 1 : 0;
  const rows = all
    .filter((t) => t.earned === !!tab)
    .sort((a, b) =>
      tab
        ? b.tier - a.tier
        : a.tier === 3 || b.tier === 3
          ? a.tier - b.tier
          : !save.runs
            ? 0
            : b.ratio - a.ratio,
    );
  const bar = (ratio: number) =>
    `<div class="tMeter"><i style="width:${ratio * 100}%"></i></div>`;
  const stats = [
    ["Partidas", save.runs],
    ["Vitórias", save.wins],
    ["Melhor tempo", clock(save.best)],
    ["Maior nível", save.lv],
    ["Inimigos", save.kills],
    ["Elites", save.elites],
    ["Elites das Dunas", all[10].progress],
    ["Cervo do Eclipse", save.forestWins],
    ["Nauro", save.duneWins],
    ["Iria", save.iceWins],
    ["Vésper", save.towerWins],
    ["Escapadas", save.escapes],
    ["Ceifador vencido", save.soulWins],
    ["Ciclos completos", save.cycles],
    ["Infinito • nível 1", clock(save.infinite[0])],
    ["Infinito • continuação", clock(save.infinite[1])],
  ];
  const body =
    tab === 2
      ? stats.map(([n, v]) => row(String(n), v)).join("")
      : rows
          .map(
            (t, i) => `<article class="tier${t.tier}">
 <span class="pedestal">${goblet(t.tier)}</span>
 <div><div class="tRank">${metals[t.tier]} ${!tab && !i ? " · Próxima meta" : ""}<b>${tab ? "✓ Obtido" : t.progress}</b></div>
 <strong>${t.name}</strong><p>${t.hint}</p>${!tab && t.max !== 1 ? bar(t.ratio) : ""}</div></article>`,
          )
          .join("") ||
        `<p class="tEmpty">${tab ? "Comece uma aventura para ganhar seu primeiro troféu." : "Platina conquistada! Sua coleção está completa."}</p>`;
  page(
    "ach",
    `<section class="folio trophies"><div class="tHead">
 <div class="tEmblem">${goblet(3)}</div><div><h2>Troféus <span>${total}/${all.length}</span></h2>
 ${bar(total / all.length)}<p>${total === all.length ? "Lenda de Tiny Relics" : total === all.length - 2 ? "Falta 1 troféu para a platina" : "Faltam " + (all.length - 1 - total) + " troféus para a platina"}</p></div></div>
 <div class="tCounts">${metals.map((name, i) => `<span class="tier${i}" aria-label="${name}">${goblet(i)} ${won.filter((t) => t.tier === i).length}</span>`).join("")}</div>
 <nav>${["Metas", "Obtidos", "Recordes"].map((n, i) => btn(n, "shelf" + i, tab === i ? "current" : "")).join("")}</nav>
 <div class="folioBody tList">${tab === 2 ? btn("Salão das Lendas", "openHall") : ""}${body}</div>${back()}</section>`,
    tab,
  );
}
const sliders = ["music", "effects", "dead"] as const;
const switches = ["particles", "shake", "text"] as const;
function adjust(id: number, value: number) {
  const el = ui.querySelector<HTMLInputElement>(`[data-a="set${id}"]`)!;
  const percent = Math.min(+el.max, Math.max(0, Math.round(value)));
  el.value = String(percent);
  el.style.setProperty("--fill", (100 * percent) / +el.max + "%");
  el.setAttribute("aria-valuetext", percent + "%");
  el.closest("label")!.querySelector("output")!.textContent = percent + "%";
  save[sliders[id]] = percent / 100;
  store();
  if (paused) volume(save.music * 0.32, save.effects);
}
let aboutIndex = 0;
function about(i = 0) {
  aboutIndex = i;
  page(
    "about",
    `<section class="folio about">
 <header><img src="./icon192.png" alt="">${title("Tiny Relics")}<small>Twin Tails · v0.9.22</small></header>
 <nav>${aboutTopics.map((name, n) => btn(name, "topicAbout" + n, n === i ? "gold" : "")).join("")}</nav>
 <article class="folioBody ${i === 2 ? "legal" : ""}" aria-label="${aboutTopics[i]}">${aboutText(i)}</article>
 <footer><small>Rolar ↑ ↓ · Abas ← →</small>${back()}</footer></section>`,
    i,
  );
  if (i === 2) void licenses(ui.querySelector<HTMLElement>("article")!);
}
function settings(target = "set0") {
  const slider = (name: string, index: number) => {
    const value = Math.round(save[sliders[index]] * 100),
      max = index === 2 ? 40 : 100;
    return `<label class="tune"><span>${name}</span><output>${value}%</output>
 <input type="range" aria-label="${name}" aria-valuetext="${value}%" data-a="set${index}" min="0" max="${max}" value="${value}" style="--fill:${(value * 100) / max}%"></label>`;
  };
  page(
    "settings",
    `<section class="folio">
 <header>${title("Configurações")}</header>
 <div class="folioBody preferences">
 <section class="group sound"><h3>Som</h3>${slider("Música", 0)}${slider("Efeitos sonoros", 1)}</section>
 <section class="group controls"><h3>Controle</h3>${slider("Zona morta", 2)}<p>Ignora movimentos leves do analógico.</p>
 ${btn("Testar e mapear controle", "pad")}${paused ? "" : btn("Salão das Lendas", "openHall")}</section>
 <section class="group display"><h3>Imagem</h3>
 ${["Partículas", "Tremor de tela", "Números de dano"].map((name, j) => switchRow(name, "set" + (j + 3), save[switches[j]])).join("")}
 ${btn(document.fullscreenElement ? "Sair da tela cheia" : "Tela cheia", "full")}</section>
 </div>
 <div class="settingsFoot">${btn("Sobre e privacidade", "about")}${paused ? "" : btn("Tela inicial", "intro")}${back()}</div>
 </section>`,
  );
  for (const el of ui.querySelectorAll<HTMLInputElement>("input[type=range]")) {
    el.oninput = () => adjust(Number(el.dataset.a!.slice(3)), +el.value);
  }
  select(list().findIndex((el) => el.dataset.a === target));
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
              (input.bind === j
                ? "Aperte um botão"
                : j === 5
                  ? input.specialButton
                  : save.buttons[j]),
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
  run.dirty = false;
  run.record();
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
function readGuide() {
  let raw = null;
  try {
    raw = localStorage.getItem(key + ".guide");
  } catch {}
  return preference(save, raw);
}
let guide = readGuide(),
  guiding = false,
  helpPaused = false,
  helpCursor = 0;
function saveGuide() {
  try {
    localStorage.setItem(key + ".guide", JSON.stringify(guide));
  } catch {}
}
function done(id?: string) {
  if (!id || guide.done.includes(id)) return;
  guide.done.push(id);
  saveGuide();
}
const lessonArt = [
  picture("slime", 0),
  icon(0),
  picture("passive", 0),
  picture("evolution", 0),
  picture("fusion", 0),
  picture("slime", 2),
  picture("blessing", 0),
  picture("curse", 0),
  picture("bell", 0),
];
function switchRow(name: string, id: string, checked: boolean) {
  return `<button class="switchRow" role="switch" aria-checked="${checked}" data-a="${id}"><span>${name}</span><i aria-hidden="true"></i></button>`;
}
function help() {
  const sections = ["Comece aqui", "Fique mais forte", "Aventura"];
  const chapters = sections
    .map(
      (name, j) =>
        `<section class="group"><h3>${name}</h3>${lessons
          .slice(j * 3, j * 3 + 3)
          .map(([label], idx) => {
            const i = j * 3 + idx;
            return `<button class="chapter" data-a="lesson${i}">${lessonArt[i]}<span>${label}</span><i aria-hidden="true"></i></button>`;
          })
          .join("")}</section>`,
    )
    .join("");
  page(
    "help",
    `<section class="folio">
 <header>${icon(3)}${title("Como jogar")}</header>
 <div class="folioBody topics">${chapters}</div>
 <div class="guideTools">${btn("Praticar evolução e fusão", "practice", "gold")}${switchRow("Dicas na partida", "toggleGuide", guide.mode === "on")}${back()}</div>
 </section>`,
    helpCursor,
  );
  if (helpCursor < lessons.length)
    list()[helpCursor]?.scrollIntoView({ block: "nearest", inline: "nearest" });
}
function lesson(i: number) {
  helpCursor = i;
  const recipe = i === 3 || i === 4;
  const [name, ...steps] = lessons[i];
  const formula = recipe
    ? `<div class="formula">${icon(0)} + ${i === 3 ? picture("passive", recipes[0]) : icon(1)} <span>→</span> ${lessonArt[i]}</div>`
    : "";
  page(
    "lesson",
    `<section class="folio detail">
 <header>${recipe ? "" : lessonArt[i]}${title(name)}<small>${i + 1}/${lessons.length}</small></header>
 <div class="folioBody">${formula}<ol>${steps.map((step) => "<li>" + step + "</li>").join("")}</ol></div>
 <div class="lessonFoot">${i >= 2 && i <= 4 ? btn("Praticar", "practice", "gold") : ""}${i < lessons.length - 1 ? btn("Próximo", "lesson" + (i + 1)) : ""}${back()}</div>
 </section>`,
  );
}
let sampleRoute: "fusion" | "evolution" | "base" | undefined;
let sampleRun: Run | undefined,
  sampleView: View | undefined,
  sampleAcc = 0,
  practiceFrom = -1;
function sample(id: number, route?: "fusion" | "evolution" | "base") {
  sampleRoute = route;
  sampleView ??= new View(view);
  sampleView.blinkOnInvulnerability = false;
  sampleView.cx = 540;
  sampleView.cy = 240;
  sampleRun = rehearsal(id, route);
  if (route === undefined) {
    sampleRun.talent.id = save.hero;
    sampleRun.save.suits = [...save.suits];
    sampleRun.save.seals = [...save.seals];
  }
  sampleAcc = 0;
}
function practice(route?: "fusion" | "evolution") {
  sample(0, route ?? "base");
  const fused = route === "fusion";
  page(
    "practice",
    tag("Treino • sem recompensas") +
      title(
        route
          ? fused
            ? fusions[0][0]
            : evolutions[0][0]
          : "Um baú, duas escolhas",
      ) +
      '<canvas id="practiceField" width="224" height="100"></canvas>' +
      (route
        ? "<p>" +
          (fused
            ? "A espada e o cajado viraram uma arma. Sobrou um espaço."
            : "A espada evoluiu. O cajado continua ao seu lado, mas o par não pode mais se fundir.") +
          "</p>" +
          btn("Testar o outro caminho", fused ? "tryEvo" : "tryFusion", "gold")
        : '<p>Espada e cajado no nível 8, Pedra de Amolar equipada. Escolha uma recompensa do baú lendário.</p><div class="paths">' +
          btn(picture("evolution", 0) + "Evoluir espada", "tryEvo") +
          btn(picture("fusion", 0) + "Fundir o par", "tryFusion") +
          "</div>") +
      back(),
  );
}
function showSample(dt: number) {
  const canvas = document.querySelector<HTMLCanvasElement>(
    "#practiceField,#sample",
  );
  if (!sampleRun || !canvas || !sampleView) return;
  if (sampleRun.time > 6) sample(sampleRun.weapon, sampleRoute);
  sampleAcc += Math.min(0.06, dt);
  while (sampleAcc >= 1 / 60) {
    sampleRun.stepGame(1 / 60);
    sampleAcc -= 1 / 60;
  }
  sampleView.draw(
    canvas.getContext("2d")!,
    sampleRun,
    canvas.width,
    canvas.height,
    dt,
  );
}
function invite() {
  paused = true;
  hud.style.visibility = "hidden";
  page(
    "invite",
    picture("slime", 0, true) +
      title("Quer uma ajuda para começar?") +
      "<p>Treine com a espada antes de começar. Pode sair a qualquer hora.</p>" +
      btn("Aprender jogando", "learn", "gold") +
      btn("Jogar sem guia", "noGuide"),
  );
}
const coachButtons = () =>
  '<div class="guideActions">' +
  btn("Pular etapa", "skipTip") +
  btn("Encerrar guia", "stopTips") +
  "</div>";
let topic = "",
  tipAge = 0,
  cardTip = "";
function cardGuide() {
  cardTip = "";
  if (!guiding || banning) return;
  const h = hintFor(run, guide);
  if (!h) return;
  cardTip = h.key;
  const el = ui.querySelector<HTMLElement>('[data-a="pick' + h.index + '"]')!;
  el.classList.add("taught");
  const header = ui.querySelector("h2")!.nextElementSibling!;
  header.innerHTML = '<span class="teaching">' + h.text + "</span>";
  ui.querySelector(".panel")!.insertAdjacentHTML("beforeend", coachButtons());
}
function coach(dt: number) {
  if (!guiding) return;
  const holder = $("coach");
  if (!holder) return;
  if (run.time > 0) done("move");
  if (run.xp > 0 || run.lv > 1) {
    done("drop");
    done("attack");
  }
  if (run.damage) done("attack");
  if (run.lv > 1) done("xp");
  const h = liveLesson(run, guide, input.last);
  if (!h) {
    holder.hidden = true;
    return;
  }
  if (topic !== h.key) {
    topic = h.key;
    tipAge = 0;
    holder.innerHTML =
      '<div id="cue"></div><div class="guideBubble"><span></span>' +
      coachButtons() +
      "</div>";
  }
  const label = holder.querySelector("span")!;
  if (label.textContent !== h.text) label.textContent = h.text;
  const c = run.camera;
  if (!c) return;
  let x = 0,
    y = 0;
  if (h.point) {
    x = ((h.point.x - c.left) * app.clientWidth) / c.width;
    y =
      ((h.point.y -
        c.top -
        (h.key === "move" ? 31 : h.key === "slime" ? 22 : 10)) *
        app.clientHeight) /
      c.height;
  } else if (h.target) {
    const el = $(h.target),
      box = (
        h.target === "exp" ? el.parentElement! : el
      ).getBoundingClientRect(),
      bounds = app.getBoundingClientRect();
    x = box.left - bounds.left + box.width / 2;
    y = box.bottom - bounds.top + 4;
  }
  const cue = $("cue"),
    world = !!h.point;
  const unsafe =
    h.key !== "move" &&
    (run.enemies.some(
      (e) => e.hp > 0 && Math.hypot(e.x - run.p.x, e.y - run.p.y) < 42,
    ) ||
      run.shots.some(
        (b) => b.k < 0 && Math.hypot(b.x - run.p.x, b.y - run.p.y) < 75,
      ));
  const bubble = holder.querySelector<HTMLElement>(".guideBubble")!;
  bubble.classList.toggle("above", world && y > app.clientHeight * 0.59);
  if (input.touch) {
    const bounds = app.getBoundingClientRect();
    bubble.classList.toggle(
      "above",
      input.touch.y - bounds.top > app.clientHeight * 0.55,
    );
  }
  holder.hidden =
    !!$("toast").textContent ||
    x < 12 ||
    x > app.clientWidth - 12 ||
    y < 12 ||
    y > app.clientHeight - 25 ||
    unsafe ||
    !!$("arrival").textContent ||
    !!$("boss").textContent;
  if (holder.hidden) return;
  cue.style.left = Math.round(x - 10) + "px";
  cue.style.top = Math.round(world ? y - 22 : y) + "px";
  cue.classList.toggle("up", !world);
  tipAge += dt;
  if ((topic === "xp" || topic === "slime") && tipAge > 4.2) done(topic);
}
let training: FieldLesson | undefined, trainingView: View | undefined;
let firstLesson = false,
  fieldTime = 0;
function enterField(first: boolean) {
  firstLesson = first;
  training = new FieldLesson(sfx);
  trainingView ??= new View(view);
  trainingView.cx = 540;
  trainingView.cy = 240;
  fieldTime = 0;
  page("field", "");
  cover.hidden = true;
  showTask();
}
function showTask() {
  const f = training!,
    i = f.step;
  const captions = [
    ["Movimento", "Vá até o círculo dourado."],
    ["Ataque automático", "Chegue perto do inimigo. A espada ataca sozinha."],
    ["Experiência", "Pegue o cristal azul para subir de nível."],
    ["Nova arma", "Equipe o cajado para atacar junto com a espada."],
    ["Combinação", "O cajado atira de longe. Pegue mais um cristal."],
    ["Passiva", "Equipe a pedra para ganhar 18% de dano."],
    ["Evolução", "No treino, as armas já estão no nível 8. Abra o baú."],
    ["Evolução", "Junte a espada e a pedra."],
    ["Espada evoluída", "O cajado continua equipado. Teste a espada!"],
    ["Fusão", "Voltamos às duas armas de nível 8. Abra o baú dourado."],
    ["Fusão", "Una a espada e o cajado."],
    ["Lâmina Celestial", "Duas armas viraram uma. Você liberou um espaço!"],
  ][i];
  const offers: Record<number, string> = {
    3: icon(1) + weapons[1].name,
    5: picture("passive", 0) + passiveInfo[0][0],
    7:
      icon(0) + " + " + picture("passive", 0) + " → " + picture("evolution", 0),
    10: icon(0) + " + " + icon(1) + " → " + picture("fusion", 0),
  };
  const held =
    f.r.build.slots
      .map((s) =>
        s.fusion >= 0
          ? picture("fusion", 0)
          : s.evolved
            ? picture("evolution", 0)
            : icon(s.id),
      )
      .join("") + (f.r.build.passives[0] ? picture("passive", 0) : "");
  const reward = f.choice
    ? btn(
        offers[i] + (i === 7 ? " Evoluir" : i === 10 ? " Fundir" : ""),
        "fieldNext",
        "gold",
      )
    : f.demo
      ? btn(
          i === 8
            ? "Testar fusão"
            : firstLesson
              ? "Começar partida"
              : "Concluir treino",
          "fieldNext",
          "gold",
        )
      : "";
  ui.dataset.step = String(i);
  ui.innerHTML = `<div class="fieldGuide"><div class="fieldText"><b>Treino · ${i + 1}/12 · ${captions[0]}</b><span>${captions[1]}</span></div>
 <div class="fieldFoot">${reward || '<div class="held">' + held + "</div>"}
 <div class="fieldNav">${!firstLesson ? btn("Manual", "manual") : ""}${i < 11 ? btn("Pular etapa", "fieldSkip") : ""}${btn(firstLesson ? "Jogar sem treino" : "Sair", "fieldExit")}</div></div>
 <div id="fieldPointer" hidden><i></i></div></div>`;
  paint(ui, view.sprites, mobs);
  if (reward) select(0);
}
function leaveField() {
  training = undefined;
  input.release();
  if (firstLesson) {
    guide.mode = "off";
    saveGuide();
    guiding = false;
    run.toastTime = 0;
    acc = 0;
    resume();
  } else if (helpPaused) pause();
  else menu();
}
function fieldAction(a: string) {
  const f = training!;
  if (a === "fieldExit" || a === "back" || a === "next") {
    leaveField();
    return;
  }
  if (a === "manual" && !firstLesson) {
    training = undefined;
    help();
    return;
  }
  if (a === "fieldSkip" || a === "prev" || a === "fieldNext") {
    if (f.step === 11) {
      leaveField();
      return;
    }
    input.release();
    f.advance();
    showTask();
  }
}
function drawField(g: CanvasRenderingContext2D, dt: number) {
  const f = training!,
    v = trainingView!;
  const movement = input.vector();
  fieldTime += dt;
  while (fieldTime >= 1 / 60) {
    const before = f.step;
    f.tick(1 / 60, ...movement);
    fieldTime -= 1 / 60;
    if (before !== f.step) {
      if (f.choice) input.release();
      showTask();
      break;
    }
  }
  const w = g.canvas.width,
    h = g.canvas.height;
  const inv = f.r.inv;
  f.r.inv = 0;
  v.draw(g, f.r, w, h, dt);
  f.r.inv = inv;
  const point = f.target,
    camera = f.r.camera;
  const arrow = $("fieldPointer");
  arrow.hidden = !point;
  if (point && camera) {
    arrow.style.left = (100 * (point.x - camera.left)) / w + "%";
    arrow.style.top = (100 * (point.y - camera.top)) / h + "%";
  }
  if (!f.step) {
    const mode =
      input.last === "touch"
        ? "Arraste"
        : input.last === "pad"
          ? "Use o analógico"
          : "Use WASD ou as setas";
    const text = mode + " até o círculo dourado.";
    const span = ui.querySelector(".fieldText span")!;
    if (span.textContent !== text) span.textContent = text;
  }
}
function guideAction(a: string) {
  if (state === "field") {
    fieldAction(a);
    return true;
  }
  if (a === "learn") {
    enterField(true);
    return true;
  }
  if (a === "noGuide" || (state === "invite" && a === "back")) {
    guide.mode = "off";
    saveGuide();
    guiding = false;
    run.toastTime = 0;
    resume();
    return true;
  }
  if (a === "help") {
    helpPaused = state === "pause";
    helpCursor = 0;
    enterField(false);
    return true;
  }
  if (a === "toggleGuide") {
    if (guide.mode === "on") guide.mode = "off";
    else {
      guide.mode = "on";
      guide.done = helpPaused ? ["move"] : [];
    }
    guiding = helpPaused && guide.mode === "on" && !run.infinite && !shortcut;
    saveGuide();
    helpCursor = lessons.length + 1;
    ui.querySelector('[data-a="toggleGuide"]')!.setAttribute(
      "aria-checked",
      String(guide.mode === "on"),
    );
    select(helpCursor);
    return true;
  }
  if (a.startsWith("lesson")) {
    lesson(Number(a.slice(6)));
    return true;
  }
  if (a === "practice") {
    practiceFrom = state === "lesson" ? helpCursor : -1;
    practice();
    return true;
  }
  if (a === "tryEvo" || a === "tryFusion") {
    practice(a === "tryEvo" ? "evolution" : "fusion");
    return true;
  }
  if (a === "back" && state === "practice") {
    if (practiceFrom >= 0) lesson(practiceFrom);
    else {
      helpCursor = lessons.length;
      help();
    }
    return true;
  }
  if (a === "back" && state === "lesson") {
    help();
    return true;
  }
  if (a === "back" && state === "help") {
    if (helpPaused) pause();
    else menu();
    select(list().findIndex((b) => b.dataset.a === "help"));
    return true;
  }
  if (a === "skipTip" || a === "stopTips") {
    if (a === "stopTips") {
      guide.mode = "off";
      guiding = false;
      saveGuide();
    } else done(state === "play" ? topic : cardTip);
    if (state === "play") $("coach").hidden = true;
    else {
      const prev = focus;
      choose();
      select(Math.min(prev, run.offers.length - 1));
    }
    return true;
  }
  return false;
}

// Fast confirmations may arrive before the last terrain slice. Keep Back active.
function enterBiome(id: number, launch: () => void) {
  void fullscreen(true);
  const panel = ui.querySelector(".panel");
  const hint = panel?.querySelector<HTMLElement>(
    '#mapHint,[data-a="begin"],[data-a="travel"]',
  );
  view.prepare(id, () => {
    if (panel && !panel.isConnected) return;
    region = id;
    launch();
  });
  if (hint?.isConnected)
    hint.textContent = "Preparando " + realms[id].name + "…";
}
function begin() {
  void fullscreen(true);
  topic = cardTip = "";
  const eligible = !demo && !shortcut && !endless;
  guiding = eligible && guide.mode === "on";
  prior = unlocked(save);
  beforeTrophies = new Set(
    trophies(save)
      .filter((t) => t.earned)
      .map((t) => t.name),
  );
  save.runs++;
  savedKills = savedElites = savedCoins = 0;
  store();
  if (!unlockedMap(region)) region = 0;
  view.map = view.terrain(region);
  run = new Run(selected, save, view.map.obstacles, sfx, region);
  if (endless) run.startInfinite();
  startMark();
  banning = false;
  view.cx = 540;
  view.cy = 240;
  hud.innerHTML =
    "<header>" +
    '<span id="mainWeapon">' +
    icon(selected) +
    "</span>" +
    '<div><div class="row"><b id="health"></b><small id="level"></small></div><div class="bar"><i id="life"></i></div><div class="bar xp"><i id="exp"></i></div></div><b id="time"></b><span id="kills"></span><button data-a="pause" aria-label="Pausar"><i></i></button></header><div id="belt"></div><button hidden id="visit" data-a="visit">Mercado</button><div id="oath"></div><div id="boss"></div><div id="arrival"></div><div id="toast"></div><div id="coach" hidden></div>';
  if (run.talent.id <= 6) {
    mountTralha(hud, () => navigate("tralha"));
    updateTralha(run, input);
  }
  run.say(
    input.last === "touch"
      ? "Arraste para andar • Ataque automático"
      : input.last === "pad"
        ? "Analógico para andar • Ataque automático"
        : "WASD ou setas • Ataque automático",
  );
  if (guiding) run.toastTime = 0;
  if (eligible && !profile && guide.mode === "ask") invite();
  else resume();
}
function resume() {
  if ($("coach")) $("coach").hidden = true;
  clearTimeout(revealTimer);
  paused = false;
  swapping = false;
  swapMsg = "";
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
    tag(clock(run.endlessTime) + " • Nível " + run.lv) +
      title("Pausa") +
      "<h3>" +
      run.w.name +
      "</h3><small>" +
      run.realm.name +
      " • " +
      (run.infinite
        ? "Ciclo " +
          (run.infinite.stage + 1) +
          " • Após 2 usos, recarga de " +
          (run.endlessTier ? "8 min" : "5 min (8 min a partir de 30:00)")
        : run.reaper
          ? "Atraia o corte ao sino e saia de lado. Com maldições, cada impacto ainda tem limite de 70% dos PV."
          : (run.cleared
              ? "Vitória garantida"
              : run.realm.boss + " aos 09:00") + " • Ceifador às 15:00") +
      "</small>" +
      btn("Continuar", "resume", "gold") +
      btn("Mochila e receitas", "bag") +
      btn("Configurações", "settings") +
      btn("Como jogar", "help") +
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
      btn("Manter as armas como estão", "defer") +
      "</div>"
    : chest || blessing
      ? ""
      : swapping
        ? btn("Cancelar", "swap")
        : banning
          ? btn("Cancelar", "ban")
          : '<div class="row chance">' +
            (run.talent.id === 0 && !run.talent.swapped
              ? btn("Improviso", "swap")
              : "") +
            (b.rerolls ? btn("Sortear · " + b.rerolls, "roll") : "") +
            (b.skips ? btn("Pular · " + b.skips, "skip") : "") +
            (b.bans &&
            run.offers.some((o) => !["heal", "coins"].includes(o.kind))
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
        swapping
          ? "Trocar só esta carta?"
          : banning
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
      (swapMsg ||
        (swapping
          ? "Toque na carta que quer trocar. As outras ficam."
          : banning
            ? "Ela deixará de aparecer nesta partida."
            : blessing
              ? run.cleared
                ? "O baú lendário está no campo. A aventura continua!"
                : "Vale até o fim da partida."
              : chest
                ? run.pacts.id === 0
                  ? "+20 moedas • Escolha uma recompensa"
                  : "+20 moedas e até 15 de vida • Escolha uma recompensa"
                : "Escolha uma melhoria. Os números abaixo indicam usos restantes.")) +
      "</small>" +
      choices +
      actions,
  );
  cardGuide();
}
function pick(index: number) {
  const o = run.offers[index];
  if (!o) return;
  if (swapping) {
    swapMsg = run.talent.swap(run, index)
      ? "Carta trocada. Escolha sua melhoria."
      : "Sem outra opção. Improviso preservado.";
    swapping = false;
    choose();
    select(index);
    const card = ui.querySelector<HTMLElement>('[data-a="pick' + index + '"]');
    if (card && run.talent.swapped) cardFlip(card);
    return;
  }
  if (banning) {
    if (["coins", "heal"].includes(o.kind)) return;
    run.build.alter(run, "ban", index);
    banning = false;
    choose();
    return;
  }
  swapMsg = "";
  const [label, n, d, img] = offerView(o, run);
  done(cardTip);
  cardTip = "";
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
function prepareChallenge(final: boolean) {
  selected = 16;
  begin();
  Object.assign(run, {
    time: final ? 900 : 540,
    warned: true,
    cleared: final,
    lv: 25,
    need: 99999,
    nextChest: 9999,
    nextWave: 9999,
    nextElite: 9999,
    spawnIn: 9999,
    enemies: [],
    hp: save.hero === 5 ? 106 : 125,
    max: save.hero === 5 ? 106 : 125,
  });
  run.build.slots = [16, 12, 17, 13].map((id) => ({
    ...slot(id),
    level: 8,
    evolved: true,
  }));
  run.build.blessings = [0, 4, 1];
  run.build.morph(run);
  run.toastTime = 0;
}
function startChallenge(final: boolean) {
  fastBoss = false;
  endless = false;
  shortcut = final ? "finalFight" : "bossSelect";
  prepareChallenge(final);
  if (final) run.arrive();
  else run.summon();
  resume();
}
function damagePanel() {
  const rows = breakdown(run.dealt, run.damage);
  const fmt = (v: number) =>
    v.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  page(
    "damage",
    tag(run.realm.name) +
      title("Dano por fonte") +
      "<small>" +
      fmt(run.damage) +
      " de dano total</small>" +
      (rows
        .map(
          ({ kind, index, amount, name, share }) =>
            '<div class="contribution">' +
            (kind
              ? picture(kind as Parameters<typeof picture>[0], index)
              : "<span></span>") +
            "<div>" +
            name +
            '<div class="meter"><i style="width:' +
            share +
            '%"></i></div></div><strong>' +
            fmt(amount) +
            "</strong><span>" +
            fmt(share) +
            "%</span></div>",
        )
        .join("") || "<p>Nenhum dano causado nesta aventura.</p>") +
      back(),
  );
}
import { mount, playRank, type Result } from "./legendView";
import {
  type Attempt,
  records,
  retain,
  localRows,
  score,
  writeList,
} from "./legends";
let salon: ReturnType<typeof mount> | undefined, attempt: Attempt | undefined;
function startMark() {
  const loop = run.infinite;
  attempt = undefined;
  if (!loop || demo || profile || shortcut || fastBoss) return;
  const mode = loop.entry,
    hero = run.talent.id;
  attempt = {
    id:
      "0.9.22-" +
      Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),
    mode,
    hero,
    owner: playRank.eligible,
    best: localRows(records(key + ".legends"), mode, hero, 2)[0]?.ms || 0,
    last: 0,
  };
}
function captureMark(): Result | undefined {
  const loop = run.infinite,
    a = attempt;
  if (!loop || !a) return;
  const partial =
    run.mode === "cycle"
      ? 0
      : Math.floor((run.time - loop.cycle) * 1000 + 1e-5);
  const ms = score(loop.stage, partial);
  const mark = {
    id: a.id,
    hero: a.hero,
    mode: a.mode,
    cycles: loop.stage,
    ms,
    survival: Math.floor(run.endlessTime * 1000 + 1e-5),
    at: Date.now(),
  };
  const k = key + ".legends";
  const saved = ms > 0 && writeList(k, retain(records(k), mark));
  if (saved && ms > a.last) {
    a.last = ms;
    playRank.send(mark, a.owner);
  }
  return { mark, best: a.best, owner: a.owner, saved };
}
function showHall(result?: Result) {
  const origin = state;
  page("legends", '<div id="legend"></div>');
  salon = mount(
    $("legend"),
    records(key + ".legends"),
    save.infinite,
    result,
    save.particles,
    select,
    (a) => {
      salon = undefined;
      playRank.changed = () => {};
      if (a === "details" || origin === "loss") finish(true);
      else if (a === "again") enterBiome(region, begin);
      else if (origin === "ach") ach(2);
      else if (origin === "settings") settings();
      else if (origin === "realms") regions();
      else menu();
      const idx = list().findIndex((b) => b.dataset.a === "openHall");
      if (a === "back" && idx >= 0) select(idx);
    },
  );
}
function finish(review = false) {
  const win =
    run.cleared && !run.infinite && !(shortcut === "finalFight" && run.reaped);
  if (!review) {
    volume(save.music, save.effects);
    sync();
    hud.style.visibility = "hidden";
    song(win ? "win" : "loss");
    const result = captureMark();
    if (result) {
      attempt = undefined;
      showHall(result);
      return;
    }
  }
  const earned = trophies(save)
    .filter((t) => t.earned && !beforeTrophies.has(t.name))
    .reverse();
  const news = weapons
    .filter((_, i) => unlocked(save)[i] && !prior[i])
    .map((w) => w.name);
  if (!prior[20] && save.soulWins > 0) news.push("Herdeiro da Sexta Badalada");
  if (!profile && win && run.newlyFound && run.region < 4)
    news.push(realms[run.region + 1].name);
  page(
    win ? "win" : "loss",
    tag(run.realm.name) +
      title(
        run.infinite
          ? "Fim do Infinito"
          : run.mode === "escaped"
            ? "Você escapou da Morte"
            : win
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
      row("Tempo total", clock(run.time)) +
      (run.infinite
        ? row("Infinito", clock(run.endlessTime)) +
          row("Recorde", clock(save.infinite[run.infinite.entry]))
        : "") +
      (run.reaped ? row("Golpe final", run.cause) : "") +
      row("Nível", run.lv) +
      row("Derrotados", run.kills) +
      row("Dano", run.damage) +
      (run.pacts.id >= 0 ? row("Maldição", curses[run.pacts.id][0]) : "") +
      row("Moedas", "+" + run.coins) +
      "</div>" +
      (run.talent.earned
        ? '<small class="newSeal">Maestria · ' +
          heroes[run.talent.id][0] +
          " · " +
          [1, 2, 4]
            .filter((v) => run.talent.earned & v)
            .map((v) =>
              v === 1
                ? "Insígnia"
                : v === 2
                  ? "Brilho"
                  : heroes[run.talent.id][7],
            )
            .join(" + ") +
          "</small>"
        : "") +
      (earned.length
        ? `<div class="tAward">${goblet(earned[0].tier)}<span>Troféu de ${metals[earned[0].tier].toLowerCase()}<br><b>${earned[0].name}${earned.length > 1 ? " +" + (earned.length - 1) : ""}</b></span></div>`
        : "") +
      (news.length
        ? '<small style="color:#ffdb86">Desbloqueio • ' +
          news.join(", ") +
          "</small>"
        : "") +
      (!shortcut && win && run.region < 4
        ? btn("Entrar • " + realms[run.region + 1].name, "travel", "gold")
        : "") +
      (shortcut
        ? btn(
            shortcut === "finalFight" ? "Repetir duelo" : "Escolher chefe",
            shortcut,
            "gold",
          )
        : btn(
            "Jogar novamente",
            "begin",
            win && run.region < 4 ? "" : "gold",
          )) +
      btn("Dano por fonte", "damage") +
      (run.infinite ? btn("Salão das Lendas", "openHall") : "") +
      btn("Menu principal", "menu"),
  );
  if (review) select(list().findIndex((b) => b.dataset.a === "damage"));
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
              '</b><small class="gain">Ganho • ' +
              gain +
              '</small><small class="cost">Preço • ' +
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
let demoId = 26,
  slowMo = false,
  studyRun: Run,
  studyStep = 0,
  studyAcc = 0;
const firstTalent = 49,
  firstSovereign = firstTalent + heroes.length,
  firstClassic = firstSovereign + 12,
  archerStudy = firstClassic + 29,
  lionStudy = archerStudy + 1,
  gateStudy = lionStudy + 1,
  eclipseStudy = gateStudy + 1,
  hawkStudy = eclipseStudy + 1,
  hugStudy = hawkStudy + 1,
  wolfStudy = hugStudy + 1,
  heirStudy = wolfStudy + 1,
  studyTotal = heirStudy + 1;
function resetCombat() {
  if (demoId >= firstClassic) {
    const n = demoId - firstClassic,
      id = demoId >= archerStudy ? 0 : n < 24 ? n % 12 : pairs[n - 24][0];
    view.map = view.terrain(0);
    view.cx = 540;
    view.cy = 240;
    const r = (studyRun = new Run(
      id,
      {
        ...fresh(),
        hero:
          demoId === heirStudy
            ? 6
            : demoId === wolfStudy
              ? 5
              : demoId === hugStudy
                ? 4
                : demoId === hawkStudy
                  ? 3
                  : demoId === eclipseStudy
                    ? 2
                    : demoId === gateStudy
                      ? 1
                      : 0,
        shake: false,
        text: false,
      },
      [],
      sfx,
      0,
    ));
    r.enemies = [];
    r.need = r.nextElite = r.nextWave = r.nextChest = r.spawnIn = 1e6;
    if (demoId === gateStudy || demoId >= hawkStudy) {
      r.lv = 5;
      r.special.grant(r);
      for (const [x, y] of [
        [-66, 0],
        [-38, 48],
        [-45, -48],
        [23, 63],
        [18, -60],
        [110, 38],
      ]) {
        Object.assign(r.spawn(0), { x: r.p.x + x, y: r.p.y + y, cd: 10, v: 0 });
      }
      r.build.slots[0].cooldown = 4;
      for (const dx of [18, 38, 58, 78])
        for (const dy of [-14, 1, 16]) {
          Object.assign(r.spawn((dx + dy + 15) % 3), {
            x: r.p.x + dx,
            y: r.p.y + dy,
            cd: 10,
            v: 0,
          });
        }
      studyStep = 0;
      return;
    }
    if (demoId === lionStudy || demoId === eclipseStudy) {
      r.lv = 5;
      r.special.grant(r);
      for (let i = 0; i < 30; i++) {
        const a = (i * Math.PI) / 15,
          d = i % 3 === 0 ? 143 : i % 2 ? 87 : 106;
        Object.assign(r.spawn(i % 3), {
          x: r.p.x + d * Math.cos(a),
          y: r.p.y + d * Math.sin(a),
          cd: 10,
        });
      }
      studyStep = 0;
      return;
    }
    if (demoId === archerStudy) {
      r.build.slots[0].cooldown = 15;
      Object.assign(r.spawn(3), { x: r.p.x + 86, y: r.p.y - 7, cd: 0.6, v: 0 });
      studyStep = 0;
      return;
    }
    Object.assign(r.build.slots[0], {
      level: n < 12 ? 3 : 8,
      evolved: n >= 12 && n < 24,
      fusion: n >= 24 ? n - 24 : -1,
      cooldown: 0.3,
    });
    for (const [dx, dy] of [
      [30, 0],
      [60, 4],
      [87, -22],
      [-47, -14],
      [-34, 24],
      [49, 31],
    ])
      Object.assign(r.spawn(2), {
        x: r.p.x + dx,
        y: r.p.y + dy,
        cd: 60,
        hp: 5000,
        max: 5000,
        v: 0,
      });
    studyStep = 0;
    return;
  }
  if (demoId >= firstSovereign) {
    const index = demoId - firstSovereign,
      map = index < 6 ? 3 : 4;
    view.map = view.terrain(map);
    view.cx = 540;
    view.cy = 232;
    const r = (studyRun = new Run(
      0,
      { ...fresh(), shake: false },
      [],
      sfx,
      map,
    ));
    r.spawnIn = r.need = r.nextElite = r.nextWave = r.nextChest = 1e6;
    r.inv = 10;
    r.summon();
    const z = r.ritual!;
    z.phase = r.phase = 2;
    z.body.hp = z.body.max * 0.48;
    z.special = true;
    z.lastBell = 0;
    z.prepare(r, index % 6);
    studyStep = 0;
    return;
  }
  if (demoId >= firstTalent) {
    const hero = demoId - firstTalent;
    view.map = view.terrain(0);
    view.cx = 540;
    view.cy = 240;
    const r = (studyRun = new Run(
      hero === 3 ? 2 : 0,
      { ...fresh(), hero, shake: false },
      [],
      sfx,
    ));
    r.enemies = [];
    r.spawnIn = r.need = r.nextElite = r.nextWave = r.nextChest = 1e6;
    Object.assign(r.spawn(hero === 1 ? 3 : 0), {
      x: 540 + [45, 90, 62, 86, 84, 62, 68][hero],
      y: 240,
      v: 0,
      cd: 999,
      hp: 9999,
      max: 9999,
    });
    if (hero === 5) r.hp = 24;
    studyStep = 0;
    return;
  }

  const i = demoId,
    id =
      i >= 40
        ? pairs[i - 25][0]
        : i >= 26
          ? 16 + ((i - 26) % 7)
          : i < 8
            ? 12 + (i % 4)
            : i < 18
              ? pairs[i - 3][0]
              : [12, 14, 14, 14, 13, 13, 12, 14][i - 18];
  view.map = view.terrain(i >= 26 ? 4 : 2);
  view.cx = 540;
  view.cy = 240;
  const local = fresh();
  local.shake = false;
  local.text = false;
  const r = (studyRun = new Run(
    id,
    local,
    view.map.obstacles,
    sfx,
    i >= 26 ? 4 : 2,
  ));
  r.enemies = [];
  r.inv = 20;
  r.time = 112;
  r.spawnIn = 99;
  r.nextChest = r.nextElite = r.nextWave = 999;
  r.sea.prisms = [];
  r.hp = 50;
  r.need = 1e7;
  Object.assign(r.build.slots[0], {
    evolved: (i >= 4 && i < 8) || (i >= 33 && i < 40),
    level: i < 4 ? 5 : 8,
    fusion: i >= 40 ? i - 25 : i >= 8 && i < 18 ? i - 3 : -1,
    cooldown: 0.25,
  });
  if (i >= 18 && i < 26) {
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
  const n = i - firstClassic;
  const titleText =
    i === heirStudy
      ? "Réquiem da Morte"
      : i === wolfStudy
        ? "Pacto Incandescente"
        : i === hugStudy
          ? "Colo de Gigante"
          : i === hawkStudy
            ? "Rasante de Outono"
            : i === eclipseStudy
              ? "Eclipse Arcano"
              : i === gateStudy
                ? "Portão da Aurora"
                : i === lionStudy
                  ? "A Última Tralha"
                  : i === archerStudy
                    ? "Flecha de brasa"
                    : n >= 24
                      ? fusions[n - 24][0]
                      : n >= 12
                        ? evolutions[n - 12][0]
                        : n >= 0
                          ? weapons[n].name
                          : i >= firstSovereign
                            ? studyRun.ritual!.name
                            : i >= firstTalent
                              ? heroes[i - firstTalent][1]
                              : i >= 40
                                ? fusions[i - 25][0]
                                : i >= 33
                                  ? evolutions[i - 17][0]
                                  : i >= 26
                                    ? weapons[i - 10].name
                                    : i < 4
                                      ? weapons[12 + i].name
                                      : i < 8
                                        ? evolutions[i + 8][0]
                                        : i < 18
                                          ? fusions[i - 3][0]
                                          : curses[i - 18][0];
  page(
    "effects",
    tag(
      [
        "Arma",
        "Evolução",
        "Fusão",
        "Maldição",
        "Talento",
        "Iria",
        "Vésper",
        "Esqueleto arqueiro",
        "Especial do Aventureiro",
        "Especial do Cavaleiro",
        "Especial da Feiticeira",
        "Especial da Caçadora",
        "Especial do Domador",
        "Especial do Amaldiçoado",
        "Especial do Herdeiro",
      ][
        i === heirStudy
          ? 14
          : i === wolfStudy
            ? 13
            : i === hugStudy
              ? 12
              : i === hawkStudy
                ? 11
                : i === eclipseStudy
                  ? 10
                  : i === gateStudy
                    ? 9
                    : i === lionStudy
                      ? 8
                      : i === archerStudy
                        ? 7
                        : n >= 0
                          ? Math.floor(n / 12)
                          : i >= firstSovereign
                            ? i < firstSovereign + 6
                              ? 5
                              : 6
                            : i >= firstTalent
                              ? 4
                              : i >= 40
                                ? 2
                                : i >= 33
                                  ? 1
                                  : i >= 26
                                    ? 0
                                    : i < 4
                                      ? 0
                                      : i < 8
                                        ? 1
                                        : i < 18
                                          ? 2
                                          : 3
      ] +
        " • " +
        (i + 1) +
        " / " +
        studyTotal,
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
    if (
      studyStep >=
        (demoId === heirStudy
          ? 2250
          : demoId === wolfStudy
            ? 530
            : demoId === hugStudy
              ? 500
              : 240) ||
      (demoId >= firstSovereign &&
        studyStep > 60 &&
        studyRun.ritual?.pose === "walk" &&
        studyRun.ritual.timer < 0.08)
    )
      resetCombat();
    const r = studyRun;
    if (demoId >= firstClassic) {
      if (demoId === hugStudy) {
        if (studyStep === 78) r.colo.request(r);
        const a = (studyStep - 108) / 30;
        r.stepGame(
          1 / 60,
          studyStep >= 108 && studyStep < 408 ? 0.55 * Math.cos(a) : 0,
          studyStep >= 108 && studyStep < 408 ? 0.5 * Math.sin(a) : 0,
        );
        studyStep++;
        continue;
      }
      if (demoId === heirStudy) {
        if (studyStep === 60) r.requiem.request(r);
        if (studyStep > 90 && studyStep % 36 === 0) {
          const a = studyStep * 2.4;
          Object.assign(r.spawn(studyStep % 5), {
            x: r.p.x + 92 * Math.cos(a),
            y: r.p.y + 56 * Math.sin(a),
            v: 12,
            cd: 10,
          });
        }
      }
      if (demoId === wolfStudy) {
        if (studyStep === 78) r.fera.request(r);
        if ([156, 215, 278, 339, 411].includes(studyStep)) {
          const side = studyStep % 2 ? 1 : -1;
          Object.assign(r.spawn(0), {
            x: r.p.x + side * 96,
            y: r.p.y + 12,
            v: 12,
            cd: 12,
          });
        }
      }
      if (demoId === hawkStudy && studyStep === 94) r.rasante.request(r, 1, 0);
      if (demoId === gateStudy && studyStep === 94) r.aurora.request(r, 1, 0);
      if ((demoId === lionStudy || demoId === eclipseStudy) && studyStep === 94)
        r.special.request(r);
      r.stepGame(
        1 / 60,
        demoId >= lionStudy && studyStep > 96 && studyStep < 148 ? 1 : 0,
        0,
      );
      studyStep++;
      continue;
    }
    if (demoId >= firstSovereign) {
      r.stepGame(1 / 60, 0, 0.34 * Math.sin(studyStep / 14));
      studyStep++;
      continue;
    }
    if (demoId >= firstTalent) {
      const id = r.talent.id,
        e = r.enemies[0],
        n = studyStep;
      if (id === 1 && n === 31) r.shoot(e, -1, Math.PI, 85, 3);
      if (id === 4 && !r.talent.count) {
        r.slime.x = 596;
        r.slime.y = 240;
        if ([16, 42, 67, 91, 115].includes(n))
          r.drops.push({ x: 602, y: 238, value: 1 });
      }
      const dx = [
        0,
        n < 13 ? 1 : 0,
        n < 25 ? 1 : 0,
        n < 44 ? -1 : n < 135 ? 1 : 0,
        n >= 146 && n < 177 ? 1 : 0,
        n < 29 ? 1 : 0,
        n < 31 ? 1 : n < 71 ? -1 : 0,
      ][id];
      const x = e.x;
      r.stepGame(1 / 60, dx, 0);
      e.x = x;
      e.y = 240;
      studyStep++;
      continue;
    }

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
  if (demoId >= eclipseStudy) {
    if (c.height !== 212) c.height = 212;
  } else if (demoId >= lionStudy && c.height < 180) c.height = 180;
  const g = c.getContext("2d")!;
  g.imageSmoothingEnabled = false;
  view.draw(g, studyRun, c.width, c.height, dt);
  if (demoId === firstTalent)
    stamp(g, 0, Math.floor(studyStep / 5) % 12, 132, 36);
}

let specimen = 1,
  poseIndex = 0;
function gallery(idx = 2) {
  const n = specimen % 12;
  const name =
    enemies[specimen - n + (n === 11 ? 27 : n >= 8 ? n + 20 : n + 19)];
  const kind =
    n === 11
      ? "Chefe"
      : n >= 8
        ? "Elite"
        : realms[2 + Math.floor(specimen / 12)].name;
  const pose = ["Movimento", "Preparação", "Ataque"][poseIndex];
  page(
    "gallery",
    tag(kind + " • " + (specimen + 1) + " / 36") +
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
  if (specimen < 12 || specimen % 12 !== 11) g.fill();
  if (specimen >= 12) {
    const k = specimen % 12,
      z = 2 + Math.floor(specimen / 12);
    g.save();
    g.translate(120, 94);
    if (k === 11)
      sovereign(
        g,
        z - 2,
        0,
        -18,
        elapsed,
        2,
        poseIndex === 1 ? 0.88 : 0,
        poseIndex === 2 ? 0.52 : 0,
      );
    else {
      g.scale(k >= 8 ? 2 : 3, k >= 8 ? 2 : 3);
      mist(
        g,
        z,
        k >= 8 ? [1, 6, 5][k - 8] : k,
        k >= 8,
        elapsed,
        poseIndex === 1 ? 0.9 : poseIndex === 2 ? 0.2 : 0,
      );
    }
    g.restore();
    return;
  }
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
  if (a === "about" && state === "settings") return about();
  if (state === "about") {
    if (a === "back") return settings("about");
    if (/^topicAbout[0-2]$/.test(a)) about(Number(a.slice(-1)));
    return;
  }
  if (state === "legends") {
    salon?.action(a);
    return;
  }
  if (a === "openHall") {
    showHall();
    return;
  }
  if (partyAction(a)) return;
  if (guideAction(a)) return;
  if (a === "damage") {
    damagePanel();
    return;
  }
  if (a === "back" && state === "damage") {
    finish(true);
    return;
  }
  if (demo && ["effects", "prevFx", "nextFx", "speed"].includes(a)) {
    sfx("select");
    if (a === "speed") {
      slowMo = !slowMo;
      ui.querySelector('[data-a="speed"]')!.textContent = slowMo
        ? "Velocidade ½×"
        : "Velocidade 1×";
    } else {
      if (a !== "effects")
        demoId = (demoId + (a === "nextFx" ? 1 : studyTotal - 1)) % studyTotal;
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
    else specimen = (specimen + (a === "prevMob" ? 35 : 1)) % 36;
    gallery(a === "prevMob" ? 0 : a === "pose" ? 1 : 2);
    return;
  }

  sfx("select");
  const n = a.startsWith("trial") ? Number(a.slice(5)) : Number(a.slice(-1));
  if (profile) {
    if (a === "profiles") {
      page(
        "profiles",
        tag("Teste • Progresso separado da campanha") +
          title("Perfis de teste") +
          btn("Mapas livres • começa com 0/5", "mapsProfile", "gold") +
          btn("Confronto final • começa com 5/5", "finalProfile") +
          "<small>Cada perfil mantém seu progresso. Reiniciar restaura apenas o perfil atual.</small>" +
          btn(
            "Reiniciar " +
              (profile === "mapas" ? "Mapas livres" : "Confronto final"),
            "resetProfile",
          ) +
          back(),
      );
      return;
    }
    if (a === "resetProfile") {
      page(
        "resetProfile",
        title("Reiniciar este teste?") +
          "<small>A campanha e o outro perfil serão preservados.</small>" +
          btn("Cancelar", "profiles") +
          btn("Reiniciar perfil", "confirmReset"),
      );
      return;
    }
    if (a === "confirmReset" && state === "resetProfile") {
      switchProfile(profile, true);
      return;
    }
    if (a === "mapsProfile" || a === "finalProfile") {
      switchProfile(a === "mapsProfile" ? "mapas" : "ceifador");
      return;
    }
    if (a === "bossSelect") {
      endless = false;
      fastBoss = true;
      regions();
      return;
    }
    if (a === "finalFight" && count(save) === 5) {
      startChallenge(true);
      return;
    }
  }
  if (a === "bells" || a.startsWith("ring")) {
    belfry(a === "bells" ? 0 : n);
    return;
  }
  if (a === "endless" && save.soulWins) {
    endless = true;
    regions();
    return;
  }
  if (a === "carry" && state === "crowned") {
    shortcut = "";
    endless = true;
    guiding = false;
    run.save = save;
    run.startInfinite(1);
    startMark();
    view.cx = 540;
    view.cy = 240;
    resume();
    return;
  }
  if (a.startsWith("cycle") && state === "cycle") {
    run.nextCycle(n);
    region = run.region;
    view.map = view.terrain(region);
    run.obstacles = view.map.obstacles;
    view.cx = 540;
    view.cy = 240;
    resume();
    return;
  }
  if (demo && a === "trials") {
    page(
      "trials",
      tag("Treino • A Sexta Badalada") +
        title("Escolha o confronto") +
        [
          "Fuga • 0 sinos",
          "Fuga • 4 sinos",
          "Ceifador • I",
          "Ceifador • II",
          "Ceifador • III",
          "Iria • I",
          "Iria • II",
          "Vésper • I",
          "Vésper • II",
          "Infinito • 03:55",
          "Guardião • I",
          "Guardião • II",
          "Cervo • I",
          "Cervo • II",
          "Nauro • I",
          "Nauro • II",
        ]
          .map((name, i) => btn(name, "trial" + i))
          .join("") +
        back(),
    );
    return;
  }
  if (demo && /^trial[0-9]+$/.test(a)) {
    endless = false;
    region = n > 9 ? Math.floor((n - 10) / 2) : n < 5 ? 0 : n < 7 ? 3 : 4;
    prepareChallenge(n < 5);
    if (n === 9) {
      endless = true;
      run.startInfinite();
      run.time = 235;
      run.infinite!.start = run.infinite!.cycle = 0;
      run.nextElite = 120;
      run.nextWave = 236;
    } else if (n < 5) {
      if (n < 2) run.save = { ...save, sinos: n === 0 ? 0 : 15 };
      run.arrive();
    } else run.summon();
    if (run.boss && [3, 4, 6, 8, 11, 13, 15].includes(n)) {
      run.boss.hp = run.boss.max * (n === 4 ? 0.29 : n === 3 ? 0.64 : 0.49);
      if (run.ritual) {
        run.phase = run.ritual.phase = n === 4 ? 3 : 2;
        run.ritual.set("transform", 1);
        run.inv = 1.1;
      }
    }
    resume();
    return;
  }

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
    if (a === "back" && ui.querySelector('[data-a^="seal"]')) market();
    else if (a.startsWith("oath")) market(n);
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
  if (["shore", "cycle", "crowned"].includes(state) && a === "back") return;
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
      select(1);
      return;
    }
    if (swapping && state === "level") {
      swapping = false;
      choose();
      return;
    }
    if (banning && state === "level") {
      banning = false;
      choose();
      return;
    }
    if (state === "play") pause();
    else if (state === "pause" || state === "quit") resume();
    else if (state === "pad") settings("pad");
    else if (state === "menu") intro();
    else if (state === "connections") collection();
    else if (state === "arsenal") regions();
    else if (state === "ach") {
      menu();
      select(list().findIndex((el) => el.dataset.a === "ach"));
    } else if (state === "settings") {
      if (paused) pause();
      else menu();
      select(list().findIndex((el) => el.dataset.a === "settings"));
    } else if (!["intro", "chest", "level"].includes(state)) menu();
    return;
  }
  if (a === "bag") {
    page("bag", bag(run) + btn("Livro de Relíquias", "book") + back());
    return;
  }
  if (a === "book") {
    codex();
    return;
  }
  if (a === "prevPage" || a === "nextPage") {
    pageNo = (pageNo + (a === "prevPage" ? 8 : 1)) % 9;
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
  if (a === "swap") {
    swapping = !swapping;
    swapMsg = "";
    choose();
    return;
  }
  if (a === "ban") {
    swapMsg = "";
    banning = !banning;
    choose();
    return;
  }
  if (a === "roll" || a === "skip") {
    swapMsg = "";
    run.build.alter(run, a);
    if (run.mode === "play") resume();
    else choose();
    return;
  }
  if (a === "realms") {
    endless = false;
    regions();
  }
  if (a === "land1" && !unlockedMap(1)) {
    $("mapHint").textContent = "O Guardião está nas Ruínas da Brasa.";
    return;
  }
  if (a === "toggleMarket" && save.duneWins) {
    save.market = !save.market;
    store();
    regions();
    return;
  }
  if (a === "land2" && !unlockedMap(2)) {
    $("mapHint").textContent = "Vença o Cervo na Floresta da Lua.";
    return;
  }
  if (/^land[01234]$/.test(a)) {
    if (!unlockedMap(n)) {
      $("mapHint").textContent = "Vença " + realms[n - 1].boss;
      return;
    }
    if (profile && fastBoss) {
      enterBiome(n, () => startChallenge(false));
      return;
    }
    region = n;
    if (!unlocked(save)[selected]) selected = 0;
    arsenal();
    return;
  }
  if (a === "travel" && run.region < 4 && save.wins && state === "win") {
    shortcut = "";
    enterBiome(run.region + 1, begin);
    return;
  }
  if (a === "menu") {
    if (state === "intro") void fullscreen(true);
    menu();
  }
  if (a === "intro") intro();
  if (a === "collection") collection();
  if (/^inspect\d+$/.test(a)) {
    inspectWeapon(Number(a.slice(7)));
    select(inspected + 1);
    return;
  }
  if (a === "connections") {
    connections();
    return;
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
  if (/^shelf[012]$/.test(a)) ach(Number(a.slice(-1)));
  if (a === "settings") settings();
  if (/^set[0-5]$/.test(a) && state === "settings") {
    if (n < 3) adjust(n, save[sliders[n]] * 100 + dir * (n === 2 ? 1 : 5));
    else {
      const k = switches[n - 3];
      save[k] = !save[k];
      ui.querySelector('[data-a="' + a + '"]')!.setAttribute(
        "aria-checked",
        String(save[k]),
      );
      store();
      if (paused) volume(save.music * 0.32, save.effects);
    }
    return;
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
  if (a === "begin" && unlocked(save)[selected]) enterBiome(region, begin);
  if (a === "resume") resume();
  if (a === "sail") {
    resume();
    return;
  }
  if (a === "shore") {
    finish();
    return;
  }
  if (a === "skip" && run.ritual?.outro && run.save.soulWins > 1)
    run.ritual.outro = 3.5;
  if (a === "pause" && state === "play") pause();
  if (a === "quit" && run.infinite) {
    finish();
    return;
  }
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
let fullscreenPending = false;
let retryFullscreen = false;

// A gamepad press can be accepted by the game without activating the browser.
function retryOnGesture(event: Event) {
  if (!retryFullscreen || !event.isTrusted) return;
  if (
    event.target instanceof Element &&
    event.target.closest('[data-a="full"]')
  )
    return;
  void fullscreen(true);
}
app.addEventListener("click", retryOnGesture, true);
window.addEventListener("keydown", retryOnGesture, true);

async function fullscreen(enterOnly = false) {
  if (fullscreenPending) return;
  retryFullscreen = false;
  if (
    enterOnly &&
    (document.fullscreenElement || document.fullscreenEnabled === false)
  )
    return;
  fullscreenPending = true;
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else {
      await document.documentElement.requestFullscreen({
        navigationUI: "hide",
      });
      try {
        screen.orientation?.unlock?.();
      } catch {
        // Some browsers manage rotation themselves.
      }
    }
    if (state === "settings") settings("full");
  } catch {
    if (enterOnly) {
      retryFullscreen =
        !navigator.userActivation?.isActive && !!document.fullscreenEnabled;
    } else if (state === "settings")
      ui.querySelector('[data-a="full"]')!.textContent =
        "Indisponível neste navegador";
  } finally {
    fullscreenPending = false;
  }
}
function moveFocus(direction: string) {
  const buttons = list();
  const next = neighbor(
    buttons.map((button) => {
      const { left, top, width, height } = button.getBoundingClientRect();
      const group = button.closest(".shelf,.armGrid,.weapons,.recruits");
      return { left, top, width: button.disabled ? 0 : width, height, group };
    }),
    focus,
    direction,
  );
  if (state === "legends" && (next < 0 || next === focus)) {
    select(focus + (["left", "up"].includes(direction) ? -1 : 1));
    return;
  }
  if (next < 0) return;
  const key = buttons[next].dataset.a || "";
  // Preview only. Purchases, rewards and starting a run always require OK.
  if (next !== focus) {
    if (state === "book" && /^entry\d+$/.test(key)) return action(key);
    if (state === "collection" && /^inspect\d+$/.test(key)) return action(key);
    if (state === "party" && /^recruit\d+$/.test(key)) return party(next);
    if (state === "arsenal" && /^w\d+$/.test(key)) {
      selected = Number(key.slice(1));
      arsenal();
    }
  }
  select(next);
}
function navigate(a: string) {
  if (a === "tralha") {
    if (
      state === "play" &&
      !paused &&
      input.bind === -1 &&
      run?.mode === "play" &&
      (!guiding || $("coach")?.hidden)
    ) {
      const [x, y] = input.vector();
      run.special.request(run, x, y);
    }
    return;
  }
  if (state === "tryout") {
    if (a === "back" || a === "pause") action("back");
    else if (a === "ok") list()[focus]?.click();
    else if (["left", "right", "up", "down"].includes(a)) moveFocus(a);
    return;
  }
  if (state === "field") {
    if (a === "pause") return;
    else if (a === "ok" && (training!.choice || training!.demo))
      fieldAction("fieldNext");
    else if (["back", "pause", "next", "prev"].includes(a)) fieldAction(a);
    return;
  }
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
  if (
    guiding &&
    ((state === "play" && !$("coach")?.hidden) ||
      ((state === "chest" || state === "level") && cardTip))
  ) {
    if (a === "prev" || a === "next") {
      action(a === "prev" ? "skipTip" : "stopTips");
      return;
    }
  }
  if (state === "play") {
    if (a === "ok" && run.ritual?.outro && run.save.soulWins > 1) {
      action("skip");
      return;
    }
    if (a === "ok" && run.pacts.nearby(run)) action("visit");
    return;
  }
  if (a === "ok") {
    unlockAudio();
    if (state === "collection" && focus > 0 && focus <= weapons.length) {
      connections();
      return;
    }
    const active = list()[focus];
    if (state === "party" && active?.classList.contains("recruit")) {
      // Touch previews a card. With a controller the focus already previews it.
      if (available(save, browsing, !!profile || demo)) action("acceptHero");
      else select(focus);
      return;
    }
    if (active instanceof HTMLInputElement) action(active.dataset.a!);
    else active?.click();
    return;
  }
  const horizontal = ["left", "right", "prev", "next"].includes(a),
    dir = ["left", "prev", "up"].includes(a) ? -1 : 1;
  if (state === "about") {
    if (horizontal) about((aboutIndex + dir + 3) % 3);
    else if (a === "up" || a === "down") {
      const body = ui.querySelector("article")!;
      if (
        dir > 0 &&
        body.scrollTop + body.clientHeight >= body.scrollHeight - 1
      )
        select(3);
      else {
        select(aboutIndex);
        body.scrollBy({ top: dir * Math.min(100, body.clientHeight * 0.78) });
      }
    }
    return;
  }
  if (state === "book" && (a === "prev" || a === "next")) {
    action(a === "prev" ? "prevPage" : "nextPage");
    return;
  }
  if (state === "ach") {
    if (horizontal)
      ach(
        (list().findIndex((b) => b.classList.contains("current")) + dir + 3) %
          3,
      );
    else if (a === "up" || a === "down") {
      const box = ui.querySelector(".tList")!;
      if (dir > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 1)
        select(3);
      else {
        select(list().findIndex((b) => b.classList.contains("current")));
        box.scrollBy({ top: dir * Math.min(92, box.clientHeight * 0.8) });
      }
    }
    return;
  }
  if (["damage", "connections"].includes(state) && ["up", "down"].includes(a)) {
    ui.querySelector(
      state === "connections" ? ".recipeList" : ".panel",
    )!.scrollBy({ top: dir * 85 });
    return;
  }
  if (
    state === "settings" &&
    horizontal &&
    list()[focus]?.dataset.a?.startsWith("set")
  ) {
    action(list()[focus].dataset.a!, dir);
    return;
  }
  if (a === "prev" || a === "next") {
    if (state === "party" && focus < partySize())
      party((focus + dir + partySize()) % partySize());
    if (state === "collection")
      action("inspect" + ((inspected + dir + weapons.length) % weapons.length));
    if (state === "arsenal") {
      selected = (selected + weapons.length + dir) % weapons.length;
      arsenal();
    }
    return;
  }
  if (
    state === "arsenal" &&
    a === "up" &&
    list()[focus]?.dataset.a === "begin"
  ) {
    select(selected + 1);
    return;
  }
  if (["up", "down", "left", "right"].includes(a)) moveFocus(a);
}
ui.addEventListener("focusin", (e) => {
  if (!["settings", "help", "lesson", "ach", "party", "tryout"].includes(state))
    return;
  const i = list().findIndex((el) => el === e.target);
  if (i >= 0) select(i);
});
app.addEventListener("pointerdown", (e) => {
  input.last = "touch";
  if (!(e.target as Element).closest(".titleSound")) unlockAudio();
});
app.addEventListener("click", (e) => {
  const a = e
    .composedPath()
    .find((b): b is HTMLButtonElement => b instanceof HTMLButtonElement)
    ?.dataset.a;
  if (a === "sound") {
    music("menu");
    select(0);
    return;
  }
  if (a) action(a);
  else if (state === "intro") action("menu");
});
function updateHud() {
  if (run.talent.id <= 6) updateTralha(run, input);
  const o = run.pacts;
  const skip = !!run.ritual?.outro && run.save.soulWins > 1;
  $("visit").hidden = !skip && !o.nearby(run);
  $("visit").dataset.a = skip ? "skip" : "visit";
  $("visit").textContent = skip
    ? "Pular"
    : input.last === "touch"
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
  $("time").textContent = clock(run.endlessTime);
  $("belt").classList.toggle(
    "ready",
    (!!run.infinite || run.time < 840) &&
      run.build.upgrades(run.time >= 540).length > 0,
  );

  const z = run.ritual;
  if (run.lastWarning || run.ritual)
    volume(
      save.music *
        (run.ritual?.outro
          ? 0.22
          : z?.pose === "wind" && z.timer < 0.5
            ? 0.58
            : run.reaper || !run.lastWarning
              ? 1
              : 0.38),
      save.effects,
    );
  $("arrival").textContent =
    run.reaper && z
      ? z.portal
        ? "Entre na saída"
        : z.duel
          ? z.locked
            ? "Atraia o corte até o sino"
            : z.rescue
              ? "Resgate disponível"
              : "Resgate usado"
          : (run.cleared ? count(run.save) + "/5 sinos" : "Chefe vivo") +
            " • Saída em " +
            Math.max(0, Math.ceil(30 - z.age)) +
            "s"
      : run.infinite
        ? "Ciclo " +
          (run.infinite.stage + 1) +
          " • " +
          clock(Math.max(0, Math.ceil(300 - run.time + run.infinite.cycle)))
        : run.boss
          ? ""
          : run.cleared || run.time >= 840
            ? "Ceifador em " + clock(Math.max(0, Math.ceil(900 - run.time)))
            : run.time >= 480
              ? "Chefe em " + clock(Math.ceil(540 - run.time))
              : run.time < 7 && !guiding
                ? run.realm.boss + " • 09:00"
                : "";
  if (
    guiding &&
    run.boss &&
    run.region === 0 &&
    !run.reaper &&
    !guide.done.includes("dodge")
  ) {
    const hazard = run.encounter?.hazards.find(
      (h) => h.kind === "land" && h.age < h.warn,
    );
    if (hazard) {
      $("arrival").textContent = "Saia do círculo antes do impacto!";
      if (hazard.warn - hazard.age < 0.16) done("dodge");
    }
  }
  $("kills").textContent = "⚔ " + run.kills;
  $("toast").classList.toggle(
    "eclipseNotice",
    run.eclipse.frame(run.time) >= 0,
  );
  $("toast").textContent = run.toastTime > 0 ? run.toast : "";
  const bar = $("boss");
  if (!run.boss) bar.replaceChildren();
  else {
    if (!bar.firstElementChild) {
      bar.className = run.dunes ? "nacre" : run.forest ? "lunar" : "solar";
      bar.innerHTML =
        "<strong>" +
        (run.dunes ? "Nauro" : run.realm.boss) +
        '</strong> <span></span><div class="bar"><i></i><b></b></div>';
    }
    const fight = run.encounter;
    if (z)
      bar.querySelector("strong")!.textContent = run.reaper
        ? "Ceifador"
        : run.region === 3
          ? "Iria"
          : "Vésper";
    bar.querySelector("span")!.textContent = z
      ? z.exposed
        ? "Vulnerável"
        : z.pose === "wind"
          ? z.name
          : "Fase " + z.phase
      : run.dunes &&
          fight &&
          ["special", "wind", "recover"].includes(fight.pose)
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
  if (state === "legends") {
    salon?.tick(performance.now() / 1000);
    input.poll(performance.now());
    return;
  }
  elapsed += dt;
  if (
    (state === "party" || state === "arsenal") &&
    Math.floor(elapsed * 5) !== Math.floor((elapsed - dt) * 5)
  )
    portraits(ui, elapsed);
  if (state === "bells" || state === "shore")
    chimes(
      ($("chimes") as HTMLCanvasElement).getContext("2d")!,
      save.sinos,
      elapsed - ringAt,
      ringId,
      state === "shore" && run.newlyFound,
    );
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
  if (input.pad && !input.play() && input.bind === -1)
    scrollMenu(ui, input.pad.axes, save.dead, dt);
  if (state === "tryout") {
    drawTrial(g, dt);
    return;
  }
  if (state === "field") {
    drawField(g, dt);
    return;
  }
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
  if (state === "arsenal" || state === "practice") showSample(dt);
  if (state === "play") {
    acc += dt;
    const movement = input.vector();
    if (
      !run.camera ||
      run.camera.width !== g.canvas.width ||
      run.camera.height !== g.canvas.height
    )
      view.draw(g, run, g.canvas.width, g.canvas.height, 0);
    while (acc >= 1 / 60) {
      if (guiding && run.time === 0 && !guide.done.includes("move")) {
        const startX = run.p.x,
          startY = run.p.y;
        run.walk(1 / 60, ...movement);
        if (Math.hypot(run.p.x - startX, run.p.y - startY) > 0.01) done("move");
      } else run.stepGame(1 / 60, ...movement);
      if (run.dirty) sync();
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
    if (run.mode === "escaped") {
      finish();
      return;
    }
    if (run.mode === "cycle" || run.mode === "crowned") {
      if (run.mode === "cycle") captureMark();
      paused = true;
      hud.style.visibility = "hidden";
      sync();
      song("win");
      if (run.mode === "cycle")
        page(
          "cycle",
          tag("Infinito • " + clock(run.endlessTime)) +
            title("Ciclo " + run.infinite!.stage + " concluído") +
            "<small>" +
            (save.cycles === 1 ? "Agulha do Destino liberada • " : "") +
            "A seguir • " +
            realms[(run.region + 1) % 5].name +
            "</small>" +
            btn("Dano +6%", "cycle0", "gold") +
            btn("Vida +10 e cura de 35%", "cycle1") +
            btn("Mobilidade +4%", "cycle2") +
            btn("Encerrar com recompensas", "quit"),
        );
      else
        page(
          "crowned",
          tag("A Sexta Badalada") +
            title("O tempo agora é seu") +
            picture("weapon", 20, true) +
            "<small>Arsenal da Meia-Noite • Foice do Ceifador e Lanterna do Limiar</small>" +
            btn("Infinito • manter equipamento", "carry", "gold") +
            btn("Voltar ao acampamento", "menu"),
        );
      return;
    }
    if (run.ritual?.outro) {
      $("toast").textContent = "";
      $("arrival").textContent = "";
      $("boss").replaceChildren();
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
      !run.infinite &&
      run.cleared &&
      !run.encounter &&
      !run.reaper &&
      run.mode === "play" &&
      !run.victorySeen
    ) {
      run.victorySeen = true;
      ringId = run.region;
      ringAt = elapsed;
      sfx("sino" + ringId);
      paused = true;
      hud.style.visibility = "hidden";
      sync();
      song("win");
      page(
        "shore",
        tag(run.realm.name + " • " + count(save) + "/5") +
          title(bells[run.region]) +
          chimeArt +
          "<small>" +
          (run.newlyFound
            ? "Sino conquistado! Veja a coleção em Sinos. "
            : "Vitória • ") +
          (count(save) === 5
            ? "A Sexta Badalada desperta. Você pode enfrentar a Morte nesta partida."
            : "Abra o baú lendário e sobreviva à perseguição das 15:00.") +
          "</small>" +
          btn("Continuar até o Ceifador", "sail", "gold") +
          btn("Concluir aventura", "shore"),
      );
      return;
    }
    if (
      run.mode === "play" &&
      !run.reaper &&
      run.encounter?.pose !== "death" &&
      !run.infinite?.entry &&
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
      window.setTimeout(() => finish(), 900);
    }
  }
  if (state === "ending") {
    run.fx = run.fx.filter((f) => (f.age += dt) < f.ttl);
    run.shake -= dt;
  }
  if (cover.hidden && run)
    view.draw(g, run, g.canvas.width, g.canvas.height, dt);
  if (state === "play") coach(dt);
}
async function init() {
  await Promise.all([
    prepareIce(shrineURL),
    hero.decode(),
    mobs.decode(),
    fxSheet.decode(),
    tralhaReady(),
  ]);
  prepareSheet();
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
        let pending = false;
        const suspend = () => {
          pending = true;
          input.release();
          input.keys.clear();
          acc = 0;
          if (state === "play") pause();
        };
        const restore = () => {
          if (!pending || document.hidden || game.context.isContextLost?.())
            return;
          pending = false;
          resetArt();
          view.restoreArt();
          sampleView?.restoreArt(view);
          trainingView?.restoreArt(view);
          resize();
          paint(hud, view.sprites, mobs);
          paint(ui, view.sprites, mobs);
          if (state === "pause" || state === "bag") portraits(ui, elapsed);
        };
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) suspend();
          else pending = true;
        });
        window.addEventListener("pagehide", suspend);
        window.addEventListener("pageshow", (e) => {
          if (e.persisted) pending = true;
        });
        game.canvas.addEventListener("contextlost", suspend);
        game.canvas.addEventListener("contextrestored", () => {
          pending = true;
        });
        // Inventory canvases may restore after the board.
        app.addEventListener(
          "contextrestored",
          (e) => {
            if (
              e.target instanceof HTMLCanvasElement &&
              e.target.hasAttribute("data-ink")
            )
              pending = true;
          },
          true,
        );
        new ResizeObserver(resize).observe(app);
        resize();
        game.events.on("postrender", () => {
          if (document.hidden) return;
          if (takeFloorLoss()) suspend();
          if (pending) {
            restore();
            if (pending) return;
          }
          tick(
            game.context as CanvasRenderingContext2D,
            Math.min(0.075, game.loop.delta / 1000),
          );
        });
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
  import.meta.env.MODE !== "android" &&
  import.meta.env.PROD &&
  location.protocol !== "file:" &&
  "serviceWorker" in navigator
)
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .catch(console.warn);

if (import.meta.env.MODE === "android") {
  Object.assign(window, {
    tinyBack() {
      if (state === "intro") return false;
      action("back");
      return true;
    },
    tinyPause() {
      if (state === "play") pause();
    },
  });
}
