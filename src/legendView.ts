import css from "./legend.css?inline";
import { decorate } from "./legendArt";
import { localRows, stamp, type Mark } from "./legends";
import { PlayRank } from "./playRank";
import { sheet } from "./heroArt";
import { hero as base } from "./actorImages";
import { art } from "./relicArt";
import { goblet } from "./trophies";
import { heroes } from "./heroes";

export const playRank = new PlayRank();
export type Result = {
  mark: Mark;
  best: number;
  saved: boolean;
  owner: string;
};
const names = ["Todos", ...heroes.map((h) => h[0])],
  periods = ["Hoje", "Semana", "Histórico"],
  modes = ["Clássico", "Continuação"];
function assets() {
  const her = heroes.map((_, i) => {
    const c = document.createElement("canvas");
    c.width = 24;
    c.height = 32;
    c.getContext("2d")!.drawImage(
      i ? sheet(i) : base,
      0,
      96,
      24,
      32,
      0,
      0,
      24,
      32,
    );
    return c.toDataURL();
  });
  return {
    her,
    cup: [0, 1, 2, 3].map(goblet),
    slime: Array.from({ length: 8 }, (_, i) =>
      art("slime", 0, i * 4).toDataURL(),
    ),
  };
}
let A: ReturnType<typeof assets>;
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const btn = (id: string, label: string, cls = "btn") =>
  '<button data-a="' + id + '" class="' + cls + '">' + label + "</button>";
const rim = (body: string, cls: string) =>
  '<div class="rim ' +
  cls +
  '"><div class="inner">' +
  body +
  "</div>" +
  [0, 1, 2, 3]
    .map(
      (i) =>
        '<i class="riv" style="' +
        (i % 2 ? "right" : "left") +
        ":1px;" +
        (i > 1 ? "bottom" : "top") +
        ':1px"></i>',
    )
    .join("") +
  "</div>";
