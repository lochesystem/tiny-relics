import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (name) =>
  readFileSync(new URL("../" + name, import.meta.url), "utf8");
test("Privacidade da edição offline acessível sem recursos externos", () => {
  const doc = read("src/privacidade.html");
  assert.match(doc, /<article>[\s\S]+<\/article>/);
  assert.match(doc, /lochesystem@gmail.com/);
  assert.match(doc, /Limpar dados/);
  assert.doesNotMatch(doc, /<script|<iframe|<link|<img|https?:\/\//i);
  for (const font of ["Silkscreen", "Pixelify", "Phaser"])
    assert.match(read("public/licenses/" + font + ".txt"), /Copyright/);
});
test("A edição para teste offline usa o pacote oficial sem acesso à rede", () => {
  const manifest = read("android/AndroidManifest.xml");
  assert.match(manifest, /package="com\.lochesystem\.tinyrelics"/);
  assert.doesNotMatch(manifest, /android.permission.INTERNET|AD_ID/);
});
