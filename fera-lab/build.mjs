import "./embed.mjs";
import { build } from "esbuild";
import fs from "node:fs";
const flags = {
  bundle: true,
  write: false,
  format: "iife",
  minify: true,
  loader: { ".png": "dataurl", ".woff2": "dataurl", ".mp3": "dataurl" },
  target: "es2020",
};
let js = (await build({ ...flags, entryPoints: ["fera-lab/lab.ts"] }))
  .outputFiles[0].text;
const css = (await build({ ...flags, entryPoints: ["fera-lab/lab.css"] }))
  .outputFiles[0].text;
fs.writeFileSync(
  "../Tiny-Relics-Pacto-Incandescente.html",
  fs
    .readFileSync("fera-lab/index.html", "utf8")
    .replace("/*CSS*/", () => css)
    .replace("/*JS*/", () => js.replaceAll("</script", "<\\/script")),
);
