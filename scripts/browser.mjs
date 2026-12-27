import { preview } from "vite";
import { chromium } from "playwright-core";
import config from "../src/config.json" with { type: "json" };

// Serves the public build on this computer and opens it in an installed Chrome.
// Run "npm run build:public" first. Set CHROME_PATH if Chrome is not in a standard place.
export async function openStudy(viewport) {
  const server = await preview({
    mode: "public-demo",
    preview: { host: "127.0.0.1", port: config.port + 100, strictPort: true },
  });
  const browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" },
  );
  const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
  const root = `http://127.0.0.1:${config.port + 100}/${config.slug}/`;
  return {
    page,
    async open(route) {
      await page.goto(`${root}#/${route}`);
      await page.reload({ waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
    },
    async close() {
      await browser.close();
      await server.close();
    },
  };
}
