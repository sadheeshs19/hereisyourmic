import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DemoDb, ME, robinActs, seedDemo } from '../src/lib/demo.ts';
import { DECKS, DRAW_WORDS, PACKS, dailyId, dealPicks, question } from '../src/lib/content.ts';
import { ROTATION, canStart, daysTogether, freeGame, nextAnniversary, quizFrom } from '../src/lib/rules.ts';

test('days together and anniversaries', () => {
  assert.equal(daysTogether('2026-12-24', '2026-12-24'), 1);
  assert.equal(daysTogether('2025-12-24', '2026-12-24'), 366);
  assert.deepEqual(nextAnniversary('2025-12-24', '2026-12-24'), { years: 1, days: 0 });
  assert.deepEqual(nextAnniversary('2026-12-20', '2026-12-24'), { years: 1, days: 361 });
  assert.deepEqual(nextAnniversary('2024-02-29', '2026-12-24'), { years: 3, days: 66 });
});

test('the free game changes on Mondays and covers every game', () => {
  assert.equal(freeGame('2026-12-21'), freeGame('2026-12-27'));
  assert.notEqual(freeGame('2026-12-27'), freeGame('2026-12-28')); // Sunday to Monday
  assert.equal(new Set(['2026-12-21', '2026-12-28', '2027-01-04', '2027-01-11'].map(freeGame)).size, ROTATION.length);
});

test('free and premium starts', () => {
  const today = '2026-12-24'; const free = freeGame(today); const other = ROTATION.find((k) => k !== free);
  const s = { pad: { today }, me: { id: 'a' }, games: [], rounds: [] };
  assert.equal(canStart(free, s, false), 'yes'); assert.equal(canStart(other, s, false), 'premium'); assert.equal(canStart('quiz', s, false), 'premium'); assert.equal(canStart(other, s, true), 'yes');
  const row = (startedBy) => ({ ...s, [free === 'picks' ? 'rounds' : 'games']: [{ kind: free, startedBy, at: new Date().toISOString() }] });
  assert.equal(canStart(free, row('a'), false), 'tomorrow'); assert.equal(canStart(free, row('b'), false), 'yes'); assert.equal(canStart(free, row('a'), true), 'yes');
});

test('questions resolve and do not repeat until used up', () => {
  for (const p of PACKS) {
    const used = [];
    for (let i = 0; i < p.questions.length; i++) used.push(dailyId(p.id, '2026-12-24', used));
    assert.equal(new Set(used).size, p.questions.length, p.id);
    for (const id of used) assert.equal(question(id).options !== null, id.startsWith('c:'), id);
    assert.ok(dailyId(p.id, '2026-12-25', used));
  }
  assert.equal(new Set(dealPicks('tot', [])).size, 5);
  assert.match(question('q:nope:9').prompt, /newer version/);
  for (const w of DRAW_WORDS) assert.match(w, /^[a-z][a-z ]{1,23}$/);
  assert.equal(PACKS.filter((p) => !p.premium).length, 1);
  assert.equal(Object.keys(DECKS).length, 2);
});

test('the love quiz only asks about finished rounds', () => {
  const r = (questions, theirs) => ({ questions, theirs });
  assert.deepEqual(quizFrom([r(['c:tot:0', 'q:everyday:0'], ['1', 'hi']), r(['c:tot:0'], ['0']), r(['c:tot:3'], null)]), [{ q: 'c:tot:0', answer: '1' }]);
});

test('the demo partner replies to everything, then stops', () => {
  const db = new DemoDb(); const pad = seedDemo(db, 'Ana'); const snap = () => db.call(ME, 'pad_snapshot', { p_pad: pad });
  assert.equal(snap().partner.name, 'Robin (demo)'); assert.equal(snap().line.k, 'turn'); assert.equal(robinActs(db, pad), false);
  const start = (p_kind, p_payload) => db.call(ME, 'start_game', { p_pad: pad, p_kind, p_payload });
  start('chain', { w: 'tulip' }); start('drawing', { word: 'moon', strokes: [{ c: '#000', w: 1, p: [1, 1] }] });
  db.call(ME, 'answer_round', { p_round: db.call(ME, 'open_round', { p_pad: pad, p_kind: 'daily', p_questions: ['q:everyday:0'] }), p_value: ['x'] });
  db.call(ME, 'add_block', { p_pad: pad, p_id: 'n1', p_kind: 'text', p_text: 'hello' });
  let n = 0; while (robinActs(db, pad)) assert.ok(++n < 12);
  const s = snap();
  assert.equal(s.games.find((g) => g.kind === 'drawing').status, 'done'); assert.equal(s.games.find((g) => g.kind === 'chain').turn, ME);
  assert.ok(s.rounds.find((r) => r.kind === 'daily').theirs); assert.match(s.blocks.at(-1).id, /^robin/);
});

test('no prices, keys or instant-update promises in the app', () => {
  const files = [];
  const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((f) => (f.isDirectory() ? walk(`${d}/${f.name}`) : /\.(tsx?|swift|html)$/.test(f.name) && files.push(`${d}/${f.name}`)));
  ['src', 'targets', 'site'].forEach(walk);
  assert.ok(files.length > 20);
  for (const f of files) {
    const t = readFileSync(f, 'utf8');
    assert.doesNotMatch(t, /[$£€]\s?\d+[.,]\d\d/, `${f}: prices come from the App Store only`);
    assert.doesNotMatch(t, /appl_[A-Za-z0-9]{6,}|sb_(secret|publishable)_[A-Za-z0-9]{6,}|eyJhbGciOi/, `${f}: no keys in code`);
    assert.doesNotMatch(t, /\b(instantly|instant update|real-time widget|live widget)\b/i, `${f}: iOS decides when widgets refresh`);
  }
});
