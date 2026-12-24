// Photographs real TwoPad screens for the App Store. Two people, Ana and Robin, are paired through the real
// app code and the real database rules, with a small local stand-in for Supabase's web address.
// 1) EXPO_PUBLIC_SUPABASE_URL=http://localhost:8124 EXPO_PUBLIC_SUPABASE_KEY=local-test npx expo export --platform web -c --output-dir <web>
// 2) node --experimental-strip-types store/tools/capture.mjs <web> <out>     3) node store/tools/compose.mjs <out>
import { createRequire } from 'node:module';
import http from 'node:http';
import { Buffer } from 'node:buffer';
import fs from 'node:fs';
import path from 'node:path';
import { sqlBackend } from '../../tests/backend.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [root, out] = process.argv.slice(2);
const { db, call } = await sqlBackend();
const uid = (n) => `00000000-0000-4000-8000-00000000000${n}`;
const [ANA, BO, CAL] = [uid(1), uid(2), uid(3)];
let users = 0;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' };
http.createServer(async (q, r) => {
  const send = (s, o) => { r.writeHead(s, cors); r.end(JSON.stringify(o)); };
  if (q.method === 'OPTIONS') return send(200, {});
  let body = ''; for await (const c of q) body += c;
  if (q.url.startsWith('/auth/v1/signup')) {
    const id = [ANA, CAL][users++]; const exp = Math.floor(Date.now() / 1000) + 3600;
    return send(200, { access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: id, exp, role: 'authenticated' })}.x`, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: id, user: { id, aud: 'authenticated', role: 'authenticated', is_anonymous: true, app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() } });
  }
  const m = q.url.match(/^\/rest\/v1\/rpc\/(\w+)/);
  if (!m) return send(404, {});
  try { send(200, await call(JSON.parse(Buffer.from(q.headers.authorization.split('.')[1], 'base64url')).sub, m[1], JSON.parse(body || '{}'))); } catch (e) { send(400, { message: e.message, code: 'P0001' }); }
}).listen(8124);
http.createServer((q, r) => {
  let f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = `${root}/index.html`;
  r.setHeader('content-type', { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf' }[path.extname(f)] ?? 'application/octet-stream');
  fs.createReadStream(f).pipe(r);
}).listen(8125);

const U = 'http://localhost:8125';
const b = await chromium.launch();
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
const one = async (sql, a = []) => Object.values((await db.query(sql, a)).rows[0])[0];

const p = await phone('Ana');
await shot(p, '/pads', 'pair');
const pad = await one('select id from public.pads');
await phone('Robin', await one('select code from public.pads'));
await call(BO, 'set_profile', { p_name: 'Robin' });
await call(BO, 'join_pad', { p_code: await one('select code from public.pads') });
const HOUSE = [{ c: '#0F5E73', w: 14, p: [250, 520, 250, 800, 750, 800, 750, 520] }, { c: '#A3174F', w: 14, p: [200, 540, 500, 260, 800, 540] }, { c: '#0F5E73', w: 12, p: [450, 800, 450, 640, 550, 640, 550, 800] }, { c: '#E08A00', w: 60, p: [180, 180, 182, 180] }];
let n = 0;
const add = (u, k, t, d = null) => call(u, 'add_block', { p_pad: pad, p_id: `10000000-0000-4000-8000-0000000000${String(++n).padStart(2, '0')}`, p_kind: k, p_text: t, p_data: d, p_release_at: null });
await add(ANA, 'text', 'Morning you. Coffee is on the stove');
await add(BO, 'text', 'Best sentence of the day so far');
await add(BO, 'check', 'Oat milk, lemons, good bread');
await add(ANA, 'check', 'Book the train for Saturday');
await db.query(`update public.blocks set done = true where text like 'Book the train%'`);
await add(BO, 'doodle', '', { strokes: HOUSE });
await add(ANA, 'text', 'Our house, one day');
const today = await one(`select (now() at time zone tz)::date::text from public.pads`).catch(() => new Date().toISOString().slice(0, 10));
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
  const turn = await one('select turn from public.games where id = $1', [ttt]);
  await call(turn, 'move_game', { p_game: ttt, p_move: { i: sq } });
  if (i === 4 && (await one('select turn from public.games where id = $1', [ttt])) !== ANA) await call(BO, 'move_game', { p_game: ttt, p_move: { i: 5 } }).catch(() => {});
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
