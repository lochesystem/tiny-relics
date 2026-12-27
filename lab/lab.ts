import { layer } from "../src/tralhaArt.ts";
import { hero, mobs, player, View } from "../src/draw.ts";
import { fxSheet } from "../src/talentArt.ts";
import { tralhaReady } from "../src/tralhaArt.ts";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";
import { sheet } from "../src/heroArt.ts";
import { poses } from "../src/aurora.ts";
import { gateLayer, seal, gate } from "../src/auroraArt.ts";
import { slash } from "../src/combatArt.ts";
import { surf } from "../src/surfArt.ts";
import heroURL from "../public/hero-small.png";
import mobURL from "../public/enemies.png";
hero.src = heroURL;
mobs.src = mobURL;
const canvas = document.getElementById("board") as HTMLCanvasElement;
const g = canvas.getContext("2d")!;
function atlas(
  alt = false,
  dir = 0,
  face = 1,
  walk = false,
  particles = true,
  heading = -1,
) {
  const a = document.createElement("canvas");
  a.width = 768;
  a.height = 576;
  const c = a.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  const r = new Run(0, { ...fresh(), hero: 1 }, []);
  r.save.suits[1] = alt ? 1 : 0;
  r.save.particles = particles;
  r.dir = dir;
  r.face = face;
  const dx =
      heading < 0 ? (dir === 2 ? face : 0) : Math.sin((heading * Math.PI) / 4),
    dy =
      heading < 0
        ? dir === 2
          ? 0
          : dir === 1
            ? -1
            : 1
        : Math.cos((heading * Math.PI) / 4);
  r.aurora.cast = {
    start: 0,
    origin: { ...r.p },
    dx,
    dy,
    length: 96,
    seen: new Set(),
    cue: 0,
    last: 0,
  };
  for (let i = 0; i < 12; i++) {
    r.time = poses[i] / 1000;
    c.save();
    c.translate(
      96 - 42 * dx + 192 * (i % 4),
      110 - 40 * dy + 192 * Math.floor(i / 4),
    );
    r.p.x = r.aurora.cast.origin.x + dx * Math.max(0, r.time - 0.21) * 66;
    r.p.y = r.aurora.cast.origin.y + dy * Math.max(0, r.time - 0.21) * 66;
    c.translate(
      Math.round(r.p.x - r.aurora.cast.origin.x),
      Math.round(r.p.y - r.aurora.cast.origin.y),
    );
    gateLayer(c, r, false);
    player(c, r.time, 0, dir, face, walk ? i % 8 : -1, r.build.slots[0], r);
    gateLayer(c, r, true);
    c.restore();
  }
  return a;
}
import { Input } from "../src/input.ts";
import { mountTralha, updateTralha } from "../src/tralhaArt.ts";
import { clock } from "../src/data.ts";
import { offerView } from "../src/inventory.ts";
import { bank } from "./soundbank.js";
const $ = (id: string) => document.getElementById(id)!;
const app = $("app"),
  hud = $("hud"),
  panel = $("panel"),
  screenBox = $("screen");
const capture = location.search.includes("capture");
let view: View,
  r: Run,
  input: Input,
  alt = false,
  paused = false,
  speed = 1,
  frame = 0,
  mode = "home",
  focus = 0,
  swap = false,
  selected = "arena",
  audio: AudioContext | undefined,
  muted = false,
  acc = 0,
  prev = 0;
let reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
const buffers = new Map(),
  log: any[] = [],
  last: Record<string, number> = {};