function port(h: number) {
  return (
    '<div class="port">' +
    (h
      ? '<img class="hero" alt="' +
        names[h] +
        '" src="' +
        A.her[h - 1] +
        '">' +
        (h === 5
          ? '<img class="pet" alt="Slime" src="' + A.slime[0] + '">'
          : "")
      : A.cup[3]) +
    "</div>"
  );
}
function sw(id: string, text: string) {
  return (
    '<div class="switch">' +
    btn(id + "-", "‹", "prev") +
    "<b>" +
    text +
    "</b>" +
    btn(id + "+", "›", "next") +
    "</div>"
  );
}
export function mount(
  host: HTMLElement,
  rows: Mark[],
  survival: number[],
  done: Result | undefined,
  particles: boolean,
  select: (i: number) => void,
  exit: (a: string) => void,
) {
  A ??= assets();
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML =
    "<style>" +
    css +
    '</style><div id="game"><canvas width="426" height="240" style="width:1280px;height:720px"></canvas><div id="content"></div></div>';
  const game = root.querySelector<HTMLElement>("#game")!,
    content = root.querySelector<HTMLElement>("#content")!,
    glow = decorate(root.querySelector("canvas")!);
  const animate =
    particles && !matchMedia("(prefers-reduced-motion:reduce)").matches;
  let page = done ? "result" : "rank",
    hero = done ? done.mark.hero + 1 : 0,
    mode = done?.mark.mode ?? 0,
    period = 1,
    near = false,
    online = playRank.joined,
    revision = 0,
    message = "",
    frame = -1;
  function tick(t: number) {
    const scale = Math.min(host.clientWidth / 1280, host.clientHeight / 720);
    const transform = "scale(" + scale + ")";
    if (game.style.transform !== transform) game.style.transform = transform;
    const now = animate ? Math.floor(t * 20) : 0;
    if (frame === now) return;
    frame = now;
    glow(now / 20);
    const pet = root.querySelector<HTMLImageElement>(".pet");
    if (pet) pet.src = A.slime[Math.floor(now / 4) % 8];
  }
  function result({ mark: m, best, saved, owner }: Result) {
    return rim(
      '<div class="kicker">Infinito ' +
        modes[m.mode] +
        " · " +
        names[m.hero + 1] +
        "</div><h2>" +
        (m.ms > best ? "Novo recorde pessoal!" : "Fim da jornada") +
        '</h2><div class="flex">' +
        port(m.hero + 1) +
        '<div class="detail"><div class="stat">Sobrevivência <b>' +
        stamp(m.survival) +
        '</b></div><div class="stat">Ciclos concluídos <b>' +
        m.cycles +
        '</b></div><div class="stat score">Marca do ranking <b>' +
        stamp(m.ms) +
        '</b></div><div class="note">Cada ciclo vale até 5 minutos.</div><div class="stat honey">Recorde anterior <b>' +
        (best ? stamp(best) : "—") +
        '</b></div><div class="note">' +
        (!m.ms
          ? "Partida curta demais para pontuar."
          : !saved
            ? "Não foi possível salvar neste aparelho."
            : owner && playRank.eligible === owner && playRank.pending(m)
              ? "Envio pendente"
              : "Marca local · " + names[m.hero + 1]) +
        '</div></div></div><div class="flex actions">' +
        btn("rank", "Ver ranking", "btn gold") +
        btn("details", "Detalhes") +
        btn("again", m.mode ? "Jogar clássico" : "Jogar de novo") +
        btn("home", "Menu") +
        "</div>",
      "cards",
    );
  }
  function info() {
    const p = playRank;
    return rim(
      '<div class="kicker">' +
        (p.owner ? escape(p.name) : "Modo visitante") +
        "</div><h2>" +
        (p.joined ? "Participação online" : "Suas marcas neste aparelho") +
        '</h2><div class="flex"><div class="port">' +
        A.cup[2] +
        '</div><div class="detail"><p>Cada ciclo vale 5 minutos. Sem vencer o chefe, o avanço para em 4:59,99.</p><p class="honey">' +
        (!p.enabled
          ? "Nesta versão, o ranking é local. Jogue sem conta e compare suas tentativas."
          : !p.owner
            ? "Conecte o Play Games para consultar o ranking mundial. Você também pode jogar sem conta."
            : p.joined
              ? "Sair cancela envios pendentes. As marcas já publicadas permanecem."
              : "Ao participar, novas partidas poderão exibir seu nome do Play Games e sua marca publicamente.") +
        '</p><div class="note">' +
        escape(message) +
        '</div></div></div><div class="flex actions">' +
        (p.enabled
          ? btn(
              "account",
              !p.owner
                ? "Conectar Play Games"
                : p.joined
                  ? "Sair do ranking"
                  : "Participar do ranking",
              "btn gold",
            )
          : "") +
        btn("back", p.owner && !p.joined ? "Só neste aparelho" : "Voltar") +
        "</div>",
      "cards guest",
    );
  }
  const row = (pos: number, n: string, ms: number, self = false) =>
    '<div class="row item ' +
    (self ? "self" : "p" + pos) +
    '"><div class="rank">' +
    (pos > 0 && pos <= 3 ? A.cup[3 - pos] : "") +
    (pos > 0 ? pos : "—") +
    '</div><div class="name">' +
    escape(n) +
    (self ? " <b>VOCÊ</b>" : "") +
    '</div><b class="mark">' +
    stamp(ms) +
    "</b></div>";
  const empty = (s: string) => '<div class="flex muted">' + s + "</div>";
  function ranking() {
    const local = localRows(rows, mode, hero - 1, period);
    const body = online
      ? empty("Buscando marcas…")
      : local
          .map((m, i) =>
            row(
              i + 1,
              names[m.hero + 1] +
                " · " +
                new Date(m.at).toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "2-digit",
                }),
              m.ms,
            ),
          )
          .join("") ||
        empty(
          "Nenhuma marca neste período.<br>Jogue o Infinito para entrar no Salão.",
        );
    return (
      '<div class="board"><div class="portrait"><div class="kicker">Infinito</div>' +
      sw("mode", modes[mode]) +
      '<hr><div class="kicker">Personagem</div>' +
      port(hero) +
      sw("hero", names[hero]) +
      btn(
        online ? "jump" : "info",
        online ? (near ? "Voltar ao topo" : "Minha posição") : "Como funciona",
        "btn gold",
      ) +
      "</div>" +
      rim(
        '<div class="pills">' +
          periods
            .map((n, i) => btn("period" + i, n, i === period ? "on" : ""))
            .join("") +
          '</div><div class="row label"><span class="rank">Pos.</span><span class="name">' +
          (online ? "Jogador" : "Herói · Data") +
          '</span><span>Marca</span></div><div class="fill" aria-live="polite">' +
          body +
          '</div><div class="line"></div><div id="mine">' +
          (online
            ? ""
            : row(
                0,
                "Melhor sobrevivência · " + modes[mode],
                Math.floor(survival[mode] * 1000),
              )) +
          '</div><div class="hint">' +
          (online ? "" : "Cada ciclo completo vale 5 minutos.") +
          "</div>",
        "scores",
      ) +
      "</div>"
    );
  }
  async function load(token: number, force: boolean) {
    const r = await playRank.load(mode, hero - 1, period, near, force);
    if (token !== revision || !host.isConnected) return;
    const items = r.rows || [],
      me = r.me,
      above = me && items.find((x) => x.rank === me.rank - 1);
    root.querySelector(".fill")!.innerHTML = !r.ok
      ? empty("Ranking indisponível. Tente atualizar.")
      : items.map((x) => row(x.rank, x.name, x.ms, x.self)).join("") ||
        empty("Sem marcas públicas neste período.");
    root.querySelector("#mine")!.innerHTML =
      me && !items.some((x) => x.self)
        ? row(me.rank, me.name, me.ms, true)
        : "";
    root.querySelector(".hint")!.textContent = r.stale
      ? "Dados em cache"
      : above && me && above.ms > me.ms
        ? "Faltam " +
          stamp(above.ms - me.ms) +
          " para empatar com " +
          above.name
        : playRank.waiting
          ? "Envio pendente"
          : "";
  }
  function render(id = "", force = false) {
    revision++;
    if (!playRank.owner) online = false;
    content.innerHTML =
      "<header>" +
      A.cup[3] +
      '<h1>Salão das Lendas</h1></header><div class="demo">' +
      (online && page === "rank" ? "MUNDIAL" : "NESTE APARELHO") +
      "</div>" +
      (page === "rank"
        ? ranking()
        : page === "result"
          ? result(done!)
          : info()) +
      '<div class="sign">TINY RELICS</div>' +
      (page === "rank"
        ? "<footer>" +
          btn("back", "Voltar") +
          (playRank.enabled ? btn("info", "Play Games") : "") +
          (playRank.owner ? btn("scope", online ? "Local" : "Mundial") : "") +
          (online ? btn("refresh", "Atualizar") : "") +
          "</footer>"
        : "");
    select(
      Math.max(
        0,
        Array.from(root.querySelectorAll("button")).findIndex(
          (b) => b.dataset.a === id,
        ),
      ),
    );
    if (online && page === "rank") void load(revision, force);
  }
  playRank.changed = () => {
    if (host.isConnected)
      render(root.querySelector<HTMLButtonElement>(".focus")?.dataset.a);
  };
  function action(a: string) {
    if (a === "back") {
      if (page === "info") page = "rank";
      else if (page === "rank" && done) page = "result";
      else return exit(done ? "details" : "back");
    } else if (["again", "home", "details"].includes(a)) return exit(a);
    else if (a === "rank") {
      page = "rank";
      hero = done!.mark.hero + 1;
      mode = done!.mark.mode;
      near = false;
    } else if (a === "info") {
      page = "info";
      message = "";
    } else if (a === "scope") online = !online;
    else if (a === "account") {
      if (!playRank.owner) {
        message = "Conectando…";
        void playRank.auth(true).then((ok) => {
          message = ok ? "" : "Conexão indisponível. Tente novamente.";
          if (host.isConnected && page === "info") render("account");
        });
      } else if (playRank.opt(!playRank.joined)) {
        online = playRank.joined;
        page = "rank";
      } else message = "Não foi possível salvar a preferência.";
    } else if (a === "jump") near = !near;
    else if (a.startsWith("period")) period = Number(a.slice(-1));
    else if (a.startsWith("mode")) mode = 1 - mode;
    else if (a.startsWith("hero"))
      hero = (hero + (a.endsWith("+") ? 1 : 7)) % 8;
    else if (a !== "refresh") return;
    render(a, a === "refresh");
  }
  render("period1");
  tick(0);
  return { action, tick };
}
