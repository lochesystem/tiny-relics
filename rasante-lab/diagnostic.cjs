const { chromium } = require("playwright"),
  path = require("path");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    await p.goto(
      "file://" +
        path.resolve("../Tiny-Relics-Rasante-de-Outono.html") +
        "?capture",
    );
    await p.waitForFunction(() => window.ready);
    await p.evaluate(() => {
      start("demo");
      tick(192);
      const from = { ...r.p };
      tick(39);
      const cv = document.getElementById("board"),
        g = cv.getContext("2d"),
        o = r.special.wave.origin,
        rad = Math.min(192, ((r.time - r.special.wave.start) * 192) / 0.46);
      g.save();
      g.translate(-r.camera.left, -r.camera.top);
      g.fillStyle = "#ffc34335";
      g.strokeStyle = "#ffcc5d";
      g.lineWidth = 1;
      g.fillRect(from.x, from.y - 16, o.x - from.x, 32);
      g.strokeRect(from.x, from.y - 16, o.x - from.x, 32);
      g.strokeStyle = "#67fff1";
      g.beginPath();
      g.arc(o.x, o.y, rad, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = "#fff8bb";
      g.fillRect(o.x - 2, o.y - 2, 4, 4);
      g.restore();
      document.getElementById("call").textContent =
        "Dourado • Rasante     /     Branco • Pouso     /     Azul • Onda";
    });
    await p.screenshot({ path: "../Rasante-Contato.png" });
  } finally {
    await b.close();
  }
})();
