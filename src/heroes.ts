import type { Enemy, Run, Shot, Point } from "./run.ts";
import type { Save } from "./data.ts";
export const heroes = [
  [
    "Aventureiro",
    "Improviso",
    "Troque só uma carta ao subir de nível, uma vez por partida.",
    "Livre",
    "Escolha a carta de Improviso",
    "Evolua e faça uma fusão na mesma partida",
    "Vença com uma arma evoluída",
    "Peregrino",
  ],
  [
    "Cavaleiro",
    "Guarda de retorno",
    "Vire-se para um tiro comum e devolva-o. A guarda recarrega em 6 s.",
    "Derrote uma elite",
    "Devolva um tiro com o escudo",
    "Acerte 5 tiros devolvidos na mesma partida",
    "Vença um chefe após 3 defesas na partida",
    "Sentinela solar",
  ],
  [
    "Feiticeira",
    "Selo arcano",
    "A cada 3 ataques, fique na runa por 0,8 s para adiantar as recargas.",
    "Chegue ao nível 10",
    "Complete um selo",
    "Complete 6 selos na mesma partida",
    "Complete um selo na luta e vença o chefe",
    "Oráculo lunar",
  ],
  [
    "Caçadora",
    "Passo de vento",
    "Corra para carregar uma flecha extra e ganhar velocidade ao disparar.",
    "Derrote 100 inimigos",
    "Acerte uma flecha de vento",
    "Acerte 12 flechas na mesma partida",
    "Acerte 3 flechas de vento no chefe e vença",
    "Asa de outono",
  ],
  [
    "Domador",
    "Vem comigo!",
    "Deixe o slime pegar 5 cristais. Volte até ele para atacar em dupla.",
    "Vença o Cervo do Eclipse",
    "Acerte um salto do slime",
    "Faça 5 saltos e transforme o slime na mesma partida",
    "Vença um chefe com o slime transformado",
    "Mel silvestre",
  ],
  [
    "Amaldiçoado",
    "Pacto rubro",
    "Vida máxima −15%. Abaixo de meia vida, ganhe 18% de dano e roube vida até a metade.",
    "Vença Nauro",
    "Cure-se com o pacto",
    "Recupere 25% da vida pelo pacto na mesma partida",
    "Ative o pacto na luta e vença o chefe",
    "Lua de sangue",
  ],
  [
    "Herdeiro",
    "Eco da sexta badalada",
    "A cada 8 s, ataque e deixe uma sombra. Ela corta no mesmo lugar após 0,65 s.",
    "Vença o Ceifador",
    "Acerte um eco",
    "Acerte 8 ecos na mesma partida",
    "Acerte 2 ecos no chefe e vença",
    "Eclipse",
  ],
];
export function available(s: Save, i: number, test = false) {
  return (
    !!heroes[i] &&
    (test ||
      [
        true,
        s.elites > 0,
        s.lv >= 10,
        s.kills >= 100,
        s.forestWins > 0,
        s.duneWins > 0,
        s.soulWins > 0,
      ][i])
  );
}
export function normalize(s: Save, test = false) {
  if (!Number.isInteger(s.hero) || !available(s, s.hero, test)) s.hero = 0;
  const bits = (a: number[], max: number) =>
    heroes.map((_, i) =>
      Number.isInteger(a?.[i]) && a[i] >= 0 && a[i] <= max ? a[i] : 0,
    );
  s.seals = bits(s.seals, 7);
  s.suits = bits(s.suits, 1).map((v, i) => (s.seals[i] & 4 ? v : 0));
}
type Volley = {
  from: Point;
  to: Enemy;
  start: number;
  duration: number;
  hit: boolean;
  power: number;
};
export class Talent {
  id: number;
  earned = 0;
  dx = 0;
  dy = 1;
  ready = 0;
  flash = -1;
  impacts: (Point & { at: number })[] = [];
  impact(r: Run, p: Point) {
    if (this.impacts.length >= 4) this.impacts.shift();
    this.impacts.push({ x: p.x, y: p.y - 7, at: r.time });
  }
  defenses = 0;
  hits = 0;
  count = 0;
  bossHits = 0;
  charge = 0;
  speedUntil = 0;
  seal?: Point & { until: number; progress: number };
  echo?: Point & { angle: number; at: number; power: number; hit: boolean };
  jump?: Point;
  volleys: Volley[] = [];
  healed = 0;
  drains: { at: number; n: number }[] = [];
  swapped = false;
  changed?: Run["offers"][number];
  evo = false;
  fusion = false;
  constructor(s: Save) {
    this.id = heroes[s.hero] ? s.hero : 0;
  }
  progress(r: Run) {
    const bits = r.save.seals[this.id],
      i = [1, 2, 4].findIndex((b) => !(bits & b));
    if (i < 0) return "Todos os selos conquistados";
    const values = [
      ["", Number(this.evo) + Number(this.fusion) + " / 2", ""],
      ["", this.hits + " / 5", Math.min(3, this.defenses) + " / 3 defesas"],
      ["", this.count + " / 6", this.bossHits ? "Selo completo" : ""],
      ["", this.hits + " / 12", Math.min(3, this.bossHits) + " / 3"],
      [
        "",
        Math.min(this.count, 5) + " / 5 saltos",
        r.build.slime ? "Slime transformado" : "",
      ],
      [
        "",
        Math.floor(this.healed * 100) + " / 25%",
        this.bossHits ? "Pacto ativo" : "",
      ],
      ["", this.hits + " / 8", Math.min(this.bossHits, 2) + " / 2"],
    ][this.id][i];
    return heroes[this.id][4 + i] + (values ? " · " + values : "");
  }
  award(r: Run, bit: number) {
    if (r.save.seals[this.id] & bit) return;
    r.save.seals[this.id] |= bit;
    this.earned |= bit;
    r.dirty = true;
  }
  swap(r: Run, index: number) {
    const original = r.offers;
    if (
      this.id !== 0 ||
      this.swapped ||
      r.mode !== "level" ||
      !original[index] ||
      original[0].kind === "blessing"
    )
      return false;
    r.build.roll(
      r,
      original.map((o) => o.idx),
    );
    const next = r.offers.find((o) => !original.some((a) => a.idx === o.idx));
    r.offers = original;
    if (!next) return false;
    original[index] = this.changed = next;
    return (this.swapped = true);
  }
  choice(r: Run, i: number) {
    if (this.id !== 0) return;
    const o = r.offers[i];
    if (!o) return;
    if (o === this.changed) this.award(r, 1);
    if (o.kind === "evolution") this.evo = true;
    if (o.kind === "fusion") this.fusion = true;
    if (this.evo && this.fusion) this.award(r, 2);
  }
  block(r: Run, from: Point, bullet?: Shot) {
    if (
      this.id !== 1 ||
      r.reaper ||
      r.mode !== "play" ||
      r.hp <= 0 ||
      r.time < this.ready ||
      bullet?.source?.k === 8
    )
      return false;
    const x = from.x - r.p.x,
      y = from.y - r.p.y;
    if (
      x * this.dx + y * this.dy <=
      Math.hypot(x, y) * Math.cos((50 * Math.PI) / 180)
    )
      return false;
    this.defenses++;
    this.ready = r.time + 6;
    this.flash = r.time;
    r.sound("reflect");
    if (bullet) {
      this.award(r, 1);
      const e = bullet.source;
      if (e && e.hp > 0) this.send(r, from, e, 1);
    }
    return true;
  }
  send(r: Run, p: Point, e: Enemy, m: number) {
    this.volleys.push({
      from: { x: p.x, y: p.y },
      to: e,
      start: r.time,
      duration:
        this.id === 4
          ? 0.24
          : Math.max(0.09, Math.hypot(e.x - p.x, e.y - p.y) / 245),
      hit: false,
      power: r.strike().power * m,
    });
  }
  trigger(r: Run, angle = 0) {
    if (r.time < this.ready) return;
    if (this.id === 6) {
      this.ready = r.time + 8;
      this.echo = {
        x: r.p.x,
        y: r.p.y,
        angle,
        at: r.time + 0.65,
        power: 0.35 * r.strike().power,
        hit: false,
      };
    }
    if (this.id === 2 && ++this.charge >= 3) {
      this.charge = 0;
      this.ready = r.time + 7;
      this.seal = { ...r.p, progress: 0, until: r.time + 2.5 };
    }
    if (this.id === 3 && this.charge >= 120) {
      const e = r.nearest(r.p, 300);
      if (!e) return;
      this.charge = 0;
      this.ready = r.time + 4;
      this.speedUntil = r.time + 1;
      this.send(r, r.p, e, 0.35);
    }
  }
  drain(r: Run, damage: number, origin: Point = r.p) {
    if (this.id !== 5 || r.hp <= 0 || r.hp >= r.max / 2 || r.pacts.id === 0)
      return;
    this.drains = this.drains.filter((d) => d.at > r.time - 1);
    const n = Math.min(
      damage * 0.02,
      r.max * 0.01 - this.drains.reduce((a, b) => a + b.n, 0),
      r.max / 2 - r.hp,
    );
    if (n < 0.00001) return;
    const before = r.hp;
    r.heal(n);
    const delta = r.hp - before;
    if (delta <= 0) return;
    this.drains.push({ at: r.time, n: delta });
    if (r.time - this.flash >= 0.16) this.impact(r, origin);
    this.healed += delta / r.max;
    this.flash = r.time;
    this.award(r, 1);
    if (this.healed >= 0.25 - 1e-8) this.award(r, 2);
  }
  win(r: Run) {
    if (
      [
        r.build.slots.some((s) => s.evolved),
        this.defenses >= 3,
        this.bossHits > 0,
        this.bossHits >= 3,
        !!r.build.slime,
        this.bossHits > 0,
        this.bossHits >= 2,
      ][this.id]
    )
      this.award(r, 4);
    this.bossHits = 0;
  }
  step(r: Run, dt: number) {
    const t = r.time;
    if (this.impacts.length)
      this.impacts = this.impacts.filter((e) => t - e.at < 0.44);
    if (this.id === 5 && r.hp < r.max / 2 && r.boss && !r.reaper)
      this.bossHits = 1;
    if (this.seal) {
      const s = this.seal;
      if (t >= s.until) this.seal = undefined;
      else {
        s.progress =
          Math.hypot(r.p.x - s.x, r.p.y - s.y) <= 17 ? s.progress + dt : 0;
        if (s.progress >= 0.8) {
          for (const slot of r.build.slots)
            if (slot.cooldown > 0)
              slot.cooldown = Math.max(
                0,
                slot.cooldown - 0.2 * r.strike(slot).delay,
              );
          this.seal = undefined;
          this.flash = t;
          this.award(r, 1);
          if (++this.count >= 6) this.award(r, 2);
          if (r.boss) this.bossHits++;
        }
      }
    }
    if (this.id === 4) {
      const d = Math.hypot(r.p.x - r.slime.x, r.p.y - r.slime.y);
      if (!r.colo?.cast && this.charge >= 5 && t >= this.ready && d < 28) {
        const e = r.nearest(r.slime, 150);
        if (e) {
          this.charge = 0;
          this.ready = t + 5;
          this.send(r, r.slime, e, 1.4);
          this.count++;
        }
      }
      if (this.count >= 5 && r.build.slime && !this.volleys.some((v) => !v.hit))
        this.award(r, 2);
    }
    if (this.echo) {
      const q = this.echo;
      if (!q.hit && t >= q.at) {
        q.hit = true;
        let touched = false;
        for (const e of r.enemies) {
          const dx = e.x - q.x,
            dy = e.y - q.y,
            d = Math.hypot(dx, dy);
          if (
            e.hp <= 0 ||
            d > 62 + e.r ||
            Math.cos(q.angle) * dx + Math.sin(q.angle) * dy < d * 0.35 ||
            !r.visible(e)
          )
            continue;
          const hp = e.hp;
          r.hit(e, 1, false, {
            ...r.strike(),
            k: 0,
            evo: false,
            fusion: -1,
            secondary: true,
            sourceId: 606,
            power: q.power,
          });
          if (e.hp < hp) {
            if (!touched) this.impact(r, e);
            touched = true;
          }
        }
        if (touched) {
          this.award(r, 1);
          if (++this.hits >= 8) this.award(r, 2);
        }
      }
      if (t > q.at + 0.3) this.echo = undefined;
    }
    if (!this.volleys.length) return;
    this.jump = undefined;
    this.volleys = this.volleys.filter((v) => {
      const a = (t - v.start) / v.duration;
      let e = v.to;
      if (this.id === 4 && a < 2) {
        const h = a < 1 ? a : 2 - a,
          p = a < 1 ? v.from : r.slime;
        this.jump = {
          x: p.x + (e.x - p.x) * h,
          y: p.y + (e.y - p.y) * h - 26 * Math.sin(Math.PI * h),
        };
      }
      if (a >= 1 && !v.hit) {
        v.hit = true;
        if (this.id === 4 && e.hp <= 0) {
          const nearby = r.nearest(e, 38);
          if (nearby) {
            v.to = nearby;
            e = nearby;
          }
        }
        if (e.hp > 0 && r.enemies.includes(e)) {
          const old = e.hp;
          r.hit(e, 1, false, {
            ...r.strike(),
            k: 0,
            evo: false,
            fusion: -1,
            secondary: true,
            sourceId: 600 + this.id,
            power: v.power,
          });
          if (e.hp < old) {
            this.impact(r, e);
            this.hits++;
            if (this.id === 1 && this.hits >= 5) this.award(r, 2);
            if (this.id === 3) {
              this.award(r, 1);
              if (this.hits >= 12) this.award(r, 2);
            }
            if (this.id === 4) this.award(r, 1);
          }
        }
      }
      return a < (this.id === 4 ? 2 : 1);
    });
  }
}
