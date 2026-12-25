// Turns the captured screens into App Store pictures: 1320 x 2868, the 6.9-inch iPhone size.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const cap = process.argv[2];
const here = new URL('.', import.meta.url).pathname;
const out = `${here}../../docs/submission-pack/screenshots/iphone-6.9`;
const uri = (f, t = 'image/png') => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const font = uri(`${here}../../node_modules/@expo-google-fonts/gabarito/800ExtraBold/Gabarito_800ExtraBold.ttf`, 'font/ttf');
const RASP = '#A3174F', SEA = '#0F5E73';
// A whole screen, or [name, from, to] in points to show part of one.
const screen = (x) => {
  const [name, from, to] = Array.isArray(x) ? x : [x, 0, 780];
  const k = 1140 / 402;
  return `<div class="s" style="height:${(to - from) * k}px"><img src="${uri(`${cap}/${name}.png`)}" style="width:1140px;margin-top:${-from * k}px"></div>`;
};
// The widget pictures were taken in an iPhone simulator, from the real widget code. x, y, w, h are in that picture.
const widget = (name, x, y, w, h, width) => { const k = width / w; return `<div class="w" style="width:${width}px;height:${h * k}px;border-radius:${24 * width / 338}px"><img src="${uri(`${here}widget/${name}.png`)}" style="width:${899 * k}px;margin:${-y * k}px 0 0 ${-x * k}px"></div>`; };
const SET = [
  ['01-shared-pad', RASP, 'One notepad for<br>the two of you', screen('pad')],
  ['02-widget', SEA, 'Their note, on your<br>Home Screen', widget('large', 159, 965, 581, 609, 1060) + widget('medium', 45, 607, 809, 377, 1060)],
  ['03-daily-question', RASP, 'Answer in private.<br>Reveal it together', screen(['daily-wait', 0, 330]) + screen(['daily', 0, 330])],
  ['04-tic-tac-toe', SEA, 'Take a turn. They<br>take theirs later', screen(['ttt', 0, 560])],
  ['05-guess-my-drawing', RASP, 'Draw it.<br>Let them guess', screen('draw')],
  ['06-this-or-that', SEA, 'See how alike<br>you choose', screen('picks')],
  ['07-days-together', RASP, 'Count every day<br>together', screen('us')],
  ['08-themes', SEA, 'Dress up your pad', screen('style')],
  ['09-everything-included', RASP, 'Every game and<br>theme is included', screen('play')],
  ['10-pairing', SEA, 'Pair with a code.<br>Just you two', screen(['pair', 0, 360]) + screen(['join', 180, 425])],
];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1320, height: 2868 }, deviceScaleFactor: 1 });
fs.mkdirSync(out, { recursive: true });
for (const [name, bg, title, body] of SET) {
  await p.setContent(`<style>@font-face{font-family:G;src:url(${font})}*{box-sizing:border-box}body{margin:0;width:1320px;height:2868px;overflow:hidden;background:${bg};display:flex;flex-direction:column;align-items:center}
  h1{font:800 132px/1.04 G;color:#fff;margin:0;height:560px;width:1140px;display:flex;align-items:center;letter-spacing:-.01em}main{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;padding-bottom:50px}
  .s{width:1140px;overflow:hidden;border-radius:84px;background:#F6CCD6}.w{overflow:hidden}img{display:block}</style><h1><span>${title}</span></h1><main>${body}</main>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
  await p.screenshot({ path: `${out}/${name}.png` });
}
await b.close();
