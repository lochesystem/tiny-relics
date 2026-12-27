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
        viewport: { width: v ? 540 : 960, height: v ? 960 : 540 },
        hasTouch: true,
      });
    p.on("pageerror", (e) => console.log(e));
    p.on("console", (e) => console.log(e.text().slice(0, 100)));
    await p.goto(
      "file://" +
        path.resolve("../Tiny-Relics-Pacto-Incandescente.html") +
        "?capture",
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
        "23",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-colorspace",
        "bt709",
        "-vf",
        "scale=out_color_matrix=bt709",
        "../Pacto-Incandescente-" + name + "-silent.mp4",
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    let sound = [],
      time = 0;
    fs.mkdirSync("../frames-pacto", { recursive: true });
    for (const k of [0, 1, 2]) {
      const slow = k === 1,
        n = slow ? 138 : 606,
        reps = slow ? 2 : 1,
        offset = slow ? 160 : 52;
      await p.evaluate(
        ([id, offset, slow]) => {
          setAlt(id === 2);
          setForm(id === 2 ? 1 : 0);
          start("demo");
          tick(offset);
          if (slow) action("speed");
          events.length = 0;
        },
        [k, offset, slow],
      );
      for (let i = 0; i < n; i++) {
        await p.evaluate(() => tick());
        const { data } = await client.send("Page.captureScreenshot", {
          format: "png",
          optimizeForSpeed: true,
          fromSurface: true,
        });
        const buf = Buffer.from(data, "base64");
        if (
          [
            43, 49, 56, 64, 75, 88, 114, 123, 127, 134, 139, 152, 163, 171, 188,
            199,
          ].includes(i)
        )
          fs.writeFileSync(
            "../frames-pacto/" + name + "-" + k + i + ".png",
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
        r.fera.lastClear,
        r.special.lastPush,
        r.fera.punches,
        r.fera.knocked,
        !!r.fera.cast,
      ]);
      console.log(k, ...state.slice(1));
      if (
        state[1] !== "play" ||
        !state[3] ||
        !state[4] ||
        !state[5] ||
        (!slow && (!state[6] || !state[7] || state[8]))
      )
        throw Error("Cerco incompleto");
      for (let [i, id, vol] of state[0])
        sound.push([time + (i - offset) * reps, id, vol, reps]);
      time += n * reps;
    }
    enc.stdin.end();
    const [code] = await once(enc, "close");
    if (code) throw Error(String(code));
    fs.writeFileSync(
      "../Pacto-Incandescente-" + name + ".json",
      JSON.stringify({ sound, time }),
    );
    await p.close();
  }
  await b.close();
})().catch((e) => {
  console.log(e);
  process.exit(1);
});
