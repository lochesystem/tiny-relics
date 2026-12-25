import type { Run, Point } from "./run.ts";
import { weapons } from "./data.ts";
import { discover } from "./progression.ts";
export const curses = [
  [
    "Coração Oco",
    "Drene 18% do dano direto, até 8% dos PV por segundo.",
    "Restam 45% dos PV máximos. Sem outras curas.",
  ],
  [
    "Sol de Vidro",
    "Dano direto triplo. Ignore a guarda comum.",
    "Cada golpe tira pelo menos 50% dos PV máximos.",
  ],
  [
    "Dívida de Tempo",
    "Recarga 4× mais rápida por 5 segundos.",
    "Depois, 3 s de silêncio. Só sua defesa funciona.",
  ],
  [
    "Coroa dos Afogados",
    "Duas sombras repetem a arma principal com poder integral.",
    "Apenas dois espaços de arma nesta tentativa.",
  ],
  [
    "Última Moeda",
    "A cada 10 moedas novas, +25% de dano e +5% de rapidez. Até 10 vezes.",
    "Um golpe apaga os bônus e todas as moedas desta tentativa.",
  ],
  [
    "Maré de Dentro",
    "Guarda circular infinita. Devolva balas com dano triplo.",
    "Contato e áreas causam dano triplo. Lasers atravessam.",
  ],
  [
    "Pavio Curto",
    "Críticos garantidos de 350% em ataques diretos.",
    "Gaste 1% dos PV máximos por ataque, até 5% por segundo. A 1 PV, perca o bônus até recuperar 10%.",
  ],
  [
    "O Preço do Amanhã",
    "Evolua suas duas armas agora, direto para o nível 8.",
    "Só essas duas armas. Sem fusões até o fim da partida.",
  ],
];
export class Pacts {
  id = -1;
  start = 0;
  private initialCoins = 0;
  private tier = 0;
  private next = 210;
  private drainLog: { t: number; n: number }[] = [];
  private costs: number[] = [];
  private warned = false;
  resting = false;
  merchant?: Point;
  choices: number[] = [];
  get limit() {
    return this.id === 3 || this.id === 7 ? 2 : 4;
  }
  cycle(r: Run) {
    return (r.time - this.start) % 8;
  }
  silent(r: Run) {
    return this.id === 2 && this.cycle(r) >= 5;
  }
  get bonus() {
    return this.tier;
  }
  drained = 0;
  preview(r: Run, i: number) {
    const names = r.build.slots.map((s) => weapons[s.id].name);
    return [
      r.max + " → " + Math.ceil(0.45 * r.max) + " PV",
      "Mínimo de " + Math.ceil(r.max / 2) + " PV por golpe",
      "Ciclo de 8 s",
      "Sombras de " + names[0],
      r.coins + " moedas em risco",
      "O escudo não cobre lasers",
      Math.round(r.max * 0.05) + " PV/s no máximo",
      names.join(" + "),
    ][i];
  }
  legal(r: Run, i: number) {
    const b = r.build;
    if (i === 0) return !b.blessings.some((n) => n === 2 || n === 10);
    if (i === 3) return b.slots.length <= 2 && !b.blessings.includes(6);
    if (i === 7)
      return (
        b.slots.length === 2 && b.slots.every((s) => !s.evolved && s.fusion < 0)
      );
    return i >= 0 && i < curses.length;
  }
  seal(r: Run, i: number) {
    if (this.id !== -1 || !this.choices.includes(i) || !this.legal(r, i))
      return;
    this.id = i;
    r.effect(r.p, "oath", "#ffbde8", 0.8, 46, 0, "", i);
    this.start = r.time;
    this.initialCoins = r.coins;
    this.merchant = undefined;
    if (i === 0) {
      r.max = Math.ceil(r.max * 0.45);
      r.hp = Math.min(r.hp, r.max);
    }
    if (i === 7)
      for (const s of r.build.slots) {
        s.level = 8;
        s.evolved = true;
        discover(r.save, "evolution", s.id);
      }
    discover(r.save, "curse", i);
    r.sound("reap");
    r.say(curses[i][0] + " • Pacto selado");
  }
  decline() {
    this.merchant = undefined;
  }
  step(r: Run) {
    const previous = this.tier;
    if (this.id === 4)
      this.tier = Math.min(
        10,
        Math.floor(Math.max(0, r.coins - this.initialCoins) / 10),
      );
    if (previous < this.tier)
      r.effect(r.p, "oath", "#ffd067", 0.52, 34, 0, "", 4);
    if (this.id === 6 && r.hp >= r.max * 0.1) this.resting = false;
    if (this.id === 2) {
      const warn = this.cycle(r) >= 4;
      if (warn && !this.warned) {
        r.sound("select");
        r.effect(r.p, "oath", "#68ebff", 0.86, 35, 0, "", 2);
      }
      this.warned = warn;
    }
    if (
      this.id >= 0 ||
      r.reaper ||
      !(r.infinite || r.dunes || (r.save.duneWins && r.save.market))
    )
      return;
    if (r.infinite && this.next !== r.infinite.cycle + 390)
      this.next = r.infinite.cycle + 210;
    if (
      r.time >= this.next &&
      this.next <= (r.infinite?.cycle ?? 0) + (r.infinite ? 210 : 390)
    ) {
      const date = this.next;
      this.next += 180;
      if (r.time >= date + 45) return;
      const loc = { x: r.p.x + (r.p.x < 540 ? 53 : -53), y: r.p.y + 25, r: 10 };
      r.solid(loc);
      this.merchant = loc;
      const options = curses
        .map((_, i) => i)
        .filter(
          (i) => this.legal(r, i) && (r.infinite || !this.choices.includes(i)),
        );
      this.choices = [];
      if (!options.length) {
        this.merchant = undefined;
        return;
      }
      while (options.length && this.choices.length < 2)
        this.choices.push(
          options.splice(Math.floor(Math.random() * options.length), 1)[0],
        );
      r.say("Mercado Submerso • Aproxime-se da concha");
      r.sound("chest");
    }
    if (this.merchant && r.time >= this.next - 135) this.decline();
  }
  nearby(r: Run) {
    return (
      !!this.merchant &&
      Math.hypot(this.merchant.x - r.p.x, this.merchant.y - r.p.y) < 36
    );
  }
  lose(r: Run) {
    if (this.id === 4) {
      r.coins = 0;
      this.initialCoins = this.tier = 0;
    }
  }
  pay(r: Run) {
    if (this.id !== 6 || this.resting) return;
    this.costs = this.costs.filter((t) => t > r.time - 1);
    if (this.costs.length < 5) {
      this.costs.push(r.time);
      r.hp = Math.max(1, r.hp - 0.01 * r.max);
      if (r.hp <= 1) {
        this.resting = true;
        r.effect(r.p, "oath", "#fd5272", 0.55, 36, 0, "", 6);
      }
    }
  }
  drain(r: Run, n: number) {
    if ((r.reaper && !r.ritual?.duel) || r.hp >= r.max || n <= 0) return;
    this.drainLog = this.drainLog.filter((d) => d.t > r.time - 1);
    const hollow = this.id === 0;
    const cap =
      r.max * (hollow ? 0.08 : 0.03) -
      this.drainLog.reduce((v, d) => v + d.n, 0);
    const amt = Math.min(r.max - r.hp, cap, n * (hollow ? 0.18 : 0.06));
    if (amt > 1e-7) {
      if (!this.drainLog.length) {
        r.sound("drain");
        r.effect(r.p, "oath", "#ff6296", 0.46, 27, 0, "", 0);
      }
      r.hp += amt;
      this.drained += amt;
      this.drainLog.push({ t: r.time, n: amt });
    }
  }
}
