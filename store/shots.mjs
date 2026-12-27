// Renders Melo Piano's App Store screenshots (1320 x 2868, 6.9-inch iPhone) from build/page.html.
// A sample player a few days into the path, with Melo Plus on, so nothing shows a lock.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const PAGE = "file://" + path.resolve(HERE, "../build/page.html");
const OUT = path.join(HERE, "out"), RAW = path.join(HERE, "raw");
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(RAW, { recursive: true });

const DONE = ["g0","g1","k1","k2","k3","chk:know-the-keyboard","h1","chk:finger-numbers","r1","r2","r3","r4","chk:right-hand-c-position","l1","l2","l3","chk:left-hand-c-position","b1","chk:both-hands-c-position","s1","s2","s3","s4","chk:first-songs","chk:level:level-1","sg:jingle:r","sg:jingle:b","sg:saints:r","sg:twinkle:r"];
const seed = (dark, withToday) => `
  (function(){
    var best = {}; ${JSON.stringify(DONE)}.forEach(function(id,i){ best[id] = {stars: i%4===3 ? 2 : 3, acc: 97, npm: 24}; });
    function k(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
    var days = []; for (var n = ${withToday ? 0 : 1}; n <= 6; n++){ var d = new Date(); d.setDate(d.getDate()-n); days.push(k(d)); }
    window.__MELO_STORE = {"fwp:best": JSON.stringify(best), "fwp:days": JSON.stringify(days), "fwp:pwShown": "true", "fwp:sound": "false"};
    window.__MELO_PRO = true; window.__MELO_OPEN_ALL = true;
  })();`;

const press = async (page, n) => {
  for (let i = 0; i < n; i++) {
    await page.evaluate(() => {
      document.querySelectorAll(".key.target").forEach(el => {
        el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerId: 1 }));
        el.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 1 }));
      });
    });
    await page.waitForTimeout(60);
  }
};
const open = async (page, id) => { await page.evaluate(id => document.querySelector(`.node[data-id="${id}"]`)?.click(), id); await page.waitForTimeout(500); };

const SHOTS = [
  { name: "1-together", h: "Learn piano<br><em>together</em>", p: "Kids and grown-ups follow<br>the glowing keys.", bg: ["#7b5cff", "#ff4d8d"],
    run: async page => { await open(page, "sg:twinkle:b"); await press(page, 9); } },
  { name: "2-path", h: "A path the whole<br>family can <em>follow</em>", p: "From the very first key<br>to both hands and chords.", bg: ["#ff4d8d", "#ff9a3d"], withToday: true,
    run: async page => { await page.evaluate(() => { const c = document.querySelector(".node.current"); window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - 360); }); } },
  { name: "3-fingers", h: "Every finger<br>has a <em>colour</em>", p: "So little hands always know<br>which finger to use.", bg: ["#00bfa5", "#7b5cff"],
    run: async page => { await open(page, "r3"); await press(page, 3); } },
  { name: "4-songs", h: "Songs <em>everyone</em><br>knows", p: "Twinkle, Jingle Bells, Ode to Joy,<br>Für Elise and more.", bg: ["#ff9a3d", "#ff4d8d"],
    run: async page => { await open(page, "sg:ode:b"); await press(page, 6); } },
  { name: "5-stars", h: "Stars, streaks<br>and <em>smiles</em>", p: "A little practice every day<br>adds up fast.", bg: ["#7b5cff", "#00bfa5"],
    run: async page => { await open(page, "l3"); await press(page, 40); await page.waitForTimeout(900);
      await page.evaluate(() => { document.getElementById("rNpm").textContent = "31"; document.getElementById("rTime").textContent = "0:42"; }); } },
];

