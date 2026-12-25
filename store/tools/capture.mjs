// Photographs real TwoPad screens for the App Store. Two people, Ana and Robin, are paired through the real
// app code and the real security rules, on Google's local Firebase emulator.
// 1) EXPO_PUBLIC_FIREBASE_PROJECT_ID=demo-twopad-rules EXPO_PUBLIC_FIREBASE_API_KEY=local-test EXPO_PUBLIC_FIREBASE_EMULATOR=127.0.0.1 npx expo export --platform web -c --output-dir <web>
// 2) npx firebase-tools@15 emulators:exec --only firestore,auth --project demo-twopad-rules "node --experimental-strip-types store/tools/capture.mjs <web> <out>"
// 3) node store/tools/compose.mjs <out>
import { createRequire } from 'node:module';
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { collection, getDocs } from 'firebase/firestore';
import { env, person } from '../../tests/backend.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [root, out] = process.argv.slice(2);
const e = await env('demo-twopad-rules');
const people = new Map();
const call = (id, fn, a) => { if (!people.has(id)) people.set(id, person(e, id)); return people.get(id).call(fn, a); };
let ANA = '';
const BO = 'robin';
http.createServer((q, r) => {
  let f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = `${root}/index.html`;
  r.setHeader('content-type', { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf' }[path.extname(f)] ?? 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
}).listen(8125);

const U = 'http://127.0.0.1:8125';
const b = await chromium.launch({ args: ['--no-proxy-server'] });
const phone = async (name, join) => {
  const p = await (await b.newContext({ viewport: { width: 402, height: 780 }, deviceScaleFactor: 3 })).newPage();
  p.setDefaultTimeout(8000);
  await p.goto(U);
  const tap = (n) => p.getByRole('button', { name: n, exact: true }).last().click();
  await tap('Next'); await tap('Next');
  await p.getByLabel('Your name').fill(name); await p.getByRole('checkbox').click(); await tap('Next');
  if (join) { await p.getByRole('textbox').last().fill(join); await p.waitForTimeout(400); await p.evaluate(() => document.activeElement?.blur()); await p.screenshot({ path: `${out}/join.png` }); return p; }
  await tap('Start our pad');
  await p.waitForTimeout(900);
  return p;
};
const shot = async (p, url, name, prep) => {
  await p.goto(U + url); await p.waitForTimeout(900);
  if (prep) { await prep(p); await p.waitForTimeout(500); }
  await p.evaluate(() => document.activeElement?.blur());
  await p.screenshot({ path: `${out}/${name}.png` });
};
const pads = async () => { let r; await e.withSecurityRulesDisabled(async (x) => { r = (await getDocs(collection(x.firestore(), 'pads'))).docs.map((d) => ({ id: d.id, ...d.data() })); }); return r; };

const p = await phone('Ana');
await shot(p, '/pads', 'pair');
const { id: pad, code, members } = (await pads())[0];
ANA = members[0];
await phone('Robin', code);
await call(BO, 'set_profile', { p_name: 'Robin' });
await call(BO, 'join_pad', { p_code: code });
const HOUSE = [{ c: '#0F5E73', w: 14, p: [250, 520, 250, 800, 750, 800, 750, 520] }, { c: '#A3174F', w: 14, p: [200, 540, 500, 260, 800, 540] }, { c: '#0F5E73', w: 12, p: [450, 800, 450, 640, 550, 640, 550, 800] }, { c: '#E08A00', w: 60, p: [180, 180, 182, 180] }];
let last = '';
const add = (u, k, t, d = null) => call(u, 'add_block', { p_pad: pad, p_id: (last = randomUUID()), p_kind: k, p_text: t, p_data: d, p_release_at: null });
await add(ANA, 'text', 'Morning you. Coffee is on the stove');
await add(BO, 'text', 'Best sentence of the day so far');
await add(BO, 'check', 'Oat milk, lemons, good bread');
await add(ANA, 'check', 'Book the train for Saturday');
await call(BO, 'check_block', { p_id: last, p_done: true });
await add(BO, 'doodle', '', { strokes: HOUSE });
await add(ANA, 'text', 'Our house, one day');
const game = async (id) => (await call(ANA, 'pad_snapshot', { p_pad: pad })).games.find((g) => g.id === id);
const { today } = (await call(ANA, 'pad_snapshot', { p_pad: pad })).pad;
await call(ANA, 'set_pad', { p_pad: pad, p_key: 'since', p_value: new Date(Date.parse(today) - 411 * 864e5).toISOString().slice(0, 10) });
const daily = await call(ANA, 'open_round', { p_pad: pad, p_kind: 'daily', p_questions: ['q:everyday:0'] });
await call(ANA, 'answer_round', { p_round: daily, p_value: ['You, singing the wrong words in the shower'] });
await shot(p, `/round/${daily}`, 'daily-wait');
await call(BO, 'answer_round', { p_round: daily, p_value: ['Your note next to the coffee. I kept it.'] });
const picks = await call(BO, 'open_round', { p_pad: pad, p_kind: 'picks', p_questions: ['c:tot:0', 'c:tot:1', 'c:tot:2', 'c:tot:3', 'c:tot:4'] });
await call(BO, 'answer_round', { p_round: picks, p_value: ['0', '1', '0', '1', '0'] });
await call(ANA, 'answer_round', { p_round: picks, p_value: ['0', '0', '0', '1', '0'] });
const ttt = await call(BO, 'start_game', { p_pad: pad, p_kind: 'ttt', p_payload: {} });
for (const [i, sq] of [4, 0, 2, 6, 3].entries()) {
  const { turn } = await game(ttt);
  await call(turn, 'move_game', { p_game: ttt, p_move: { i: sq } });
  if (i === 4 && (await game(ttt)).turn !== ANA) await call(BO, 'move_game', { p_game: ttt, p_move: { i: 5 } }).catch(() => {});
}
const draw = await call(BO, 'start_game', { p_pad: pad, p_kind: 'drawing', p_payload: { word: 'sailing boat', strokes: [
  { c: '#0F5E73', w: 16, p: [220, 640, 300, 760, 700, 760, 790, 640, 220, 640] }, { c: '#45102B', w: 14, p: [500, 640, 500, 200] },
  { c: '#A3174F', w: 14, p: [520, 230, 730, 570, 520, 570] }, { c: '#E08A00', w: 14, p: [480, 290, 310, 570, 480, 570] },
  { c: '#0F5E73', w: 14, p: [120, 840, 190, 810, 260, 840, 330, 810, 400, 840, 470, 810, 540, 840, 610, 810, 680, 840, 750, 810, 820, 840, 890, 810] }] } });
await shot(p, '/main', 'pad', (x) => x.mouse.wheel(0, 0));
await shot(p, `/round/${daily}`, 'daily');
await shot(p, `/round/${picks}`, 'picks');
await shot(p, `/game/${ttt}`, 'ttt');
await shot(p, `/game/${draw}`, 'draw', (x) => x.getByLabel('Your guess').fill('Boat'));
await shot(p, '/main?tab=us', 'us');
await shot(p, '/main?tab=play', 'play', async (x) => { await x.getByText('Start something').scrollIntoViewIfNeeded(); await x.mouse.move(200, 400); await x.mouse.wheel(0, 420); });
await shot(p, '/style', 'style');
console.log('captured', fs.readdirSync(out).join(' '));
process.exit(0);
