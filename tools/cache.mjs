import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => f.parentPath.slice(4).replaceAll("\\", "/") + "/" + f.name);
const hash = createHash("sha256");
for (const f of files) hash.update(readFileSync("dist" + f));
const id = hash.digest("hex").slice(0, 12);
writeFileSync(
  "dist/sw.js",
  `
const name="tiny-relics-${id}"
self.addEventListener("install",e=>e.waitUntil(caches.open(name).then(c=>c.addAll(${JSON.stringify(["./", ...files.map((f) => "." + f)])})).then(()=>self.skipWaiting())))
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("tiny-relics-")&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener("fetch",e=>{if(e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(name).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))})
`,
);
