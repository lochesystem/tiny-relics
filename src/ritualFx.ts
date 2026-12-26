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
    if ([0, 2, 4, 5].includes(z.move) && !(z.kind === 1 && z.move === 4))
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
    if (z.move === 1 && z.kind === 1) {
      for (let i = -5; i <= 5; i++)
        if (i) {
          const h = at(e, z.angle + i * 0.235, 55);
          line(x, y, h.x, h.y, s[4]);
          star(h.x, h.y, s[5], 2);
        }
    }
    if (z.move === 1 && z.kind !== 1 && !z.hunt)
      for (let k = 0; k < (z.phase > 1 ? 16 : 12); k++) {
        let m = at(e, z.angle + (k * 2 * PI) / (z.phase > 1 ? 16 : 12), 49);
        oval(m.x, m.y, 4, 6, ink);
        box(m.x - 3, m.y - 4, 7, 8, k ? a[3] : s[1]);
        box(m.x - 2, m.y - 3, 4, 6, k ? a[5] : s[2]);
        if (k) star(m.x, m.y, salt, 2);
      }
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
      lane(h.a, h.b, h.r, u >= 0);
      for (let i = 0; i < 1; i += 0.06)
        oval(
          h.a.x + (h.b.x - h.a.x) * i,
          h.a.y + (h.b.y - h.a.y) * i,
          3,
          2,
          b[4],
        );
      const m = h.kind === "pendulum" ? h.b : h.a;
      oval(m.x, m.y, 11, 11, ink);
      oval(m.x, m.y, 9, 9, b[3]);
      star(m.x, m.y, b[5], 6);
    } else if (h.kind === "seam") {
      ring(h.a, h.r, a[5]);
      ring(h.a, h.r * min(1, h.age / h.wait), a[3]);
      if (z.hunt && u >= 0) {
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
      cos(z.angle) < 0 ? -1 : 1,
    );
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
