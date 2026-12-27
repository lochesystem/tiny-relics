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
let js = (await build({ ...flags, entryPoints: ["requiem-lab/lab.ts"] }))
  .outputFiles[0].text;
fs.writeFileSync(
  "../Tiny-Relics-Requiem.html",
  fs
    .readFileSync("requiem-lab/index.html", "utf8")
    .replace(
      "FONTDATA",
      fs
        .readFileSync(
          "node_modules/@fontsource/pixelify-sans/files/pixelify-sans-latin-500-normal.woff2",
        )
        .toString("base64"),
    )
    .replace("/*JS*/", () => js.replaceAll("</script", "<\\/script")),
);
