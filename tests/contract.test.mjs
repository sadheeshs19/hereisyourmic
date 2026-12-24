// The same story is played on the real SQL and on the demo. Both must behave the same.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { DemoDb } from '../src/lib/demo.ts';
import { gameLine, toWidget } from '../src/lib/rules.ts';
import { fails, sqlBackend, uid } from './backend.mjs';

const makers = {
  sql: async () => { const b = await sqlBackend(); return { A: uid(1), B: uid(2), call: b.call, widget: (t) => b.call(null, 'widget_snapshot', { p_token: t }) }; },
  demo: async () => { const d = new DemoDb(); return { A: 'a', B: 'b', call: async (...x) => d.call(...x) }; },
};
const S = [{ c: '#000000', w: 10, p: [1, 2, 3, 4] }];

for (const [name, make] of Object.entries(makers)) test(`a couple uses TwoPad (${name})`, async () => {
  const { A, B, call, widget } = await make();
  const snap = async (u) => {
    const s = await call(u, 'pad_snapshot', { p_pad: pad });
    assert.deepEqual(gameLine(s), s.line, 'the app and the server agree on the game line');
    if (widget) assert.deepEqual(await widget(s.widgetToken), toWidget(s), 'the widget sees the same thing with the app closed');
    return s;
  };
  await call(A, 'set_profile', { p_name: ' Ana ' });
  await call(B, 'set_profile', { p_name: 'Bo' });
  const pad = await call(A, 'create_pad', name === 'sql' ? { p_tz: 'Europe/London' } : {});
  let a = await snap(A);
  assert.equal(a.me.name, 'Ana'); assert.equal(a.partner, null); assert.match(a.pad.code, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.match(await fails(() => call(A, 'start_game', { p_pad: pad, p_kind: 'ttt', p_payload: {} })), /no_partner/);
  assert.match(await fails(() => call(B, 'pad_snapshot', { p_pad: pad })), /not_member/);
  assert.deepEqual(await call(B, 'join_pad', { p_code: 'ZZZZZZ' }), { ok: false, why: 'bad_code' });
  assert.deepEqual(await call(A, 'join_pad', { p_code: a.pad.code }), { ok: false, why: 'own_pad' });
  assert.deepEqual(await call(B, 'join_pad', { p_code: ` ${a.pad.code.toLowerCase()} ` }), { ok: true, pad });
  assert.match(await fails(() => call(A, 'new_code', { p_pad: pad })), /pad_full/);
  assert.deepEqual(await call(A, 'my_pads'), [{ id: pad, partner: 'Bo' }]);

  // writing
  const [t1, c1, d1, late] = [randomUUID(), randomUUID(), randomUUID(), randomUUID()];
  const add = (u, p_id, p_kind, p_text, extra = {}) => call(u, 'add_block', { p_pad: pad, p_id, p_kind, p_text, ...extra });
  await add(A, t1, 'text', 'Morning you'); await add(A, t1, 'text', 'Morning you'); // retry
  await add(B, c1, 'check', 'Milk'); await add(B, d1, 'doodle', '', { p_data: { strokes: S } });
  await add(A, late, 'text', 'Happy birthday', { p_release_at: new Date(Date.now() + 86400000).toISOString() });
  let b = await snap(B);
  assert.deepEqual(b.blocks.map((x) => x.id), [t1, c1, d1], 'no double note, and the scheduled note stays hidden from the partner');
  assert.equal((await snap(A)).blocks.length, 4);
  assert.deepEqual(await call(B, 'save_block', { p_id: t1, p_text: 'Morning us', p_rev: 1 }), { ok: true });
  assert.deepEqual(await call(A, 'save_block', { p_id: t1, p_text: 'Morning all', p_rev: 1 }), { ok: false, why: 'changed' });
  assert.equal((await snap(A)).blocks[0].text, 'Morning us', 'an edit is never silently overwritten');
  await call(A, 'check_block', { p_id: c1, p_done: true });
  assert.equal((await snap(B)).blocks[1].done, true);
  await call(A, 'delete_block', { p_id: d1 });
  assert.equal((await snap(B)).blocks.length, 2);
  await call(B, 'turn_page', { p_pad: pad }); await call(B, 'turn_page', { p_pad: pad }); // an empty page does not turn
  a = await snap(A);
  assert.deepEqual([a.pages, a.blocks.map((x) => x.id)], [2, [late]]);
  assert.deepEqual((await call(A, 'pad_history', { p_pad: pad, p_limit: 5 }))[0].blocks.map((x) => x.id), [t1, c1]);
  await call(A, 'set_pad', { p_pad: pad, p_key: 'since', p_value: '2024-02-29' });
  assert.equal((await snap(B)).pad.since, '2024-02-29');
  assert.match(await fails(() => call(A, 'set_pad', { p_pad: pad, p_key: 'code', p_value: 'x' })), /bad_key/);

  // daily question: private until both have answered
  const q = await call(A, 'open_round', { p_pad: pad, p_kind: 'daily', p_questions: ['q:everyday:0'] });
  assert.equal(await call(B, 'open_round', { p_pad: pad, p_kind: 'daily', p_questions: ['q:silly:0'] }), q, 'one question a day for both');
  assert.match(await fails(() => call(A, 'answer_round', { p_round: q, p_value: [' '] })), /bad_answer/);
  await call(A, 'answer_round', { p_round: q, p_value: ['The sun'] });
  b = await snap(B);
  assert.deepEqual([b.rounds[0].theyAnswered, b.rounds[0].theirs, b.line], [true, null, { k: 'answered', game: 'daily' }]);
  assert.ok(!JSON.stringify(b).includes('The sun'), 'the answer never leaves the server early');
  await call(B, 'answer_round', { p_round: q, p_value: ['You'] }); await call(B, 'answer_round', { p_round: q, p_value: ['Changed'] });
  assert.deepEqual((await snap(A)).rounds[0].theirs, ['You'], 'first answer counts');
  const p = await call(B, 'open_round', { p_pad: pad, p_kind: 'picks', p_questions: ['c:tot:0', 'c:tot:1'] });
  assert.match(await fails(() => call(A, 'answer_round', { p_round: p, p_value: ['0', '2'] })), /bad_answer/);
  await call(A, 'answer_round', { p_round: p, p_value: ['0', '1'] }); await call(B, 'answer_round', { p_round: p, p_value: ['0', '0'] });
  assert.deepEqual((await snap(A)).score, { same: 1, total: 2 });

  // tic-tac-toe
  const start = (u, p_kind, p_payload = {}) => call(u, 'start_game', { p_pad: pad, p_kind, p_payload });
  const move = (u, p_game, p_move) => call(u, 'move_game', { p_game, p_move });
  const t = await start(A, 'ttt');
  assert.match(await fails(() => move(B, t, { i: 0 })), /not_your_turn/);
  await move(A, t, { i: 0 });
  assert.deepEqual([(await snap(B)).line, (await snap(A)).line], [{ k: 'turn', game: 'ttt' }, { k: 'waiting', game: 'ttt' }]);
  assert.match(await fails(() => move(B, t, { i: 0 })), /bad_move/);
  for (const [u, i] of [[B, 3], [A, 1], [B, 4], [A, 2]]) await move(u, t, { i });
  a = await snap(A);
  assert.deepEqual([a.games[0].status, a.games[0].winner, a.games[0].turn, a.games[0].state.b], ['done', A, null, 'xxxoo----']);
  assert.match(await fails(() => move(B, t, { i: 8 })), /game_over/);
  const tie = await start(B, 'ttt');
  for (const [k, i] of [0, 1, 2, 4, 3, 5, 7, 6, 8].entries()) await move(k % 2 ? A : B, tie, { i });
  assert.deepEqual([(await snap(A)).games[0].status, (await snap(A)).games[0].winner], ['done', null]);

  // word chain
  assert.match(await fails(() => start(A, 'chain', { w: 'hi' })), /bad_word/);
  const w = await start(A, 'chain', { w: 'Tulip' });
  assert.match(await fails(() => move(B, w, { w: 'rose' })), /wrong_letter/);
  await move(B, w, { w: 'pepper' }); await move(A, w, { w: 'rabbit' });
  assert.match(await fails(() => move(B, w, { w: 'tulip' })), /used_word/);
  await move(B, w, { end: true });
  assert.equal((await snap(A)).games[0].state.words.length, 3);

  // guess my drawing: the word stays secret
  const g = await start(A, 'drawing', { word: 'Hot Air Balloon', strokes: S });
  b = await snap(B);
  assert.equal(b.games[0].state.hint, '___ ___ _______');
  assert.ok(!/balloon/i.test(JSON.stringify(b)), 'the word never reaches the guesser');
  assert.equal((await snap(A)).games[0].secret, 'hot air balloon');
  await move(B, g, { g: 'moon' }); await move(B, g, { g: 'hot-air balloon!' });
  b = await snap(B);
  assert.deepEqual([b.games[0].winner, b.games[0].state.word], [B, 'hot air balloon']);
  const g2 = await start(B, 'drawing', { word: 'cat', strokes: S });
  for (let i = 0; i < 5; i++) await move(A, g2, { g: 'dog' });
  assert.deepEqual([(await snap(A)).games[0].status, (await snap(A)).games[0].winner, (await snap(A)).games[0].state.word], ['done', null, 'cat']);

  // love quiz
  assert.match(await fails(() => start(A, 'quiz', { score: 6, total: 5 })), /bad_quiz/);
  await start(A, 'quiz', { score: 4, total: 5 });
  assert.deepEqual((await snap(B)).games[0].state, { score: 4, total: 5 });

  await call(B, 'unpair', { p_pad: pad });
  assert.match(await fails(() => call(A, 'pad_snapshot', { p_pad: pad })), /not_member/);
  assert.deepEqual(await call(A, 'my_pads'), []);
});
