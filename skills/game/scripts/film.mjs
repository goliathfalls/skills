// Films a computer-played hunt frame by frame, so a slow computer still gives a smooth film.
// Run it in the game's folder, with a built copy served on <port>:
//   node film.mjs <port> <out folder> <pictures a second> <seconds> [query] [start second]
//   node film.mjs 4199 /tmp/film 30 10 "bot=swing&seed=1&map=0" 20
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(`${process.cwd()}/`)("@playwright/test");
const [port, out, rate, seconds, query = "bot&seed=1&map=0", start = "0"] = process.argv.slice(2);
if (!seconds) throw new Error("Usage: film.mjs <port> <out> <rate> <seconds> [query] [start]");
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  args: ["--use-angle=default", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on("pageerror", (e) => console.log("page error:", e.message));
page.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
// The same dice every time, so two builds can be compared picture by picture.
await page.addInitScript(() => {
  let dice = 7;
  Math.random = () => {
    dice = (dice * 16807) % 2147483647;
    return dice / 2147483647;
  };
});
// `manual` stops the clock: only hunt.draw moves the game on.
await page.goto(`http://localhost:${port}/?manual&${query}`);
await page.waitForFunction(() => window.hunt);
const draw = (times) =>
  page.evaluate((n) => {
    for (let i = 0; i < n; i++) window.hunt.draw(1000 / 60);
  }, times);
await draw(Math.round(Number(start) * 60));
const pictures = Math.round(Number(seconds) * Number(rate));
for (let i = 0; i < pictures; i++) {
  await draw(Math.round(60 / Number(rate)));
  const path = `${out}/${String(i).padStart(4, "0")}.jpg`;
  await page.screenshot({ path, type: "jpeg", quality: 86 });
}
await browser.close();
console.log(`${pictures} pictures in ${out}`);
