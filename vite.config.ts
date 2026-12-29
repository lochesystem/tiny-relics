import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: { chunkSizeWarningLimit: 1800 },
  plugins: [
    {
      name: "tiny-relics-privacy",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "privacidade.html",
          source: readFileSync("src/privacidade.html", "utf8"),
        });
      },
    },
  ],
});
