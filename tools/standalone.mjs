import fs from "node:fs";
const read = (p) => fs.readFileSync("dist/" + p, "utf8");
const uri = (p, m) =>
  "data:" + m + ";base64," + fs.readFileSync("dist/" + p).toString("base64");
let html = read("index.html");
const js = read(html.match(/src="\.\/(assets\/.*?js)"/)[1]);
const css = read(html.match(/href="\.\/(assets\/.*?css)"/)[1]).replace(
  /url\(\.\/(.*?\.woff2?)\)/g,
  (_, p) => "url(" + uri("assets/" + p, "font/" + p.split(".").pop()) + ")",
);
let files = {};
for (const name of ["hero-small.png", "enemies.png"])
  files["./" + name] = uri(name, "image/png");
for (const name of fs.readdirSync("dist/audio"))
  files["./audio/" + name] = uri("audio/" + name, "audio/mpeg");
const shim = `const standalone=${JSON.stringify(files)}
const nativeFetch=window.fetch.bind(window)
window.fetch=(p,o)=>nativeFetch(standalone[p]||p,o)
const desc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src')
Object.defineProperty(HTMLImageElement.prototype,'src',{...desc,set(v){desc.set.call(this,standalone[v]||v)}})
`;
html = html
  .replace(/<link rel="manifest"[\s\S]*?<script/, "<script")
  .replace(/<script type="module".*?<\/script>/, "")
  .replace(/<link rel="stylesheet".*?>/, () => "<style>" + css + "</style>")
  .replace("./twin-tails.webm", uri("twin-tails.webm", "video/webm"))
  .replace("./twin-tails.mp4", uri("twin-tails.mp4", "video/mp4"))
  .replace(
    "</body>",
    () =>
      '<script type="module">' +
      shim +
      js.replaceAll("</script", "<\\/script") +
      "</script></body>",
  );
fs.writeFileSync(process.argv[2] || "dist/Tiny-Relics.html", html);
