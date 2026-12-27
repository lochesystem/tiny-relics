const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    p.on("pageerror", (e) => console.log(e.message.slice(0, 130)));
    await p.goto(
      "file://" +
        path.resolve("../Tiny-Relics-Fera-do-Avesso.html") +
        "?capture",
    );
    await p.waitForFunction(() => window.ready, null, { timeout: 15000 });
    const old = ["before", "beforealt"].map(
      (f) =>
        "data:image/png;base64," +
        fs.readFileSync("fera-lab/" + f + ".png").toString("base64"),
    );
    const boards = await p.evaluate(async (old) => {
      await document.fonts.load('700 12px "Pixelify Sans"');
      const proofs = await Promise.all(
        old.map(async (s) => {
          const m = new Image();
          m.src = s;
          await m.decode();
          return m;
        }),
      );
      let output = {},
        c,
        g;
      const sheet = (rows, title, subtitle, scale) => {
        c = document.createElement("canvas");
        c.width = 544 * scale;
        c.height = (rows * 130 + 58) * scale;
        g = c.getContext("2d");
        g.scale(scale, scale);
        g.imageSmoothingEnabled = false;
        g.fillStyle = "#191629";
        g.fillRect(0, 0, 544, c.height);
        label(
          "TINY RELICS    /    06     +     AMALDIÇOADO",
          16,
          16,
          9,
          "#fa897a",
        );
        label(title, 16, 37, 17);
        g.textAlign = "right";
        label(subtitle, 528, 36, 10, "#e1cda6");
        g.textAlign = "left";
      };
      function label(s, x, y, px = 10, col = "#fff1d2") {
        g.fillStyle = col;
        g.font = "700 " + px + 'px "Pixelify Sans"';
        g.fillText(s, x, y);
      }
      function cell(m, n, k, l, early = false) {
        let x = 10 + 132 * (k % 4),
          y = 46 + 130 * Math.floor(k / 4);
        g.fillStyle = early ? "#342c46" : "#302841";
        g.fillRect(x, y, 128, 126);
        let d = early ? 0 : 32;
        g.drawImage(
          m,
          (n % 4) * (early ? 128 : 192) + d,
          Math.floor(n / 4) * (early ? 112 : 192) + d,
          128,
          112,
          x,
          y + 14,
          128,
          112,
        );
        label(l, x + 5, y + 13, 11, "#cebddb");
      }
      const store = (name) => (output[name] = c.toDataURL().split(",")[1]);
      for (let scale of [1, 4]) {
        sheet(
          3,
          "A Fera do Avesso",
          "12 poses    /    1,28 s    /    " + scale + "×",
          scale,
        );
        let m = atlas(false, 0, 1);
        for (let i = 0; i < 12; i++)
          cell(
            m,
            i,
            i,
            String(i + 1).padStart(2, "0") + "    " + poses[i] + " ms",
          );
        store(scale + "x");
      }
      sheet(2, "O instante do rugido", "Amaldiçoado    /    Lua de sangue", 3);
      for (let s = 0; s < 2; s++)
        [
          [0, 1],
          [2, 1],
          [1, 1],
          [2, -1],
        ].forEach(([d, f], i) =>
          cell(
            atlas(!!s, d, f),
            6,
            s * 4 + i,
            ["Frente", "Direita", "Costas", "Esquerda"][i],
          ),
        );
      store("Trajes");
      sheet(
        2,
        "Do esboço ao combate",
        "Olho    /    Maxilar    /    Bainhas    /    Prata",
        3,
      );
      for (let j = 0; j < 2; j++)
        [2, 6, 8, 6].forEach((n, i) =>
          cell(
            j ? atlas(i === 3) : proofs[+(i === 3)],
            n,
            j * 4 + i,
            j ? "Revisto" : "Estudo",
            !j,
          ),
        );
      store("Polimento");
      return output;
    }, old);
    for (const [name, s] of Object.entries(boards))
      fs.writeFileSync("../Fera-" + name + ".png", Buffer.from(s, "base64"));
  } finally {
    await b.close();
  }
})();
