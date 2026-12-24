export const weapons = [
  {
    name: "Espadinha de Carvalho",
    desc: "Corta em arco e empurra grupos próximos.",
    unlock: "Disponível desde o início",
    power: 19,
    delay: 0.58,
    range: 63,
    color: "#ffda89",
    special: "Arco maior",
  },
  {
    name: "Cajado de Estrelas",
    desc: "Estrelas teleguiadas perseguem seus alvos.",
    unlock: "Derrote 100 inimigos no total",
    power: 14,
    delay: 0.96,
    range: 100,
    color: "#79ceff",
    special: "Estrela extra",
  },
  {
    name: "Arco do Bosque",
    desc: "Flechas perfurantes atravessam a horda.",
    unlock: "Sobreviva por 3 minutos",
    power: 13,
    delay: 0.8,
    range: 112,
    color: "#b5ed91",
    special: "Perfuração",
  },
  {
    name: "Grimório Lunar",
    desc: "Luas giram ao redor de você e atingem em contato.",
    unlock: "Alcance o nível 10",
    power: 21,
    delay: 0.32,
    range: 38,
    color: "#c79bff",
    special: "Lua extra",
  },
  {
    name: "Martelo de Mel",
    desc: "Esmaga o chão e atordoa inimigos em volta.",
    unlock: "Vença um inimigo de elite",
    power: 44,
    delay: 1.38,
    range: 69,
    color: "#ffb842",
    special: "Atordoamento",
  },
  {
    name: "Lanterna das Almas",
    desc: "Fantasminhas perseguem, atacam e voltam.",
    unlock: "Vença o Guardião da Brasa",
    power: 25,
    delay: 1.3,
    range: 94,
    color: "#78ffcf",
    special: "Alma extra",
  },
];
export const monsters = [
  [11, 18, 7, 7],
  [8, 38, 6, 6],
  [19, 24, 10, 7],
  [15, 20, 9, 7],
  [13, 27, 8, 7],
  [23, 18, 11, 8],
  [28, 14, 12, 8],
  [46, 17, 15, 9],
  [1500, 20, 20, 17],
];
export const tiers = ["Comum", "Incomum", "Raro", "Épico", "Lendário"];
export const colors = ["#e2d8e2", "#91ecae", "#8acfff", "#d6a0ff", "#ffcd68"];
export const stats = [
  "Força",
  "Agilidade",
  "Coração",
  "Ímã",
  "Passos",
  "Sorte",
  "Armadura",
  "Vitalidade",
  "Foco",
  "Geada",
  "Faísca",
  "Brasa",
  "Impacto",
  "Maestria",
];
export const labels = [
  "de dano",
  "de velocidade de ataque",
  "de vida e cura",
  "de coleta",
  "de movimento",
  "de chance crítica",
  "de defesa",
  "de cura a cada 5 s",
  "de alcance",
  "de chance de congelar",
  "de chance de raio em cadeia",
  "de chance de incendiar",
  "de repulsão",
  "",
];
export const units = [22, 15, 18, 20, 8, 7, 2, 1, 12, 12, 15, 18, 25, 1];
export function fresh() {
  return {
    v: 1,
    kills: 0,
    best: 0,
    lv: 1,
    elites: 0,
    wins: 0,
    forestWins: 0,
    runs: 0,
    coins: 0,
    perks: [0, 0, 0],
    music: 0.36,
    effects: 0.48,
    dead: 0.18,
    particles: true,
    shake: true,
    text: true,
    buttons: [0, 1, 9, 4, 5],
  };
}
export type Save = ReturnType<typeof fresh>;
export function unlocked(s: Save) {
  return [
    true,
    s.kills >= 100,
    s.best >= 180,
    s.lv >= 10,
    s.elites > 0,
    s.wins > 0,
  ];
}
export const clock = (t: number) =>
  Math.floor(t / 60)
    .toString()
    .padStart(2, "0") +
  ":" +
  Math.floor(t % 60)
    .toString()
    .padStart(2, "0");

// Compare against the previous time-scaled health at the instant of spawning.
export function monsterHealth(
  hp: number,
  time: number,
  level: number,
  elite: boolean,
) {
  const previous = Math.ceil(hp * (1 + time / 220) * (elite ? 6 : 1));
  const scaled =
    2 * previous +
    Math.round((previous * Math.min(20, Math.max(0, level - 1))) / 20);
  return Math.round(scaled * 1.15);
}

export const realms = [
  { name: "Ruínas da Brasa", boss: "Guardião da Brasa", hp: 2150 },
  { name: "Floresta da Lua", boss: "Cervo do Eclipse", hp: 2450 },
];
export const forestMobs = [
  [10, 21, 7, 7], // Broto saltador
  [7, 34, 6, 6], // Mariposa
  [17, 27, 9, 7], // Raposa de espinhos
  [14, 21, 9, 7], // Coruja
  [14, 25, 9, 7], // Fogo-fátuo
  [20, 18, 11, 8], // Flor venenosa
  [26, 16, 12, 8], // Ent
  [42, 20, 15, 9], // Javali
  [2450, 23, 20, 17],
];
