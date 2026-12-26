window.ready = () => !!view;
window.libs = async () =>
  Object.assign(
    window,
    ...(await Promise.all(
      [
        "contactArt",
        "oldGuard",
        "draw",
        "combatArt",
        "catalog",
        "heroArt",
        "boar",
        "reef",
        "relicArt",
        "pixels",
        "bossStage",
        "data",
        "pacts",
        "heroes",
        "bellArt",
      ].map((k) => import("/src/" + k + ".ts")),
    )),
  );
function panel(w, h, s = 1) {
  const c = document.createElement("canvas");
  c.width = w * s;
  c.height = h * s;
  let g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.scale(s, s);
  g.fillStyle = "#181329";
  g.fillRect(0, 0, w, h);
  return g;
}
function lab(g, name, x, y, size = 12, col = "#ffdfac") {
  g.fillStyle = col;
  g.font = "bold " + size + 'px "Pixelify Sans", sans-serif';
  g.textAlign = "center";
  g.fillText(name, x, y);
}
function setup(id = 2, map = 0, h = 0, skin = 0) {
  const local = fresh();
  local.hero = h;
  local.suits[h] = skin;
  local.shake = false;
  let r = new Run(id, local, [], undefined, map);
  r.spawnIn = r.nextWave = r.nextChest = r.nextElite = r.need = 99999;
  r.enemies = [];
  return r;
}
window.roster = () => {
  let g = panel(792, 380, 2);
  for (let m = 0; m < 5; m++) {
    lab(g, realms[m].name, 396, 14 + 76 * m);
    for (let i = 0; i < (m < 2 ? 10 : 11); i++) {
      let x = i * 72 + 36,
        y = 76 * m + 67,
        k = i < 8 ? i : m < 2 ? 15 - i : [1, 6, 5][i - 8];
      g.fillStyle = ["#372541", "#1a3732", "#694044", "#354977", "#4c283a"][m];
      g.fillRect(x - 35, y - 49, 70, 57);
      g.save();
      g.translate(x, y);
      if (m < 2 && i >= 8 && !(m === 1 && k === 7))
        g.drawImage(guardCel(k === 7 ? 0 : m ? 2 : 1, 1, 0), -35, -43);
      else if (m < 2) {
        const row = m === 1 && k === 7 ? boarRow(i >= 8, 0) : k;
        const size = i >= 8 ? 48 : 32;
        g.drawImage(
          m === 1 ? view.sprites : mobs,
          32,
          row * 32,
          32,
          32,
          -size / 2,
          -size + 2,
          size,
          size,
        );
      } else if (m === 2) g.drawImage(reef(i, 0.31, false, false), -32, -56);
      else mist(g, m, k, i >= 8, 0.31, 0);
      g.restore();
    }
  }
  return g.canvas.toDataURL();
};
window.archers = () => {
  let g = panel(448, 258, 3);
  for (let i = 0; i < 7; i++) {
    let r = setup(2, 0, i),
      x = 32 + i * 64;
    for (let j = 0; j < 5; j++) {
      let dir = [2, 2, 0, 1, 2][j],
        face = j === 1 ? -1 : 1;
      let y = 36 + j * 46;
      g.fillStyle = j % 2 ? "#49354d" : "#292242";
      g.fillRect(x - 31, y - 35, 62, 44);
      g.save();
      g.translate(x, y);
      r.build.slots[0].evolved = j === 4;
      player(g, 0, 2, dir, face, 1, r.build.slots[0], r);
      g.restore();
    }
    lab(g, heroes[i][0], x, 245, 8);
  }
  return g.canvas.toDataURL();
};
window.guards = () => {
  let g = panel(400, 207, 3);
  for (let i = 0; i < 5; i++)
    lab(
      g,
      ["Elite anterior", "Passo", "Preparo", "Ataque", "Perfil"][i],
      40 + i * 80,
      15,
      10,
    );
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 5; i++) {
      let x = 40 + i * 80,
        y = 69 + 60 * j;
      g.fillStyle = ["#442943", "#472a39", "#1a3538"][j];
      g.fillRect(x - 39, y - 48, 78, 58);
      g.save();
      g.translate(x, y);
      if (!i)
        g.drawImage(
          j === 2 ? view.sprites : mobs,
          32,
          j ? 192 : 224,
          32,
          32,
          -22,
          -42,
          44,
          44,
        );
      else {
        if (i === 4) g.scale(-1, 1);
        g.drawImage(guardCel(j, i % 4, i === 4 ? 0 : i - 1), -35, -43);
      }
      g.restore();
    }
  return g.canvas.toDataURL();
};
window.contacts = () => {
  let g = panel(525, 548, 2);
  lab(g, "Tiny Relics     /     Impactos   •   0.9.0", 262, 18, 15);
  for (let i = 0; i < 12; i++) {
    let y = i * 43 + 28;
    g.fillStyle = i % 2 ? "#34263c" : "#24304a";
    g.fillRect(3, y, 519, 42);
    lab(g, weapons[i].name, 84, y + 25, 11);
    for (let j = 0; j < 8; j++)
      g.drawImage(
        contactCel(100 + i, [0, 1, 2, 3, 4, 6, 8, 10][j]),
        159 + j * 46,
        y + 1,
      );
  }
  return g.canvas.toDataURL();
};
window.study9 = (i) => {
  demoId = i;
  slowMo = false;
  combatPage();
  for (let k = 0; k < 15; k++) animateCombat(1 / 30);
  let before = studyStep;
  slowMo = true;
  for (let k = 0; k < 30; k++) animateCombat(1 / 30);
  if (before !== 30 || studyStep !== 60)
    throw Error(i + " speed " + before + " " + studyStep);
  let cnt = 0,
    peak = 0,
    buf;
  for (let k = 0; k < 185; k++) {
    animateCombat(1 / 30);
    let q = studyRun.fx.filter((f) => f.style >= 100).length;
    cnt += q;
    if (q > peak || k === 8) {
      peak = q;
      buf = document.getElementById("arenaStudy").toDataURL();
    }
  }
  if (i >= 68 && studyStep !== 5) throw Error("reset " + studyStep);
  return [cnt, buf];
};
let rr, heading9;
window.scene9 = (j) => {
  const map = [0, 0, 1, 0, 1, 2, 3, 4, 3, 4][j];
  const ids = [
    [2],
    [2],
    [2],
    [0, 1],
    [4, 6, 7],
    [9, 11, 10, 5],
    [2, 8, 3, 1],
    [4, 7, 6, 9],
    [2, 3, 8, 1],
    [0, 5, 11, 10],
  ][j];
  const r = (rr = setup(ids[0], map, [0, 1, 3, 1, 0, 4, 3, 5, 2, 1][j]));
  let seed = 75;
  r.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  view.map = view.terrain(map);
  view.cx = r.p.x;
  view.cy = r.p.y;
  r.build.slots = ids.map((id, i) => ({
    ...slot(id),
    level: j < 2 ? 1 : 6,
    evolved: j >= 4 && i % 2 === 1,
    fusion: j === 6 && !i ? 3 : -1,
    cooldown: 0.48 + i * 0.23,
  }));
  r.build.slime = j % 7;
  r.build.morphed = true;
  r.save.text = false;
  let title = [
    "Arco do Bosque",
    "Cavaleiro   /   Disparo à esquerda",
    "Caçadora   /   Disparo diagonal",
    "Ruínas   /   Cavaleiro e Cogumelo",
    "Floresta   /   Ent e Javali",
    "Dunas   /   Biscoito e bolhas",
    "Geleira   /   Arco da Aurora",
    "Campanário   /   Mel e esporos",
    "Iria",
    "Vésper",
  ][j];
  if (j >= 8) {
    r.time = 541;
    r.summon();
    const z = r.ritual;
    z.phase = r.phase = 2;
    z.body.hp = z.body.max * 0.47;
    z.special = true;
    z.lastBell = z.age;
    Object.assign(z.body, { x: r.p.x + 96, y: r.p.y - 14 });
    z.prepare(r, j === 8 ? 1 : 4);
    z.turn = 1;
    title += "   /   " + z.name;
  }
  heading9 = title;
  for (let i = 0; i < (j < 3 ? 1 : j < 5 ? 10 : j < 8 ? 44 : 12); i++) {
    let a = 2.4 * i,
      d = 76 + ((i * 39) % 122);
    let [dx, dy] =
      j < 3
        ? [
            [88, 0],
            [-90, 0],
            [68, -48],
          ][j]
        : j < 5 && i < 2
          ? [
              [109, -17],
              [-90, 15],
            ][i]
          : [Math.cos(a) * d, Math.sin(a) * d * 0.54];
    let k = j < 3 ? 2 : j < 5 && i < 2 ? 7 - i : i % 8;
    let e = r.spawn(k, j >= 3 && j < 5 && i < 2);
    Object.assign(e, {
      x: r.p.x + dx,
      y: r.p.y + dy,
      face: dx < 0 ? 1 : -1,
      cd: j < 3 ? 99 : 0.72 + i * 0.12,
    });
    if (j < 3) e.v = 0;
    if (j < 3 || e.elite) e.hp = e.max = 500;
  }
};
window.more9 = (which) => {
  let slime = which === 6,
    count = [7, 7, 8, 6, 6, 7, 7][which],
    map = which % 5;
  let g = panel(680, 164 * Math.ceil(count / 2) + 24, 2);
  view.map = view.terrain(map);
  lab(
    g,
    slime ? "Companheiros" : which === 5 ? "Ceifador" : realms[map].boss,
    340,
    17,
    14,
  );
  for (let i = 0; i < count; i++) {
    const r = setup(2, map),
      c = panel(332, 139);
    view.cx = r.p.x;
    view.cy = r.p.y;
    r.inv = 10;
    r.confirmed = true;
    let name = "Padrão " + (i + 1);
    if (slime) {
      r.build.morphed = true;
      r.build.slime = i;
      r.slimeCd = 0.25;
      r.build.slots[0].cooldown = 20;
      Object.assign(r.spawn(2), { v: 0, x: r.p.x + 33, y: r.p.y });
      r.drops.push({ x: 520, y: 245, value: 1 });
      name = slimes[i][0];
    } else {
      if (which === 5) r.arrive(true);
      else r.summon();
      r.boss.hp = r.boss.max * 0.45;
      r.phase = 2;
      if (r.ritual) {
        const z = r.ritual;
        z.phase = 2;
        z.special = true;
        z.lastBell = z.age;
        Object.assign(z.body, { x: r.p.x + 74, y: r.p.y - 8 });
        z.prepare(r, i);
        name = z.name;
      } else r.encounter.start(r, i);
    }
    for (let k = 0; k < (slime ? 33 : 58); k++) {
      r.stepGame(1 / 60, slime ? 0.6 : 0.18, 0);
      if (k % 4 === 0) {
        c.setTransform(1, 0, 0, 1, 0, 0);
        view.draw(c, r, 332, 139, 1 / 15);
      }
    }
    const x = (i % 2) * 340 + 4,
      y = 24 + Math.floor(i / 2) * 164;
    g.drawImage(c.canvas, x, y);
    lab(g, name, x + 166, y + 153, 10);
  }
  return g.canvas.toDataURL();
};
window.align9 = () => {
  let g = panel(576, 330, 2);
  for (let i = 0; i < 8; i++) {
    const a = [
        Math.PI,
        0,
        -Math.PI / 2,
        Math.PI / 2,
        Math.PI * 1.25,
        -Math.PI / 4,
        Math.PI * 0.75,
        Math.PI / 4,
      ][i],
      r = setup(2, 1, 3);
    view.map = view.terrain(1);
    view.cx = r.p.x;
    view.cy = r.p.y;
    Object.assign(r.spawn(0), {
      x: r.p.x + 69 * Math.cos(a),
      y: r.p.y + 69 * Math.sin(a),
      v: 0,
      hp: 999,
    });
    r.build.slots[0].cooldown = 0.26;
    for (let k = 1; k <= 25; k++) {
      r.stepGame(1 / 60, 0, 0);
      if (![15, 18, 22].includes(k)) continue;
      let c = panel(480, 320);
      view.draw(c, r, 480, 320, 1 / 60);
      g.drawImage(
        c.canvas,
        193,
        122,
        94,
        75,
        (i % 2) * 288 + 94 * [15, 18, 22].indexOf(k) + 3,
        Math.floor(i / 2) * 77 + 21,
        94,
        75,
      );
    }
  }
  lab(
    g,
    "Caçadora     /     8 direções     •     tensão, soltura e voo",
    288,
    14,
    12,
  );
  return g.canvas.toDataURL();
};
window.stress9 = () => {
  let g = panel(660, 580);
  for (let i = 0; i < 4; i++) {
    let map = i % 2 ? 4 : 2;
    scene9(map === 4 ? 7 : 5);
    let r = rr;
    r.save.particles = i < 2;
    for (let k = 0; k < 84; k++) r.stepGame(1 / 60, 0, 0.15);
    for (let j = 0; j < 2; j++) {
      let c = panel(j ? 132 : 190, j ? 238 : 117);
      view.draw(c, r, c.canvas.width, c.canvas.height, 1 / 30);
      g.drawImage(
        c.canvas,
        (i % 2) * 330 + (j ? 195 : 3),
        Math.floor(i / 2) * 286 + 32 + (j ? 0 : 60),
      );
    }
    lab(
      g,
      realms[map].name + "  /  " + (i < 2 ? "Completo" : "Reduzido"),
      165 + (i % 2) * 330,
      19 + Math.floor(i / 2) * 286,
      12,
    );
  }
  return g.canvas.toDataURL();
};
const atlas9 = panel(288, 180);
// Sample real grant events and combat in isolation. Stat bonuses need no permanent aura.
window.perks9 = () => {
  const g = panel(744, 870, 2);
  view.map = view.terrain(0);
  for (let i = 0; i < 24; i++) {
    const id = i % 12,
      bless = i >= 12,
      r = setup(bless ? [2, 4, 0, 1, 2, 2, 0, 8, 2, 1, 0, 2][id] : 2);
    const c = panel(180, 116);
    view.cx = r.p.x;
    view.cy = r.p.y;
    r.mode = "level";
    r.offers = [
      {
        kind: bless ? "blessing" : "passive",
        id,
        bonus: [18, 14, 12, 12, 10, 15, 2, 7, 7, 16, 18, 1][id],
      },
    ];
    r.build.choose(r, 0);
    const e = Object.assign(r.spawn(2), {
      x: r.p.x + 35,
      y: r.p.y,
      cd: 90,
      v: 0,
      hp: 500,
    });
    Object.assign(r.spawn(2), {
      x: r.p.x + 62,
      y: r.p.y - 15,
      cd: 90,
      v: 0,
      hp: 500,
    });
    r.random = () => 0.01;
    if (bless) {
      if (id === 0) r.volleys[2] = 4;
      if (id === 5) r.drops.push({ ...r.p, value: 1 });
      if (id === 7) e.frozen = 2;
      if (id === 9) {
        r.hp = 1;
        r.inv = 0;
        r.hurt(90);
      }
      if (id === 10) e.hp = 1;
    }
    for (let k = 0; k < (bless ? 18 : 7); k++)
      r.stepGame(1 / 60, 0, id === 4 ? 0.4 : 0);
    view.draw(c, r, 180, 116, 1 / 60);
    const x = 3 + (i % 4) * 186,
      y = 5 + Math.floor(i / 4) * 145;
    g.drawImage(c.canvas, x, y);
    lab(g, (bless ? boons : passiveInfo)[id][0], x + 90, y + 131, 10);
  }
  return g.canvas.toDataURL();
};
