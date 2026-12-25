// The live app's own code, for several people, against the real security rules.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Timestamp, arrayUnion, collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore';
import { couple } from './story.mjs';
import { env, fails, person, readWidget } from './backend.mjs';

const e = await env('demo-twopad-rules');
after(() => e.cleanup());
let n = 0;
async function people(...names) {
  const all = names.map((x) => person(e, `${x}${++n}`));
  for (const [i, p] of all.entries()) await p.call('set_profile', { p_name: names[i] });
  return all;
}
async function paired() {
  const [a, b, c] = await people('Ana', 'Bo', 'Cy');
  await a.call('set_push_token', { p_token: 'ExponentPushToken[ana]' }); await b.call('set_push_token', { p_token: 'ExponentPushToken[bo]' });
  const pad = await a.call('create_pad', { p_tz: 'Europe/London' });
  const code = (await a.call('pad_snapshot', { p_pad: pad })).pad.code;
  assert.deepEqual(await b.call('join_pad', { p_code: code }), { ok: true, pad });
  await a.call('pad_snapshot', { p_pad: pad }); await b.call('pad_snapshot', { p_pad: pad });
  return { a, b, c, pad, code };
}
const NO = /permission-denied|PERMISSION_DENIED/i;
const refused = async (p, why) => assert.match(await fails(p), NO, why);
/** Looks at the database as its owner would, past the rules. */
const admin = async (f) => { let r; await e.withSecurityRulesDisabled(async (x) => { r = await f(x.firestore()); }); return r; };
const S = [{ c: '#000000', w: 10, p: [1, 2, 3, 4] }];
const add = (p, pad, text, more = {}) => { const id = more.p_id ?? randomUUID(); return p.call('add_block', { p_pad: pad, p_id: id, p_kind: 'text', p_text: text, ...more }).then(() => id); };

test('a couple uses TwoPad (live)', async () => {
  const [a, b] = [person(e, 'storyA'), person(e, 'storyB')]; const who = { storyA: a, storyB: b };
  const seen = await couple({ A: a.id, B: b.id, call: (u, fn, x) => who[u].call(fn, x), widget: (t) => readWidget(e, t) });
  assert.ok(seen >= 8, `the widget was compared ${seen} times`);
});

test('a stranger can read and change nothing', async () => {
  const { a, b, c, pad } = await paired();
  const note = await add(a, pad, 'private'); const pic = await add(a, pad, '', { p_kind: 'photo', p_data: { thumb: 'abc', path: `${pad}/x` }, p_photo: 'jpegdata' });
  const later = await add(a, pad, 'surprise', { p_release_at: new Date(Date.now() + 3600000).toISOString() });
  const round = await a.call('open_round', { p_pad: pad, p_kind: 'daily', p_questions: ['q:everyday:0'] });
  await a.call('answer_round', { p_round: round, p_value: ['my secret answer'] });
  await a.call('turn_page', { p_pad: pad });
  const at = (p, ...x) => doc(p.db, 'pads', pad, ...x);
  const token = (await getDoc(at(a))).data().tokens[a.id];
  for (const p of [c, { db: e.unauthenticatedContext().firestore(), id: 'x' }]) {
    for (const [k, id] of [['media', pic], ['photos', pic], ['later', later], ['sealed', `${round}_${a.id}`], ['pages', 'x']]) {
      await refused(() => getDoc(at(p, k, id)), `${k} read`); await refused(() => setDoc(at(p, k, id), { by: p.id, round, json: '' }), `${k} written`); await refused(() => deleteDoc(at(p, k, id)), `${k} deleted`);
      await refused(() => getDocs(collection(p.db, 'pads', pad, k)), `${k} listed`);
    }
    await refused(() => getDoc(at(p))); await refused(() => deleteDoc(at(p))); await refused(() => updateDoc(at(p), { rev: 1 }));
    for (const k of ['pads', 'codes', 'widgets', 'people', 'reports']) await refused(() => getDocs(collection(p.db, k)), `${k} listed`);
    await refused(() => getDoc(doc(p.db, 'people', a.id)));
    await refused(() => setDoc(doc(p.db, 'widgets', token), { pad, json: '{}' }));
    await refused(() => setDoc(doc(p.db, 'widgets', 'z'.repeat(64)), { pad, json: '{}' }));
    await refused(() => setDoc(doc(p.db, 'reports', 'r'), { pad, reporter: p.id }));
  }
  for (const [fn, x] of [['pad_snapshot', {}], ['pad_history', { p_limit: 5 }], ['new_code', {}], ['turn_page', {}], ['set_pad', { p_key: 'theme', p_value: 'x' }], ['delete_block', { p_id: note }], ['unpair', {}], ['block_partner', {}], ['report', { p_block: note, p_reason: 'x', p_details: '' }]])
    assert.match(await fails(() => c.call(fn, { p_pad: pad, ...x })), /not_member/, fn);
  assert.equal(await readWidget(e, 'guess'), null);
  // and the partner cannot rewrite who is on the pad, or speak from the other person's phone
  await refused(() => updateDoc(at(b), { members: [b.id] })); await refused(() => updateDoc(at(b), { members: arrayUnion(c.id) }));
  await refused(() => updateDoc(at(b), { [`names.${a.id}`]: 'Not Ana' })); await refused(() => updateDoc(at(b), { [`push.${a.id}`]: 'ExponentPushToken[bo]' }));
  await refused(() => getDoc(doc(b.db, 'people', a.id)));
});

