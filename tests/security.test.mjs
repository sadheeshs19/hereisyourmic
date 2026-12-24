import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DemoDb, ME } from '../src/lib/demo.ts';
import { fails, sqlBackend, uid } from './backend.mjs';

const [A, B, C, D] = [1, 2, 3, 4].map(uid);
async function paired() {
  const x = await sqlBackend();
  for (const [u, n] of [[A, 'Ana'], [B, 'Bo'], [C, 'Cy'], [D, 'Di']]) await x.call(u, 'set_profile', { p_name: n });
  const pad = await x.call(A, 'create_pad', { p_tz: 'nonsense' });
  const code = (await x.call(A, 'pad_snapshot', { p_pad: pad })).pad.code;
  await x.call(B, 'join_pad', { p_code: code });
  return { ...x, pad, code };
}

test('strangers and signed-out people get nothing', async () => {
  const { as, call, pad } = await paired();
  const id = randomUUID();
  await call(A, 'add_block', { p_pad: pad, p_id: id, p_kind: 'text', p_text: 'private' });
  const round = await call(A, 'open_round', { p_pad: pad, p_kind: 'daily', p_questions: ['q:everyday:0'] });
  const game = await call(A, 'start_game', { p_pad: pad, p_kind: 'ttt', p_payload: {} });
  for (const [fn, args] of [['pad_snapshot', { p_pad: pad }], ['pad_history', { p_pad: pad, p_limit: 5 }], ['new_code', { p_pad: pad }], ['turn_page', { p_pad: pad }],
    ['save_block', { p_id: id, p_text: 'x', p_rev: 1 }], ['delete_block', { p_id: id }], ['set_pad', { p_pad: pad, p_key: 'theme', p_value: 'x' }],
    ['add_block', { p_pad: pad, p_id: randomUUID(), p_kind: 'text', p_text: 'x' }], ['open_round', { p_pad: pad, p_kind: 'picks', p_questions: ['c:tot:1'] }],
    ['answer_round', { p_round: round, p_value: ['x'] }], ['start_game', { p_pad: pad, p_kind: 'ttt', p_payload: {} }], ['move_game', { p_game: game, p_move: { i: 1 } }],
    ['report', { p_pad: pad, p_block: id, p_reason: 'x', p_details: '' }], ['unpair', { p_pad: pad }], ['block_partner', { p_pad: pad }]]) {
    assert.match(await fails(() => call(C, fn, args)), /not_member/, `${fn} as a stranger`);
    assert.match(await fails(() => call(null, fn, args)), /permission denied/, `${fn} signed out`);
  }
  for (const t of ['profiles', 'members', 'pages', 'blocks', 'rounds', 'answers', 'games', 'blocked', 'reports', 'join_attempts', 'outbox'])
    for (const u of [A, null]) assert.match(await fails(() => as(u, `select * from public.${t}`)), /permission denied/, `${t} read directly`);
  assert.equal((await as(A, 'select id from public.pads')).rows.length, 1);
  assert.equal((await as(C, 'select id from public.pads')).rows.length, 0);
  assert.match(await fails(() => as(A, `update public.pads set code = 'AAAAAA'`)), /permission denied/);
  assert.match(await fails(() => as(A, `select app.touch('${pad}')`)), /permission denied/);
  assert.match(await fails(() => as(A, 'select app.release_due()')), /permission denied/);
  assert.equal(await call(null, 'widget_snapshot', { p_token: 'guess' }), null);
});

test('exactly two people, and codes work once', async () => {
  const { db, call, pad, code } = await paired();
  assert.deepEqual(await call(C, 'join_pad', { p_code: code }), { ok: false, why: 'bad_code' });
  assert.match(await fails(() => db.query('insert into public.members(pad_id, user_id) values ($1, $2)', [pad, C])), /pad_full/);
  const old = await call(C, 'create_pad', { p_tz: 'UTC' });
  await db.query(`update public.pads set code_expires = now() - interval '1 minute' where id = $1`, [old]);
  const c = (await call(C, 'pad_snapshot', { p_pad: old })).pad.code;
  assert.equal((await call(D, 'join_pad', { p_code: c })).why, 'bad_code');
  assert.equal((await call(D, 'join_pad', { p_code: await call(C, 'new_code', { p_pad: old }) })).ok, true);
});

test('code guessing is slowed down', async () => {
  const { call } = await paired();
  for (let i = 0; i < 10; i++) assert.equal((await call(C, 'join_pad', { p_code: 'AAAAA' + (i % 8 + 2) })).why, 'bad_code');
  assert.equal((await call(C, 'join_pad', { p_code: 'AAAAAA' })).why, 'slow_down');
});

test('blocking closes the pad and keeps that person out', async () => {
  const { call, pad } = await paired();
  await call(A, 'block_partner', { p_pad: pad });
  assert.deepEqual(await call(B, 'my_pads'), []);
  const next = await call(A, 'create_pad', { p_tz: 'UTC' });
  const code = (await call(A, 'pad_snapshot', { p_pad: next })).pad.code;
  assert.equal((await call(B, 'join_pad', { p_code: code })).why, 'bad_code');
  assert.equal((await call(C, 'join_pad', { p_code: code })).ok, true);
});

