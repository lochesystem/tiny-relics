import { camp } from "./camp";
import { studio } from "./studio";
import { badge } from "./icons";
import Phaser from "phaser";
import "./style.css";
import {
  realms,
  fresh,
  unlocked,
  weapons,
  clock,
  colors,
  tiers,
  stats,
  labels,
} from "./data";
import { Run } from "./run.ts";
import { View, hero, mobs, player } from "./draw";
import { Input } from "./input";
import { icon } from "./icons";
import { music, sfx, volume, unlockAudio, needsGesture } from "./audio";

const $ = (id: string) => document.getElementById(id)!;
const app = $("app"),
  ui = $("ui"),
  cover = $("cover"),
  hud = $("hud");
let skipStudio: (() => void) | undefined;
let state = "studio",
  save = fresh(),
  woods = false,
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
const key = "twin.tiny.v1";
try {
  Object.assign(save, JSON.parse(localStorage.getItem(key) || "{}"));
} catch {}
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
    ["level", "chest", "win", "loss", "play", "pause"].includes(id);
  ui.dataset.state = id;
  ui.className = id === "intro" || id === "play" ? "" : "shade";
  ui.innerHTML =
    id === "intro" || id === "play"
      ? html
      : '<section class="panel">' + html + "</section>";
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
    tag("Twin Tails • 0.2.0") +
      title("Tiny Relics") +
      btn("Bioma • " + realms[+woods].name + " ›", "realms", "region") +
      btn("Jogar", "arsenal", "gold") +
      btn(
        "Arsenal  ·  " + unlocked(save).filter(Boolean).length + "/6",
        "collection",
      ) +
      btn("Relíquias  ·  " + save.coins + " moedas", "relics") +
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
              (i && !save.wins
                ? "Vença o Guardião da Brasa para liberar"
                : r.boss + " • 09:00") +
              "</small>",
            "land" + i,
            "land " + (i && !save.wins ? "fog" : ""),
          ),
        )
        .join("") +
      '<small id="mapHint">Aos 15:00, o Ceifador chega em ambos os biomas.</small>' +
      back(),
    +woods,
  );
  ui.querySelectorAll(".landscape").forEach((el, i) =>
    el.append(view.preview(!!i)),
  );
}
function collection() {
  const flags = unlocked(save);
  page(
    "collection",
    tag("Arsenal • " + flags.filter(Boolean).length + "/6") +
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
    tag(realms[+woods].name) +
      title("Escolha sua arma") +
      '<canvas id="sample" width="42" height="39"></canvas><h3 style="color:' +
      w.color +
      '">' +
      w.name +
      '</h3><small class="desc">' +
      w.desc +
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
            woods ? "Entrar na floresta" : "Entrar nas ruínas",
            "begin",
            "gold",
          )
        : '<p style="color:#ffca8f">Bloqueada<br><small>' +
          w.unlock +
          "</small></p>") +
      back(),
    flags[selected] ? 6 : selected,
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
  woods = woods && save.wins > 0;
  view.map = view.terrain(woods);
  run = new Run(selected, save, view.map.obstacles, sfx, woods);
  view.cx = 540;
  view.cy = 240;
  hud.innerHTML =
    "<header>" +
    icon(selected) +
    '<div><div class="row"><b id="health"></b><small id="level"></small></div><div class="bar"><i id="life"></i></div><div class="bar xp"><i id="exp"></i></div></div><b id="time"></b><span id="kills"></span><button data-a="pause" aria-label="Pausar"><i></i></button></header><div id="boss"></div><div id="arrival"></div><div id="toast"></div>';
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
  paused = false;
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
      btn("Configurações", "settings") +
      btn("Encerrar partida", "quit"),
  );
}
function choose() {
  sync();
  hud.style.visibility = "hidden";
  page(
    run.mode,
    tag("Nível " + run.lv + " • " + run.w.name) +
      title(run.mode === "chest" ? "Baú encantado" : "Subiu de nível!") +
      "<small>" +
      (run.mode === "chest" ? "+20 moedas e até 15 de vida. " : "") +
      "Escolha uma melhoria</small>" +
      run.offers
        .map(({ idx: i, tier, bonus: b }, j) => {
          const unit = [0, 1, 4, 5, 8, 9, 10, 11, 12].includes(i) ? "%" : "";
          return btn(
            (i === 13 ? icon(selected) : badge(i)) +
              '<span><small style="color:' +
              colors[tier] +
              '">' +
              tiers[tier] +
              "</small><b>" +
              (i === 13 ? run.w.special : stats[i]) +
              "</b><small>+" +
              b +
              unit +
              " " +
              labels[i] +
              "</small><small>" +
              run.stats[i] +
              unit +
              " → " +
              (run.stats[i] + b) +
              unit +
              "</small></span>",
            "pick" + j,
            "choice",
          );
        })
        .join(""),
  );
}
function finish() {
  const win = run.mode === "win";

  sync();
  hud.style.visibility = "hidden";
  song(win ? "win" : "loss");
  const news = weapons
    .filter((_, i) => unlocked(save)[i] && !prior[i])
    .map((w) => w.name);
  if (win && !run.forest && save.wins === 1) news.push("Floresta da Lua");
  page(
    win ? "win" : "loss",
    tag(run.realm.name) +
      title(
        win ? "Vitória!" : run.reaped ? "O Ceifador chegou" : "Fim da aventura",
      ) +
      '<div class="endingHero"></div>' +
      "<small>" +
      (run.cleared && !win ? "Vitória preservada • " : "") +
      run.w.name +
      '</small><div class="list small">' +
      row("Tempo", clock(run.time)) +
      row("Nível", run.lv) +
      row("Derrotados", run.kills) +
      row("Dano", run.damage) +
      row("Moedas", "+" + run.coins) +
      '</div><small class="scroll">' +
      run.stats
        .map((n, i) =>
          n ? (i === 13 ? run.w.special : stats[i]) + " +" + n : "",
        )
        .filter(Boolean)
        .join(" • ") +
      "</small>" +
      (news.length
        ? '<small style="color:#ffdb86">Desbloqueio • ' +
          news.join(", ") +
          "</small>"
        : "") +
      (win && !run.forest
        ? btn("Entrar na Floresta da Lua", "travel", "gold")
        : "") +
      (win
        ? btn(
            "Continuar até o Ceifador • 15:00",
            "overtime",
            run.forest ? "gold" : "",
          )
        : btn("Jogar novamente", "begin", "gold")) +
      btn("Menu principal", "menu"),
  );
}
function action(a: string, dir = 1) {
  sfx("select");
  const n = Number(a.slice(-1));
  if (a === "back") {
    input.bind = -1;
    if (state === "play") pause();
    else if (state === "pause" || state === "quit") resume();
    else if (state === "pad") settings(6);
    else if (state === "menu") intro();
    else if (state === "settings" && paused) pause();
    else if (!["intro", "chest", "level"].includes(state)) menu();
    return;
  }
  if (a === "realms") regions();
  if (a === "land1" && !save.wins) {
    $("mapHint").textContent = "O Guardião está nas Ruínas da Brasa.";
    return;
  }
  if (a === "land0" || a === "land1") {
    woods = a === "land1";
    if (!unlocked(save)[selected]) selected = 0;
    arsenal();
    return;
  }
  if (a === "travel" && save.wins && state === "win") {
    woods = true;
    begin();
    return;
  }
  if (a === "overtime" && state === "win") {
    run.continueRun();
    $("boss").innerHTML = "";
    resume();
    return;
  }
  if (a === "menu") menu();
  if (a === "intro") intro();
  if (a === "collection") collection();
  if (a === "arsenal") {
    if (!unlocked(save)[selected]) selected = 0;
    arsenal();
  }
  if (/^w\d$/.test(a)) {
    selected = n;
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
  if (a === "pause" && state === "play") pause();
  if (a === "quit")
    page(
      "quit",
      title("Sair das ruínas?") +
        "<small>Suas moedas e conquistas serão mantidas.</small>" +
        btn("Continuar partida", "resume", "gold") +
        btn("Sair", "menu"),
    );
  if (a.startsWith("pick")) {
    run.choose(n);
    resume();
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
  if (state === "play") return;
  if (a === "ok") {
    unlockAudio();
    list()[focus]?.click();
    return;
  }
  const horizontal = ["left", "right", "prev", "next"].includes(a),
    dir = ["left", "prev", "up"].includes(a) ? -1 : 1;
  if (state === "arsenal" && horizontal) {
    selected = (selected + 6 + dir) % 6;
    arsenal();
    return;
  }
  if (state === "settings" && horizontal && focus < 6) {
    action("set" + focus, dir);
    return;
  }
  if (state === "arsenal" && a === "up" && focus === 6) {
    select(selected);
    return;
  }
  if (state === "arsenal" && a === "down" && focus < 6) {
    select(6);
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
  $("health").textContent = "♥ " + Math.ceil(run.hp) + "/" + run.max;
  $("level").textContent = "Nv. " + run.lv;
  $("life").style.width = (run.hp / run.max) * 100 + "%";
  $("exp").style.width = Math.min(100, (run.xp / run.need) * 100) + "%";
  $("time").textContent = clock(run.time);
  $("arrival").textContent = run.reaper
    ? "Toque fatal"
    : run.cleared || run.time >= 840
      ? "Ceifador em " + clock(Math.ceil(900 - run.time))
      : run.boss
        ? ""
        : run.time >= 480
          ? (run.forest ? "Cervo em " : "Guardião em ") +
            clock(Math.ceil(540 - run.time))
          : run.time < 7
            ? run.realm.boss + " • 09:00"
            : "";

  $("kills").textContent = "⚔ " + run.kills;
  $("toast").textContent = run.toastTime > 0 ? run.toast : "";
  if (run.reaper) $("boss").innerHTML = "";
  else if (run.boss)
    $("boss").innerHTML =
      run.realm.boss +
      " • " +
      (run.phase === 2 ? "II" : "I") +
      '<div class="bar"><i style="width:' +
      Math.max(0, (run.boss.hp / run.boss.max) * 100) +
      '%"></i></div>';
}
let elapsed = 0,
  acc = 0,
  uiTick = 0;
function tick(g: CanvasRenderingContext2D, dt: number) {
  elapsed += dt;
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
    c.save();
    const u = (elapsed % 1.65) / 1.65;
    c.fillStyle = weapons[selected].color;
    if (selected === 3) {
      for (let j = 0; j < 3; j++)
        c.fillRect(
          Math.round(19 + Math.cos(u * 6.283 + 2.094 * j) * 17),
          Math.round(22 + Math.sin(u * 6.283 + 2.094 * j) * 8),
          3,
          3,
        );
    } else if (u < 0.6) {
      c.globalAlpha = 1 - u / 0.6;
      if (selected === 4 || selected === 0) {
        c.strokeStyle = weapons[selected].color;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(
          21,
          26,
          12 + u * 11,
          selected === 4 ? 0 : -1.4,
          selected === 4 ? Math.PI * 2 : 1.4,
        );
        c.stroke();
      } else
        for (let j = 0; j < (selected === 5 ? 2 : 1); j++)
          c.fillRect(
            Math.round(29 + u * 16),
            Math.round(24 - u * 25 + j * 6),
            selected === 2 ? 6 : 3,
            selected === 2 ? 1 : 3,
          );
    }

    c.restore();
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
      run.boss || run.reaper ? "boss" : run.time > 240 ? "battle" : "dungeon",
    );
    uiTick -= dt;
    if (uiTick <= 0) {
      updateHud();
      uiTick = 0.08;
    }
    if (run.mode === "level" || run.mode === "chest") choose();
    if (run.mode === "win" || run.mode === "loss") {
      sync();
      state = "ending";
      hud.style.visibility = "hidden";
      input.release();
      const end = run.mode === "win" ? run.boss! : run.p;
      run.effect(
        end,
        "burst",
        run.mode === "win" ? "#ffd077" : "#ff8581",
        0.85,
        62,
      );
      run.effect(
        end,
        "ring",
        run.mode === "win" ? "#ffe792" : "#ff8581",
        0.85,
        54,
      );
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
