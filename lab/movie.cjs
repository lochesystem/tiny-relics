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
      "file://" + path.resolve("../Tiny-Relics-Cavaleiro.html") + "?capture",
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
        "../Aurora-" + name + "-silent.mp4",
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    let sound = [],
      time = 0;
    fs.mkdirSync("../frames-aurora", { recursive: true });
    for (const [k, n] of [
      ["demo", 564],
      ["slow", 126],
      ["wall", 240],
      ["boss", 252],
    ]) {
      await p.evaluate(
        ([k, v]) => {
          setAlt(k === "slow" ? !v : v);
          start(k === "slow" ? "demo" : k);
          if (k === "slow") {
            tick(166);
            action("speed");
            events.length = 0;
            render(0);
          }
          if (k === "boss") {
            input.keys.add("d");
          }
        },
        [k, v],
      );
      const reps = k === "slow" ? 2 : 1;
      for (let i = 0; i < n; i++) {
        await p.evaluate(
          ([i, k]) => {
            if (k === "wall") {
              if (i === 22) action("tralha");
              if (i === 84) input.keys.add("d");
              if (i === 87) action("tralha");
              if (i === 149) {
                input.keys.clear();
                input.keys.add("w");
              }
              if (i === 185) input.keys.clear();
            }
            if (k === "boss") {
              if (i === 43) {
                input.keys.clear();
                input.keys.add("s");
              }
              if (i === 84) action("tralha");
              if (i === 118) {
                input.keys.clear();
                input.keys.add("a");
              }
              if (i === 187) {
                input.keys.clear();
                input.keys.add("w");
              }
            }
            tick();
          },
          [i, k],
        );
        const { data } = await client.send("Page.captureScreenshot", {
          format: "png",
          optimizeForSpeed: true,
          fromSurface: true,
        });
        const buf = Buffer.from(data, "base64");
        if (
          [
            0, 60, 90, 102, 108, 116, 119, 159, 199, 209, 219, 225, 310, 510,
          ].includes(i)
        )
          fs.writeFileSync(
            "../frames-aurora/" + name + "-" + k + i + ".png",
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
        r.aurora.spent,
        r.aurora.swept,
        r.enemies.some((e) => e.elite),
        r.kills,
        r.toast,
        r.aurora.blocked,
      ]);
      console.log(k, ...state.slice(1));
      if (k === "wall" && (!state[8] || !state[4]))
        throw Error("Tiro ou passagem ausente");
      if (k === "boss" && state[3]) throw Error("Chefe consumiu carga");
      if (k === "demo" && (!state[5] || !state[4]))
        throw Error("Cerco incompleto");
      for (let [i, id, vol] of state[0])
        sound.push([
          time + (i - (k === "slow" ? 166 : 0)) * reps,
          id,
          vol,
          reps,
        ]);
      time += n * reps;
    }
    enc.stdin.end();
    const [code] = await once(enc, "close");
    if (code) throw Error(String(code));
    fs.writeFileSync(
      "../Aurora-" + name + ".json",
      JSON.stringify({ sound, time }),
    );
    await p.close();
  }
  await b.close();
})().catch((e) => {
  console.log(e);
  process.exit(1);
});
