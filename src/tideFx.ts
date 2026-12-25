import {
  pixels,
  brass as B,
  ink,
  jade as J,
  iris as I,
  ruby as R,
  salt,
  type Ctx,
} from "./pixels";
import { reef } from "./reef";
import { tower, naur } from "./naurArt";
import { Nauro } from "./nauro";
import type { Run, Point } from "./run";
import { at, dir, gap, moonAngle, moonRadius } from "./tide";
import { art } from "./relicArt";
const { cos, sin, PI, round, min, max } = Math;
export function lighthouse(g: Ctx, r: Run) {
  const b = r.encounter;
  if (!(b instanceof Nauro)) return;
  const jumping = b.pose === "special" && b.p * 6.5 > 3.55 && b.p * 6.5 < 4.2;
  naur(
    g,
    b.x,
    b.y,
    r.time,
    r.phase,
    jumping ? "jump" : b.pose,
    jumping ? (b.p * 6.5 - 3.55) / 0.65 : b.p,
    b.move,
    b.angle,
  );
}
export function tideFx(g: Ctx, r: Run, front: boolean) {
  const s = r.sea,
    t = r.time,
    p = r.p,
    b = r.encounter;
  const { dot, box, oval, orb, gem, line, star, path, poly } = pixels(g);
  const cam = r.camera!;
  const show = (q: Point) =>
    q.x > cam.left - 50 &&
    q.x < cam.left + cam.width + 50 &&
    q.y > cam.top - 20 &&
    q.y < cam.top + cam.height + 100;
  const ring = (q: Point, d: number, color: string, steps = 56) => {
    for (let j = 0; j < steps; j++) {
      let a = (j / steps) * 2 * PI + t;
      dot(q.x + d * cos(a), q.y + d * sin(a), color, 2);
    }
  };
  const pointer = (q: Point, color: string) => {
    const x = max(cam.left + 13, min(q.x, cam.left + cam.width - 13)),
      y = max(cam.top + 46, min(q.y, cam.top + cam.height - 24));
    if (x === q.x && y === q.y) return;
    const a = dir(p, q),
      u = { x, y },
      v = at(u, a, 7),
      l = at(u, a + 1.9, 6),
      z = at(u, a - 1.9, 6);
    poly(ink, v.x, v.y, l.x, l.y, z.x, z.y);
    star(x, y, color, 2);
  };
  g.save();
  if (front && b instanceof Nauro) {
    const q = r.phase === 2 ? b.tower : b;
    const lens = { x: q.x, y: q.y - (r.phase === 2 ? 47 : 64) };
    const bright = b.pose === "special" || b.pose === "wind";
    if (b.pose === "wind" || b.pose === "strike" || b.pose === "special") {
      for (const m of s.marks)
        if ((m.type === "beam" || m.type === "sweep") && gap(q, m.a) < 15) {
          line(lens.x, lens.y, m.a.x, m.a.y, R[2] + "aa", 4);
          line(lens.x, lens.y, m.a.x, m.a.y, m.live ? salt : R[4], 2);
        }
    }
    if (bright || b.pose === "recover") {
      const a = bright ? lens : { x: b.x, y: b.y - 24 },
        d = 22 + sin(9 * t) * 4;
      const grad = g.createRadialGradient(a.x, a.y, 1, a.x, a.y, d);
      grad.addColorStop(0, bright ? "#ffebabaf" : "#acffefaa");
      grad.addColorStop(1, "#f59b3200");
      g.fillStyle = grad;
      g.fillRect(a.x - d, a.y - d, d * 2, d * 2);
      if (bright) star(a.x, a.y, salt, 5 + round(3 * sin(t * 7)));
    }
    if (r.boss && r.boss.flash > 0.055) {
      for (let i = 0; i < 8; i++) {
        const u = at(b, i * PI * 0.25, 24);
        star(u.x, u.y - 15, B[5], 2);
      }
    }
  }
  if (!front) {
    if (r.dunes) {
      if (t > 478 && !r.cleared) {
        g.fillStyle = "#422155";
        g.globalAlpha = min(0.23, (t - 478) / 235);
        g.fillRect(cam.left, cam.top, cam.width, cam.height);
        g.globalAlpha = 1;
      }
      for (const q of s.prisms)
        if (show(q)) {
          oval(q.x, q.y, 11, 4, "#45233965");
          gem(q.x, q.y - 7, 7, 12, J);
          line(q.x - 6, q.y - 13, q.x + 6, q.y - 1, J[0], 3);
          line(q.x - 5, q.y - 12, q.x + 5, q.y - 2, salt);
          star(q.x - 1, q.y - 13, J[6], 2 + round(sin(t * 3)));
        }
      for (const f of s.prints) {
        g.globalAlpha = max(0, 1 - (t - f.t) * 0.66);
        oval(f.x, f.y, 2, 1, "#974f4499");
        box(f.x - 1, f.y + 1, 3, 1, "#ffe0a488");
        g.globalAlpha = 1;
      }
    }
    for (const c of r.chests) if (c.legendary) pointer(c, B[4]);
    if (r.pacts.merchant) {
      const { x, y } = r.pacts.merchant;
      pointer({ x, y }, I[5]);
      oval(x, y, 19, 6, "#56223591");
      for (let j = -3; j <= 3; j++)
        orb(x + j * 4, y - 18 + Math.abs(j) * 2, 6, 9, j % 2 ? I : R);
      g.drawImage(reef(1, t), round(x) - 32, round(y) - 56);
      gem(x, y - 16, 4, 5, B);
      star(x, y - 34 + sin(t * 4) * 2, salt, 4);
    }
    if (b instanceof Nauro && r.phase === 2) {
      g.globalAlpha =
        b.pose === "transform" ? b.p : gap(b.tower, p) < 47 ? 0.5 : 1;
      tower(
        g,
        b.tower.x,
        b.tower.y,
        t,
        b.pose === "wind" || b.pose === "special",
        true,
      );
      g.globalAlpha = 1;
      if (b.pose === "special" || b.move === 3) pointer(b.tower, R[4]);
    }
    for (const z of s.clocks) {
      oval(z.center.x, z.center.y, z.rad, z.rad, "#2c78863d");
      ring(z.center, z.rad, "#184566");
      ring(z.center, z.rad - 2, J[5]);
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6,
          u = at(z.center, a, z.rad - 4);
        dot(u.x, u.y, B[5], 2);
      }
      const u = at(z.center, (z.end - t) * -5, z.rad - 8);
      line(z.center.x, z.center.y, u.x, u.y, B[4], 2);
    }
    for (const v of s.plates) {
      oval(v.p.x, v.p.y, 16, 10, "#aa4f16aa");
      gem(v.p.x, v.p.y - 4, 11, 7, B);
    }
    for (const l of s.rays)
      if (l.next - t < 0.2)
        for (const a of l.lines)
          for (let i = 1; i < a.length; i++)
            line(a[i - 1].x, a[i - 1].y, a[i].x, a[i].y, "#d3ffff96");
  }
  for (const m of s.marks) {
    const { type: k, a, b: d, width: w } = m;
    if (m.age < 0) continue;
    const age = m.age - m.wait,
      q = max(0, age / m.life),
      active = age >= 0,
      ang = dir(a, d),
      len = gap(a, d);
    const hostile = [
      "sweep",
      "beam",
      "rush",
      "chain",
      "aim",
      "claw",
      "glass",
    ].includes(k);
    const ray = ["ray", "blood", "star"].includes(k);
    if (
      front !==
      (ray ||
        k === "drop" ||
        k === "bite" ||
        k === "moons" ||
        (hostile && active && k !== "glass"))
    )
      continue;
    if (hostile || ray) {
      const cold = k === "glass" && age > 0.4;
      const bright = cold
        ? J[4]
        : ray
          ? k === "blood"
            ? R[3]
            : k === "star"
              ? B[4]
              : J[4]
          : R[3];
      if (k === "facet") continue;
      if (k === "sweep" || k === "beam") pointer(a, R[4]);
      if (w > 9 || k === "glass") {
        g.save();
        g.translate(round(a.x), round(a.y));
        g.rotate(ang);
        box(0, -w, len, 2 * w, cold ? "#197a8355" : "#93203965");
        for (const side of [-1, 1])
          box(0, w * side, len, 1, cold ? J[5] : R[2]);
        if (k === "chain") {
          for (let j = 0; j < len; j += 7)
            orb(j, sin(j * 0.2) * 2 * (1 - min(1, m.age / m.wait)), 4, 2, B);
          path(ink, 4, len - 8, 0, len + 6, 0, len - 1, -7);
          path(ink, 4, len + 6, 0, len - 1, 7);
          path(B[4], 2, len - 7, 0, len + 5, 0, len - 1, -6);
          path(B[4], 2, len + 5, 0, len - 1, 6);
        }
        if (k === "claw")
          oval(len, 0, w, w, active ? "#ffea9999" : "#a6243955");
        if (k === "glass")
          for (let j = 0; j < len; j += 7)
            gem(j, 3 * sin(j), 3, active && !cold ? 8 : 3, cold ? J : R);
        g.restore();
      } else if (active) {
        line(a.x, a.y, d.x, d.y, ray ? "#1328498a" : "#831a46ab", 2 * w + 3);
        line(a.x, a.y, d.x, d.y, bright, 2 * w);
        line(a.x, a.y, d.x, d.y, salt, ray ? 1 : 3);
        for (let j = 0; j < len; j += 21) {
          const u = at(a, ang, (j + t * 110) % len);
          star(u.x, u.y, bright, 3);
        }
        star(d.x, d.y, salt, 4);
      } else {
        line(a.x, a.y, d.x, d.y, "#911b4399", 2);
        for (let j = 0; j < len; j += 10) {
          const u = at(a, ang, (j + t * 44) % len);
          dot(u.x, u.y, R[5], 3);
        }
        if (k === "sweep")
          for (let j = 0; j < 24; j++) {
            const u = at(a, ang + j * 0.077, 54);
            dot(u.x, u.y, R[2], 2);
          }
      }
    } else if (k === "facet") gem(a.x, a.y, 6, 9, J);
    else if (k === "decoy") {
      g.globalAlpha = 0.68;
      g.drawImage(reef(10, t), round(a.x) - 32, round(a.y) - 56);
      g.globalAlpha = 1;
    } else if (k === "drop" || k === "bite") {
      const u = at(a, ang, len * q);
      if (k === "drop") {
        orb(u.x, u.y - 8 - sin(q * PI) * 10, w, w, R);
      } else {
        for (let j = -1; j <= 1; j += 2)
          for (let i = -1; i <= 1; i++)
            gem(d.x + i * 6, d.y - 7 + j * (3 + 8 * (1 - q)), 3, 4, R);
      }
    } else if (k === "moons") {
      ring(p, moonRadius(age, m.life), "#b18efa88");
      for (let i = 0; i < 6; i++) {
        const u = at(p, moonAngle(age, m.life, i), moonRadius(age, m.life));
        orb(u.x, u.y, 6, 6, I);
        oval(u.x + 2, u.y - 1, 3, 4, J[1]);
        star(u.x - 2, u.y - 3, salt);
      }
    } else if (k === "bash" || k === "rose" || k === "honey") {
      const col = k === "rose" ? R : k === "honey" ? B : J;
      for (let j = 0; j < 48; j++) {
        const u = at(
          a,
          ang + (j / 47 - 0.5) * (k === "honey" ? 6.28 : 2.6),
          w * (0.48 + 0.5 * q),
        );
        dot(u.x, u.y, col[4], 3);
        dot(u.x, u.y, salt);
      }
    } else {
      oval(
        a.x,
        a.y,
        w,
        w,
        k === "ink" ? "#36174d91" : active ? "#ff49379c" : "#7c10414d",
      );
      ring(a, w, R[1], 32);
      ring(a, w - 2, B[5], 32);
      if (!active) ring(a, (w * m.age) / m.wait, R[4], 28);
      if (k === "dive" && !active)
        for (let d of [-1, 1]) dot(a.x + d * 5, a.y - 3, salt, 3);
      if (k === "pinch" && active) {
        for (const side of [-1, 1]) {
          const dx = side * (2 + round(7 * (1 - q) ** 2));
          path(
            ink,
            3,
            a.x + dx,
            a.y + 5,
            a.x + dx * 1.35,
            a.y,
            a.x + dx,
            a.y - 6,
          );
          path(
            B[5],
            1,
            a.x + dx,
            a.y + 5,
            a.x + dx * 1.35,
            a.y,
            a.x + dx,
            a.y - 6,
          );
        }
        if (q > 0.45) star(a.x, a.y, salt, 4);
      }
      if (k === "reef" && active) gem(a.x, a.y - 7, 7, 15, J);
      if (k === "ink")
        for (let i = 0; i < 45; i++) {
          const v = at(a, t + i * 0.36, i * 0.55);
          dot(v.x, v.y, I[1], 4);
        }
    }
  }
  if (front && (s.shield || r.pacts.id === 5)) {
    const full = r.pacts.id === 5,
      w = s.shield,
      h = full ? PI : w && w.rank >= 2 ? 1.18 : 0.915;
    for (let j = 0; j < (w?.evo && !full ? 2 : 1); j++) {
      for (let i = -h; i <= h; i += 0.055) {
        const v = at(p, s.facing + i + j * PI, 22);
        dot(v.x, v.y - 4, ink, 3);
        dot(v.x + 1, v.y - 3, full || s.charges ? J[5] : SILVER, 1);
      }
      if (w) {
        let v = at(p, s.facing + j * PI, 22);
        g.drawImage(
          art(
            w.fusion >= 0 ? "fusion" : w.evo ? "evolution" : "weapon",
            w.fusion >= 0 ? w.fusion : 13,
            t * 8,
          ),
          round(v.x - 8),
          round(v.y - 12),
          16,
          16,
        );
      }
    }
    if (!full)
      for (let i = 0; i < s.charges; i++)
        orb(p.x + i * 6 - 3, p.y + 7, 2, 2, J);
  }
  g.restore();
}
const SILVER = "#9f8599";