test('a partner cannot see an answer or a note for later before its time', async () => {
  const { a, b, pad } = await paired();
  const round = await a.call('open_round', { p_pad: pad, p_kind: 'daily', p_questions: ['q:everyday:0'] });
  await a.call('answer_round', { p_round: round, p_value: ['the walk'] });
  const later = await add(a, pad, 'happy birthday', { p_release_at: new Date(Date.now() + 3600000).toISOString() });
  const raw = JSON.stringify((await getDoc(doc(b.db, 'pads', pad))).data());
  assert.ok(!/the walk|happy birthday/.test(raw), 'nothing in the shared document gives it away');
  const sealed = doc(b.db, 'pads', pad, 'sealed', `${round}_${a.id}`);
  await refused(() => getDoc(sealed)); await refused(() => getDoc(doc(b.db, 'pads', pad, 'later', later)));
  await refused(() => setDoc(sealed, { round, by: a.id, value: ['forged'] })); await refused(() => updateDoc(doc(a.db, 'pads', pad, 'sealed', `${round}_${a.id}`), { value: ['changed'] }));
  assert.deepEqual((await a.call('pad_snapshot', { p_pad: pad })).rounds[0].mine, ['the walk'], 'my own answer is still shown to me');
  assert.deepEqual((await b.call('pad_snapshot', { p_pad: pad })).soon.map((x) => x.id), [later], 'the partner only knows that something will come');
  await b.call('delete_block', { p_id: later });
  assert.equal((await a.call('pad_snapshot', { p_pad: pad })).blocks[0].text, 'happy birthday', 'a hidden note cannot be removed by the partner');
  await b.call('answer_round', { p_round: round, p_value: ['your laugh'] });
  for (const [p, mine, theirs] of [[a, 'the walk', 'your laugh'], [b, 'your laugh', 'the walk']]) { const r = (await p.call('pad_snapshot', { p_pad: pad })).rounds[0]; assert.deepEqual([r.mine, r.theirs], [[mine], [theirs]]); }
  assert.equal(await admin(async (db) => (await getDocs(collection(db, 'pads', pad, 'sealed'))).size), 0, 'the sealed copies are gone');
  // A phone that is a moment behind looks for a copy that was just removed. That must not read as a closed pad.
  for (const k of ['sealed', 'later', 'media', 'photos']) assert.equal((await getDoc(doc(a.db, 'pads', pad, k, `${round}_${a.id}`))).exists(), false, k);
});

test('both answer at the same moment, and both answers open', async () => {
  const { a, b, pad } = await paired();
  for (let i = 0; i < 3; i++) {
    const round = await a.call('open_round', { p_pad: pad, p_kind: 'picks', p_questions: ['c:tot:0'] }); await b.call('pad_snapshot', { p_pad: pad });
    await Promise.all([a.call('answer_round', { p_round: round, p_value: ['0'] }), b.call('answer_round', { p_round: round, p_value: ['1'] })]);
    const r = (await a.call('pad_snapshot', { p_pad: pad })).rounds.find((x) => x.id === round); assert.deepEqual([r.mine, r.theirs], [['0'], ['1']]);
  }
  assert.deepEqual((await b.call('pad_snapshot', { p_pad: pad })).score, { same: 0, total: 3 });
});

