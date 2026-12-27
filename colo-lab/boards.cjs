const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage();
    await p.goto(
      "file://" +
        path.resolve("../Tiny-Relics-Colo-de-Gigante.html") +
        "?capture",
    );
    await p.waitForFunction(() => window.ready);
    const boards = await p.evaluate(async () => {
      await document.fonts.ready;
      const frames = [
        atlas(false, 0, 1, false, true, 0),
        atlas(true, 0, 1, false, true, 4),
      ];
      const out = {};
      function board(name, w, h, scale, paint) {
        const c = document.createElement("canvas");
        c.width = w * scale;
        c.height = h * scale;
        const g = c.getContext("2d");
        g.imageSmoothingEnabled = false;
        g.fillStyle = "#151022";
        g.fillRect(0, 0, c.width, c.height);
        const label = (x, y, text, size, color = "#fce6bf", align = "left") => {
          g.font = "bold " + size * scale + 'px "Pixelify Sans",monospace';
          g.textAlign = align;
          g.fillStyle = color;
          g.fillText(text, x * scale, y * scale);
        };
        function cell(sheet, i, x, y, id) {
          g.fillStyle = "#2e2541";
          g.fillRect(x * scale, y * scale, 96 * scale, 80 * scale);
          g.drawImage(
            sheet,
            (i % 4) * 192 + 48,
            Math.floor(i / 4) * 192 + 54,
            96,
            80,
            x * scale,
            y * scale,
            96 * scale,
            80 * scale,
          );
          if (id) label(x + 4, y + 11, id, 9, "#9b8bb7");
        }
        paint(label, cell);
        out[name] = c.toDataURL().split(",")[1];
      }
      for (const scale of [1, 4])
        board("Colo-" + scale + "x", 620, 802, scale, (label, cell) => {
          label(12, 21, "TINY RELICS    /    DOMADOR", 11, "#7df6e2");
          label(12, 46, "Colo de Gigante", 22);
          label(
            608,
            44,
            "12 poses   +   8 de transporte    /    5 s",
            11,
            "#ffbb75",
            "right",
          );
          frames.forEach((sheet, j) => {
            const top = 74 + j * 364;
            label(
              12,
              top,
              j ? "Mel silvestre    /    Dourado" : "Domador    /    Azul",
              13,
            );
            for (let i = 0; i < 20; i++) {
              let q = i < 12 ? i : i - 12;
              cell(
                sheet,
                i,
                12 + 100 * (q % (i < 12 ? 6 : 4)) + (i < 12 ? 0 : 100),
                top +
                  10 +
                  84 * (i < 12 ? Math.floor(q / 6) : 2 + Math.floor(q / 4)),
                String(i + 1).padStart(2, "0"),
              );
            }
          });
        });
      board("Colo-Transporte", 412, 224, 4, (label, cell) => {
        label(12, 21, "COLO DE GIGANTE    /    TRANSPORTE", 12, "#8bf4e3");
        for (let i = 0; i < 8; i++)
          cell(
            frames[0],
            12 + i,
            8 + 100 * (i % 4),
            32 + 84 * (i >> 2),
            String(i + 1),
          );
        label(12, 213, "80 ms por pose   /   ciclo de 640 ms", 10);
      });
      board("Colo-Formas", 716, 240, 3, (label, cell) => {
        label(
          10,
          21,
          "TINY RELICS   /   DOMADOR    •    Colo de Gigante",
          14,
          "#7df6e2",
        );
        const names = [
          "Azul",
          "Fogo",
          "Natureza",
          "Espectral",
          "Dourado",
          "Glacial",
          "Arco-Íris",
        ];
        names.forEach((s, i) => {
          label(56 + 100 * i, 43, s, 11, "#ffca7a", "center");
          for (let j = 0; j < 2; j++)
            cell(
              atlas(!!j, 0, 1, false, true, i),
              7,
              10 + 100 * i,
              52 + 84 * j,
            );
        });
        label(
          10,
          231,
          "01    Domador                       02    Mel silvestre",
          10,
        );
      });
      return out;
    });
    for (const [key, data] of Object.entries(boards))
      fs.writeFileSync("../" + key + ".png", Buffer.from(data, "base64"));
  } finally {
    await b.close();
  }
})();
