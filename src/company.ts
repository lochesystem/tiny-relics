import { heroes, available } from "./heroes";
import { sheet } from "./heroArt";
import { hero } from "./draw";
import type { Save } from "./data";
const portrait = (id: number, alt: boolean) =>
  `<canvas aria-hidden="true" data-portrait="${id}" data-alt="${+alt}" width="24" height="32"></canvas>`;
export function portraits(root: HTMLElement, t: number) {
  root.querySelectorAll<HTMLCanvasElement>("[data-portrait]").forEach((c) => {
    const i = Number(c.dataset.portrait),
      alt = c.dataset.alt === "1";
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, 24, 32);
    g.drawImage(
      i || alt ? sheet(i, alt) : hero,
      24 * (Math.floor(t * 5) % 8),
      96,
      24,
      32,
      0,
      0,
      24,
      32,
    );
  });
}
export function heroBar(s: Save) {
  return `<button class="heroBar" data-a="party">${portrait(s.hero, !!s.suits[s.hero])}<span>${heroes[s.hero][0]}<small>Trocar ›</small></span></button>`;
}
export function hall(
  s: Save,
  test: boolean,
  id: number,
  alt: boolean,
  details: boolean,
) {
  const [name, talent, hint, req, ...goals] = heroes[id],
    bits = s.seals[id],
    open = available(s, id, test);
  const n = [1, 2, 4].filter((b) => bits & b).length;
  const first = goals.findIndex((_, j) => j < 3 && !(bits & (1 << j)));
  const tile = heroes
    .slice(0, available(s, 6, test) ? 7 : 6)
    .map(([name], i) => {
      const ok = available(s, i, test);
      return `<button class="recruit ${i === 6 ? "hiddenHero" : ""} ${i === id ? "viewing" : ""} ${ok ? "" : "closed"}" data-a="recruit${i}" aria-pressed="${i === id}">${portrait(i, !!s.suits[i])}<span>${name}</span>${s.hero === i ? "<b>✓</b>" : !ok ? '<i aria-label="Bloqueado"></i>' : ""}</button>`;
    })
    .join("");
  const stamps = [1, 2, 4]
    .map(
      (bit, i) =>
        `<li class="${bits & bit ? "done" : ""}"><b>${bits & bit ? "✓" : ["I", "II", "III"][i]}</b><span>${goals[i]}<small>${["Insígnia", "Brilho do herói", goals[3]][i]}</small></span></li>`,
    )
    .join("");
  return `<section class="folio hall"><header><h2>Heróis da Fogueira</h2></header>
 <div class="folioBody company"><div class="recruits">${tile}${!test && !s.soulWins && s.sinos === 31 ? '<small class="whisper">Um sino chama além da Morte.</small>' : ""}</div>
 <div class="heroCard"><div class="heroTitle">${portrait(id, alt)}<div><h2>${name}${bits & 1 ? '<em class="heroBadge" aria-label="Insígnia de maestria"></em>' : ""}</h2><b>${talent}</b></div></div>
 ${details ? `<ol>${stamps}</ol>` : `<p>${hint}${id === 0 ? "<br><b>A Última Tralha</b> · Nv. 5 · Elimina ao redor e afasta os demais." : id === 1 ? "<br><b>Portão da Aurora</b> · Nv. 5 · Elimina à frente e afasta ao redor." : id === 2 ? "<br><b>Eclipse Arcano</b> · Nv. 5 · O olho elimina ao redor e a onda afasta os demais." : id === 3 ? "<br><b>Rasante de Outono</b> · Nv. 5 · O açor limpa o caminho e o pouso afasta a horda." : id === 4 ? "<br><b>Colo de Gigante</b> · Nv. 5 · Limpe o cerco e guie o slime por 5 s." : id === 5 ? "<br><b>Pacto Incandescente</b> · Nv. 5 · Grite e lance punhos de fogo por 6 s." : ""}</p>`}
 ${open ? `<button class="goals" data-a="goals"><b>${details ? "Voltar ao talento" : "Maestria · " + n + "/3"} ›</b>${details ? "" : "<span>" + (first < 0 ? "Todos os selos conquistados" : goals[first]) + "</span>"}</button>` : `<p class="requirement">Para liberar<br><strong>${req}</strong></p>`}
 ${bits & 4 ? `<button class="goals" data-a="outfit">Traje · ${alt ? goals[3] : "Original"} ⇄</button>` : ""}</div></div>
 <div class="partyFoot"><button class="btn" data-a="back">Voltar</button><button class="btn" data-a="tryHero">Experimente</button>${open ? `<button class="btn gold" data-a="acceptHero">${s.hero === id ? "Confirmar" : "Escolher"}</button>` : ""}</div></section>`;
}
