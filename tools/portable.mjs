// Bundle the showcase build by default. Pass --release after the destination for a normal offline build.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
const src = (f) => readFileSync("dist/" + f, "utf8");
const data = (f, mime) =>
  "data:" + mime + ";base64," + readFileSync("dist/" + f).toString("base64");
const assets = readdirSync("dist/assets");
let html = src("index.html"),
  css = src("assets/" + assets.find((n) => n.endsWith(".css"))),
  js = src("assets/" + assets.find((n) => n.endsWith(".js")));
assert(
  js.includes(
    process.argv.includes("--release")
      ? "twin.tiny.v1"
      : "twin.tiny.dunes.preview",
  ),
);
for (const f of assets
  .filter((f) => f.includes(".woff"))
  .sort((a, b) => b.length - a.length))
  css = css.replaceAll(
    "./" + f + ")",
    data("assets/" + f, "font/" + f.split(".").pop()) + ")",
  );
for (const [name, mime] of Object.entries({
  "camp.webp": "image/webp",
  "icon.png": "image/png",
  "twin-tails.webm": "video/webm",
  "twin-tails.mp4": "video/mp4",
}))
  html = html.replaceAll("./" + name, data(name, mime));
const tracks = Object.fromEntries(
  readdirSync("dist/audio").map((f) => [
    f.slice(0, -4),
    data("audio/" + f, "audio/mpeg"),
  ]),
);
const imgs = Object.fromEntries(
  ["hero-small.png", "enemies.png"].map((f) => [f, data(f, "image/png")]),
);
js = js
  .replace(/fetch\("\.\/audio\/"\+(\w+)\+"\.mp3"\)/, "fetch(__tracks[$1])")
  .replace(/\.src="\.\/"\+(\w+),/, ".src=__sprites[$1],");
assert(js.includes("__tracks[") && js.includes("__sprites["));
html = html
  .replace(/<link rel="manifest"[^>]*>/, "")
  .replace(/<link rel="stylesheet"[^>]*>/, () => "<style>" + css + "</style>")
  .replace(
    /<script type="module".*?<\/script>/,
    () =>
      '<script type="module">const __tracks=' +
      JSON.stringify(tracks) +
      ",__sprites=" +
      JSON.stringify(imgs) +
      ";" +
      js.replaceAll("</script", "<\\/script") +
      "</script>",
  );
writeFileSync(process.argv[2] || "dist/Tiny-Relics-0.6.0.html", html);