function unlock() {
  if (capture) return;
  try {
    if (!audio) {
      audio = new AudioContext();
      for (const [k, b] of Object.entries(bank)) {
        const data = Uint8Array.from(atob(b as string), (c) => c.charCodeAt(0));
        audio
          .decodeAudioData(data.buffer)
          .then((a) => buffers.set(k, a))
          .catch(() => {});
      }
    }
    if (audio.state === "suspended") audio.resume();
  } catch {}
}
const levels: Record<string, number> = {
  impulso: 0.68,
  trava: 0.58,
  rugido: 0.72,
  ferrolho: 0.65,
  cravar: 0.86,
  encaixe: 0.69,
  frear: 0.71,
  fecho: 0.56,
  step: 0.15,
  hit: 0.22,
  hurt: 0.55,
  shot: 0.25,
  select: 0.28,
  collect: 0.14,
  magic: 0.24,
  level: 0.4,
  chest: 0.42,
};
function cue(id: string) {
  if (muted) return;
  if (!(id in levels)) return;
  if (frame - (last[id] ?? -999) < (id === "step" ? 12 : 5)) return;
  last[id] = frame;
  const vol =
    levels[id] *
    (r?.special?.cast &&
    ![
      "impulso",
      "rugido",
      "trava",
      "ferrolho",
      "cravar",
      "encaixe",
      "frear",
      "fecho",
    ].includes(id)
      ? 0.4
      : 1);
  if (capture) log.push([frame, id, vol]);
  if (!audio || !buffers.has(id)) return;
  const src = audio.createBufferSource(),
    gain = audio.createGain();
  src.buffer = buffers.get(id);
  gain.gain.value = vol;
  src.connect(gain).connect(audio.destination);
  src.start();
}
function size() {
  const scale = Math.max(
    innerWidth / 830,
    innerHeight / 1000,
    Math.min(innerWidth, innerHeight) /
      (capture ? 270 : innerWidth > innerHeight ? 258 : 236),
  );
  canvas.width = Math.round(innerWidth / scale);
  canvas.height = Math.round(innerHeight / scale);
  g.imageSmoothingEnabled = false;
  if (r) render(0);
}
const btn = (id: string, t: string, cls = "") =>
  '<button data-id="' + id + '" class="' + cls + '">' + t + "</button>";