const browser = await chromium.launch();
for (const s of SHOTS) {
  const ctx = await browser.newContext({ viewport: { width: 440, height: 902 }, deviceScaleFactor: 3, locale: "en-US", colorScheme: "light" });
  await ctx.addInitScript(seed(false, !!s.withToday));
  const page = await ctx.newPage();
  page.on("pageerror", e => console.log(s.name, "page error:", e.message));
  await page.goto(PAGE);
  await page.waitForTimeout(800);
  await s.run(page);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(RAW, s.name + ".png") });
  await ctx.close();
  console.log("captured", s.name);
}

const css = `
*{margin:0;padding:0;box-sizing:border-box}
body{width:1320px;height:2868px;overflow:hidden;font-family:Nunito,system-ui,sans-serif}
.slide{width:1320px;height:2868px;position:relative;overflow:hidden}
.blob{position:absolute;border-radius:50%;opacity:.35}
.head{position:absolute;top:190px;left:80px;right:80px;text-align:center;color:#fff}
h1{font-weight:900;font-size:128px;line-height:1.02;letter-spacing:-2px;text-shadow:0 6px 30px rgba(40,10,80,.25)}
h1 em{font-style:normal;color:#fff3b0}
.head p{font-weight:700;font-size:50px;line-height:1.34;margin-top:38px;opacity:.95}
.keys{position:absolute;top:96px;left:50%;margin-left:-110px;display:flex;gap:12px}
.keys i{width:34px;height:64px;border-radius:12px;display:block}
.phone{position:absolute;left:50%;top:820px;width:1012px;height:2190px;margin-left:-506px;border-radius:150px;background:#1a1036;padding:26px;box-shadow:0 0 0 6px rgba(255,255,255,.35),0 80px 160px rgba(40,10,80,.45)}
.screen{width:960px;height:2086px;border-radius:126px;overflow:hidden;position:relative;background:#fff6ee}
.ui{width:440px;height:956px;transform-origin:0 0;position:absolute;top:0;left:0;transform:scale(${960 / 440})}
.bar{height:54px;position:relative;font-weight:700;font-size:17px;color:#24164a}
.bar .t{position:absolute;left:44px;top:18px}
.island{position:absolute;top:11px;left:50%;margin-left:-62px;width:124px;height:36px;border-radius:20px;background:#000}
.ui img{display:block;width:440px;height:902px}
.home{position:absolute;bottom:8px;left:50%;margin-left:-70px;width:140px;height:5px;border-radius:3px;background:#24164a;opacity:.8}
`;
const page = await browser.newPage({ viewport: { width: 1320, height: 2868 } });
for (const s of SHOTS) {
  const img = "data:image/png;base64," + fs.readFileSync(path.join(RAW, s.name + ".png")).toString("base64");
  const keys = ["#ffad0a", "#00bfa5", "#ffffff", "#ff9ec4", "#8be37f"].map(c => `<i style="background:${c}"></i>`).join("");
  const html = `<!doctype html><html><head><meta charset="utf-8">
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@700;900&display=swap" rel="stylesheet"><style>${css}</style></head>
    <body><div class="slide" style="background:linear-gradient(160deg,${s.bg[0]},${s.bg[1]})">
      <div class="blob" style="width:900px;height:900px;left:-300px;top:1500px;background:${s.bg[1]}"></div>
      <div class="blob" style="width:700px;height:700px;right:-260px;top:-200px;background:#fff;opacity:.12"></div>
      <div class="keys">${keys}</div>
      <div class="head"><h1>${s.h}</h1><p>${s.p}</p></div>
      <div class="phone"><div class="screen"><div class="ui"><div class="bar"><span class="t">9:41</span><div class="island"></div></div>
      <img src="${img}"><div class="home"></div></div></div></div></div></body></html>`;
  const file = path.join(HERE, "_frame.html");
  fs.writeFileSync(file, html);
  await page.goto("file://" + file, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, `melo-${s.name}.png`) });
  console.log("framed", s.name);
}
fs.rmSync(path.join(HERE, "_frame.html"));
await browser.close();
