"""Regenerate the six native-size biome thumbnails with the Vite dev server running."""
import base64
import os
import sys
import subprocess
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--disable-gpu"])
    tab = browser.new_page()
    tab.goto((sys.argv[1] if len(sys.argv)>1 else "http://localhost:5173") + "/manifest.webmanifest")
    data = tab.evaluate("""async () => {
      const {View} = await import("/src/draw.ts")
      const view = new View()
      const atlas = document.createElement('canvas')
      atlas.width = 250
      atlas.height = 65 * 6
      const ctx = atlas.getContext("2d")
      for (let i = 0; i < 6; i++) {
        const card = view.preview(i === 5 ? 2 : i, i === 5)
        ctx.drawImage(card, 0, i * 65)
      }
      return atlas.toDataURL().split(',')[1]
    }""")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "pipe:0",
                    "-lossless", "1", "-compression_level", "6", "src/biomes.webp"],
                   input=base64.b64decode(data), check=True)
    browser.close()