test('a note for later appears for both when due', async () => {
  const { a, b, pad } = await paired();
  await add(a, pad, 'now');
  const id = await add(a, pad, 'later', { p_release_at: new Date(Date.now() + 2500).toISOString() });
  await b.call('turn_page', { p_pad: pad });
  assert.equal((await b.call('pad_snapshot', { p_pad: pad })).blocks.length, 0);
  assert.deepEqual(await a.call('save_block', { p_id: id, p_text: 'later, edited', p_rev: 1 }), { ok: true });
  await new Promise((r) => setTimeout(r, 2800));
  for (const p of [b, a]) assert.deepEqual((await p.call('pad_snapshot', { p_pad: pad })).blocks.map((x) => [x.text, x.releaseAt]), [['later, edited', null]]);
  assert.match(await fails(() => add(a, pad, 'x', { p_release_at: '2020-01-01T00:00:00Z' })), /bad_time/);
});

test('exactly two people, and codes work once', async () => {
  const { a, b, c, pad, code } = await paired();
  assert.deepEqual(await c.call('join_pad', { p_code: code }), { ok: false, why: 'bad_code' });
  const next = await a.call('create_pad', { p_tz: 'UTC' }); const first = (await a.call('pad_snapshot', { p_pad: next })).pad.code;
  const second = await a.call('new_code', { p_pad: next });
  assert.equal((await c.call('join_pad', { p_code: first })).why, 'bad_code', 'an old code stops working');
  await admin((db) => updateDoc(doc(db, 'codes', second), { ends: Timestamp.fromMillis(Date.now() - 1000) }));
  assert.equal((await c.call('join_pad', { p_code: second })).why, 'bad_code', 'a code runs out');
  await refused(() => updateDoc(doc(c.db, 'pads', next), { members: arrayUnion(c.id), [`names.${c.id}`]: 'Cy', [`tokens.${c.id}`]: 't', [`push.${c.id}`]: null, [`joined.${c.id}`]: 1, code: null, joinedWith: second, rev: 9 }), 'and the rules agree');
  await refused(() => updateDoc(doc(c.db, 'pads', next), { members: arrayUnion(c.id), [`names.${c.id}`]: 'Cy', code: null, joinedWith: 'AAAAAA' }));
  const third = await a.call('new_code', { p_pad: next });
  const [d] = await people('Di');
  const race = await Promise.all([c, d, b].map((p) => p.call('join_pad', { p_code: third })));
  assert.equal(race.filter((x) => x.ok).length, 1, 'three people race for one code, one gets in');
  assert.equal((await getDoc(doc(a.db, 'pads', next))).data().members.length, 2);
  assert.equal((await a.call('my_pads')).length, 2); assert.equal((await a.call('my_pads'))[0].id, pad);
});

test('blocking closes every shared pad and keeps that person out', async () => {
  const { a, b, c, pad } = await paired();
  const two = await b.call('create_pad', { p_tz: 'UTC' }); await a.call('join_pad', { p_code: (await b.call('pad_snapshot', { p_pad: two })).pad.code });
  await a.call('block_partner', { p_pad: pad });
  assert.deepEqual(await b.call('my_pads'), []);
  const next = await a.call('create_pad', { p_tz: 'UTC' }); const code = (await a.call('pad_snapshot', { p_pad: next })).pad.code;
  assert.equal((await b.call('join_pad', { p_code: code })).why, 'bad_code');
  assert.equal((await c.call('join_pad', { p_code: code })).ok, true);
  const theirs = await b.call('create_pad', { p_tz: 'UTC' });
  assert.equal((await a.call('join_pad', { p_code: (await b.call('pad_snapshot', { p_pad: theirs })).pad.code })).why, 'bad_code', 'and it works both ways');
});

test('deleting an account leaves only the reports', async () => {
  const { a, b, pad } = await paired();
  const id = await add(b, pad, 'mean words');
  await add(a, pad, '', { p_kind: 'photo', p_data: { thumb: 'abc', path: `${pad}/x` }, p_photo: 'jpegdata' }); await add(b, pad, '', { p_kind: 'doodle', p_data: { strokes: S } });
  await a.call('turn_page', { p_pad: pad });
  const id2 = await add(b, pad, 'more mean words'); await add(a, pad, 'soon', { p_release_at: new Date(Date.now() + 3600000).toISOString() });
  await a.call('start_game', { p_pad: pad, p_kind: 'drawing', p_payload: { word: 'moon', strokes: S } });
  const r = await a.call('open_round', { p_pad: pad, p_kind: 'daily', p_questions: ['q:everyday:0'] }); await a.call('answer_round', { p_round: r, p_value: ['x'] });
  await a.call('report', { p_pad: pad, p_block: id2, p_reason: 'Bullying', p_details: 'help' });
  await refused(() => getDocs(collection(a.db, 'reports')), 'not even your own');
  const tokens = Object.values((await getDoc(doc(a.db, 'pads', pad))).data().tokens);
  await a.call('delete_account');
  await admin(async (db) => {
    assert.equal((await getDoc(doc(db, 'pads', pad))).exists(), false);
    for (const k of ['media', 'photos', 'pages', 'later', 'sealed']) assert.equal((await getDocs(collection(db, 'pads', pad, k))).size, 0, `${k} is empty`);
    for (const t of tokens) assert.equal((await getDoc(doc(db, 'widgets', t))).exists(), false);
    assert.equal((await getDoc(doc(db, 'people', a.id))).exists(), false);
    const reports = (await getDocs(collection(db, 'reports'))).docs.map((x) => x.data()).filter((x) => x.pad === pad);
    assert.deepEqual([reports.length, reports[0].target, JSON.parse(reports[0].content).text], [1, b.id, 'more mean words']);
  });
  assert.match(await fails(() => b.call('pad_snapshot', { p_pad: pad })), /not_member/); assert.ok(id);
});

