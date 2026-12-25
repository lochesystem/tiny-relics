import { unlocked, type Save } from "./data.ts";
import { pairs, recipes, slimes } from "./catalog.ts";
import type { Run } from "./run.ts";
export type Kind =
  | "weapon"
  | "passive"
  | "evolution"
  | "fusion"
  | "blessing"
  | "element"
  | "coins"
  | "heal";
export type Offer = {
  kind: Kind;
  id: number;
  idx: number;
  tier: number;
  bonus: number;
};
export const slot = (id: number) => ({
  id,
  level: 1,
  evolved: false,
  fusion: -1,
  cooldown: 0,
});
export type Slot = ReturnType<typeof slot>;
export function discover(s: Save, kind: string, id: number) {
  const key = kind + ":" + id;
  if (!s.seen.includes(key)) s.seen.push(key);
}
const shuffle = <T>(a: T[]) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const token = (kind: Kind, id: number, tier = 1, bonus = 1): Offer => ({
  kind,
  id,
  tier,
  bonus,
  idx:
    100 *
      ([
        "weapon",
        "passive",
        "evolution",
        "fusion",
        "blessing",
        "element",
        "coins",
        "heal",
      ].indexOf(kind) +
        1) +
    id,
});
const attr = [0, 1, -1, -1, -1, -1, 7, 4, 5, 2, 3, 6],
  delta = [18, 14, 12, 12, 10, 15, 2, 7, 7, 16, 18, 1];
