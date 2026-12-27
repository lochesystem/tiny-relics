const fs = require("fs"),
  path = require("path"),
  { chromium } = require("playwright"),
  { spawn } = require("child_process"),
  { once } = require("events");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/tmp/chromium",
    args: [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--hide-scrollbars",
    ],
  });
  for (let name of process.argv.slice(2)) {
    const v = name === "Retrato",
      p = await b.newPage({
        viewport: { width: v ? 810 : 1440, height: v ? 1440 : 810 },
        hasTouch: true,
      });
    p.on("pageerror", (e) => console.log(e));
    p.on("console", (e) => console.log(e.text().slice(0, 100)));
    await p.goto(
      "file://" + path.resolve("../Tiny-Relics-Force-Push.html") + "?capture",
    );
    await p.waitForFunction(() => window.ready);
    await p.evaluate(() => document.fonts.ready);
    const client = await p.context().newCDPSession(p);
    const enc = spawn(
      "ffmpeg",
      [
        "-v",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        "60",
        "-i",
        "pipe:0",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-preset",
        "veryfast",
        "-threads",
        "4",
        "-crf",
        "16",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-colorspace",
        "bt709",
        "-vf",
        "scale=out_color_matrix=bt709",
        "../Force-Push-" + name + "-silent.mp4",
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    let sound = [],
      time = 0;
    fs.mkdirSync("../frames-force", { recursive: true });
    for (const k of [0, 1]) {
      const n = 310,
        reps = 1;
      await p.evaluate((id) => {
        setHero(id);
        start("demo");
        tick(80);
        events.length = 0;
      }, k);
      for (let i = 0; i < n; i++) {
        await p.evaluate(() => tick());
        const { data } = await client.send("Page.captureScreenshot", {
          format: "png",
          optimizeForSpeed: true,
          fromSurface: true,
        });
        const buf = Buffer.from(data, "base64");
        if ([109, 125, 135, 141, 148, 154, 179].includes(i))
          fs.writeFileSync(
            "../frames-force/" + name + "-" + k + i + ".png",
            buf,
          );
        for (let h = 0; h < reps; h++)
          if (!enc.stdin.write(buf)) await once(enc.stdin, "drain");
        if (i % 120 === 0) console.log(name, k, i);
      }
      const state = await p.evaluate(() => [
        events,
        r.mode,
        r.hp,
        r.special.spent,
        r.aurora.swept + r.tralha.lastClear,
        r.special.lastPush,
        r.enemies.some((e) => e.elite),
      ]);
      console.log(k, ...state.slice(1));
      if (!state[3] || !state[4] || !state[5] || !state[6])
        throw Error("Cerco incompleto");
      for (let [i, id, vol] of state[0])
        sound.push([time + i - 80, id, vol, reps]);
      time += n * reps;
    }
    enc.stdin.end();
    const [code] = await once(enc, "close");
    if (code) throw Error(String(code));
    fs.writeFileSync(
      "../Force-Push-" + name + ".json",
      JSON.stringify({ sound, time }),
    );
    await p.close();
  }
  await b.close();
})().catch((e) => {
  console.log(e);
  process.exit(1);
});
