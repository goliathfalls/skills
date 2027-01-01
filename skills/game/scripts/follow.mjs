// A player who knows the keys and none of the rules: it reads only the words and the pointers on
// the screen, 0.3 seconds late. It starts where the giant falls and tries to get to the next land.
// Run it in the game's folder, with a built copy served on <port>:
//   node follow.mjs <port> <out folder> [query] [take|spare] [most seconds] [pictures a second]
//   node follow.mjs 4199 /tmp/follow "seed=5&map=0" take 700 0
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(`${process.cwd()}/`)("@playwright/test");
const [port, out, query = "seed=5&map=0", choice = "take", most = "300", rate = "0"] =
  process.argv.slice(2);
if (!out) throw new Error("Usage: follow.mjs <port> <out> [query] [take|spare] [seconds] [rate]");
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  args: process.platform === "darwin" ? ["--use-angle=metal", "--ignore-gpu-blocklist"] : [],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on("pageerror", (e) => console.log("error in the page:", e.message));
await page.addInitScript(() => {
  let dice = 7;
  Math.random = () => (dice = (dice * 16807) % 2147483647) / 2147483647;
});
await page.goto(`http://localhost:${port}/?manual&${query}`);
await page.waitForFunction(() => window.hunt);
// The fight is left out: soon after the start the chest is open and somebody is in the wound.
await page.evaluate(() => {
  const { world } = window.hunt;
  const was = world.stepFriends;
  let n = 0;
  world.stepFriends = function (dt) {
    was.call(this, dt);
    if (++n !== 30) return;
    world.giant.chest.broken = true;
    world.finish("won");
  };
});

