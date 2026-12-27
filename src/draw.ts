import { snowPath } from "./iceLake.ts";
import { missingFloor, watchFloor } from "./recovery.ts";
import { artCache } from "./recovery.ts";
import { apparition, afterToll } from "./requiemArt.ts";
import { howling, dips } from "./feraArt.ts";
import { cradle } from "./coloArt.ts";
import { swoop } from "./rasanteArt.ts";
import { conjure } from "./eclipseArt.ts";
import { forceArt } from "./forceArt.ts";
import { brace, gateLayer, shoeMarks } from "./auroraArt.ts";
import { layer, recoil } from "./tralhaArt.ts";
import { cinder } from "./cinder.ts";
import { contactCel } from "./contactArt.ts";
import { guardCel } from "./oldGuard.ts";
import { archery, bowOffset, holdBow } from "./bowArt.ts";
import { insignia } from "./sovereignArt.ts";
import { phantomBlade } from "./reaperArt.ts";
import { ground } from "./talentArt";
import { mist } from "./mist";
import { spells } from "./midnightFx";
import { heights, skyline } from "./heights";
import { ritualFX } from "./ritualFx";
import { bloom, blit, missile, boltId, sigil } from "./surfArt";
import { tideFx, lighthouse } from "./tideFx";
import { dunes } from "./dunes";
import { reefMob } from "./reef";
import { tower } from "./naurArt";
import { enemies } from "./catalog";
import { officers } from "./tide";
import { boarRow } from "./boar.ts";
import { actor } from "./bossStage.ts";
import { drawBossFx } from "./bossFx.ts";
import { dungeon } from "./dungeon";
import { forest } from "./forest";
import { creatures } from "./creatures";
import { Run, type Enemy, dist } from "./run.ts";
import { art } from "./relicArt";
import type { Slot } from "./progression";
import { prop, projectile, pool, slash, vfx } from "./combatArt";

