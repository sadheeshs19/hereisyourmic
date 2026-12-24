// node server/test.mjs : checks limits, the daily ceiling and clean-up with an in-memory store. No AI calls.
import assert from 'node:assert/strict';
const m = new Map();
globalThis.__bocadoStore = {
  get: async (k, o) => (m.has(k) ? (o?.type === 'json' ? JSON.parse(m.get(k)) : m.get(k)) : null),
  set: async (k, v) => void m.set(k, v),
  setJSON: async (k, v) => void m.set(k, JSON.stringify(v)),
  delete: async k => void m.delete(k),
  list: async ({ prefix }) => ({ blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }),
};
delete process.env.ANTHROPIC_API_KEY;
process.env.MAX_DAILY_SCANS = '5';
const { default: scan } = await import('./netlify/functions/scan.mjs');
const { default: cleanup } = await import('./netlify/functions/cleanup.mjs');
globalThis.fetch = async () => new Response(null, { status: 202 });
const post = (uid, ip = '1.1.1.1', b = { text: 'dos tacos' }) => scan(new Request('https://x/api/scan', { method: 'POST', body: JSON.stringify({ uid, ...b }) }), { ip });

assert.equal((await post('bcd_aaaaaaaa')).status, 503, 'no key: not configured');
process.env.ANTHROPIC_API_KEY = 'test';
assert.equal((await post('nope')).status, 400);
assert.equal((await post('bcd_aaaaaaaa', '1.1.1.1', {})).status, 400);
for (const left of [2, 1, 0]) assert.equal((await (await post('bcd_aaaaaaaa')).json()).freeLeft, left);
assert.equal((await post('bcd_aaaaaaaa')).status, 402, 'free analyses used');
await post('bcd_bbbbbbbb', '2.2.2.2');
await post('bcd_bbbbbbbb', '2.2.2.2');
assert.equal((await post('bcd_cccccccc', '3.3.3.3')).status, 503, 'daily ceiling');

const old = (Date.now() - 25 * 3_600_000).toString(36) + 'abcdef';
const mid = (Date.now() - 2 * 3_600_000).toString(36) + 'abcdef';
for (const k of [`job/${old}`, `job/${mid}`, `img/${mid}`, 'ip/2020-01-01/9.9.9.9', 'total/2020-01-01']) m.set(k, '1');
await cleanup();
assert.deepEqual([`job/${old}`, `job/${mid}`, `img/${mid}`, 'ip/2020-01-01/9.9.9.9', 'total/2020-01-01'].map(k => m.has(k)), [false, true, false, false, false]);
assert.ok(m.has('user/bcd_aaaaaaaa'), 'free counter is kept');
console.log('server checks passed');
