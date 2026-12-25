export const weapons = [
  {
    name: "Espadinha de Carvalho",
    desc: "Corta em arco e empurra grupos próximos.",
    unlock: "Disponível desde o início",
    power: 7,
    delay: 0.85,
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
    power: 22,
    delay: 2.1,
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
  {
    name: "Colmeia de Bolso",
    desc: "Abelhas buscam alvos e voltam para você.",
    unlock: "Derrote 200 inimigos no total",
    power: 11,
    delay: 1.7,
    range: 110,
    color: "#ffda65",
    special: "Abelha extra",
  },
  {
    name: "Cogumelo Sonolento",
    desc: "Planta cogumelos que liberam esporos venenosos.",
    unlock: "Sobreviva por 5 minutos",
    power: 12,
    delay: 2.4,
    range: 48,
    color: "#dba1fc",
    special: "Jardim maior",
  },
  {
    name: "Floco Encantado",
    desc: "Emite ondas de frio que congelam os inimigos.",
    unlock: "Vença 3 elites no total",
    power: 12,
    delay: 2.6,
    range: 85,
    color: "#adf7ff",
    special: "Onda maior",
  },
  {
    name: "Bumerangue de Biscoito",
    desc: "Atinge inimigos na ida e na volta.",
    unlock: "Derrote 12 inimigos no total",
    power: 18,
    delay: 1.5,
    range: 105,
    color: "#ffad67",
    special: "Biscoito extra",
  },
  {
    name: "Girassol Mágico",
    desc: "Dispara sementes em várias direções.",
    unlock: "Derrote 500 inimigos no total",
    power: 10,
    delay: 1.9,
    range: 118,
    color: "#fcde75",
    special: "Sementes extras",
  },
  {
    name: "Bolhas de Slime",
    desc: "Bolhas flutuantes explodem ao tocar inimigos.",
    unlock: "Vença o Cervo do Eclipse",
    power: 15,
    delay: 1.7,
    range: 93,
    color: "#73efdc",
    special: "Bolha extra",
  },
  {
    name: "Dente de Rubi",
    desc: "Morde um inimigo e recupera 6% do dano causado.",
    unlock: "Vença um elite das Dunas",
    power: 13,
    delay: 0.83,
    range: 90,
    color: "#ff758d",
    special: "Mordida em cadeia",
  },
  {
    name: "Escudo de Nácar",
    desc: "Golpeia de perto e reflete projéteis que chegam pela frente.",
    unlock: "Entre nas Dunas de Vidro",
    power: 13,
    delay: 1.05,
    range: 52,
    color: "#68efde",
    special: "Guarda reforçada",
  },
  {
    name: "Prisma de Bolso",
    desc: "Mira em grupos e dispara um laser de três pulsos.",
    unlock: "Vença o Cervo do Eclipse",
    power: 7,
    delay: 1.45,
    range: 170,
    color: "#9dfaff",
    special: "Feixe ampliado",
  },
  {
    name: "Ampulheta de Maré",
    desc: "Retarda criaturas e repete parte do dano na zona.",
    unlock: "Vença os três elites diferentes das Dunas",
    power: 16,
    delay: 1.85,
    range: 138,
    color: "#ffd279",
    special: "Onda ampliada",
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
    v: 2,
    seen: ["slime:0"],
    kills: 0,
    best: 0,
    lv: 1,
    elites: 0,
    wins: 0,
    forestWins: 0,
    duneWins: 0,
    duneElites: 0,
    visitedDunes: false,
    market: false,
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
    s.kills >= 200,
    s.best >= 300,
    s.elites >= 3,
    s.kills >= 12,
    s.kills >= 500,
    s.forestWins > 0,
    s.duneElites > 0,
    s.visitedDunes,
    s.forestWins > 0,
    s.duneElites === 7,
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
  { name: "Dunas de Vidro", boss: "Nauro, o Último Faroleiro", hp: 2850 },
];
export const duneMobs = [
  [7, 24, 6, 6],
  [12, 20, 8, 8],
  [9, 20, 7, 7],
  [14, 17, 7, 8],
  [19, 21, 10, 7],
  [23, 16, 10, 8],
  [23, 22, 12, 9],
  [30, 17, 10, 9],
  [2850, 24, 18, 22],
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
