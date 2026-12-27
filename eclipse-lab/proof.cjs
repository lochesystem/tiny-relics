const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path");
const dir = "docs/especiais/feiticeira/";
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage();
    await p.goto(
      "file://" +
        path.resolve("../Tiny-Relics-Eclipse-Arcano.html") +
        "?capture",
    );
    await p.waitForFunction(() => window.ready);
    await p.evaluate(() => document.fonts.ready);
    for (const [n, id] of [
      "Feiticeira",
      "Oraculo-Lunar",
      "Trajes",
      "Cerco",
    ].entries()) {
      const src =
        n === 3
          ? ["0111", "0144", "0163", "0188"].map(
              (k) =>
                "data:image/png;base64," +
                fs.readFileSync(
                  "../frames-eclipse/Paisagem-" + k + ".png",
                  "base64",
                ),
            )
          : [];
      const png = await p.evaluate(
        async ([n, src]) => {
          const c = document.createElement("canvas");
          const W = (c.width = n < 2 ? 1600 : n === 2 ? 1160 : 1480),
            H = (c.height = n < 2 ? 1394 : n === 2 ? 748 : 1036);
          const g = c.getContext("2d");
          g.imageSmoothingEnabled = false;
          const rect = (x, y, w, h, color) => {
            g.fillStyle = color;
            g.fillRect(x, y, w, h);
          };
          const text = (s, x, y, v, color = "#ffebca", a = "left") => {
            g.font = "700 " + v + 'px "Pixelify Sans"';
            g.textAlign = a;
            g.fillStyle = color;
            g.fillText(s, x, y);
          };
          const bg = "#140f24",
            gold = "#ffcb67",
            ice = "#83f1ff",
            muted = "#b5a6cd";
          rect(0, 0, W, H, bg);
          const accent = n === 1 ? ice : gold;
          rect(30, 26, 6, 76, accent);
          text(
            "T I N Y   R E L I C S     /     E S P E C I A L   0 3",
            53,
            47,
            19,
            accent,
          );
          text("Eclipse Arcano", 51, 100, 53);
          text(
            [
              "Feiticeira",
              "Oráculo Lunar",
              "O olho celestial",
              "Cerco nas Ruínas",
            ][n],
            W - 32,
            68,
            36,
            accent,
            "right",
          );
          text(
            n < 2
              ? "12 quadros   /   880 ms"
              : n === 2
                ? "Quadro 08   /   440 ms"
                : "Feiticeira   /   Nível 5",
            W - 32,
            98,
            21,
            muted,
            "right",
          );
          const a = atlas(false),
            b = atlas(true);
          const draw = (skin, i, x, y, k) => {
            g.drawImage(
              skin ? b : a,
              (i % 4) * 192,
              Math.floor(i / 4) * 192,
              192,
              192,
              x,
              y,
              192 * k,
              192 * k,
            );
          };
          if (n < 2) {
            for (let i = 0; i < 12; i++) {
              const x = 26 + (i % 4) * 389,
                y = 128 + Math.floor(i / 4) * 413;
              rect(x, y, 380, 403, n ? "#14243e" : "#2a1b3f");
              rect(x, y, 380, 3, i === 8 ? accent : n ? "#32517b" : "#513064");
              text(String(i + 1).padStart(2, "0"), x + 13, y + 31, 24, accent);
              text(
                poses[i + 1] - poses[i] + " ms",
                x + 365,
                y + 30,
                20,
                muted,
                "right",
              );
              draw(n, i, x - 2, y + 1, 2);
              text(beats[i], x + 16, y + 384, 23);
              text(poses[i] + " ms", x + 365, y + 384, 19, accent, "right");
            }
          } else if (n === 2) {
            for (let i = 0; i < 2; i++) {
              const x = 24 + i * 562;
              rect(x, 130, 550, 594, i ? "#11203a" : "#27193c");
              rect(x, 130, 550, 3, i ? ice : gold);
              draw(i, 7, x - 13, 110, 3);
              text(
                i ? "Oráculo Lunar" : "Feiticeira",
                x + 275,
                691,
                32,
                i ? ice : gold,
                "center",
              );
            }
          } else {
            for (let i = 0; i < 4; i++) {
              const x = 16 + (i % 2) * 728,
                y = 128 + Math.floor(i / 2) * 452;
              const img = new Image();
              img.src = src[i];
              await img.decode();
              g.drawImage(img, x, y, 720, 405);
              text(
                [
                  "01    Antes da conjuração",
                  "02    Olho celestial",
                  "03    Onda de impacto",
                  "04    Caminho livre",
                ][i],
                x + 5,
                y + 433,
                23,
                gold,
              );
            }
          }
          return c.toDataURL().split(",")[1];
        },
        [n, src],
      );
      fs.writeFileSync(
        dir + "Eclipse-" + id + ".png",
        Buffer.from(png, "base64"),
      );
    }
  } finally {
    await b.close();
  }
})();
