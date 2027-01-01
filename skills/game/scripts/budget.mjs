// Draw calls, triangles and frame times of the hunt at 1920 x 1080, without a speed limit.
// Run it in the game repository while `bunx vite preview --port 4373` serves a fresh build:
//   bun <path to this file> <full|light>
import { createRequire } from "node:module";
const { chromium } = createRequire(process.cwd() + "/package.json")("@playwright/test");
const browser = await chromium.launch({ args: ["--use-angle=metal", "--ignore-gpu-blocklist", "--disable-gpu-vsync"] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
for (const [name, start] of [["opening", 0.9], ["run", 1.68], ["fight", 17.33], ["step", 33.53]]) {
  await page.goto(`http://localhost:4373/?bot&seed=2&manual&picture=${process.argv[2]}`);
  await page.waitForFunction(() => window.hunt);
  const row = await page.evaluate((start) => {
    const { renderer } = hunt.view, gl = renderer.getContext(), pixel = new Uint8Array(4), ms = [];
    hunt.skip(Math.max(0, start - 0.6));
    const frame = () => {
      const t = performance.now();
      hunt.draw(1000 / 60);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); // wait for the graphics card
      return performance.now() - t;
    };
    for (let i = 0; i < 36; i++) frame();
    const { calls, triangles } = renderer.info.render;
    for (let i = 0; i < 144; i++) ms.push(frame());
    ms.sort((a, b) => a - b);
    return { calls, triangles, median: +ms[72].toFixed(1), p95: +ms[136].toFixed(1) };
  }, start);
  console.log(name, JSON.stringify(row));
}
await browser.close();
