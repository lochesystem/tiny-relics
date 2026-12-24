import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
// Keep the cover inseparable from its HTML, even if the user has a stale CSS cache.
const html = readFileSync("dist/index.html", "utf8").replace(
  "./camp.webp",
  "data:image/webp;base64," + readFileSync("dist/camp.webp").toString("base64"),
);
if (!html.includes("data:image/webp;base64,"))
  throw Error("Arte de abertura ausente");
for (const path of ["index.html", "jogar.html"])
  writeFileSync("dist/" + path, html);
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
const files=${JSON.stringify(files.filter((f) => !["/camp.webp", "/jogar.html"].includes(f)).map((f) => "." + f))}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name)
 await cache.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("tiny-relics-")&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener("fetch",e=>{
 const r=e.request
 if(r.method!=="GET"||!r.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  const c=await caches.open(name)
  const path=new URL(r.url).pathname.slice(new URL(self.registration.scope).pathname.length)
  if(r.mode==="navigate"&&["","index.html","jogar.html"].includes(path)){
   try{const live=await fetch(r,{cache:"no-store"});if(live.ok)return live}catch{}
   return c.match("./index.html")
  }
  const hit=await c.match(r,{ignoreSearch:true})
  if(!hit)return fetch(r)
  const range=/^bytes=(\\d+)-(\\d*)$/.exec(r.headers.get("range")||"")
  if(!range)return hit
  const bytes=await hit.arrayBuffer(),start=+range[1],end=Math.min(range[2]?+range[2]:bytes.byteLength-1,bytes.byteLength-1)
  if(start>end)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+bytes.byteLength}})
  return new Response(bytes.slice(start,end+1),{status:206,headers:{"Content-Range":"bytes "+start+"-"+end+"/"+bytes.byteLength,"Accept-Ranges":"bytes","Content-Length":String(end-start+1),"Content-Type":hit.headers.get("Content-Type")}})
 })())
})
`,
);
