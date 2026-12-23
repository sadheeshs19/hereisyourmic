import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
process.env.DAILY_LIMIT = '3';
process.env.ANTHROPIC_API_KEY = 'test';
const { default: handler } = await import('../netlify/functions/reply.mjs');

let sent, answer, data;
const good = { usable: true, minor: false, read: 'Friendly.', replies: [{ label: 'Easy', text: ' Hi ' }, { label: 'B', text: 'b' }, { label: 'C', text: 'c' }, { label: 'D', text: 'd' }] };
beforeEach(() => {
  data = new Map();
  answer = good;
  globalThis.__softsendStore = { get: async k => data.get(k) ?? null, setJSON: async (k, v) => void data.set(k, v) };
  globalThis.__softsendClient = { beta: { messages: { parse: async p => { sent = p; if (answer instanceof Error) throw answer; return { stop_reason: 'end_turn', parsed_output: answer }; } } } };
});
const uid = 'sfs_abcdefghijkl';
const post = body => handler(new Request('https://x/api/reply', { method: 'POST', body: JSON.stringify(body) }), { ip: '1.2.3.4' });

test('text message gives three trimmed replies', async () => {
  const r = await post({ uid, goal: 'reply', tone: 'warm', text: 'how was your weekend?', samples: ['haha yeah'] });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.replies.length, 3);
  assert.equal(j.replies[0].text, 'Hi');
  assert.match(sent.messages[0].content[0].text, /how was your weekend/);
  assert.match(sent.messages[0].content[0].text, /haha yeah/);
});
test('screenshot goes as an image', async () => {
  await post({ uid, goal: 'reply', image: 'a'.repeat(2000) });
  assert.equal(sent.messages[0].content[0].type, 'image');
});
test('bad input is refused', async () => {
  assert.equal((await post({ uid: 'x', goal: 'reply', text: 'a' })).status, 400);
  assert.equal((await post({ uid, goal: 'toString', text: 'a' })).status, 400);
  assert.equal((await post({ uid, goal: 'reply' })).status, 400);
});
test('daily limit', async () => {
  for (let i = 0; i < 3; i++) assert.equal((await post({ uid, goal: 'reply', text: 'a' })).status, 200);
  assert.equal((await post({ uid, goal: 'reply', text: 'a' })).status, 429);
});
test('minors, unusable pictures and errors give a clear message', async () => {
  answer = { ...good, minor: true };
  assert.equal((await post({ uid, goal: 'reply', text: 'a' })).status, 422);
  answer = { ...good, usable: false, replies: [], read: 'No chat here.' };
  assert.equal((await (await post({ uid, goal: 'reply', text: 'a' })).json()).message, 'No chat here.');
  answer = new Error('down');
  assert.equal((await post({ uid, goal: 'reply', text: 'a' })).status, 502);
});
test('chat text is never stored', async () => {
  await post({ uid, goal: 'reply', text: 'SECRET' });
  assert.ok(!JSON.stringify([...data]).includes('SECRET'));
});