await page.evaluate((choice) => {
  const $ = (id) => document.getElementById(id);
  const keys = new Set();
  const log = [];
  const seen = [];
  let t = 0;
  let goal = "";
  let best = Infinity;
  let since = 0;
  let detour = 0;
  let side = 1;
  let hookTill = 0;
  let hookNext = 0;
  let clickNext = 0;
  let dodgeNext = 3;
  let mouse = false;
  const key = (code, on) => {
    if (on === keys.has(code)) return;
    if (on) keys.add(code);
    else keys.delete(code);
    window.dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup", { code }));
  };
  const click = (on) => {
    if (on === mouse) return;
    mouse = on;
    window.dispatchEvent(new MouseEvent(on ? "mousedown" : "mouseup", { button: 0 }));
  };
  const isShown = (e) =>
    e && !e.closest("[hidden]") && getComputedStyle(e).visibility !== "hidden";
  const text = (id) => (isShown($(id)) ? $(id).textContent : "");
  const pointer = (e) => {
    const [, x, y] = /translate\(([-\d.]+)px, ([-\d.]+)px/.exec(e.style.transform);
    const [, label, far] = /^(.*) (\d+) m$/.exec(e.textContent);
    const isAway = e.classList.contains("away");
    return { x: x - innerWidth / 2, y: y - innerHeight / 2, isAway, label, far: Number(far) };
  };
  const read = () => ({
    where: text("where"),
    goal: text("goal"),
    hint: text("hint"),
    isChoice: isShown($("mercy")),
    cross: $("cross").className,
    marks: [...document.querySelectorAll(".mark")].filter(isShown).map(pointer),
  });
  /** Plays a tenth of a second. */
  const turn = () => {
    const { controls, draw } = window.hunt;
    if (!$("menu").hidden) {
      for (const k of [...keys]) key(k, false);
      click(false);
      const title = $("title").textContent;
      log.push(`${t.toFixed(0)}  MENU ${title} | ${$("lead").textContent}`);
      // The button behind these two loads the page again.
      if (/Another shore|three lands/.test(title)) return { t, end: title };
      $("play").click();
      draw(16);
      return { t };
    }
    seen.push(read());
    const s = seen.length > 3 ? seen.shift() : seen[0];
    const words = `${s.goal} ${s.hint}`;
    controls.active = true;
    if (s.goal !== goal) {
      goal = s.goal;
      best = Infinity;
      since = t;
      const marks = s.marks.map((m) => `${m.label} ${m.far} m`).join(", ");
      log.push(`${t.toFixed(0)}  ${s.where} | ${s.goal} | ${s.hint} | ${marks}`);
    }
    // Where there are two ways on, it goes up once and then leaves.
    const m = s.marks[s.marks.length > 1 && /level [2-9]/.test(s.where) ? 1 : 0];
    const isLeaving = text("leave") && /light/.test(words) && (!m || m.label === "Way out");
    const isPlanted =
      /stand firm|plant your lance|walk softly/.test(s.hint) ||
      isLeaving ||
      (s.isChoice && choice === "spare");
    key("ShiftLeft", !!isPlanted);
    if (s.isChoice) {
      key("KeyW", false);
      click(choice === "take" && t > clickNext && !mouse);
      if (mouse) clickNext = t + 1;
    } else if (m) {
      const pace = m.isAway ? 0.0006 : 0.0004;
      const part = (v) => Math.max(-0.18, Math.min(0.18, v * pace));
      controls.turn(part(m.x), part(m.y * (m.isAway ? 0.3 : 1)));
      if (m.far < best - 1) {
        best = m.far;
        since = t;
      }
      // Nothing comes closer: try it a little to one side.
      if (t - since > 4 && t > detour) {
        detour = t + 1.2;
        side = -side;
        since = t;
        best = m.far;
      }
      const isFight = /guards|Strike|Left mouse/.test(words);
      const isHook = /hook|right mouse/i.test(words) && m.label !== "Guard";
      const isAimed = Math.hypot(m.x, m.y) < 90 && !m.isAway;
      const isStanding =
        isPlanted ||
        m.far <= 4 ||
        (isHook && /Look at it|Aim at|Keep holding/.test(s.hint) && m.far < 34);
      key("KeyW", !isStanding && !m.isAway && Math.abs(m.x) < 400);
      key("KeyD", t < detour && side > 0);
      key("KeyA", t < detour && side < 0);
      const isJump = t < detour - 0.7 && t > detour - 0.9;
      key("Space", isJump || (isFight && m.far < 7 && t > dodgeNext && t < dodgeNext + 0.15));
      if (t > dodgeNext + 0.15) dodgeNext = t + 2.5;
      const isHolding = /Keep holding/.test(s.hint);
      click(((isFight && m.far < 7) || isHolding) && t > clickNext && !mouse);
      if (mouse) clickNext = t + 0.25;
      const isGold = s.cross === "plate" || (/rock/.test(words) && s.cross === "stone");
      if (isHook && isGold && isAimed && t > hookNext) {
        hookTill = t + (/hold right mouse/.test(words) ? 1 : 0.12);
        hookNext = hookTill + 1.2;
      }
      if (isHolding) hookTill = Math.max(hookTill, t + 0.3);
      key("KeyE", t < hookTill);
    } else {
      // Nothing to go to: walk on.
      key("KeyW", true);
      click(false);
    }
    draw(50);
    draw(50);
    t += 0.1;
    return { t };
  };
  window.follow = {
    log,
    play(turns) {
      let last;
      for (let i = 0; i < turns; i++) {
        last = turn();
        if (last.end) break;
      }
      return last;
    },
  };
}, choice);

const films = Number(rate) > 0;
const turns = films ? Math.round(10 / Number(rate)) : 20;
let last = { t: 0 };
for (let i = 0; last.t < Number(most) && !last.end; i++) {
  last = await page.evaluate((n) => window.follow.play(n), turns);
  const path = `${out}/${String(i).padStart(5, "0")}.jpg`;
  if (films) await page.screenshot({ path, type: "jpeg", quality: 85 });
}
const log = await page.evaluate(() => window.follow.log);
writeFileSync(`${out}/log.txt`, log.join("\n"));
await page.screenshot({ path: `${out}/last.jpg` });
await browser.close();
console.log(
  last.end
    ? `Reached "${last.end}" after ${last.t.toFixed(0)} s`
    : `Not finished after ${last.t.toFixed(0)} s. Last: ${log.at(-1)}`,
);
