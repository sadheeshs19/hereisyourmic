// Runs the real handler with a fake store, fake image API and fake RevenueCat. No keys, no cost.
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

const mem = new Map();
let tag = 0;
globalThis.__roomlarkStore = {
  async get(k) { return mem.get(k)?.data ?? null; },
  async getWithMetadata(k) { return mem.has(k) ? { ...mem.get(k) } : null; },
  async setJSON(k, data, o = {}) {
    await new Promise(r => setTimeout(r, 1));
    const cur = mem.get(k);
    if ((o.onlyIfNew && cur) || (o.onlyIfMatch && cur?.etag !== o.onlyIfMatch)) return { modified: false };
    mem.set(k, { data, etag: String(++tag) });
    return { modified: true };
  },
};
const { default: handler } = await import('../netlify/functions/redesign.mjs');

let calls, falFails, unsafe, sub, rcDown;
globalThis.fetch = async (url, init) => {
  if (String(url).includes('revenuecat')) return rcDown ? new Response('', { status: 500 }) : Response.json({ subscriber: sub });
  calls.push({ url: String(url), headers: init.headers, body: JSON.parse(init.body) });
  if (falFails) return new Response('no', { status: 500 });
  return Response.json({ images: [{ url: 'data:image/jpeg;base64,QUJD' }], has_nsfw_concepts: [unsafe] });
};
beforeEach(() => {
  mem.clear(); calls = []; falFails = unsafe = rcDown = false; sub = {};
  process.env.FAL_KEY = 'test'; process.env.RC_SECRET_KEY = 'test'; delete process.env.FREE_DAILY_TOTAL;
});

// Smallest thing with a valid JPEG header: 1200 x 900.
const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0, 17, 8, 900 >> 8, 900 & 255, 1200 >> 8, 1200 & 255, 3]), Buffer.alloc(1200)]).toString('base64');
const uid = n => 'rlk_' + String(n).padStart(32, '0');
const post = (over = {}, ip = '1.1.1.1') => handler(new Request('https://x/api/redesign', { method: 'POST', body: JSON.stringify({ uid: uid(1), image: jpeg, room: 'living', style: 'boho', change: 'restyle', ...over }) }), { ip });
const pro = (period_type = 'normal') => ({ entitlements: { pro: { expires_date: '2999-01-01T00:00:00Z', product_identifier: 'y' } }, subscriptions: { y: { period_type } } });

test('no key: says so and calls nothing', async () => {
  delete process.env.FAL_KEY;
  const r = await post();
  assert.equal(r.status, 503);
  assert.equal((await r.json()).error, 'not_configured');
  assert.equal(calls.length, 0);
});

test('one free render at 1 MP, then stop', async () => {
  const r = await post();
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.freeLeft, 0);
  assert.equal(j.hd, false);
  assert.ok(j.width * j.height <= 1024 * 1024);
  assert.equal(calls[0].headers['X-Fal-Store-IO'], '0');
  const again = await post();
  assert.equal(again.status, 402);
  assert.equal(calls.length, 1);
});

test('two taps at once cannot spend twice', async () => {
  const rs = await Promise.all([post(), post(), post()]);
  assert.deepEqual(rs.map(r => r.status).sort(), [200, 402, 402]);
  assert.equal(calls.length, 1);
});

test('failed and unsafe renders are given back', async () => {
  falFails = true;
  assert.equal((await post()).status, 502);
  falFails = false; unsafe = true;
  assert.equal((await (await post()).json()).error, 'unsafe');
  unsafe = false;
  assert.equal((await post()).status, 200);
});

test('reinstalling on one network is capped', async () => {
  const codes = [];
  for (let i = 1; i <= 4; i++) codes.push((await post({ uid: uid(i) })).status);
  assert.deepEqual(codes, [200, 200, 200, 429]);
});

test('daily cap on all free renders', async () => {
  process.env.FREE_DAILY_TOTAL = '2';
  const codes = [];
  for (let i = 1; i <= 3; i++) codes.push((await post({ uid: uid(i) }, `2.2.2.${i}`)).status);
  assert.deepEqual(codes, [200, 200, 429]);
});

test('Pro gets high-res; trial stops at 10 a day', async () => {
  sub = pro('trial');
  const j = await (await post()).json();
  assert.equal(j.hd, true);
  assert.ok(j.width * j.height > 2.8 * 1024 * 1024);
  for (let i = 0; i < 9; i++) assert.equal((await post()).status, 200);
  assert.equal((await post()).status, 429);
});

test('expired Pro is free; RevenueCat down spends nothing', async () => {
  sub = pro(); sub.entitlements.pro.expires_date = '2020-01-01T00:00:00Z';
  assert.equal((await (await post()).json()).hd, false);
  rcDown = true;
  assert.equal((await post({ uid: uid(9) })).status, 503);
  assert.equal(calls.length, 1);
});

test('odd input is refused', async () => {
  for (const o of [{ style: 'anything I type' }, { style: 'constructor' }, { room: 5 }, { uid: 'x' }, { image: 'zz' }, { image: 'A'.repeat(5000) }]) assert.equal((await post(o)).status, 400);
  assert.equal(calls.length, 0);
});