const shotColors = [
  "#9cefff",
  "#7edfff",
  "#d5ffaf",
  "#e2b3ff",
  "#91ed7f",
  "#78ffcf",
  "#ffbf40",
  "#c7ff59",
  "#67cfff",
  "#ffbb84",
  "#ffbe42",
  "#86fbda",
  "#fff44e",
  "#99ffff",
];
const slimeColors = [
  "#50edf9",
  "#ff703c",
  "#6effa8",
  "#bca6ff",
  "#ffcb5a",
  "#84e6ff",
  "#fd91ff",
];
const effectIds: Record<string, number> = {
  quake: 3,
  ice: 4,
  meteor: 5,
  pop: 6,
  leaves: 7,
  revive: 8,
  honey: 9,
  poison: 10,
  sun: 11,
};
const { sin, cos, round, min, max, PI, sqrt } = Math;
import { hero, mobs, load } from "./actorImages";
export { hero, mobs, load };
import { sheet, signals } from "./heroArt";
const tau = Math.PI * 2;
const halos = artCache<string>();
function light(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  c: string,
) {
  if (!halos.has(c)) {
    const can = document.createElement("canvas");
    can.width = can.height = 64;
    const p = can.getContext("2d")!,
      grad = p.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, c + "aa");
    grad.addColorStop(0.36, c + "42");
    grad.addColorStop(1, c + "00");
    p.fillStyle = grad;
    p.fillRect(0, 0, 64, 64);
    halos.set(c, can);
  }
  g.save();
  g.globalCompositeOperation = "lighter";
  g.drawImage(halos.get(c)!, x - r, y - r, 2 * r, 2 * r);
  g.restore();
}
export function player(
  g: CanvasRenderingContext2D,
  t: number,
  k: number,
  dir = 0,
  flip = 1,
  frame = -1,
  slot?: Slot,
  r?: Run,
) {
  const wolf = r?.fera?.frame(t) ?? -1;
  const casting = (r?.eclipse?.frame(t) ?? -1) >= 0;
  const bow =
    !casting && (slot?.id ?? k) === 2 ? archery(r, slot, dir, flip) : undefined;
  if (bow) {
    dir = bow.row;
    flip = bow.facing;
  }
  const f = casting
    ? 0
    : frame < 0
      ? dir === 0
        ? Math.floor(t * 5) % 8
        : 1
      : Math.floor(frame) % 8;
  const bob = frame < 0 ? round(sin(t * 5)) : f % 4 === 1 ? -1 : 0;
  if (bow && dir === 1) holdBow(g, bow, r?.talent.id ?? 0, bob);
  g.save();
  g.scale(flip, 1);
  const body =
    r && (r.talent.id || r.save.suits[0])
      ? sheet(
          r.talent.id,
          !!r.save.suits[r.talent.id],
          r.talent.id === 1 && r.time < r.talent.ready,
          wolf >= 0 && wolf < 11
            ? 1
            : r.aurora?.cast
              ? ([1, 2, 2, 2, 3, 3, 3, 3, 3, 2, 2, 1][r.aurora.frame(t)] ?? 1)
              : 0,
        )
      : hero;
  const sx = 24 * f,
    sy = 32 * (frame < 0 && dir === 0 ? 3 : dir);
  const pose = r?.tralha?.frame(t) ?? -1,
    dip = dips[wolf] || recoil[pose] || brace[r?.aurora?.frame(t) ?? -1] || 0;
  if (dip) {
    // Keep the original contact pixels of the boots and the current stride.
    g.drawImage(body, sx, sy + 23, 24, 9, -12, -7, 24, 9);
    const height = r?.aurora?.cast ? 24 - Math.max(0, dip - 1) : 24;
    g.drawImage(body, sx, sy, 24, height, -12, -30 + dip, 24, height);
  } else g.drawImage(body, sx, sy, 24, 32, -12, -30, 24, 32);
  if (wolf >= 0 && wolf < 11 && dir !== 1) {
    const closed = wolf === 5;
    for (const x of dir === 2 ? [4] : [-4, 3]) {
      if (closed) {
        g.fillStyle = "#301938";
        g.fillRect(x - 1, -18 + dip, 4, 3);
        g.fillStyle = "#df364d";
        g.fillRect(x, -17 + dip, 2, 1);
      } else if (wolf === 6 || wolf === 7) {
        g.fillStyle = "#f54a47";
        g.fillRect(x - 1, -18, 4, 2);
        g.fillStyle = "#fff6ac";
        g.fillRect(x, -18, 2, 2);
      }
    }
  }
  if (pose >= 0 && dir === 0) {
    if (pose <= 1) {
      g.fillStyle = "#452037";
      g.fillRect(-4, -16 + dip, 3, 1);
    }
    if (pose >= 3 && pose < 6) {
      g.fillStyle = "#fffbee";
      g.fillRect(-4, -15 + dip, 3, 3);
      g.fillRect(3, -15 + dip, 3, 3);
      g.fillStyle = "#24142c";
      g.fillRect(-3, -15 + dip, 2, 3);
      g.fillRect(3, -15 + dip, 2, 3);
    }
  }
  if (casting) {
    g.restore();
    return;
  }
  if (bow) {
    g.restore();
    if (dir !== 1) holdBow(g, bow, r?.talent.id ?? 0, bob);
    return;
  }
  const image =
    slot && slot.fusion >= 0
      ? art("fusion", slot.fusion, t * 7)
      : art(slot?.evolved ? "evolution" : "weapon", slot?.id ?? k, t * 7);
  const winding =
    slot &&
    (slot.id === 4 || slot.id === 0) &&
    slot.cooldown > 0 &&
    slot.cooldown < 0.16;
  if (r?.talent.id === 1 && dir === 2) g.scale(-1, 1);
  g.translate(5, -4 + round(sin(t * 5)) + dip);
  if (winding) g.rotate(-0.97 * (1 - slot.cooldown / 0.16));
  g.drawImage(image, -3, -12, 16, 16);
  g.restore();
}
type Terrain = Omit<ReturnType<typeof dungeon>, "drawFront" | "draw"> & {
  draw(
    c: CanvasRenderingContext2D,
    l: number,
    top: number,
    w: number,
    h: number,
    t: number,
    detailed?: boolean,
  ): void;
  drawFront(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    t?: number,
  ): void;
  drawGround?(
    g: CanvasRenderingContext2D,
    l: number,
    top: number,
    w: number,
    h: number,
    t: number,
    feet?: { x: number; y: number },
    tracks?: Run["tracks"],
    detailed?: boolean,
  ): void;
};
// Yield to input and painting without accumulating timer delays on Chromium.
const scheduler = (
  globalThis as typeof globalThis & {
    scheduler?: { yield?: () => Promise<void> };
  }
).scheduler;
function nextSlice(work: () => void) {
  if (scheduler?.yield) void scheduler.yield().then(work);
  else setTimeout(work, 0);
}
export class View {
  readonly ruins: Terrain;
  sprites: ReturnType<typeof creatures>;
  map: Terrain;
  private ready = new Map<number, Terrain>();
  private building = new Map<number, Generator<void, Terrain>>();
  private warming?: { id: number; done?: () => void };