test('alerts: right person, no private words, notes grouped', async () => {
  const { a, b, pad } = await paired();
  await add(a, pad, 'secret plan'); await add(a, pad, 'secret plan two');
  const g = await a.call('start_game', { p_pad: pad, p_kind: 'drawing', p_payload: { word: 'moon', strokes: S } });
  await b.call('move_game', { p_game: g, p_move: { g: 'sun' } });
  const out = [...b.sent.slice(0, 1), ...a.sent, ...b.sent.slice(1)];
  assert.deepEqual(out.map((x) => [x.to, x.body]), [['ExponentPushToken[ana]', 'Bo joined your pad'], ['ExponentPushToken[bo]', 'Ana left something on your pad'], ['ExponentPushToken[bo]', 'Ana drew something. Can you guess it?'], ['ExponentPushToken[ana]', 'Bo took a guess at your drawing']]);
  assert.deepEqual([out[2].data, out[2].mutableContent], [{ url: `/game/${g}`, pad }, true]);
  assert.match(await fails(() => a.call('set_push_token', { p_token: 'nope' })), /bad_token/);
});

test('photos and drawings: kept apart, seen by both, gone when removed', async () => {
  const { a, b, pad } = await paired();
  const id = randomUUID(); const path = `${pad}/${id}`;
  await add(a, pad, 'us', { p_id: id, p_kind: 'photo', p_data: { thumb: 'dGh1bWI=', path }, p_photo: 'anBlZw==' });
  const s = await b.call('pad_snapshot', { p_pad: pad }); assert.equal(s.blocks[0].data.thumb, 'dGh1bWI=');
  assert.equal(await b.cloud.photo(path), 'data:image/jpeg;base64,anBlZw==');
  assert.equal((await readWidget(e, s.widgetToken)).art.thumb, 'dGh1bWI=');
  assert.ok(!(await getDoc(doc(a.db, 'pads', pad))).data().body.includes('dGh1bWI='));
  await b.call('delete_block', { p_id: id });
  await admin(async (db) => { for (const k of ['media', 'photos']) assert.equal((await getDoc(doc(db, 'pads', pad, k, id))).exists(), false); });
  assert.match(await fails(() => add(a, pad, '', { p_kind: 'doodle', p_data: { strokes: [{ c: '#000', w: 1, p: Array(90000).fill(1000) }] } })), /too_big/);
});

test('two people write at once and nothing is lost; old rounds still count', async () => {
  const { a, b, pad } = await paired();
  await Promise.all([1, 2, 3, 4].flatMap((i) => [add(a, pad, `a${i}`), add(b, pad, `b${i}`)]));
  assert.equal((await a.call('pad_snapshot', { p_pad: pad })).blocks.length, 8);
  await admin(async (db) => {
    const ref = doc(db, 'pads', pad); const body = JSON.parse((await getDoc(ref)).data().body);
    body.rounds = Array.from({ length: 70 }, (_, i) => ({ id: `r${i}`, kind: 'picks', day: null, questions: ['c:tot:0'], startedBy: a.id, at: new Date(1e12 + i).toISOString(), answers: { [a.id]: ['0'], [b.id]: [i % 2 ? '0' : '1'] } }));
    await updateDoc(ref, { body: JSON.stringify(body) });
  });
  await add(a, pad, 'one more');
  const s = await b.call('pad_snapshot', { p_pad: pad }); assert.equal(s.rounds.length, 60); assert.deepEqual(s.score, { same: 35, total: 70 });
});
