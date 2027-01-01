// Counts draw calls and triangles at fixed seconds of a computer-played hunt.
// Run it in the game's folder, with a built copy served on <port>:
//   node cost.mjs <port> [query] [seconds,with,commas]
//   node cost.mjs 4199 "bot&seed=1&map=2&friends=0,1" 10,20,30
import { createRequire } from "node:module";

const { chromium } = createRequire(`${process.cwd()}/`)("@playwright/test");
const [port, query = "bot&seed=1&map=0", at = "10,20,30"] = process.argv.slice(2);
if (!port) throw new Error("Usage: cost.mjs <port> [query] [seconds]");
const browser = await chromium.launch({
  args: ["--use-angle=default", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.addInitScript(() => {
  window.cost = { calls: 0, corners: 0 };
  const gl = WebGL2RenderingContext.prototype;
  const wrap = (on, name, corners) => {
    const old = on[name];
    on[name] = function (...a) {
      window.cost.calls++;
      window.cost.corners += corners(a);
      return old.apply(this, a);
    };
  };
  wrap(gl, "drawElements", (a) => a[1]);
  wrap(gl, "drawArrays", (a) => a[2]);
  wrap(gl, "drawElementsInstanced", (a) => a[1] * a[4]);
  wrap(gl, "drawArraysInstanced", (a) => a[2] * a[3]);
  // A BatchedMesh draws through this extension. Without it the batches would look free.
  const get = gl.getExtension;
  gl.getExtension = function (name) {
    const ext = get.call(this, name);
    if (name !== "WEBGL_multi_draw" || !ext || ext.counted) return ext;
    ext.counted = true;
    const sum = (list, n) => list.slice(0, n).reduce((a, b) => a + b, 0);
    wrap(ext, "multiDrawElementsWEBGL", (a) => sum(a[1], a[6]));
    wrap(ext, "multiDrawArraysWEBGL", (a) => sum(a[3], a[5]));
    return ext;
  };
});
await page.goto(`http://localhost:${port}/?manual&${query}`);
await page.waitForFunction(() => window.hunt);
for (const second of at.split(",").map(Number)) {
  const { calls, corners } = await page.evaluate((second) => {
    while (window.hunt.world.time < second) window.hunt.draw(1000 / 60);
    window.cost = { calls: 0, corners: 0 };
    for (let i = 0; i < 20; i++) window.hunt.draw(1000 / 60);
    return window.cost;
  }, second);
  console.log(`${second} s: ${Math.round(calls / 20)} draw calls, ${Math.round(corners / 60000)}k triangles`);
}
await browser.close();
