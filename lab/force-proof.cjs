const fs = require("node:fs"),
  { PNG } = require("pngjs");
const proof = new PNG({ width: 1452, height: 546 });
for (const [i, label] of [
  "0109",
  "0135",
  "0179",
  "1109",
  "1141",
  "1179",
].entries()) {
  const f = PNG.sync.read(
    fs.readFileSync("../frames-force/Paisagem-" + label + ".png"),
  );
  for (let y = 0; y < 270; y++)
    for (let x = 0; x < 480; x++) {
      const dst =
        ((Math.floor(i / 3) * 276 + y) * proof.width + (i % 3) * 486 + x) * 4;
      const src = ((y * 3 + 1) * f.width + x * 3 + 1) * 4;
      proof.data.writeUInt32LE(f.data.readUInt32LE(src), dst);
    }
}
fs.writeFileSync(
  "docs/especiais/force-push/Force-Push.png",
  PNG.sync.write(proof),
);
