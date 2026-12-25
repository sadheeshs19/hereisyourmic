import test from 'node:test';
import assert from 'node:assert/strict';
import { DemoDb, ME } from '../src/lib/demo.ts';
import { dateIn } from '../src/lib/engine.ts';
import { thin } from '../src/lib/rules.ts';
import { couple } from './story.mjs';

test('a couple uses TwoPad (demo)', async () => { const d = new DemoDb(); await couple({ A: 'a', B: 'b', call: async (...x) => d.call(...x) }); });

test('threats and slurs are refused before they are posted, wherever people type', () => {
  const d = new DemoDb(); const bad = "I'll hurt you";
  for (const [fn, a] of [['set_profile', { p_name: 'KYS' }], ['add_block', { p_text: bad }], ['save_block', { p_text: bad }], ['answer_round', { p_value: ['fine', bad] }], ['start_game', { p_payload: { word: 'go die' } }], ['move_game', { p_move: { g: bad } }]])
    assert.throws(() => d.call(ME, fn, a), /not_allowed/, fn);
  d.call(ME, 'set_profile', { p_name: 'Ana' }); const pad = d.call(ME, 'create_pad', {});
  d.call(ME, 'add_block', { p_pad: pad, p_id: 'x', p_kind: 'text', p_text: "You're killing it. Scunthorpe on Friday?" });
});

test('one date for the pad, and lighter drawings for the widget', () => {
  assert.match(dateIn('Pacific/Kiritimati'), /^\d{4}-\d\d-\d\d$/); assert.equal(dateIn('nonsense'), dateIn());
  assert.ok(dateIn('Pacific/Kiritimati') > dateIn('Pacific/Pago_Pago'));
  const long = [{ c: '#000', w: 1, p: Array.from({ length: 20000 }, (_, i) => i) }];
  const t = thin(long)[0].p; assert.ok(t.length <= 2500 && t.length % 2 === 0); assert.deepEqual(t.slice(-2), [19998, 19999]); assert.equal(t[0] + 1, t[1]);
});