function menu(body: string, style = "") {
  input.release();
  input.keys.clear();
  focus = 0;
  screenBox.hidden = false;
  panel.className = style;
  panel.innerHTML = body;
  panel.scrollTop = 0;
  if (input.last === "pad") select(0);
}
function select(n: number) {
  const nodes = [...panel.querySelectorAll("button")];
  if (!nodes.length) return;
  focus = (n + nodes.length) % nodes.length;
  nodes.forEach((e, i) => e.classList.toggle("selected", i === focus));
  nodes[focus].scrollIntoView({ block: "nearest" });
}
const beats = [
  "Guarda",
  "Ferrolho",
  "Dobradiças",
  "Cravação",
  "Proa",
  "Sol pleno",
  "Tração",
  "Frenagem",
  "Primeira dobra",
  "Recolhimento",
  "Contrapeso",
  "Guarda final",
];
const stage = {
  pose: 3,
  direction: 0,
  playing: false,
  elapsed: 150,
  speed: 1,
  bg: 0,
  scale: 1,
  trail: true,
};
let proof: HTMLCanvasElement;
function refreshProof() {
  const i = stage.direction;
  proof = atlas(
    alt,
    [0, 0, 2, 1, 1, 1, 2, 0][i],
    i === 6 ? -1 : 1,
    i !== 0,
    stage.trail,
    i,
  );
}
function inspectArt() {
  mode = "art";
  paused = false;
  hud.hidden = true;
  stage.playing = false;
  stage.trail = !reduced;
  stage.pose = 3;
  stage.elapsed = 150;
  refreshProof();
  menu(
    '<div id="paper"><canvas id="study" width="192" height="192"></canvas></div><div id="desk"><small>Ateliê &nbsp; / &nbsp; Cavaleiro</small><h2 id="poseName"></h2><div id="duration"></div><div id="ticks">' +
      beats
        .map(
          (_, i) =>
            '<button aria-label="Quadro ' +
            (i + 1) +
            '" data-id="frame' +
            i +
            '">' +
            (i + 1) +
            "</button>",
        )
        .join("") +
      '</div><div class="pair">' +
      btn("loop", "Animar", "hot") +
      btn("rate", "1×") +
      btn("zoom", "Ampliar") +
      '</div><div class="pair">' +
      btn("look", "Frente") +
      btn("tint", "Traje") +
      '</div><div class="pair">' +
      btn("bg", "Fundo") +
      btn("fx", "Faíscas") +
      "</div>" +
      btn("home", "Voltar", "option") +
      "</div>",
    "inspect",
  );
  displayBeat();
}
const centers = new WeakMap<HTMLCanvasElement, number[][]>();
function focusCell(sheet: HTMLCanvasElement, i: number) {
  let cache = centers.get(sheet);
  if (!cache) {
    cache = [];
    centers.set(sheet, cache);
  }
  if (cache[i]) return cache[i];
  let minX = 192,
    minY = 192,
    maxX = 0,
    maxY = 0;
  const pix = sheet
    .getContext("2d")!
    .getImageData(192 * (i % 4), 192 * (i >> 2), 192, 192).data;
  for (let y = 0; y < 192; y++)
    for (let x = 0; x < 192; x++)
      if (pix[4 * (y * 192 + x) + 3]) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
  return (cache[i] = [
    Math.round((maxX + minX) / 2),
    Math.round((maxY + minY) / 2),
    Math.max(maxY - minY + 1, maxX - minX + 1),
  ]);
}
function displayBeat() {
  const i = stage.pose,
    c = $("study") as HTMLCanvasElement,
    ctx = c.getContext("2d")!;
  const [mx, my] = stage.playing ? [96, 96] : focusCell(proof, i);
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, 192, 192);
  const z = stage.playing
    ? 1
    : stage.scale === 1
      ? 1.25
      : Math.min(4, 182 / focusCell(proof, i)[2]);
  ctx.drawImage(
    proof,
    (i % 4) * 192,
    (i >> 2) * 192,
    192,
    192,
    Math.round(96 - mx * z),
    Math.round(96 - my * z),
    192 * z,
    192 * z,
  );
  $("paper").style.background = ["#302341", "#ebcb91", "#535b6e"][stage.bg];
  $("poseName").textContent = String(i + 1).padStart(2, "0") + " · " + beats[i];
  $("duration").textContent =
    poses[i] + " ms   /   " + (poses[i + 1] - poses[i]) + " ms em tela";
  const set = (id: string, text: string) => {
    panel.querySelector('[data-id="' + id + '"]')!.textContent = text;
  };
  set("loop", stage.playing ? "Pausar" : "Animar");
  set("rate", stage.speed === 1 ? "1×" : "½×");
  set("zoom", stage.scale === 1 ? "Ampliar" : "Reduzir");
  set(
    "look",
    [
      "Frente",
      "Diagonal ↘",
      "Direita",
      "Diagonal ↗",
      "Costas",
      "Diagonal ↖",
      "Esquerda",
      "Diagonal ↙",
    ][stage.direction],
  );
  set("tint", alt ? "Sentinela Solar" : "Cavaleiro");
  set("bg", ["Escuro", "Claro", "Neutro"][stage.bg]);
  set("fx", stage.trail ? "Com faíscas" : "Sem faíscas");
  $("ticks")
    .querySelectorAll("button")
    .forEach((e, x) => e.setAttribute("aria-pressed", String(x === i)));
}
function edit(a: string) {
  if (a === "loop") {
    stage.playing = !stage.playing;
    if (stage.playing) {
      stage.scale = 1;
      stage.elapsed = 0;
      stage.pose = 0;
    }
  }
  if (a === "rate") stage.speed = stage.speed === 1 ? 0.5 : 1;
  if (a === "zoom") {
    stage.playing = false;
    stage.scale = stage.scale === 1 ? 2 : 1;
  }
  if (a === "look") {
    stage.direction = (stage.direction + 1) % 8;
    refreshProof();
  }
  if (a === "tint") {
    alt = !alt;
    refreshProof();
  }
  if (a === "fx") {
    stage.trail = !stage.trail;
    refreshProof();
  }
  if (a === "bg") stage.bg = (stage.bg + 1) % 3;
  if (a.startsWith("frame") || a === "prev" || a === "next") {
    stage.playing = false;
    stage.pose =
      a === "prev"
        ? (stage.pose + 11) % 12
        : a === "next"
          ? (stage.pose + 1) % 12
          : +a.slice(5);
    stage.elapsed = poses[stage.pose];
  }
  displayBeat();
}
function playback(dt: number) {
  stage.elapsed = (stage.elapsed + dt * stage.speed * 1000) % 1310;
  const next =
    stage.elapsed >= 960 ? 11 : poses.findIndex((ms) => ms > stage.elapsed) - 1;
  if (next !== stage.pose) {
    stage.pose = next;
    displayBeat();
  }
}

