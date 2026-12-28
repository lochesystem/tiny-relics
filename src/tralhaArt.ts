import { bellIcon } from "./requiemArt.ts";
import { wolfIcon, prepareFera } from "./feraArt.ts";
import { duration as wolfDuration } from "./fera.ts";
import { hugIcon, prepareColo } from "./coloArt.ts";
import { duration as hugDuration } from "./colo.ts";
import { hawkIcon, prepareHawk } from "./rasanteArt.ts";
import { duration as swoopDuration } from "./rasante.ts";
import { prepareEclipse, eyeIcon } from "./eclipseArt.ts";
import { duration } from "./eclipse.ts";
import { forceReady } from "./forceArt.ts";
import { seal, prepareGate } from "./auroraArt.ts";
import chips from "./tralha-flecks.png?inline";
import back from "./tralha-back.png?inline";
import front from "./tralha-front.png?inline";
import icon from "./tralha-icon.png?inline";
import type { Run } from "./run.ts";
import type { Input } from "./input.ts";
const load = (src: string) => {
  const img = new Image();
  img.src = src;
  return img;
};
export const sparks = load(chips),
  plates = load(back),
  glove = load(front),
  emblem = load(icon);
export async function tralhaReady() {
  await Promise.all([
    prepareGate(),
    forceReady(),
    prepareEclipse(),
    prepareHawk(),
    prepareColo(),
    prepareFera(),
    sparks.decode(),
    plates.decode(),
    glove.decode(),
    emblem.decode(),
  ]);
  // Do the single palette pass before input can trigger a rescue.
  costume(plates);
}
export const recoil = [1, 2, 3, 2, 1, 0, 0, -1, 0, 1, 0, 0];
const dyed = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
function costume(image: HTMLImageElement) {
  let copy = dyed.get(image);
  if (copy) return copy;
  copy = document.createElement("canvas");
  copy.width = image.width;
  copy.height = image.height;
  const g = copy.getContext("2d")!;
  g.drawImage(image, 0, 0);
  const b = g.getImageData(0, 0, image.width, image.height),
    d = b.data;
  for (let j = 0; j < d.length; j += 4) {
    const c = (d[j] << 16) + (d[j + 1] << 8) + d[j + 2];
    const out =
      c === 0xaa2542
        ? 0x145d83
        : c === 0xfa4840
          ? 0x1cc5bc
          : c === 0xff9161
            ? 0x92ffe9
            : 0;
    if (out) {
      d[j] = out >> 16;
      d[j + 1] = (out >> 8) & 255;
      d[j + 2] = out & 255;
    }
  }
  g.putImageData(b, 0, 0);
  dyed.set(image, copy);
  return copy;
}
export function layer(g: CanvasRenderingContext2D, r: Run, top: boolean) {
  const c = r.tralha.cast;
  if (!c) return;
  const i = r.tralha.frame(r.time);
  if (i < 0 || i >= 12 || !plates.naturalWidth || !glove.naturalWidth) return;
  g.save();
  if (top) {
    if (r.save.particles && sparks.naturalWidth)
      g.drawImage(
        sparks,
        (i % 4) * 192,
        Math.floor(i / 4) * 192,
        192,
        192,
        -96,
        -96,
        192,
        192,
      );
    g.scale(r.face, 1);
  } else if (i < 2 || i >= 9) g.scale(r.face, 1);
  else if (c.origin) {
    // Strike anchored at the feet. Ease the carpentry back into the moving pack.
    const d = Math.min(1, Math.max(0, (r.time - c.start - 0.17) / 0.26)),
      w = 1 - d * d * (3 - 2 * d);
    g.translate(
      Math.round((c.origin.x - r.p.x) * w),
      Math.round((c.origin.y - r.p.y) * w),
    );
  }
  const sheet = top ? glove : plates;
  g.drawImage(
    !top && r.save.suits[0] ? costume(sheet) : sheet,
    (i % 4) * 192,
    Math.floor(i / 4) * 192,
    192,
    192,
    -96,
    -96,
    192,
    192,
  );
  g.restore();
}
export function mountTralha(hud: HTMLElement, act: () => void) {
  const el = document.createElement("button");
  el.type = "button";
  el.id = "tralha";
  el.innerHTML =
    '<img alt=""><span><b></b><b></b></span><small></small><strong></strong>';
  el.querySelector("img")!.src = icon;
  el.setAttribute("aria-label", "A Última Tralha");
  el.onpointerdown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    act();
  };
  el.onclick = (e) => {
    e.stopPropagation();
    if (e.detail === 0) act();
  };
  hud.append(el);
}
export function updateTralha(r: Run, input: Input) {
  const el = document.getElementById("tralha");
  if (!el) return;
  const heir = r.talent.id === 6,
    cursed = r.talent.id === 5,
    tamer = r.talent.id === 4,
    hunter = r.talent.id === 3,
    mage = r.talent.id === 2,
    knight = r.talent.id === 1;
  const s = r.special,
    locked = s.locked(
      r,
      heir
        ? s.cast
          ? 0
          : 30
        : cursed
          ? wolfDuration
          : tamer
            ? hugDuration
            : hunter
              ? swoopDuration
              : mage
                ? duration
                : knight
                  ? 0.96
                  : 0.94,
    ),
    wait = Math.max(0, Math.ceil(s.readyAt - r.time)),
    left = s.charges;
  const side =
    !!input.touch &&
    input.touch.x <
      input.app.getBoundingClientRect().left + input.app.clientWidth / 2;
  if (input.touch) el.classList.toggle("leftHand", !side);
  else if (input.last !== "touch") el.classList.remove("leftHand");
  const limit = Math.ceil(Math.max(0, s.secondAt - r.time));
  const next = !s.granted
    ? "Nv. 5"
    : s.granted === 1
      ? "Nv. 18 ou " +
        Math.floor(limit / 60) +
        ":" +
        String(limit % 60).padStart(2, "0")
      : "";
  const label =
    heir && r.requiem.cast
      ? 6 - r.requiem.toll + " / 6"
      : heir && r.requiem.exhausted(r.time)
        ? Math.ceil(r.requiem.until - r.time) + "s"
        : cursed && s.cast
          ? !r.fera.cast?.origin
            ? "Grito"
            : r.fera.remaining(r.time) > 0
              ? (Math.ceil(r.fera.remaining(r.time) * 10) / 10)
                  .toFixed(1)
                  .replace(".", ",") + " s"
              : "Retorno"
          : tamer && s.cast
            ? r.colo.remaining(r.time) > 0
              ? Math.ceil(r.colo.remaining(r.time) * 10) / 10 + "s"
              : "Pouso"
            : locked
              ? "Chefe"
              : s.cast
                ? "Em uso"
                : !left
                  ? s.granted === 1
                    ? "Próxima"
                    : next || s.refillLabel(r) || "Esgotado"
                  : wait
                    ? wait + "s"
                    : input.last === "pad"
                      ? input.specialButton === 2
                        ? "X"
                        : "B" + input.specialButton
                      : input.last === "keyboard"
                        ? "F"
                        : "Toque";
  const key = [
    r.talent.id,
    label,
    left,
    locked,
    next,
    wait,
    !!r.infinite && s.spent >= 2,
  ].join("|");
  if (el.dataset.state === key) return;
  el.dataset.state = key;
  if (el.dataset.hero !== String(r.talent.id)) {
    el.dataset.hero = String(r.talent.id);
    el.querySelector("img")!.src = heir
      ? bellIcon()
      : cursed
        ? wolfIcon
        : tamer
          ? hugIcon
          : hunter
            ? hawkIcon
            : mage
              ? eyeIcon.src
              : knight
                ? seal.src
                : icon;
  }
  el.classList.toggle("blocked", locked);
  el.classList.toggle("ready", !locked && left > 0 && !wait);
  el.querySelectorAll("b").forEach((b, i) => {
    b.style.display = i && r.infinite && s.spent >= 2 ? "none" : "";
    b.classList.toggle("filled", i < left);
  });
  el.querySelector("small")!.textContent = label;
  el.querySelector("strong")!.textContent =
    !locked && s.granted === 1 ? next : "";
  el.setAttribute(
    "aria-label",
    (heir
      ? "Réquiem da Morte · "
      : cursed
        ? "Pacto Incandescente · "
        : tamer
          ? "Colo de Gigante · "
          : hunter
            ? "Rasante de Outono · "
            : mage
              ? "Eclipse Arcano · "
              : knight
                ? "Portão da Aurora · "
                : "A Última Tralha · ") +
      left +
      (s.spent >= 2 && r.infinite ? " de 1 · " : " de 2 · ") +
      label,
  );
}
