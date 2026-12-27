import { hero, mobs, View } from "../src/draw.ts";
import { fxSheet } from "../src/talentArt.ts";
import { tralhaReady } from "../src/tralhaArt.ts";
import { Run } from "../src/run.ts";
import { fresh } from "../src/data.ts";
import { Input } from "../src/input.ts";
import heroURL from "../public/hero-small.png";
import mobURL from "../public/enemies.png";
import { sfx, unlockAudio, volume } from "../src/audio.ts";
import { bank } from "./soundbank.js";
hero.src = heroURL;
mobs.src = mobURL;
const fetchReal = window.fetch;
window.fetch = (url, ...args) => {
  const k = String(url).match(/audio\/(.*)\.mp3/)?.[1];
  return k && bank[k]
    ? Promise.resolve(
        new Response(Uint8Array.from(atob(bank[k]), (c) => c.charCodeAt(0))),
      )
    : fetchReal(url, ...args);
};
const $ = (id) => document.getElementById(id),
  canvas = $("board"),
  g = canvas.getContext("2d");
let v,
  r,
  input,
  auto = true,
  paused = false,
  slow = false,
  alt = false,
  frame = 0,
  acc = 0,
  prev = 0,
  aud = false,
  log = [],
  rand;
const capture = location.search.includes("capture");
function size() {
  const scale = Math.max(
    innerWidth / 820,
    innerHeight / 960,
    Math.min(innerWidth, innerHeight) / 270,
  );
  canvas.width = Math.round(innerWidth / scale);
  canvas.height = Math.round(innerHeight / scale);
  g.imageSmoothingEnabled = false;
}
function wave(n, d) {
  for (let i = 0; i < n; i++) {
    const a = ((i + rand() * 0.7) * Math.PI * 2) / n,
      dist = d + rand() * 32;
    Object.assign(r.spawn(i % 3), {
      x: r.p.x + Math.cos(a) * dist,
      y: r.p.y + Math.sin(a) * dist * 0.74,
      v: 17 + rand() * 10,
      cd: 6,
    });
  }
}
function start(demo) {
  auto = demo;
  frame = 0;
  acc = 0;
  log = [];
  paused = false;
  input.release();
  input.keys.clear();
  let seed = 28;
  rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const save = fresh();
  save.hero = 6;
  save.suits[6] = +alt;
  save.shake = false;
  save.text = false;
  r = new Run(
    0,
    save,
    v.map.obstacles,
    (id) => {
      log.push([frame, id]);
      if (aud) sfx(id);
    },
    0,
    rand,
  );
  r.lv = 5;
  r.special.grant(r);
  r.enemies = [];
  r.spawnIn = r.nextWave = r.nextElite = r.nextChest = r.need = 1e7;
  r.p.y = r.slime.y = 262;
  v.cx = 540;
  v.cy = 236;
  wave(28, 76);
  wave(22, 165);
  render();
}
function action(key) {
  if (key === "pause") {
    paused = !paused;
    input.release();
  }
  if (key === "tralha" && !paused && !auto) r.requiem.request(r);
}
function step() {
  if (paused || r.mode !== "play") return;
  if (auto && frame === 90) r.requiem.request(r);
  if (frame >= 100 && frame % 42 === 0) wave(6, frame < 1880 ? 98 : 142);
  const a = frame / 56;
  if (auto) r.stepGame(1 / 60, 0.34 * Math.cos(a), 0.26 * Math.sin(a));
  else r.stepGame(1 / 60, ...input.vector());
  frame++;
  if (auto && frame >= 2340 && !capture) start(true);
}
function render() {
  v.draw(g, r, canvas.width, canvas.height, 0.01667);
  const s = r.requiem,
    c = s.cast,
    rest = s.exhausted(r.time);
  $("hp").textContent = "♥ " + Math.ceil(r.hp) + " / " + r.max;
  $("total").textContent = s.cleared + " eliminados";
  $("status").textContent = paused
    ? "Pausa"
    : r.hp <= 0
      ? "Fim do cerco"
      : c
        ? "Imortal · " +
          s.toll +
          "/6 · " +
          Math.max(0, 5 * (s.toll + 1) - r.time + c.start).toFixed(1) +
          " s"
        : rest
          ? "Sem ataque · " + Math.ceil(s.until - r.time) + " s"
          : s.spent
            ? "Ataques liberados"
            : "Sino pronto";
  $("go").textContent = auto
    ? "Jogar o cerco"
    : c
      ? "Imortal"
      : s.spent
        ? "Novo cerco"
        : "Usar sino · F";
  $("next").hidden = !paused;
  $("pause").textContent = paused ? "Retomar" : "Pausar";
  $("help").textContent = paused
    ? "Quadro " + frame + " · " + r.time.toFixed(2) + " s"
    : !auto && !s.spent
      ? "Arraste ou use WASD • Sino com F, X ou toque"
      : rest
        ? "Continue se movendo!"
        : auto && frame < 90
          ? "Herdeiro da Sexta Badalada"
          : "";
}
function loop(t) {
  input.poll(t);
  acc += Math.min(0.1, (t - prev) / 1000) * (slow ? 0.5 : 1);
  prev = t;
  while (acc >= 1 / 60) {
    step();
    acc -= 1 / 60;
  }
  render();
  requestAnimationFrame(loop);
}
async function main() {
  await Promise.all([
    hero.decode(),
    mobs.decode(),
    tralhaReady(),
    fxSheet.decode(),
    document.fonts.ready,
  ]);
  input = new Input(fresh(), $("app"), () => !paused && !auto, action);
  v = new View();
  size();
  start(true);
  $("go").onclick = () =>
    auto || r.hp <= 0 || (!r.requiem.cast && r.requiem.spent)
      ? start(false)
      : action("tralha");
  $("demo").onclick = () => start(true);
  $("restart").onclick = () => start(auto);
  $("next").onclick = () => {
    if (paused) {
      paused = false;
      step();
      paused = true;
      render();
    }
  };
  $("pause").onclick = () => action("pause");
  $("slow").onclick = () => {
    $("slow").textContent = (slow = !slow) ? "½×" : "1×";
  };
  $("skin").onclick = () => {
    alt = !alt;
    r.save.suits[6] = +alt;
    $("skin").textContent = "Traje · " + (alt ? "Eclipse" : "Herdeiro");
  };
  $("audio").onclick = () => {
    aud = !aud;
    unlockAudio();
    volume(0, aud ? 0.85 : 0);
    $("audio").textContent = aud ? "Som · on" : "Som · off";
  };
  window.onresize = size;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !capture) paused = true;
  });
  if (capture)
    Object.assign(window, {
      start,
      render,
      tick(n) {
        for (let i = 0; i < n; i++) step();
        render();
      },
      getState: () => [
        frame,
        r.time,
        r.hp,
        r.requiem.toll,
        r.requiem.cleared,
        r.mode,
      ],
      getLog: () => log,
      canvas,
    });
  else requestAnimationFrame(loop);
  window.ready = true;
}
main();