let heroId = 1;
const heroName = () =>
  heroId
    ? alt
      ? "Sentinela Solar"
      : "Cavaleiro"
    : alt
      ? "Peregrino"
      : "Aventureiro";
const title = () => (heroId ? "Portão da Aurora" : "A Última Tralha");
function home() {
  mode = "home";
  hud.hidden = true;
  paused = false;
  r = new Run(0, { ...fresh(), hero: heroId }, view.map.obstacles);
  r.save.suits[heroId] = +alt;
  view.cx = 540;
  view.cy = 240;
  render(0);
  menu(
    '<canvas id="cover" width="192" height="192"></canvas><div><small>Tiny Relics &nbsp; / &nbsp; Onda de impacto</small><h1>' +
      title() +
      "</h1><p>" +
      (heroId ? "O escudo elimina à frente." : "O leão elimina ao redor.") +
      " A onda afasta os demais.<br>Sem saque. Elites e chefes resistem.</p>" +
      '<div class="pair">' +
      btn("arena", "Jogar o cerco", "hot") +
      btn("switchHero", heroId ? "Usar Aventureiro" : "Usar Cavaleiro") +
      "</div>" +
      '<div class="pair">' +
      btn("demo", "Ver em ação") +
      btn("boss", "Testar chefe") +
      '</div><div class="pair second">' +
      (heroId
        ? btn("study", "Ver quadros", "option")
        : btn("fresh", "Do nível 1", "option")) +
      btn("custom", heroName() + " &nbsp; ›", "option") +
      "</div>" +
      "<p>Arraste para andar. Use o especial ou use <b>F</b> no teclado e <b>X</b> no controle.</p></div>",
    "home",
  );
  const art = $("cover") as HTMLCanvasElement;
  art.getContext("2d")!.imageSmoothingEnabled = false;
  if (!heroId) {
    const ctx = art.getContext("2d")!;
    const lion = new Run(0, fresh(), []);
    lion.save.suits[0] = +alt;
    lion.time = 0.23;
    lion.tralha.cast = { start: 0, origin: { ...lion.p }, protectedHit: false };
    ctx.translate(96, 100);
    ctx.scale(1.15, 1.15);
    layer(ctx, lion, false);
    player(ctx, lion.time, 0, 0, 1, -1, lion.build.slots[0], lion);
    layer(ctx, lion, true);
    return;
  }
  art
    .getContext("2d")!
    .drawImage(
      atlas(alt, 0, 1, false, !reduced),
      192 + 41,
      192 + 19,
      110,
      110,
      0,
      0,
      192,
      192,
    );
}
function start(which: string) {
  unlock();
  screenBox.hidden = true;
  hud.hidden = false;
  mode = selected = which;
  paused = false;
  speed = 1;
  frame = 0;
  acc = 0;
  swap = false;
  log.length = 0;
  for (let k in last) delete last[k];
  input.keys.clear();
  input.release();
  $("tralha").classList.remove("leftHand");
  $("speed").hidden = which !== "demo";
  $("tralha").toggleAttribute("disabled", which === "demo");
  $("speed").textContent = "1×";
  let seed = 712;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  Math.random = random;
  const save = fresh();
  save.suits[heroId] = +alt;
  save.hero = heroId;
  save.shake = false;
  save.particles = !reduced;
  save.text = true;
  r = new Run(0, save, view.map.obstacles, cue, 0, random);
  view.cx = r.p.x;
  view.cy = r.p.y;
  if (which !== "fresh") {
    r.enemies = [];
    r.lv = 5;
    r.need = 34;
    r.time = 81;
    r.hp = 78;
    r.xp = 8;
    r.special.grant(r);
    r.nextElite = 160;
    r.nextWave = 110;
    r.nextChest = 130;
    if (which === "boss") {
      r.time = 540;
      r.build.morph(r);
      r.special.grant(r);
      r.warned = true;
      r.summon();
    } else if (which === "wall") {
      const wall =
        view.map.obstacles.find((b) => b.x === 540 && b.y === 365) ??
        view.map.obstacles[0];
      r.p.x = wall.x;
      r.p.y = wall.y - wall.r - 35;
      view.cx = r.p.x;
      view.cy = r.p.y;
      r.slime.x = r.p.x - 12;
      r.slime.y = r.p.y - 14;
      for (const dx of [-65, -38, 32, 50, 68])
        Object.assign(r.spawn(0), { x: r.p.x + dx, y: r.p.y + 4, v: 7 });
      Object.assign(r.spawn(3), { x: r.p.x + 104, y: r.p.y - 9, cd: 1.36 });
      r.say("Teste o escudo de frente para o obstáculo");
    } else {
      // Authored encounter, regular enemy stats, normal targeting, XP, damage and movement.
      for (let j = 0; j < 54; j++) {
        const a = j * 2.399963 + (j % 3) * 0.06;
        let kind = [0, 2, 4, 0, 1, 2][j % 6],
          d = [18, 38, 24, 20, 27][kind] * 3.72 + 23 + random() * 59;
        const e = r.spawn(kind, false, d);
        Object.assign(e, {
          x: r.p.x + Math.cos(a) * d,
          y: r.p.y + Math.sin(a) * d,
        });
        r.solid(e);
      }
      // Leave threats on the default path even if the player immediately presses F.
      for (const [dx, dy] of [
        [-12, 65],
        [12, 79],
        [45, 8],
        [65, -8],
        [-52, -9],
        [10, -62],
      ]) {
        Object.assign(r.spawn(0), { x: r.p.x + dx, y: r.p.y + dy });
      }
      for (let j = 0; j < 3; j++) {
        const a = (j * Math.PI * 2) / 3 + 0.6;
        Object.assign(r.spawn(3), {
          x: r.p.x + Math.cos(a) * 129,
          y: r.p.y + Math.sin(a) * 129,
          cd: 1.55 + j * 0.34,
        });
      }
      Object.assign(r.spawn(7, true), {
        x: r.p.x - 118,
        y: r.p.y + 18,
        cd: 3.9,
      });
    }
  }
  Object.assign(window, { r, view, events: log });
  render(0);
}
function resume() {
  input.release();
  screenBox.hidden = true;
  paused = false;
  swap = false;
  acc = 0;
}
function settings() {
  paused = true;
  menu(
    "<small>" +
      heroName() +
      "</small><h2>Pausa</h2>" +
      btn("continue", "Continuar", "hot") +
      (heroId ? btn("wall", "Testar parede") : "") +
      '<div class="pair">' +
      btn("retry", "Reiniciar") +
      btn("fresh", "Do nível 1") +
      "</div>" +
      btn("sound", "Som · " + (muted ? "Desligado" : "Ligado"), "option") +
      btn(
        "particles",
        "Partículas · " + (reduced ? "Desligadas" : "Ligadas"),
        "option",
      ) +
      btn("home", "Voltar ao início"),
  );
}
function choose() {
  menu(
    "<small>Nível " +
      r.lv +
      "</small><h2>" +
      (swap
        ? "Troque uma carta"
        : r.mode === "chest"
          ? "Baú"
          : "Escolha uma melhoria") +
      "</h2>" +
      r.offers
        .map((o, i) => {
          const [top, name, desc] = offerView(o, r);
          return btn("take" + i, name + "<span>" + desc + "</span>", "offer");
        })
        .join("") +
      (r.talent.id === 0 &&
      !r.talent.swapped &&
      r.mode === "level" &&
      r.offers[0]?.kind !== "blessing"
        ? btn(
            "swap",
            swap ? "Cancelar" : "Improviso · trocar uma carta",
            "option",
          )
        : ""),
  );
}
function finish() {
  menu(
    "<small>Ruínas &nbsp; / &nbsp; " +
      clock(r.time) +
      "</small><h2>" +
      (r.hp <= 0 ? "Fim da partida" : "Fim do treino") +
      "</h2><p>" +
      r.kills +
      " abates &nbsp; • &nbsp; " +
      r.special.spent +
      " uso(s) do especial</p>" +
      btn("retry", "Repetir", "hot") +
      btn("home", "Voltar ao início"),
  );
}
function action(a: string) {
  if (a === "switchHero") {
    heroId = 1 - heroId;
    alt = false;
    home();
    return;
  }
  if (a === "tralha") {
    if (screenBox.hidden && mode !== "demo" && !paused && r.mode === "play") {
      const [x, y] = input.vector();
      r.special.request(r, x, y);
      render(0);
    }
    return;
  }
  if (a === "pause" || a === "back") {
    if (paused) resume();
    else if (screenBox.hidden) settings();
    else if (!["level", "chest"].includes(r.mode) && mode !== "home") home();
    return;
  }
  if (!screenBox.hidden) {
    if (a === "ok") {
      (panel.querySelectorAll("button")[focus] as HTMLElement)?.click();
      return;
    }
    if (["left", "up", "right", "down"].includes(a)) {
      select(focus + (["left", "up"].includes(a) ? -1 : 1));
      return;
    }
  }
  if (a === "study") {
    inspectArt();
    return;
  }
  if (mode === "art" && a !== "home") {
    edit(a);
    return;
  }
  if (a === "speed") {
    speed = speed === 1 ? 0.5 : 1;
    $("speed").textContent = speed === 1 ? "1×" : "½×";
  }
  if (a === "custom") {
    alt = !alt;
    home();
    if (input.last === "pad") select(5);
  }
  if (a === "retry") start(selected);
  if (a === "continue") resume();
  if (a === "sound") {
    muted = !muted;
    settings();
    if (input.last === "pad") select(3);
  }
  if (a === "particles") {
    reduced = !reduced;
    r.save.particles = !reduced;
    settings();
    if (input.last === "pad") select(4);
  }
  if (a === "home") home();
  if (a === "swap") {
    swap = !swap;
    choose();
  }
  if (a.startsWith("take")) {
    const i = Number(a.slice(4));
    if (swap) {
      r.talent.swap(r, i);
      swap = false;
      choose();
    } else {
      r.choose(i);
      resume();
    }
  }
  if (["arena", "demo", "boss", "fresh", "wall"].includes(a)) start(a);
}
function render(dt: number) {
  view.draw(g, r, canvas.width, canvas.height, dt);
  if (hud.hidden) return;
  $("hp").textContent = Math.ceil(r.hp) + " / " + r.max;
  $("life").style.width = (r.hp / r.max) * 100 + "%";
  $("lv").textContent = "Nv. " + r.lv;
  $("xp").style.width = Math.min(100, (r.xp / r.need) * 100) + "%";
  $("clock").textContent = clock(r.time);
  $("kills").textContent = r.kills + (r.kills === 1 ? " abate" : " abates");
  $("notice").textContent = r.toastTime > 0 ? r.toast : "";
  $("badge").textContent =
    (mode === "demo"
      ? speed === 1
        ? "Demonstração"
        : "Reprise ½×"
      : mode === "wall"
        ? "Obstáculo"
        : mode === "fresh"
          ? "Ruínas"
          : "Treino") +
    "  •  " +
    heroName();
  const s = r.special;
  $("call").textContent =
    s.cast && s.cast.origin
      ? heroId && r.aurora.blocked
        ? "Disparo bloqueado"
        : title()
      : s.spent && r.time < s.readyAt - 27
        ? (heroId ? r.aurora.swept : r.tralha.lastClear) +
          " eliminados · " +
          s.lastPush +
          " afastados"
        : mode === "wall" && frame > 28 && frame < 152 && !s.spent
          ? "Vire à direita e use o escudo"
          : mode === "demo" && frame >= 120 && frame < 188
            ? "Cerco nas Ruínas"
            : mode === "arena" && frame < 150 && !s.spent
              ? "Use o especial • F / X"
              : mode === "boss" && frame < 160 && r.toastTime <= 0
                ? "Tente usar o especial"
                : "";
  $("boss").innerHTML = r.boss
    ? 'Guardião da Brasa<div class="meter"><div style="width:' +
      Math.max(0, (100 * r.boss.hp) / r.boss.max) +
      '%"></div></div>'
    : "";
  updateTralha(r, input);
  if (mode === "demo" && r.special.charges && !r.special.cast)
    $("tralha").querySelector("small")!.textContent = "Auto";
}
function step() {
  if (!screenBox.hidden || paused) return;
  let move = input.vector();
  if (mode === "demo") {
    if (frame === 192) r.special.request(r, 0, 1);
    const a =
      frame < 130
        ? frame * 0.052
        : frame < 192
          ? 3.9 + frame * 0.018
          : frame < 246
            ? Math.PI / 2
            : frame < 275
              ? 0.1
              : frame < 317
                ? 1.65
                : frame < 380
                  ? 2.94
                  : frame < 460
                    ? 4.28
                    : 5.2;
    let v = frame < 192 ? 0.37 : 1;
    move = [Math.cos(a) * v, Math.sin(a) * v, false];
  }
  r.stepGame(1 / 60, ...move);
  frame++;
  if (
    mode === "fresh" &&
    r.mode === "play" &&
    !r.reaper &&
    r.build.blessings.length < (r.time >= 360 ? 2 : r.time >= 180 ? 1 : 0)
  )
    r.build.bless(r);
  if (mode === "demo" && ["level", "chest"].includes(r.mode)) r.choose(0);
  if (mode === "demo" && frame >= 588) {
    if (!capture) home();
    return;
  }
  if (r.mode === "level" || r.mode === "chest") choose();
  else if (r.mode !== "play") finish();
}
function loop(t: number) {
  const delta = Math.min(0.1, (t - prev) / 1000);
  prev = t;
  input.poll(t);
  if (mode === "art" && stage.playing) playback(delta);
  if (screenBox.hidden) {
    acc += delta * speed;
    while (acc >= 1 / 60) {
      acc -= 1 / 60;
      step();
    }
    render(delta * speed);
  }
  requestAnimationFrame(loop);
}
async function main() {
  await Promise.all([
    hero.decode(),
    mobs.decode(),
    fxSheet.decode(),
    tralhaReady(),
    document.fonts.ready,
  ]);
  input = new Input(fresh(), app, () => screenBox.hidden && !paused, action);
  view = new View();
  app.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock);
  $("pause").onclick = () => action("pause");
  $("speed").onclick = () => action("speed");
  panel.onclick = (e) => {
    const id = (e.target as HTMLElement).closest("button")?.dataset.id;
    if (id) {
      unlock();
      action(id);
    }
  };
  mountTralha(hud, () => {
    input.last = "touch";
    action("tralha");
  });
  size();
  home();
  window.onresize = size;
  Object.assign(window, {
    focusCell,
    atlas,
    hero,
    sheet,
    seal,
    gate,
    gateLayer,
    player,
    Run,
    fresh,
    slash,
    surf,
    ready: true,
  });
  if (capture)
    Object.assign(window, {
      start,
      action,
      input,
      render,
      tick(n = 1) {
        for (let j = 0; j < n; j++) {
          step();
          render(1 / 60);
        }
      },
      setHero(id: number) {
        heroId = id;
      },
      setAlt(x: boolean) {
        alt = x;
      },
    });
  else requestAnimationFrame(loop);
}
main();
