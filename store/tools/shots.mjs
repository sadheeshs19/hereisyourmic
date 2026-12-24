// Photographs the real Bocado screens (web export of this app, demo mode) and frames them for the App Store.
// Needs react-dom and react-native-web, which the app itself does not use, so export from a throwaway copy:
//   npm i --no-save --legacy-peer-deps react-dom@19.3.0 react-native-web && npx expo export --platform web -c --output-dir <web>
//   node store/tools/shots.mjs <web>
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = process.argv[2];
const store = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'screenshots');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.png': 'image/png' };
const server = http.createServer((q, r) => {
  let f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, 'index.html');
  r.setHeader('content-type', TYPES[path.extname(f)] ?? 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
}).listen(8131);
const U = 'http://localhost:8131';
const b = await chromium.launch();
const open = async (h, seed) => {
  const c = await b.newContext({ viewport: { width: 440, height: h }, deviceScaleFactor: 3, locale: 'es-MX', timezoneId: 'America/Mexico_City' });
  if (seed) await c.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, seed);
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  return p;
};
const key = n => { const d = new Date(Date.now() - n * 864e5); return new Intl.DateTimeFormat('sv', { timeZone: 'America/Mexico_City' }).format(d); };
const it = (name, portion, kcal, protein, carbs, fat) => ({ name, portion, grams: 0, kcal, protein, carbs, fat });
const at = h => new Date(`${key(0)}T${h}:00-06:00`).getTime();
const meal = (id, n, h, dish, items) => ({ id, day: key(n), at: at(h) - n * 864e5, dish, items, healthScore: 7, confidence: 'alta', tip: '', factor: 1, source: 'text', photo: null });
const meals = [
  meal('a', 0, '08:40', 'Chilaquiles verdes con huevo', [it('Chilaquiles verdes', '1 plato', 380, 11, 42, 18), it('Huevo estrellado', '1 pieza', 90, 6, 0, 7)]),
  meal('b', 0, '14:25', 'Tacos al pastor', [it('Tacos al pastor', '3 tacos', 540, 30, 48, 24), it('Piña y salsa verde', 'al gusto', 40, 0, 8, 0)]),
  ...[1540, 1810, 1690, 1460, 1750, 1620].map((k, i) => meal('w' + i, i + 1, '14:00', 'Comida del día', [it('Comida', '1 día', k, 95, 180, 55)])),
];
const profile = { goal: 'lose', sex: 'female', age: 32, heightCm: 165, weightKg: 70, targetKg: 64, activity: 'some' };
const weights = [[42, 72.4], [35, 71.9], [28, 71.6], [21, 71], [14, 70.8], [7, 70.3], [0, 70]].map(([n, kg]) => ({ day: key(n), kg }));
const seed = { 'bocado.meals.v1': JSON.stringify(meals), 'bocado.weights.v1': JSON.stringify(weights), 'bocado.settings.v1': JSON.stringify({ onboarded: true, aiConsent: true, uid: 'bcd_storeshots', freeLeft: 3, profile, plan: { kcal: 1490, protein: 126, carbs: 143, fat: 46 } }) };
const H = 880;
const shots = {};
const snap = async (p, name) => { await p.waitForTimeout(700); shots[name] = (await p.screenshot()).toString('base64'); };

// The plan is worked out by the app itself, from the answers typed here.
const n = await open(H);
await n.goto(U);
const tap = t => n.getByText(t, { exact: true }).last().click();
await tap('Empezar'); await n.waitForTimeout(500);
await tap('Bajar de peso'); await tap('Continuar'); await n.waitForTimeout(500);
await tap('Mujer'); await tap('Continuar'); await n.waitForTimeout(500);
for (const [i, v] of ['32', '165', '70'].entries()) await n.locator('input').nth(i).fill(v);
await tap('Continuar'); await n.waitForTimeout(500);
await n.locator('input').first().fill('64');
await tap('Continuar'); await n.waitForTimeout(500);
await tap('Algo'); await tap('Continuar'); await n.waitForTimeout(2200);
await snap(n, 'plan');

const p = await open(H, seed);
await p.goto(U); await snap(p, 'home');
await p.getByLabel('Añadir comida').click(); await snap(p, 'add');
await p.goto(U + '/scan?mode=text');
await p.locator('textarea').fill('3 tacos al pastor con piña y salsa verde'); await snap(p, 'describe');
await p.getByText('Calcular calorías', { exact: true }).click();
await p.getByText('Corregir con mis palabras').waitFor(); await snap(p, 'result');
await p.goto(U + '/progress'); await snap(p, 'progress');

// Plain paywall, exactly 1320 x 2868, for the subscription review field.
const w = await open(956, seed);
await w.goto(U + '/paywall?from=banner'); await w.waitForTimeout(1200);
await w.screenshot({ path: path.join(store, 'subscription-review', 'paywall-1320x2868.png') });

const FRAMES = [
  ['home', 'Tu día,<br>en un vistazo', '#E4572E'],
  ['result', 'Calorías y macros<br>de tu comida', '#231B15'],
  ['add', 'Con foto, con palabras<br>o a mano', '#E4572E'],
  ['describe', 'Escríbelo como<br>lo dirías', '#4C7A4F'],
  ['plan', 'Una meta diaria<br>hecha para ti', '#231B15'],
  ['progress', 'Mira cómo<br>avanzas', '#E4572E'],
];
const font = f => fs.readFileSync(path.join(store, '../../node_modules/@expo-google-fonts/bricolage-grotesque/800ExtraBold', f)).toString('base64');
const f64 = font('BricolageGrotesque_800ExtraBold.ttf');
const c = await (await b.newContext({ viewport: { width: 1320, height: 2868 } })).newPage();
for (const [i, [name, title, bg]] of FRAMES.entries()) {
  await c.setContent(`<style>@font-face{font-family:B;src:url(data:font/ttf;base64,${f64})}*{margin:0;box-sizing:border-box}body{width:1320px;height:2868px;background:${bg};overflow:hidden;font-family:B}h1{color:#FFF8F0;font-size:118px;line-height:1.04;letter-spacing:-3px;text-align:center;padding:150px 40px 0;height:520px}.p{width:1140px;margin:0 auto;border-radius:96px;border:18px solid #17110D;background:#FFF8F0;overflow:hidden;padding-top:46px}img{width:1104px;display:block}</style><h1>${title}</h1><div class="p"><img src="data:image/png;base64,${shots[name]}"></div>`);
  await c.evaluate(() => document.fonts.ready);
  await c.screenshot({ path: path.join(store, 'es-MX/iphone-6.9', `0${i + 1}-${name}.png`) });
}
await b.close();
server.close();