test('reports survive, accounts and pads do not', async () => {
  const { db, call, pad } = await paired();
  const id = randomUUID();
  await call(B, 'add_block', { p_pad: pad, p_id: id, p_kind: 'text', p_text: 'mean words' });
  await call(A, 'report', { p_pad: pad, p_block: id, p_reason: 'Bullying', p_details: 'help' });
  await call(A, 'delete_account');
  const n = async (q) => Number((await db.query(`select count(*) c from ${q}`)).rows[0].c);
  assert.deepEqual([await n('public.pads'), await n('public.blocks'), await n('public.outbox'), await n(`auth.users where id = '${A}'`), await n(`auth.users where id = '${B}'`)], [0, 0, 0, 0, 1]);
  const r = (await db.query('select * from public.reports')).rows[0];
  assert.deepEqual([r.reporter, r.target, r.content.text], [null, B, 'mean words']);
});

test('alerts: right person, no private words, notes grouped', async () => {
  const { db, call, pad } = await paired();
  const add = (u, t) => call(u, 'add_block', { p_pad: pad, p_id: randomUUID(), p_kind: 'text', p_text: t });
  await add(A, 'secret plan'); await add(A, 'secret plan two');
  const g = await call(A, 'start_game', { p_pad: pad, p_kind: 'drawing', p_payload: { word: 'moon', strokes: [{ c: '#000', w: 1, p: [1, 1] }] } });
  await call(B, 'move_game', { p_game: g, p_move: { g: 'sun' } });
  const out = (await db.query('select user_id, kind, body, url from public.outbox order by id')).rows;
  assert.deepEqual(out.map((x) => [x.user_id, x.kind, x.body]), [[A, 'joined', 'Bo joined your pad'], [B, 'note', 'Ana left something on your pad'], [B, 'game', 'Ana drew something. Can you guess it?'], [A, 'game', 'Bo took a guess at your drawing']]);
  assert.equal(out[2].url, `/game/${g}`);
});

test('scheduled notes arrive on the open page when due', async () => {
  const { db, call, pad } = await paired();
  const [n, l] = [randomUUID(), randomUUID()];
  await call(A, 'add_block', { p_pad: pad, p_id: n, p_kind: 'text', p_text: 'now' });
  await call(A, 'add_block', { p_pad: pad, p_id: l, p_kind: 'text', p_text: 'later', p_release_at: new Date(Date.now() + 3600000).toISOString() });
  await call(B, 'turn_page', { p_pad: pad });
  await call(B, 'delete_block', { p_id: l });   // the partner cannot see it, so cannot remove it
  assert.equal((await call(B, 'pad_snapshot', { p_pad: pad })).blocks.length, 0);
  await db.query(`update public.blocks set release_at = now() - interval '1 second' where id = $1`, [l]);
  await db.query('select app.release_due()');
  const s = await call(B, 'pad_snapshot', { p_pad: pad });
  assert.deepEqual(s.blocks.map((b) => [b.text, b.releaseAt]), [['later', null]]);
  assert.match(await fails(() => call(A, 'add_block', { p_pad: pad, p_id: randomUUID(), p_kind: 'text', p_text: 'x', p_release_at: '2020-01-01T00:00:00Z' })), /bad_time/);
});

test('photos: only the two people on the pad', async () => {
  const { as, pad } = await paired();
  const put = (u, name) => as(u, `insert into storage.objects(bucket_id, name) values ('pad-photos', $1)`, [name]);
  await put(A, `${pad}/one.jpg`);
  assert.equal((await as(B, 'select * from storage.objects')).rows.length, 1);
  assert.equal((await as(C, 'select * from storage.objects')).rows.length, 0);
  for (const n of [`${pad}/x.jpg`, 'not-a-pad/x.jpg', 'x.jpg']) assert.match(await fails(() => put(C, n)), /row-level security/);
});

test('push tokens belong to one person', async () => {
  const { db, call } = await paired();
  await call(A, 'set_push_token', { p_token: 'ExponentPushToken[abc]' }); await call(B, 'set_push_token', { p_token: 'ExponentPushToken[abc]' });
  assert.deepEqual((await db.query('select name from public.profiles where expo_token is not null')).rows, [{ name: 'Bo' }]);
  assert.match(await fails(() => call(A, 'set_push_token', { p_token: 'nope' })), /bad_token/);
});

test('threats and slurs are refused before they are posted, on the server and in the demo', async () => {
  const { call, pad } = await paired();
  const round = await call(A, 'open_round', { p_pad: pad, p_kind: 'daily', p_questions: ['q:everyday:0'] });
  const note = randomUUID();
  await call(A, 'add_block', { p_pad: pad, p_id: note, p_kind: 'text', p_text: "You're killing it. Scunthorpe on Friday?" });
  const bad = "I'll hurt you";
  const tries = (block, r) => [['set_profile', { p_name: 'KYS' }], ['add_block', { p_pad: pad, p_id: randomUUID(), p_kind: 'check', p_text: bad }], ['save_block', { p_id: block, p_text: bad, p_rev: 1 }],
    ['answer_round', { p_round: r, p_value: [bad] }], ['start_game', { p_pad: pad, p_kind: 'drawing', p_payload: { word: 'go die', strokes: [{ c: '#000', w: 1, p: [1, 1] }] } }]];
  for (const [fn, args] of tries(note, round)) assert.match(await fails(() => call(A, fn, args)), /not_allowed/, `${fn} on the server`);
  await call(A, 'answer_round', { p_round: round, p_value: ['Your laugh'] });
  const demo = new DemoDb();
  for (const [fn, args] of tries(note, round)) assert.throws(() => demo.call(ME, fn, args), /not_allowed/, `${fn} in the demo`);
  const list = (f, re) => readFileSync(new URL(f, import.meta.url), 'utf8').match(re)[1];
  assert.equal(list('../supabase/migrations/0001_twopad.sql', /t ~\* '\\y(.+)\\y' then/).replaceAll("''", "'"), list('../src/lib/filter.ts', /BAD = \/\\b(.+)\\b\/i/));
});