  constructor(source?: View) {
    // Rehearsals share immutable art, but have their own camera and effects.
    this.ruins = source?.ruins ?? dungeon();
    this.sprites = source?.sprites ?? creatures();
    this.map = this.ruins;
    this.ready.set(0, this.ruins);
    if (!source) watchFloor(this.ruins.floor);
  }
  // Keep the run, camera and collision data. Only rebuild the generated
  // raster layers, including the prop atlases captured by drawFront.
  restoreArt(shared?: View) {
    this.building.clear();
    this.sprites = shared?.sprites ?? creatures();
    for (const [id, terrain] of this.ready) {
      if (!missingFloor(terrain.floor)) continue;
      if (id === 0) {
        Object.assign(terrain, dungeon(), { obstacles: terrain.obstacles });
        watchFloor(terrain.floor);
      } else {
        this.ready.delete(id);
        if (terrain === this.map) {
          this.map = this.terrain(id);
          this.map.obstacles = terrain.obstacles;
        }
      }
    }
  }
  private advance(id: number, deadline: number) {
    if (this.ready.has(id)) return true;
    let job = this.building.get(id);
    if (!job) {
      job = id === 1 ? forest() : id === 2 ? dunes() : heights(id === 3);
      this.building.set(id, job);
    }
    do {
      const step = job.next();
      if (step.done) {
        this.ready.set(id, step.value);
        watchFloor(step.value.floor);
        this.building.delete(id);
        return true;
      }
    } while (performance.now() < deadline);
    return false;
  }
  pausePreparation() {
    this.warming = undefined;
  }
  // Prepare only the chosen biome while the player browses equipment.
  prepare(id: number, done?: () => void) {
    if (this.ready.has(id)) {
      this.warming = undefined;
      done?.();
      return;
    }
    if (this.warming?.id === id) {
      this.warming.done = done;
      return;
    }
    const task = { id, done };
    this.warming = task;
    const work = () => {
      if (this.warming !== task) return;
      if (!this.advance(id, performance.now() + 5)) {
        nextSlice(work);
        return;
      }
      this.warming = undefined;
      task.done?.();
    };
    setTimeout(work, 0);
  }
  terrain(wood: boolean | number) {
    const id = Number(wood);
    this.advance(id, Infinity);
    return this.ready.get(id)!;
  }
  preview(wood: boolean | number, lit = false) {
    const el = document.createElement("canvas");
    el.width = 250;
    el.height = 65;
    const c = el.getContext("2d")!;
    const map = this.terrain(wood),
      x = 415,
      y = wood ? 110 : 26;
    c.translate(-x, -y);
    c.drawImage(map.floor, 0, 0);
    map.drawGround?.(c, x, y, 250, 124, 0);
    for (const b of map.obstacles)
      if (b.x >= x - 35 && b.x < x + 285 && b.y >= y && b.y < y + 124)
        map.drawFront(c, b.x, b.y);
    map.draw(c, x, y, 250, 65, 0);
    if (wood === 2) {
      c.save();
      c.translate(x + 162, y + 65);
      c.scale(0.75, 0.75);
      tower(c, 0, 0, 0, lit, !lit);
      c.restore();
    }
    return el;
  }
  blinkOnInvulnerability = true;
  private labels = new Set<number>();
  cx = 540;
  cy = 240;
  draw(g: CanvasRenderingContext2D, r: Run, w: number, h: number, dt: number) {
    const p = r.p,
      t = r.time,
      k = r.weapon,
      lead = r.build.slots[0],
      frame = Math.floor(t * 10) & 7,
      detailed = r.save.particles && r.fx.length < 115;
    const jitter = () =>
      r.save.shake && r.shake > 0 ? (Math.random() - 0.5) * r.shake * 23 : 0;
    // Keep pixel scale stable. Ease toward the midpoint, with space under the HUD.
    const b = r.encounter;
    const focus = (d: number, axis: number) =>
      Math.max(-axis * 0.22, Math.min(axis * 0.22, d * 0.41));
    const point = r.ritual?.body ?? b;
    const ax = point ? focus(point.x - p.x, w) : 0,
      ay = point ? focus(point.y - p.y, h) - h * 0.047 : 0;
    this.cx += (p.x + ax - this.cx) * (1 - Math.exp(-dt * 10));
    this.cy += (p.y + ay - this.cy) * (1 - Math.exp(-dt * 10));
    const l = Math.round(
        Math.max(0, Math.min(1080 - w, this.cx - w / 2 + jitter())),
      ),
      top = Math.round(
        Math.max(0, Math.min(1440 - h, this.cy - h / 2 + jitter())),
      );
    r.camera = { left: l, top, width: w, height: h };
    g.save();
    g.imageSmoothingEnabled = false;
    g.translate(-l, -top);
    g.drawImage(this.map.floor, l, top, w, h, l, top, w, h);
    this.map.drawGround?.(g, l, top, w, h, t, p, r.tracks, detailed);
    if (r.region === 3 && r.snow)
      snowPath(g, r.snow, l, top, w, h, t, detailed);
    if (r.region >= 3 && top < 69) skyline(g, r.region === 3, l, w, t);
    if (r.reaper) {
      g.fillStyle = "#160b2d5e";
      g.fillRect(l, top, w, h);
    }
    const box = (x: number, y: number, b: number, h: number, c: string) => {
      g.fillStyle = c;
      g.fillRect(Math.round(x), Math.round(y), b, h);
    };
    const visible = (q: { x: number; y: number }) =>
      q.x > l - 45 &&
      q.x < l + w + 45 &&
      q.y > top - 20 &&
      q.y < top + h + (r.region > 0 ? 86 : 56);
    function ring(
      x: number,
      y: number,
      radius: number,
      c: string,
      width = 1,
      start = 0,
      end = tau,
    ) {
      g.beginPath();
      g.strokeStyle = c;
      g.lineWidth = width;
      g.arc(x, y, radius, start, end);
      g.stroke();
    }
    const sprite = (img: HTMLCanvasElement, x: number, y: number, d = 32) => {
      const half = d * 0.5;
      g.drawImage(img, round(x - half), round(y - half), round(d), round(d));
    };
    if (b) {
      const cinematic = ["intro", "transform", "special", "death"].includes(
        b.pose,
      );
      g.fillStyle = r.forest ? "#07052b" : "#20102b";
      g.globalAlpha = 0.1 + (cinematic ? Math.sin(b.p * PI) * 0.29 : 0);
      g.fillRect(l, top, w, h);
      g.globalAlpha = 1;
    }
    for (const field of r.fields) {
      const { kind, x, y, r: radius, age, ttl } = field,
        u = age / ttl;
      if (
        x + radius < l ||
        x - radius > l + w ||
        y + radius < top - 24 ||
        y - radius > top + h + 24
      )
        continue;
      const pose = Math.floor(age * 10) & 7;
      if (kind === "queen") continue;
      if (kind === "fruit" || kind === "flower") {
        light(g, x, y - 5, 17, "#70ff86");
        sprite(
          prop(kind === "fruit" ? "berry" : "flower", pose),
          x,
          y - 6 + sin(5 * t),
        );
        continue;
      }
      if (kind === "meteor") {
        // Stars travel in the sky layer. Only the frost-blue footprint is underfoot.
        ring(x, y, radius, "#8ddefe94");
        light(g, x, y, 14 + radius * u, "#77dcff");
        continue;
      }
      if (kind === "quake") {
        ring(x, y, radius * (1 - u), "#ffa94166", 2);
        continue;
      }
      if (kind === "mushroom") {
        const rise = min(1, u * 3),
          d = 11 + 9 * rise;
        sprite(
          art(field.strike.evo ? "evolution" : "weapon", 7, pose),
          x,
          y - 5 * rise,
          d,
        );
        continue;
      }
      g.globalAlpha =
        min(1, 3 * (1 - u)) *
        (kind === "ice" ? 0.76 : kind === "fire" ? 0.94 : 0.87);
      sprite(pool(kind, pose), x, y, radius * 2.25);
      g.globalAlpha = 1;
    }
    for (const z of r.zones) {
      g.fillStyle = r.forest ? "#fd69ac55" : "#ff62634a";
      ring(z.x, z.y, z.r, "#ff997c");
      g.fill();
      ring(z.x, z.y, z.r * (1 - z.ttl / z.duration), "#ffe092", 2);
      if (z.ttl < 0.4) sprite(prop("warning", 0), z.x, z.y - 2, 25);
    }
    for (const b of r.chests) {
      if (!visible(b)) continue;
      const { x, y, legendary: rare } = b;
      light(g, x, y - 6, rare ? 36 : 24, rare ? "#bf85ff" : "#ffaf40");
      sprite(
        prop(rare ? "legendary" : "chest", Math.floor(t * 6) & 7),
        x,
        y - 7,
        rare ? 42 : 32,
      );
      if (detailed)
        for (let j = 0; j < (rare ? 6 : 2); j++) {
          const u = (t * 0.59 + j * 0.618) % 1,
            dx = sin(j * 2.7 + t) * 12;
          box(x + dx, y - 8 - u * 20, 1, 2, rare ? "#f5bfff" : "#ffdc8b");
        }
    }
    for (const b of r.drops) {
      if (!visible(b)) continue;
      const x = round(b.x),
        y = round(b.y - 3 + Math.cos(t * 3 + b.x)),
        rare = b.value >= 3;
      if (rare || (detailed && r.drops.length < 90))
        light(g, x, y, rare ? 12 : 9, rare ? "#ffd76c" : "#73dfff");
      sprite(
        prop(rare ? "amber" : "gem", Math.floor(t * 4 + b.x)),
        x,
        y,
        rare ? 32 : 24,
      );
    }
    if (r.echo) {
      const { x, y } = r.echo;
      light(g, x, y - 9, 20, "#5ed4ff");
      g.save();
      g.translate(round(x), round(y));
      g.globalAlpha = 0.58;
      g.globalCompositeOperation = "lighter";
      player(g, t, k, r.dir, r.face, r.walking ? r.frame : -1, lead, r);
      g.restore();
    }
    // Keep allies visible when overlapping attacks pile up. The normal pass
    // still handles depth relative to foreground props outside of combat.
    let overlapping = false;
    const drawHero = (actual = true) => {
      if (actual && r.tralha.cast) layer(g, r, false);
      if (this.blinkOnInvulnerability && r.inv > 0 && Math.floor(t * 14) % 2)
        g.globalAlpha = 0.64;
      player(g, t, k, r.dir, r.face, r.walking ? r.frame : -1, lead, r);
      if (actual && r.tralha.cast) layer(g, r, true);
    };
    tideFx(g, r, false);
    ground(g, r);
    forceArt(g, r);
    if (r.talent.id === 6) afterToll(g, r);
    if (detailed && r.aurora.cast) shoeMarks(g, r);
    if (r.pacts.id === 3)
      for (const d of [-1, 1]) {
        g.save();
        g.translate(round(p.x) + d * 22, round(p.y) - 6);
        g.globalAlpha = 0.6;
        drawHero(false);
        g.restore();
      }
    if (b && !r.dunes) drawBossFx(g, r, false);
    const chars: (Enemy | null | { x: number; y: number })[] = [
      ...r.enemies.filter(
        (e) => e.hp > 0 && visible(e) && !((b || r.ritual) && e.k === 8),
      ),
      ...this.map.obstacles.filter(visible),
    ];
    if (b) chars.push(b);
    chars.push(null);
    if (!r.ritual?.outro && !r.colo.cast) chars.push(r.slime);
    chars.sort((a, b) => (a || p).y - (b || p).y);
    for (const e of chars) {
      if (b && e === b) {
        if (r.dunes) lighthouse(g, r);
        else actor(g, r);
        continue;
      }
      if (e === r.slime) {
        const { form, frame: pose } = r.slime,
          { x, y } = r.talent.jump ?? r.slime;
        box(x - 6, y - 1, 12, 3, "#23143e77");
        light(g, x, y - 6, 14, slimeColors[form]);
        if (pose >= 24) sprite(vfx(12, (pose - 24) % 12), x, y - 8, 38);
        sprite(art("slime", form, pose), x, y - 8, 20);
        continue;
      }
      if (e && !("k" in e)) {
        g.save();
        if (
          (r.region > 0 &&
            Math.abs(p.x - e.x) < (r.region === 3 ? 42 : 32) &&
            p.y < e.y &&
            p.y >
              e.y -
                (r.region === 4 || r.region === 1 || r.region === 2
                  ? 84
                  : 82)) ||
          (b && Math.abs(b.x - e.x) < 55 && Math.abs(b.y - e.y) < 85)
        )
          g.globalAlpha = 0.4;
        this.map.drawFront(g, e.x, e.y, t);
        g.restore();
        continue;
      }
      const x = Math.round((e || p).x),
        y = Math.round((e || p).y),
        guard =
          e?.elite &&
          (e.homeRegion ?? 0) < 2 &&
          (e.k === 6 || (!e.homeRegion && e.k === 7)),
        scale =
          guard || (e?.homeRegion ?? 0) >= 2
            ? 1
            : e?.k === 8
              ? 2
              : e?.elite
                ? 1.4
                : 1;
      g.save();
      g.translate(x, y);
      const boar = e?.homeRegion === 1 && e?.k === 7;
      const rank = e?.homeRegion === 1 && e?.elite;
      g.scale(scale, scale);
      if ((e?.homeRegion ?? 0) >= 2 && e?.elite) {
        box(-16, -3, 32, 5, "#38123355");
        box(-12, -4, 24, 7, "#39163838");
      } else box(-7, -2, 14, 4, "#27133166");
      box(-5, 2, 10, 1, "#28143442");
      if (e) {
        if (Math.abs(e.x - p.x) < e.r + 8 && Math.abs(e.y - p.y) < e.r + 9)
          overlapping = true;
        if (e.echoFrom && e.charge > 0) {
          g.save();
          g.globalAlpha = 0.42;
          g.translate(
            round((e.echoFrom.x - e.x) * 0.68),
            round((e.echoFrom.y - e.y) * 0.68),
          );
          g.scale(cos(e.angle) < 0 ? -1 : 1, 1);
          mist(g, 3, 6, true, t + 0.21, e.charge);
          g.restore();
        }
        if (e.homeRegion !== 2 && e.charge > 0.38) {
          g.save();
          g.rotate(e.angle);
          box(0, -6, boar ? 83 / scale : 83, 12, "#ff6b6755");
          box(0, 0, boar ? 83 / scale : 83, 1, "#ffc29a");
          g.restore();
        }
        if (e.elite || e.k === 8) light(g, 0, -9, 26, "#fc775e");
        if (e === r.target && dist(p, e) < r.range + 22) {
          for (const side of [-1, 1]) {
            box(side * 11, -4, 1, 4, "#fff4dc");
            box(side * 11 - (side > 0 ? 3 : 0), -1, 4, 1, "#fff4dc");
          }
        }
        if (rank && !guard) {
          box(-4, -31, 9, 5, "#21152e");
          box(-3, -30, 7, 3, "#df923e");
          for (const i of [-3, 0, 3]) box(i, -31, 1, 3, "#fff395");
          box(0, -29, 1, 1, "#47ffe7");
        }
        if ((e.homeRegion ?? 0) >= 2 && e.elite) {
          g.save();
          g.font = "bold 8px Pixelify Sans, sans-serif";
          g.textAlign = "center";
          g.lineWidth = 2;
          g.strokeStyle = "#1a122a";
          g.fillStyle = "#fff0b1";
          const label =
            enemies[
              (e.homeRegion ?? 2) >= 3
                ? 40 + 12 * (e.homeRegion! - 3) + officers.indexOf(e.k)
                : 28 + officers.indexOf(e.k)
            ] ?? "Elite";
          if (e.homeRegion === 3)
            g.translate(0, e.k === 5 ? -16 : e.k === 1 ? -7 : 0);
          if (e.homeRegion === 4) g.translate(0, e.k === 6 ? -4 : -12);
          g.strokeText(label, 0, -46);
          g.fillText(label, 0, -46);
          box(-18, -43, 36, 4, "#271530");
          box(-17, -42, Math.ceil((34 * e.hp) / e.max), 2, "#ffce6f");
          g.restore();
        }
        if (
          !((e.homeRegion ?? 0) >= 2 && e.elite) &&
          (guard || rank || e.hp < e.max) &&
          e.k !== 8
        ) {
          const barY = guard
            ? -42
            : e.homeRegion === 3
              ? -34
              : r.dunes
                ? -29
                : -26;
          box(-8, barY, 16, 3, "#271530");
          box(
            -7,
            barY + 1,
            Math.ceil((e.hp / e.max) * 14),
            1,
            e.elite ? "#ffce6f" : "#ff736c",
          );
        }
        if (e.frozen > 0) light(g, 0, -10, 18, "#6ceaff");
        else if (e.stun > 0)
          sprite(
            prop("dazed", frame),
            0,
            e.homeRegion === 3
              ? e.elite
                ? -40
                : -38
              : rank
                ? -36
                : e.hp < e.max
                  ? -30
                  : -24,
          );
        else if (e.slow > 0) sprite(prop("shackle", frame), 0, -2);
        if (e.burn > 0) light(g, 0, -7, 15, "#ff8148");
        const action =
          (guard || boar) && e.charge > 0 ? (e.charge > 0.38 ? 1 : 2) : 0;
        const row = boar ? boarRow(e.elite, action) : e.k;
        g.scale(
          action || ((e.homeRegion ?? 0) >= 3 && e.charge > 0)
            ? cos(e.angle) < 0
              ? -1
              : 1
            : e.face,
          1,
        );
        if ((e.guardUntil ?? 0) > t)
          sprite(art("passive", 11, frame), -8, -18, 12);
        const drawMob = () =>
          guard
            ? g.drawImage(
                guardCel(
                  e.k === 7 ? 0 : e.homeRegion === 1 ? 2 : 1,
                  Math.floor(t * 8 + e.id) % 4,
                  e.k === 7 ? action : e.cd > 4.45 ? 1 : e.cd > 3.7 ? 2 : 0,
                ),
                -35,
                -43,
              )
            : (e.homeRegion ?? 0) >= 3
              ? mist(
                  g,
                  e.homeRegion!,
                  e.k,
                  e.elite,
                  t + e.id,
                  e.homeRegion === 4 && e.elite && e.k !== 5
                    ? e.cd > 3.61 && e.cd <= 3.9
                      ? 0.2
                      : e.cd < 0.32 && dist(e, p) < 154
                        ? 0.9
                        : 0
                    : e.charge,
                )
              : e.homeRegion === 2
                ? reefMob(g, e.k, e.elite, t + e.id, e.charge)
                : g.drawImage(
                    e.homeRegion === 1 ? this.sprites : mobs,
                    32 *
                      (Math.floor(
                        t * (action === 2 ? 16 : action === 1 ? 10 : 7) + e.id,
                      ) %
                        4),
                    row * 32,
                    32,
                    32,
                    -16,
                    -30,
                    32,
                    32,
                  );
        drawMob();
        if (e.petals || (e.ruby && e.ruby > t))
          sprite(art("fusion", 9, frame), 0, -25, 13);
        if (e.frozen > 0) sprite(prop("ice", frame), 0, -6);
        if (e.burn > 0) sprite(prop("burn", frame), -5, -12);
        if (e.flash > 0) {
          g.globalCompositeOperation = "lighter";
          g.globalAlpha = 0.75;
          drawMob();
        }
      } else if (
        !r.aurora.cast &&
        r.eclipse.frame(t) < 0 &&
        r.rasante.frame(t) < 0 &&
        !r.colo.cast &&
        !r.fera.cast &&
        !r.requiem.cast
      ) {
        drawHero();
      }
      g.restore();
    }
    if (r.aurora.cast) {
      g.save();
      g.translate(round(p.x), round(p.y));
      gateLayer(g, r, false);
      drawHero(false);
      gateLayer(g, r, true);
      g.restore();
    }
    this.map.draw(g, l, top, w, h, t, detailed);
    const flower = r.build.slots.find((s) => s.id === 10);
    if (flower) {
      const x = min(l + w - 13, max(l + 13, p.x - r.face * 14)),
        y = max(top + 16, p.y - 25 + sin(t * 4) * 2);
      light(g, x, y, 13, "#ffac35");
      sprite(art(flower.evolved ? "evolution" : "weapon", 10, frame), x, y, 18);
    }
    for (const field of r.fields) {
      if (field.kind === "queen") {
        light(g, field.x, field.y - 8, 18, "#ffbf48");
        sprite(
          prop("bee", Math.floor(20 * t)),
          field.x,
          field.y - 8 + sin(t * 6) * 2,
          38,
        );
      } else if (field.kind === "meteor") {
        const h = round((1 - field.age / field.ttl) * 108);
        g.save();
        g.translate(round(field.x + h * 0.35), round(field.y - h - 7));
        g.rotate(1.91);
        sprite(projectile(1, frame), 0, 0, 46);
        g.restore();
      }
    }
    const lunar = r.build.slots.find((w) => w.id === 3);
    if (lunar)
      for (const m of r.moons) {
        const x = m.x,
          y = m.y - 6;
        light(g, x, y, 15, m.spirit ? "#78ffcf" : "#b885ff");
        sprite(
          m.spirit
            ? projectile(3, frame)
            : prop(lunar.evolved ? "eclipse" : "moon", frame),
          x,
          y,
        );
      }
    const hawkActive = r.rasante.frame(t) >= 0;
    const eclipseActive =
      r.eclipse.frame(t) >= 0 ||
      hawkActive ||
      !!r.colo.cast ||
      !!r.fera.cast ||
      !!r.requiem.cast;
    // Hostile shots stay above the grimoire. Allied weapons stay under the casting pose.
    const shots = (hostile: boolean) => {
      for (const b of r.shots) {
        if ((eclipseActive && b.k < 0 !== hostile) || !visible(b)) continue;
        const { k: id, a } = b,
          evil = id < 0,
          nudge =
            b.bowStart === undefined || t - b.bowStart >= 0.13
              ? undefined
              : bowOffset(a, r.bowFace, t - b.bowStart),
          x = round(b.x + (nudge?.x ?? 0)),
          y = round(b.y + (nudge?.y ?? 0)) - 7;
        if (evil && b.insignia !== undefined) {
          insignia(g, b.insignia, x, y, (t * 1.55) % 1, a);
          continue;
        }
        if (id === -1 && r.ritual?.hunt) {
          phantomBlade(g, x, y, a, t, r.ritual.phase);
          continue;
        }
        if (id === -1 && b.source?.k === 3) {
          const pose = 11 - (Math.floor(Math.max(0, b.life) * 20) % 12);
          light(g, x, y, 13, "#ff5422");
          blit(g, cinder("flight", pose), x, y, 48, a);
          continue;
        }
        const c = id === -2 ? "#ff7aca" : evil ? "#ff6446" : shotColors[id];
        const d =
          id === 11
            ? max(19, b.size * 4.8)
            : id === 6
              ? 29
              : id === 5 && b.evo
                ? 36
                : 32;
        if (!evil && Math.abs(b.x - p.x) < 22 && Math.abs(b.y - p.y) < 25)
          overlapping = true;
        if (evil || ((detailed || b.evo) && r.shots.length < 48))
          light(g, x, y, id === 11 ? d * 0.44 : 11, c);
        g.save();
        g.translate(x, y);
        const index = boltId(b);
        if (index >= 0) {
          const pose = Math.floor(t * 18) % 12;
          if (index !== 13) g.rotate(a);
          sprite(missile(index, pose), 0, 0, index === 13 ? b.size * 3.6 : 30);
          g.restore();
          continue;
        }
        if (id === 9) g.rotate(15 * t + b.life * 2);
        else if (id === 6 || id === 3 || id === 5) {
          if (cos(a) < 0) g.scale(-1, 1);
        } else if (id === 7) {
          box(-5, 6, 10, 2, "#22093478");
          g.translate(0, -round(Math.abs(sin(b.life * 14)) * 8));
        } else if (id !== 11) g.rotate(a);
        if (detailed && !evil && id !== 11 && id !== 7 && id !== 9) {
          box(-11, -1, 2, 1, c);
          box(-13, 1, 1, 1, c);
        }
        if (evil) {
          g.strokeStyle = "#fffbe5";
          g.lineWidth = 1;
          g.beginPath();
          g.arc(0, 0, 6, 0, tau);
          g.stroke();
        }
        sprite(
          projectile(
            id,
            Math.floor(t * (id === 6 ? 26 : 12)),
            b.fusion >= 0 ? 2 : b.evo ? 1 : 0,
          ),
          0,
          0,
          d,
        );
        g.restore();
      }
    };
    shots(false);
    spells(g, r);
    this.labels.clear();
    for (const f of r.fx) {
      const u = min(1, max(0, f.age / f.ttl)),
        pose = min(11, Math.floor(12 * u)),
        x = f.x,
        y = f.y - 7,
        rad = f.r;
      if (
        x + rad < l - 20 ||
        x - rad > l + w + 20 ||
        y + rad < top - 24 ||
        y - rad > top + h + 28
      )
        continue;
      if (f.kind === "burst" && !detailed) continue;
      if (f.kind === "number") {
        if (!r.save.text) continue;
        // Do not mistake already floating numbers for XP or damage from dismissal.
        if (
          r.tralha.cast?.origin &&
          t - r.tralha.cast.start < 0.48 &&
          f.color !== "#ff8581" &&
          dist(f, r.tralha.cast.origin) < 91
        )
          continue;
        const key = Math.floor(x / 19) + Math.floor((y - u * 15) / 11) * 128;
        if (
          f.color !== "#ff8581" &&
          (this.labels.has(key) || this.labels.size > 36)
        )
          continue;
        this.labels.add(key);
      } else if (
        f.kind !== "burst" &&
        Math.abs(x - p.x) < rad + 19 &&
        Math.abs(y - p.y) < rad + 25
      )
        overlapping = true;
      g.save();
      g.globalAlpha =
        min(1, (1 - u) * 3) * (b && f.kind !== "number" ? 0.57 : 1);
      if (r.aurora.cast) {
        const age = t - r.aurora.cast.start;
        const weight = Math.max(
          0,
          Math.min(1, (age - 0.09) / 0.06, (0.72 - age) / 0.14),
        );
        if (f.kind === "slash" || f.kind === "surf")
          g.globalAlpha *= 1 - 0.72 * weight;
        if (f.kind === "burst" && f.style < 100)
          g.globalAlpha *= 1 - 0.48 * weight;
      }
      if (f.kind === "release" || f.kind === "impact") {
        blit(g, cinder(f.kind, pose), x, y, 48, f.a);
      } else if (f.kind === "surf") {
        if (detailed && pose < 4) light(g, x, y, rad, f.color);
        if (detailed || rad > 24) blit(g, bloom(f.style, pose), x, y, rad * 2);
      } else if (f.kind === "oath")
        blit(g, sigil(f.style, pose), x, y, rad * 2);
      else if (f.kind === "slash") {
        if (r.tralha.cast?.origin && t - r.tralha.cast.start < 0.4)
          g.globalAlpha *= 0.23;
        g.translate(round(x), round(y));
        g.rotate(f.a);
        sprite(slash(f.style, pose, Number(f.label)), 0, 0, (rad * 96) / 41);
      } else if (f.kind === "burst" && f.style >= 100) {
        g.translate(round(x), round(y));
        if (f.style < 200 && (f.style - 100) % 12 === 2) g.rotate(f.a);
        sprite(
          contactCel(f.style, pose),
          0,
          0,
          rad === 10 ? 26 : rad === 17 ? 36 : 40,
        );
      } else if (f.kind === "burst") {
        const n = rad >= 15 ? 8 : 5;
        if (u < 0.32) {
          box(x - 4, y, 9, 1, "#fff5c2");
          box(x, y - 5, 1, 11, "#fff5c2");
        }
        for (let i = 0; i < n; i++) {
          const a = i * 2.4 + x,
            rx = cos(a),
            ry = sin(a),
            d = (1 - (1 - u) ** 3) * rad;
          box(x + rx * d, y + ry * d + u * u * 4, 1, 2, f.color);
          if (u < 0.42)
            box(x + rx * (d - 1.5), y + ry * (d - 1.5), 1, 1, "#fff8ec");
        }
      } else if (f.kind === "number" && r.save.text) {
        g.font = "bold 9px monospace";
        g.textAlign = "center";
        g.fillStyle = "#351b39";
        g.fillText(f.label, round(x), round(y - 19 - u * 15));
        g.fillStyle = f.color;
        g.fillText(f.label, round(x), round(y - 20 - u * 15));
      } else if (f.kind === "bolt") {
        g.translate(round(x), round(y));
        g.rotate(f.a);
        for (let i = 0; i < rad; i++) {
          const dy = sin(i * 0.66 + pose * 0.74) * sin((PI * i) / rad) * 3;
          box(i, dy - 2, 1, 5, f.color + "82");
          box(i, dy - 1, 1, 3, f.color);
          box(i, dy, 1, 1, "#fffeed");
          if (i % 11 === 0) box(i, dy + 4, 1, 1, f.color);
        }
      } else if (f.kind === "ring") {
        if (f.color === "#ff755a")
          sprite(vfx(r.forest ? 14 : 13, pose), x, y, rad * 2.7);
        else {
          ring(x, y, rad * sqrt(u), f.color, 2);
          ring(x, y, rad * u, "#fff5c5", 1);
          if (rad > 35)
            for (let i = 0; i < 8; i++) {
              const a = u + (i * PI) / 4;
              box(
                x + cos(a) * rad * sqrt(u),
                y + sin(a) * rad * sqrt(u),
                2,
                3,
                "#ffda80",
              );
            }
        }
      } else {
        let id = effectIds[f.kind];
        if (f.kind === "leaves" && f.color === "#a3c7ff") id = 2;
        if (f.kind === "pop" && f.color === "#ffda89") id = 5;
        if (id !== undefined) {
          if (id === 3) {
            const hammer = art(
              f.style === 2 ? "fusion" : f.style === 1 ? "evolution" : "weapon",
              f.style === 2 ? 1 : 4,
              pose % 8,
            );
            if (pose <= 3) {
              g.save();
              g.translate(round(x + cos(f.a) * 15), round(y + sin(f.a) * 12));
              g.rotate(-1.5 + pose * 0.82);
              sprite(hammer, 0, -8, 22);
              g.restore();
            }
          }
          if (id === 2) {
            // A star trail travels with the three celestial sword waves.
            if (detailed)
              for (const side of [-1, 0, 1]) {
                const a = f.a + side * 0.33,
                  d = rad * (u + 0.19),
                  dx = cos(a) * d,
                  dy = sin(a) * d;
                sprite(projectile(1, pose), x + dx, y + dy, 25);
              }
            g.restore();
            continue;
          }
          g.globalAlpha *=
            id === 4 || id === 7 || id === 8 || id === 3 ? 0.82 : 1;
          // Meteor impact starts when the falling field reaches its target.
          sprite(
            vfx(id, id === 5 ? 3 + Math.floor(u * 8) : pose),
            x,
            y,
            rad * 2.4,
          );
        }
      }
      g.restore();
    }
    tideFx(g, r, true);
    ritualFX(g, r);
    if (r.ritual && !r.ritual.outro) overlapping = true;
    if (b && r.dunes) overlapping ||= dist(p, b) < 62;
    if (r.sea.marks.length || r.sea.shield || r.pacts.id === 5)
      overlapping = true;
    if (b && !r.dunes) {
      drawBossFx(g, r, true);
      overlapping ||= b.hazards.some(
        (h) => Math.abs(h.x - p.x) < 28 && Math.abs(h.y - p.y) < 46,
      );
    }
    if (eclipseActive) {
      g.save();
      g.translate(round(p.x), round(p.y));
      if (r.requiem.cast) apparition(g, r, () => drawHero(false));
      else if (r.fera.cast) howling(g, r, () => drawHero(false));
      else if (r.colo.cast) cradle(g, r);
      else if (hawkActive) swoop(g, r, () => drawHero(false));
      else conjure(g, r, () => player(g, t, k, r.dir, r.face, -1, lead, r));
      g.restore();
      shots(true);
    } else if (overlapping && !r.ritual?.outro) {
      const s = r.slime;
      g.save();
      g.globalAlpha = 0.9;
      sprite(
        art("slime", s.form, s.frame),
        r.talent.jump?.x ?? s.x,
        (r.talent.jump?.y ?? s.y) - 8,
        20,
      );
      g.translate(round(p.x), round(p.y));
      drawHero(false);
      if (r.tralha.cast) layer(g, r, true);
      if (r.aurora.cast) gateLayer(g, r, true);
      g.restore();
    }
    signals(g, r);
    g.restore();
  }
}
