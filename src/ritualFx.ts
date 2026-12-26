import { insignia, tether } from "./sovereignArt.ts";
import { phantomBlade, veil, reapArc } from "./reaperArt.ts";
import { surface } from "./pixels.ts";
let shade: Ctx | undefined;
import {
  type Ctx,
  pixels,
  brass as b,
  jade as j,
  iris as v,
  steel as s,
  ruby as red,
  ink,
  salt,
} from "./pixels.ts";
import type { Run, Point } from "./run.ts";
import { at, dir, gap } from "./tide.ts";
import { sovereign, deathArt, blade, bell } from "./bellArt.ts";
import { art } from "./relicArt.ts";
const { round: R, sin, cos, PI, max, min } = Math;
export function ritualFX(g: Ctx, r: Run) {
  const z = r.ritual;
  if (!z) return;
  const { line, path, gem, star, oval, poly, dot, box } = pixels(g);
  const e = z.body,
    { x, y } = e,
    t = r.time,
    p = r.p,
    q = z.q,
    a = z.kind === 1 ? s : z.kind ? b : red;
  const ring = (p: Point, d: number, c: string, l = 1) => {
    for (let k = 0; k < 96; k++)
      if (k / 96 <= l) {
        let m = at(p, (k * PI) / 48, d);
        dot(m.x, m.y, c, k % 8 ? 1 : 2);
      }
  };
  function lane(p: Point, m: Point, d: number, active: boolean, locked = true) {
    const w = gap(p, m),
      c = locked ? a : b;
    g.save();
    g.translate(R(p.x), R(p.y));
    g.rotate(dir(p, m));
    box(0, -d, w, 2 * d, c[3] + (active ? "a3" : "42"));
    for (let k of [-1, 1]) {
      box(0, k * d, w, 1, c[4]);
      for (let i = (t * 48) % 16; i < w - 9; i += 16)
        line(i, k * d, i + 5, k * (d - 4), c[5]);
    }
    if (active) {
      poly(c[5], 0, 0, w * 0.6, -6, w + 4, 0, w * 0.54, 5);
      line(0, 0, w, 0, salt, 3);
      for (let h = 0; h < 13; h++)
        star((h * 37 + t * 138) % w, sin(h * 13 + t) * d, c[5], 1);
    }
    g.restore();
  }
  g.save();
  if (z.outro) {
    const t = z.outro;
    g.globalAlpha = max(0, 1 - t * 1.8);
    deathArt(g, x, y, t, 3, 0, 0, true, 1, true);
    g.globalAlpha = 1;
    g.save();
    g.translate(R(x), R(y + 12 - absBounce(t)));
    g.rotate(-0.21);
    line(-28, 0, 20, 0, ink, 5);
    line(-28, 0, 20, 0, b[3], 2);
    blade(g, 20, 0, 1.57);
    g.restore();
    for (let i = 0; i < 5; i++) {
      let m = at(e, PI * 1.15 + i * 0.56, 58);
      g.globalAlpha = min(1, max(0, (t - 0.5 - i * 0.15) * 5));
      bell(g, m.x, m.y, i, t);
    }
    g.globalAlpha = 1;
    bell(g, x, y - 7, 5, t);
    let u = min(1, t / 1.55);
    g.drawImage(
      art("slime", r.slime.form, 8 + t * 12),
      R(r.slime.x * (1 - u) + (x - 7) * u) - 14,
      R(
        r.slime.y * (1 - u) +
          y * u -
          16 -
          14 * sin(u * PI) -
          8 * max(0, sin((t - 1.55) * 6)),
      ),
      28,
      28,
    );
    if (t > 1.55) {
      star(x, y - 2, salt, 5);
      ring(e, (t - 1.55) * 65, b[5]);
    }
    g.restore();
    return;
  }
  if (z.portal) {
    const u = z.portal;
    for (let k = 0; k < 4; k++) ring(u, 12 + ((t * 18 + 4 * k) % 14), j[k + 2]);
    star(u.x, u.y, salt, 5);
  }
  if (!z.kind && z.phase === 3) {
    const travel = z.pose === "transform" ? q : 1;
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6 + t * 0.14,
        d = 38 + travel * (10 + 8 * sin(i * 19)),
        u = at(e, a, d);
      const last = at(e, a + 0.31, d - 2);
      if (i % 3) line(u.x, u.y, last.x, last.y, "#e7a6bd88");
      const inner = at(e, a, d - 5);
      line(u.x, u.y, inner.x, inner.y, b[4], 2);
      if (!(i % 3)) gem(u.x, u.y, 2, 4, red);
    }
  }
  if (z.rescue)
    for (let i = 0; i < 5; i++) {
      let u = at(p, t * 1.5 + i * 1.257, z.age < 1 ? 25 : 15);
      if (z.age < 1) {
        g.save();
        g.translate(R(u.x), R(u.y - 10));
        g.scale(0.48, 0.48);
        bell(g, 0, 0, i, t);
        g.restore();
      } else dot(u.x, u.y - 8, b[5], 2);
    }
  if (z.pose === "wind") {
    if (
      [0, 2, 4, 5].includes(z.move) &&
      !(z.kind === 1 && z.move === 4) &&
      !(z.kind === 2 && z.move === 2)
    )
      if (z.hunt && z.move === 2)
        lane(e, at(e, z.angle, 144), 9, false, z.timer <= 0.5);
      else lane(e, z.goal, 12, false, z.timer <= 0.5);
    if (z.move === 5 && !z.kind)
      for (let k of [-1, 1])
        line(
          x,
          y,
          x + cos(z.angle + k * q) * 42,
          y + sin(z.angle + k * q) * 42,
          b[4],
          2,
        );
    if (z.kind === 2 && z.move === 2) {
      ring(e, 101, b[4]);
      for (let i = -8; i <= 8; i++) {
        let h = at(e, z.angle + i * 0.118, 102);
        star(h.x, h.y, b[5], 2);
      }
    }
    if (z.kind === 1 && z.move === 2) {
      for (let i = 0; i < 5; i++) {
        const m = at(e, z.angle, 28 + 26 * i);
        star(m.x, m.y, s[5], 2 + R(2 * q));
      }
    }
    if (z.move === 1 && !z.kind && !z.hunt)
      for (let k = 0; k < (z.phase > 1 ? 16 : 12); k++) {
        let m = at(e, z.angle + (k * 2 * PI) / (z.phase > 1 ? 16 : 12), 49);
        oval(m.x, m.y, 4, 6, ink);
        box(m.x - 3, m.y - 4, 7, 8, k ? a[3] : s[1]);
        box(m.x - 2, m.y - 3, 4, 6, k ? a[5] : s[2]);
        if (k) star(m.x, m.y, salt, 2);
      }
  }
  for (const m of z.debris) {
    const f = m.age / 0.34;
    g.globalAlpha = 1 - f;
    for (let k of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const x = m.x + k * (4 + f * (i + 2) * 5),
          y = m.y - (8 + i * 4) * sin(f * PI) + i - 2;
        if (z.kind === 1) gem(x, y, 1, 2, s);
        else {
          line(x, y, x + k * 3, y + 2, b[3], 2);
          dot(x, y, b[5], 2);
        }
      }
    g.globalAlpha = 1;
  }
  for (let h of z.dangers) {
    const u = (h.age - h.wait) / h.life;
    if (h.kind === "echo") {
      lane(h.a, h.b, h.r, u >= 0);
      const pt = at(h.a, dir(h.a, h.b), max(0, u) * gap(h.a, h.b));
      g.save();
      g.translate(R(pt.x), R(pt.y + 6));
      g.scale(1, -0.65);
      g.globalAlpha = u < 0 ? 0.25 : 0.54;
      sovereign(g, 1, 0, 0, t, 2, u < 0 ? 0.9 : 0, u < 0 ? 0 : sin(u * PI));
      g.restore();
    } else if (h.kind === "pendulum" || h.kind === "pull") {
      const hook = h.kind === "pull";
      const point = hook ? h.a : h.b;
      const k = hook && u < 0 ? max(0, 1 + u * 4) : 1;
      const tip = at(e, dir(e, point), gap(e, point) * k);
      if (hook || u < 0) lane(h.a, h.b, h.r, false);
      tether(g, e, tip, max(0, u), hook);
      if (u >= 0) star(tip.x - 6, tip.y - 4, b[5], 2 + R(2 * sin(u * PI)));
    } else if (h.kind === "seam") {
      ring(h.a, h.r, a[5]);
      ring(h.a, h.r * min(1, h.age / h.wait), a[3]);
      if (z.kind) {
        const id = (z.kind - 1) * 6 + (h.r === 21 ? 5 : h.r === 14 ? 2 : 3);
        const lift = min(1, max(0, -u));
        if (z.kind === 2) {
          const drop = R(62 * lift * lift);
          if (u < 0) {
            g.save();
            g.globalAlpha = min(1, h.age * 6);
            for (let i = 0; i < 6; i++)
              oval(h.a.x, h.a.y - drop - 24 - i * 6, 2, 3, b[i % 2 ? 2 : 4]);
            insignia(g, id, h.a.x, h.a.y - drop, 0);
            g.restore();
          } else {
            insignia(g, id, h.a.x, h.a.y - 3 * sin(u * PI), u);
            for (let k of [-1, 1])
              for (let j = 0; j < 4; j++) {
                const off = R((15 + j * 3) * u);
                line(
                  h.a.x + k * off,
                  h.a.y - j * sin(u * PI) * 4,
                  h.a.x + k * (off + 3),
                  h.a.y - (j + 1) * sin(u * PI) * 4,
                  b[5],
                  2,
                );
              }
          }
        } else if (u >= 0) insignia(g, id, h.a.x, h.a.y, u);
        else
          for (let k = 0; k < 6; k++) {
            const m = at(h.a, (k * PI) / 3, h.r * lift);
            line(h.a.x, h.a.y, m.x, m.y, s[4]);
            dot(m.x, m.y, salt, 2);
          }
      } else if (z.hunt && u >= 0) {
        for (let k = -1; k <= 1; k++) {
          const height = sin(PI * u) * (k ? 20 : 31);
          path(
            red[3],
            3,
            h.a.x + k * 7,
            h.a.y,
            h.a.x + k * 7 + k * 6,
            h.a.y - height,
          );
          phantomBlade(
            g,
            h.a.x + k * 7 + k * 6,
            h.a.y - height,
            -PI / 2 + k * 0.35,
            t,
            3,
          );
        }
      } else if (u >= 0)
        for (let k = -2; k <= 2; k++)
          poly(
            a[5],
            h.a.x + k * 6 - 4,
            h.a.y + 4,
            h.a.x + k * 6,
            h.a.y - 8 - 20 * sin(u * PI),
            h.a.x + k * 6 + 4,
            h.a.y + 4,
          );
    } else if (h.kind === "throw" || h.kind === "return") {
      lane(h.a, h.b, h.r, false);
      // Keep the scythe spinning at the apex until the return becomes active.
      const waiting =
        z.hunt &&
        h.kind === "return" &&
        !z.dangers.some((d) => d.kind === "throw");
      if (u >= 0 || waiting) {
        let m = at(h.a, dir(h.a, h.b), gap(h.a, h.b) * max(0, u));
        g.save();
        g.translate(R(m.x), R(m.y));
        g.scale(0.54, 0.54);
        g.rotate(t * 17);
        line(-12, 12, 0, -12, b[3], 4);
        blade(g, 0, -12, 0.35, a);
        g.restore();
      }
    } else if (z.kind && h.kind === "cut") {
      lane(h.a, h.b, h.r, false);
    } else lane(h.a, h.b, h.r, u >= 0);
  }
  if (z.fake) {
    g.globalAlpha = 0.46;
    bell(g, z.fake.x, z.fake.y, 4);
    g.globalAlpha = 1;
  }
  if (z.target) {
    ring(z.target, 15, b[5], 1 - q);
    const ty = z.target.y - 34 + R(sin(t * 8) * 2);
    path(ink, 4, z.target.x - 4, ty, z.target.x, ty + 4, z.target.x + 4, ty);
    path(b[5], 2, z.target.x - 4, ty, z.target.x, ty + 4, z.target.x + 4, ty);
    if (z.kind === 1) {
      const { x, y } = z.target;
      oval(x, y, 13, 8, "#1e254e");
      oval(x, y, 12, 7, "#74e1ff");
      for (let i = 0; i < 6; i++) {
        const m = at(z.target, (i * PI) / 3, 13);
        path(ink, 2, x, y, (m.x + x) / 2 + 2, (m.y + y) / 2 - 1, m.x, m.y);
        line(m.x, m.y, m.x + 3, m.y + 2, salt);
      }
      gem(x, y - 2, 3, 4, s);
    } else bell(g, z.target.x, z.target.y - 3, 5, t);
    star(z.target.x + 8, z.target.y - 10, b[5], 2);
  }
  if (z.exposed || z.pose === "transform" || z.pose === "intro")
    ring(e, 34 + 3 * sin(t * 6), z.exposed ? b[5] : a[4], 1 - q);
  let wind = z.pose === "wind" ? min(1, q * 1.6) : 0,
    swing = z.pose === "attack" ? sin(q * PI) : 0;
  if (z.kind) {
    const owl = z.kind === 1,
      active = z.pose === "attack",
      flight = owl && active && [1, 4].includes(z.move);
    const chain = !owl && active && [2, 4].includes(z.move);
    if (active) {
      wind = max(0, 1 - 5 * q);
      if (!owl)
        swing = chain
          ? 0.5 + 0.28 * sin(q * PI * 2)
          : sin(PI * min(1, q * 1.5)) ** 2;
      if (flight) swing = sin(q * PI * 2) * 0.35;
    }
    const face = cos(z.angle) < 0 ? -1 : 1;
    const stride = owl
      ? flight
        ? sin(q * PI) * z.flank
        : z.pose === "walk"
          ? 0.5 * z.flank
          : 0
      : z.pose === "walk"
        ? sin(t * 14)
        : 0;
    if (flight) {
      for (let k of [-1, 1])
        for (let i = 1; i < 5; i++) {
          const yy = y - 8 + i * 5 + sin(t * 9 + i) * 5;
          star(x + k * (47 - i * 3), yy, s[5], (i % 2) + 1);
        }
    }
    if (z.pose === "transform") {
      for (let i = 0; i < 8; i++) {
        const m = at(e, (i * PI) / 4 + q * 1.8, 34 + 20 * sin(PI * q));
        g.globalAlpha = sin(q * PI);
        insignia(g, owl ? 4 : 7, m.x, m.y - 12, q, (i * PI) / 4 + q * 1.8);
      }
      g.globalAlpha = 1;
    }
    sovereign(
      g,
      z.kind,
      x,
      y,
      t,
      z.phase,
      wind,
      swing,
      z.exposed,
      face,
      stride,
      chain,
    );
    // Keep the active edge visible above wings and armor.
    for (const h of z.dangers) {
      if (h.kind === "pendulum")
        insignia(
          g,
          8,
          h.b.x,
          h.b.y,
          max(0, (h.age - h.wait) / h.life),
          dir(h.a, h.b) - PI / 2,
        );
      if (h.kind === "cut" && h.age >= h.wait)
        insignia(
          g,
          owl ? 0 : 6,
          x + face * (owl ? 11 : 29 + R(22 * swing)),
          y + (owl ? 9 : 15),
          h.age / h.life,
          owl ? z.angle : 0,
        );
    }
    if (z.impact && z.exposed && q < 0.24)
      insignia(g, owl ? 2 : 6, z.impact.x, z.impact.y, q / 0.24);
    for (const k of z.knives) {
      if (k.delay > 0.42) continue;
      const f = min(1, k.delay / 0.42);
      g.globalAlpha = 1 - 0.85 * f * f;
      const m = at(k, k.angle + PI / 2, 10 * f * f);
      insignia(g, z.emblem, m.x, m.y - 7, (t * 1.55) % 1, k.angle + f * f);
    }
    g.globalAlpha = 1;
  }
  if (!z.kind) {
    for (let m of z.images) {
      g.globalAlpha = 0.48;
      deathArt(
        g,
        m.x,
        m.y,
        t,
        z.phase,
        wind,
        swing,
        false,
        p.x < m.x ? -1 : 1,
        false,
        true,
      );
    }
    const attacking = z.pose === "attack";
    const face = cos(z.angle) < 0 ? -1 : 1;
    const rush = z.hunt && attacking && [0, 4, 5].includes(z.move);
    const casting = z.hunt && [1, 3, 6].includes(z.move);
    const cast = casting
      ? z.pose === "wind"
        ? wind
        : attacking
          ? min(1, (1 - q) * 3)
          : 0
      : 0;
    if (z.hunt && attacking) {
      wind = max(0, 1 - q * 4);
      if (casting) swing = 0;
    }
    if (casting) wind *= 0.24;
    if (rush) {
      for (let i = 3; i > 0; i--) {
        const m = at(e, z.angle + PI, min(gap(e, z.from), i * 11));
        g.globalAlpha = 0.1 * (4 - i) * sin(q * PI);
        deathArt(
          g,
          m.x,
          m.y,
          t - i * 0.04,
          z.phase,
          wind,
          swing,
          false,
          face,
          false,
          true,
          0,
          1,
        );
      }
    }
    if (z.hunt && z.pose === "veil") {
      for (let exit of [false, true]) {
        const m = exit ? z.goal : z.from,
          amount = exit ? 1 - q : q;
        veil(g, m.x, m.y, amount, z.phase);
        const c = (shade ??= surface(144));
        c.clearRect(0, 0, 144, 144);
        deathArt(c, 72, 72, t, z.phase, amount, 0, false, face, false, true);
        for (let i = 0; i < 144; i += 2) {
          const f = min(1, max(0, amount * 2 - i / 144 - 0.15 * sin(i * 11)));
          g.globalAlpha = 1 - f;
          g.drawImage(
            c.canvas,
            0,
            i,
            144,
            2,
            R(m.x - 72 + f * 32 * sin(i * 17)),
            R(m.y - 72 + i - 19 * f),
            144,
            2,
          );
        }
        g.globalAlpha = 1;
      }
    } else {
      g.globalAlpha = z.portal ? 0.32 : gap(p, e) < 32 ? 0.72 : 1;
      deathArt(
        g,
        x,
        y,
        t,
        z.phase,
        wind,
        swing,
        z.exposed,
        cos(z.angle) < 0 ? -1 : 1,
        z.pose === "attack" &&
          z.move === 2 &&
          (!z.hunt || (z.span - z.timer >= 0.06 && z.timer > 0.05)),
        false,
        cast,
        rush ? 1 : z.hunt && z.pose === "walk" ? 0.5 : 0,
      );
      if (rush) reapArc(g, x, y - 5, z.angle, q, z.phase);
    }
    for (const k of z.knives) {
      if (k.delay > 0.4) continue;
      const f = max(0, (k.delay - 0.09) / 0.31),
        d = f * f;
      const m = at(k, k.angle + PI / 2, d * 16);
      g.globalAlpha = 1 - f * 0.92;
      phantomBlade(
        g,
        m.x,
        m.y - 7,
        k.angle - d * 1.7,
        t + k.angle + 7,
        z.phase,
        true,
      );
      if (k.delay < 0.15) star(k.x, k.y - 7, salt, 2);
    }
  }
  g.restore();
}
function absBounce(t: number) {
  return max(0, 1 - t) * Math.abs(cos(t * 9)) * 23;
}
