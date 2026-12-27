const fs = require("fs"),
  path = require("path"),
  { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const p = await b.newPage({ viewport: { width: 1200, height: 708 } });
  p.on("pageerror", (e) => console.log(e));
  await p.goto(
    "file://" + path.resolve("../Tiny-Relics-Force-Push.html") + "?capture",
  );
  await p.waitForFunction(() => window.ready, null, { timeout: 5000 });
  let font = fs
    .readFileSync(
      "node_modules/@fontsource/pixelify-sans/files/pixelify-sans-latin-700-normal.woff2",
    )
    .toString("base64");
  const { poses } = await import("../src/aurora.ts");
  let data = await p.evaluate(
    async ([font, poses]) => {
      const face = await new FontFace(
        "px",
        "url(data:font/woff2;base64," + font + ")",
      ).load();
      document.fonts.add(face);
      const result = {},
        gold = "#ffca5d",
        muted = "#b6adc8",
        ink = "#1d162c",
        white = "#fff0ce",
        mint = "#74e9cd";
      let c, g;
      function page(w, h) {
        c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        g = c.getContext("2d");
        g.imageSmoothingEnabled = false;
        rect(0, 0, w, h, "#120e20");
      }
      function rect(x, y, w, h, col) {
        g.fillStyle = col;
        g.fillRect(x, y, w, h);
      }
      function label(t, x, y, size, col, align = "left") {
        g.fillStyle = col;
        g.font = size + "px px";
        g.textAlign = align;
        g.fillText(t, x, y);
      }
      function save(n) {
        result[n] = c.toDataURL();
      }
      function card(x, y, w, h, col = ink) {
        rect(x, y + 4, w, h - 8, col);
        rect(x + 4, y, w - 8, h, col);
      }
      function line(y, w) {
        rect(40, y, w - 80, 2, "#4e3851");
      }
      function title(a, t, b, w) {
        label("TINY RELICS    /    CAVALEIRO", 42, 44, 21, gold);
        label(a, w - 42, 44, 20, mint, "right");
        label(t, 40, 103, 52, white);
        label(b, 42, 139, 22, muted);
        line(164, w);
      }
      const A = atlas(false, 0, 1, true),
        B = atlas(true, 2, -1, true),
        C = atlas(false, 0, 1, false, false);
      function pose(A, i, x, y, z) {
        const [mx, my] = focusCell(A, i);
        g.drawImage(
          A,
          (i % 4) * 192,
          (i >> 2) * 192,
          192,
          192,
          x - mx * z,
          y - my * z,
          192 * z,
          192 * z,
        );
      }
      result["Aurora-1x"] = A.toDataURL();
      result["Sentinela-Perfil"] = B.toDataURL();
      page(3072, 2304);
      g.clearRect(0, 0, 3072, 2304);
      g.drawImage(A, 0, 0, 3072, 2304);
      save("Aurora-4x");
      page(1280, 900);
      title(
        "01   /   ESTUDO DE SILHUETA",
        "Portão da Aurora",
        "Quadro 04   •   150 ms   •   Aço azulado, ouro e couro   •   Sem partículas",
        1280,
      );
      for (let j = 0; j < 2; j++) {
        const x = 40 + j * 610;
        card(x, 193, 590, 496, j ? "#ebcb91" : "#302341");
        pose(C, 3, x + 295, 440, 5);
        label(
          j ? "FUNDO CLARO" : "FUNDO ESCURO",
          x + 20,
          670,
          15,
          j ? "#73412c" : muted,
        );
      }
      let names = [
        "Frente",
        "Corrida",
        "Costas",
        "Sentinela",
        "Nativo 1×",
        "Portão ½×",
      ];
      for (let j = 0; j < 6; j++) {
        const x = 40 + j * 202;
        card(x, 712, 188, 158);
        if (j < 5) {
          const z = j === 4 ? 1 : 4;
          g.drawImage(
            sheet(1, j === 3),
            j === 1 ? 72 : 0,
            [0, 64, 32, 0, 0][j],
            24,
            32,
            x + 94 - 12 * z,
            776 - 16 * z,
            24 * z,
            32 * z,
          );
        } else pose(A, 3, x + 94, 778, 0.5);
        label(names[j], x + 94, 856, 20, j === 3 ? mint : white, "center");
      }
      save("Aurora-Silhueta");
      page(1376, 1264);
      title(
        "02   /   ANIMAÇÃO",
        "Portão da Aurora",
        "12 desenhos   •   960 ms   •   A passagem se abre entre os quadros 04 e 08",
        1376,
      );
      const T = poses,
        names2 = [
          "Guarda",
          "Ferrolho",
          "Dobradiças",
          "Cravação",
          "Proa",
          "Sol pleno",
          "Tração",
          "Frenagem",
          "Primeira dobra",
          "Recolhimento",
          "Contrapeso",
          "Guarda final",
        ];
      for (let j = 0; j < 12; j++) {
        const x = 40 + (j % 4) * 328,
          y = 190 + (j >> 2) * 350;
        card(x, y, 312, 334, j >= 3 && j <= 7 ? "#4e2a33" : "#241a36");
        label(
          String(j + 1).padStart(2, "0") + "   " + names2[j],
          x + 14,
          y + 29,
          22,
          j >= 3 && j <= 7 ? gold : white,
        );
        const z = [6, 6, 5, 3, 3, 2, 2, 2, 2, 3, 6, 6][j];
        g.save();
        g.beginPath();
        g.rect(x, y + 31, 312, 272);
        g.clip();
        pose(A, j, x + 156, y + 163, z);
        g.restore();
        label(T[j] + " ms", x + 14, y + 319, 18, mint);
        label(
          "+" + (T[j + 1] - T[j]) + " ms",
          x + 292,
          y + 319,
          18,
          muted,
          "right",
        );
      }
      save("Aurora-Quadros");
      page(1200, 842);
      title(
        "03   /   ESCALA",
        "Leitura em combate",
        "Efeitos do jogo em escala comum, sem filtro de suavização.",
        1200,
      );
      for (let j = 0; j < 3; j++) {
        let x = 40 + j * 378;
        card(x, 190, 364, 610);
        let a = [slash(0, 3, 1.8), surf(0, 4), A][j];
        if (j < 2) {
          g.drawImage(
            a,
            x + 182 - a.width,
            426 - a.height,
            a.width * 2,
            a.height * 2,
          );
          g.drawImage(
            a,
            x + 182 - a.width / 2,
            690 - a.height / 2,
            a.width,
            a.height,
          );
        } else {
          pose(A, 7, x + 182, 426, 2);
          pose(A, 7, x + 182, 690, 1);
        }
        label("2×", x + 15, 273, 17, muted);
        label("1×", x + 15, 628, 17, muted);
        label(
          ["Corte de carvalho", "Dunas • Presas", "Portão da Aurora"][j],
          x + 182,
          224,
          22,
          j === 2 ? gold : white,
          "center",
        );
      }
      save("Aurora-Escala");
      page(1360, 1000);
      title(
        "04   /   TRAJES",
        "Duas guardas, uma passagem",
        "Quadro 06   •   Encaixe das chapas   •   Frente, flanco e verso em escala comum",
        1360,
      );
      for (let row = 0; row < 2; row++) {
        label(
          row ? "SENTINELA SOLAR" : "CAVALEIRO",
          40,
          211 + row * 392,
          19,
          row ? mint : gold,
        );
        for (let k = 0; k < 3; k++) {
          let a = atlas(!!row, [0, 2, 1][k], 1, true, false),
            x = 40 + k * 431,
            y = 228 + 392 * row;
          card(x, y, 415, 344, row ? "#232439" : "#2b203b");
          pose(a, 5, x + 207, y + 172, 4);
        }
      }
      save("Aurora-Trajes");
      return result;
    },
    [font, poses],
  );
  fs.mkdirSync("docs/especiais/cavaleiro", { recursive: true });
  for (let [name, x] of Object.entries(data))
    fs.writeFileSync(
      "docs/especiais/cavaleiro/" + name + ".png",
      Buffer.from(x.split(",")[1], "base64"),
    );
  const times = {
    title: "Portão da Aurora",
    durationMs: poses.at(-1),
    activeMs: [poses[3], poses[7]],
    protectionMs: 800,
    atlas: "src/aurora-gate.png",
    cell: [128, 96],
    pivot: [64, 66],
    views: ["S", "SE", "E", "NE", "N", "NO", "O", "SO"],
    viewOffsetY: 288,
    costumes: ["Cavaleiro", "Sentinela Solar"],
    costumeOffsetX: 512,
    composedCell: [192, 192],
    frames: poses.slice(0, -1).map((ms, i) => ({
      frame: i + 1,
      startMs: ms,
      durationMs: poses[i + 1] - ms,
      source: [(i % 4) * 128, Math.floor(i / 4) * 96, 128, 96],
      heroFeet: [96, 70 + Math.round(Math.max(0, ms / 1000 - 0.21) * 66)],
      composedSource: [(i % 4) * 192, Math.floor(i / 4) * 192, 192, 192],
    })),
  };
  fs.writeFileSync(
    "docs/especiais/cavaleiro/Tempos.json",
    JSON.stringify(times, null, 2) + "\n",
  );
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