export class Build {
  slots: Slot[];
  passives = Array<number>(12).fill(0);
  blessings: number[] = [];
  consumed = new Set<number>();
  banned = new Set<number>();
  rerolls = 3;
  skips = 2;
  bans = 2;
  slime = 0;
  morphed = false;
  legendary = false;
  constructor(id: number) {
    this.slots = [slot(id)];
  }
  morph(r: Run) {
    if (this.morphed || r.time < 300) return;
    this.morphed = true;
    const has = (id: number) => +this.slots.some((s) => s.id === id);
    const p = this.passives;
    const scores = [
      0,
      r.stats[11] / 9 + 2 * has(10) + p[0],
      p[6] * 2 + p[9] + has(7),
      has(5) * 3 + has(3) + p[5],
      p[8] * 2 + p[10],
      has(8) * 3 + r.stats[9] / 9 + p[1],
    ];
    this.slime =
      r.stats[9] && r.stats[10] && r.stats[11]
        ? 6
        : scores.indexOf(Math.max(...scores)) ||
          [1, 5, 4, 3, 4, 3, 4, 2, 5, 4, 1, 2, 2, 5, 6, 3, 5, 5, 1, 4, 3, 3, 6][
            r.weapon
          ];
    discover(r.save, "slime", this.slime);
    r.say(slimes[this.slime][0] + " • " + slimes[this.slime][1]);
    r.sound("morph");
    r.effect(r.p, "burst", "#85ffe4", 0.8, 42);
  }
  get full() {
    return this.passives.filter(Boolean).length >= 4;
  }
  upgrades(legendary: boolean) {
    const pool: Offer[] = [];
    const ready = (id: number) =>
      this.slots.some(
        (s) => s.id === id && s.level === 8 && !s.evolved && s.fusion < 0,
      );
    if (legendary)
      pairs.forEach(([a, b], i) => {
        if (ready(a) && ready(b)) pool.push(token("fusion", i, 4));
      });
    this.slots.forEach((s) => {
      if (ready(s.id) && this.passives[recipes[s.id]])
        pool.push(token("evolution", s.id, 4));
    });
    return pool;
  }
  offer(r: Run, chest = false, legendary = false) {
    this.legendary = chest && (legendary || r.time >= 540);
    r.mode = chest ? "chest" : "level";
    r.sound(this.legendary ? "legend" : chest ? "chest" : "level");
    this.roll(r);
  }
  roll(r: Run, avoid: number[] = []) {
    const chest = r.mode === "chest",
      tier = chest ? 2 : 1;
    const upgrade = chest ? this.upgrades(this.legendary) : [];
    if (upgrade.length) {
      r.offers = upgrade;
      return;
    }
    const pool: Offer[] = [];
    const flags = unlocked({
      ...r.save,
      kills: Math.max(r.kills, r.save.kills),
      elites: Math.max(r.elites, r.save.elites),
      best: Math.max(r.time, r.save.best),
      lv: Math.max(r.lv, r.save.lv),
    });
    flags.forEach((ok, id) => {
      const s = this.slots.find((v) => v.id === id);
      if (
        s
          ? s.level < 8
          : ok && this.slots.length < r.pacts.limit && !this.consumed.has(id)
      )
        pool.push(token("weapon", id, tier));
    });
    const has = (...ids: number[]) =>
      this.slots.some((s) => ids.includes(s.id));
    this.passives.forEach((lv, id) => {
      if (id === 6 && r.pacts.id === 0) return;
      if (lv >= 5 || (!lv && this.full)) return;
      if (
        id === 2 &&
        !has(1, 2, 5, 6, 9, 10, 11, 16, 21, 22) &&
        !this.slots.some((s) => s.fusion >= 0)
      )
        return;
      if (
        id === 3 &&
        !has(3, 4, 6, 7, 8, 11, 15, 20, 22) &&
        !r.stats[9] &&
        !r.stats[11] &&
        this.slime !== 1
      )
        return;
      if (id === 5 && !has(5, 6, 21) && this.slime !== 3 && this.slime !== 6)
        return;
      if (id === 4 && !has(0, 1, 3, 4, 7, 8, 11, 13, 15, 17, 18, 19, 20))
        return;
      pool.push(token("passive", id, tier, delta[id]));
    });
    for (let id = 9; id <= 11; id++)
      if (r.stats[id] < 45)
        pool.push(token("element", id, Math.max(tier, 2), 15));
    // Keep both paths open: invest in the current loadout or find a new weapon.
    const eligible = shuffle(pool.filter((o) => !this.banned.has(o.idx)));
    const fresh = eligible.filter((o) => !avoid.includes(o.idx));
    const own = fresh.filter(
      (o) => o.kind === "weapon" && this.slots.some((s) => s.id === o.id),
    );
    const found = fresh.filter(
      (o) => o.kind === "weapon" && !this.slots.some((s) => s.id === o.id),
    );
    const support = fresh.filter((o) => o.kind !== "weapon");
    const matched = support.find(
      (o) =>
        o.kind === "passive" &&
        !this.passives[o.id] &&
        this.slots.some(
          (s) => recipes[s.id] === o.id && !s.evolved && s.fusion < 0,
        ),
    );
    const picks: Offer[] = [];
    const take = (o?: Offer) => {
      if (o && picks.length < 3 && !picks.includes(o)) picks.push(o);
    };
    take(own[0]);
    if (r.dunes && own.length > 1 && r.time > 190 && Math.random() < 0.48)
      take(own[1]);
    take(matched && Math.random() < 0.52 ? matched : support[0]);
    if (found.length && (this.slots.length === 1 || Math.random() < 0.62))
      take(found[0]);
    fresh.forEach(take);
    eligible.forEach(take);
    shuffle(picks);
    if (r.pacts.id !== 0 && picks.length < 3 && r.hp < r.max)
      picks.push(token("heal", 0, 2, 30));
    if (picks.length < 3) picks.push(token("coins", 0, 3, 45));
    r.offers = picks;
  }
  bless(r: Run) {
    if (this.blessings.length >= 3 || r.mode !== "play") return;
    const has = (...ids: number[]) =>
      this.slots.some((s) => ids.includes(s.id));
    const options = Array.from({ length: 12 }, (_, i) => i).filter(
      (i) =>
        !(r.pacts.id === 0 && (i === 2 || i === 10)) &&
        !(r.pacts.id === 3 && i === 6) &&
        !this.blessings.includes(i) &&
        (i !== 1 ||
          has(11) ||
          this.slots.some(
            (s) => (s.evolved && [1, 4, 8].includes(s.id)) || s.fusion === 0,
          )) &&
        (i !== 7 || has(8) || this.slime === 5 || r.stats[9]) &&
        (i !== 8 ||
          has(1, 2, 9, 10, 11) ||
          this.slots.some((s) => s.fusion === 0 || (s.id === 0 && s.evolved))),
    );
    r.mode = "level";
    r.sound("boon");
    r.offers = shuffle(options)
      .slice(0, 3)
      .map((i) => token("blessing", i, 4));
  }
  alter(r: Run, action: string, index = -1) {
    if (r.mode !== "level" || r.offers[0]?.kind === "blessing") return;
    if (action === "skip" && this.skips) {
      this.skips--;
      r.mode = "play";
      r.offers = [];
      return;
    }
    if (
      action === "ban" &&
      this.bans &&
      r.offers[index] &&
      !["coins", "heal"].includes(r.offers[index].kind)
    ) {
      this.bans--;
      this.banned.add(r.offers[index].idx);
    } else if (action === "roll" && this.rerolls) this.rerolls--;
    else return;
    this.roll(
      r,
      r.offers.map((o) => o.idx),
    );
  }
  choose(r: Run, index: number) {
    const o = r.offers[index];
    if (!o || !["level", "chest"].includes(r.mode)) return;
    const { kind, id, bonus } = o;
    const s = this.slots.find((s) => s.id === id);
    if (kind === "weapon") {
      if (s) s.level++;
      else this.slots.push(slot(id));
    } else if (kind === "passive") {
      this.passives[id]++;
      if (attr[id] >= 0) r.stats[attr[id]] += bonus;
      if (id === 9) {
        const gain = r.pacts.id === 0 ? Math.ceil(0.45 * bonus) : bonus;
        r.max += gain;
        if (r.pacts.id !== 0) r.hp += gain;
      }
    } else if (kind === "element") r.stats[id] += bonus;
    else if (kind === "evolution" && s) {
      s.evolved = true;
      r.sound("evolve");
    } else if (kind === "fusion") {
      const pair = pairs[id];
      pair.forEach((k) => this.consumed.add(k));
      const pos = this.slots.findIndex((s) => pair.includes(s.id));
      this.slots = this.slots.filter((s) => !pair.includes(s.id));
      this.slots.splice(pos, 0, { ...slot(pair[0]), level: 8, fusion: id });
      r.sound("fuse");
    } else if (kind === "blessing") {
      this.blessings.push(id);
      if (id === 2) {
        r.max = Math.ceil(r.max * 0.6);
        r.hp = Math.min(r.hp, r.max);
        r.stats[0] += 65;
      }
    } else if (kind === "coins") r.coins += bonus;
    else if (kind === "heal" && r.pacts.id !== 0)
      r.hp = Math.min(r.max, r.hp + bonus);
    if (!["coins", "heal", "element"].includes(kind)) {
      if (
        !r.save.seen.includes(kind + ":" + id) &&
        ["passive", "weapon"].includes(kind)
      )
        r.sound("discover");
      discover(r.save, kind, id);
    }
    r.mode = "play";
    r.offers = [];
    r.effect(r.p, "ring", "#ffde95", 0.5, 43);
  }
}
