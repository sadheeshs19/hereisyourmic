// The demo: a whole pad that lives on this phone, with a scripted partner called Robin.
// It answers the same calls as the live app so every screen can be tried without an account or a
// second iPhone. Nothing here is sent anywhere, and the app says so on every screen.
import { Engine, emptyState, type State } from './engine.ts';
import type { Snapshot, Stroke } from './rules.ts';

export type DemoState = State;
export const emptyDemo = emptyState;
export class DemoDb extends Engine {}
export const ME = 'me';
export const BOT = 'robin';

// Robin ------------------------------------------------------------------------------------

const HOUSE: Stroke[] = [
  { c: '#0F5E73', w: 14, p: [250, 520, 250, 800, 750, 800, 750, 520] }, { c: '#A3174F', w: 14, p: [200, 540, 500, 260, 800, 540] },
  { c: '#0F5E73', w: 12, p: [450, 800, 450, 640, 550, 640, 550, 800] }, { c: '#E08A00', w: 16, p: [140, 180, 150, 150, 180, 140, 210, 150, 220, 180, 210, 210, 180, 220, 150, 210, 140, 180] },
];
const WORDS = 'apple elbow window orange evening garden night tulip pepper river robin needle lemon nest table early yellow wonder rabbit tiger ribbon kettle honey island dragon goose egg giraffe ember rain nap picnic candle eagle umbrella anchor hammock kite everyone tea art toast tent noodle light holiday yes summer rose snow cloud dance echo octopus sky yarn'.split(' ');

export function seedDemo(db: DemoDb, name: string): string {
  db.call(ME, 'set_profile', { p_name: name || 'You' });
  db.call(BOT, 'set_profile', { p_name: 'Robin (demo)' });
  const pad = db.call(ME, 'create_pad', {}) as string;
  db.call(BOT, 'join_pad', { p_code: 'RBNPAD' });
  const add = (who: string, id: string, kind: string, text: string, data: unknown = null) => db.call(who, 'add_block', { p_pad: pad, p_id: id, p_kind: kind, p_text: text, p_data: data });
  add(BOT, 'seed-1', 'text', 'Found our old concert tickets in my coat. Keeping them forever.');
  add(ME, 'seed-2', 'check', 'Book the train for Saturday');
  add(BOT, 'seed-3', 'check', 'Oat milk, lemons, good bread');
  add(BOT, 'seed-4', 'doodle', '', { strokes: HOUSE });
  db.call(BOT, 'check_block', { p_id: 'seed-2', p_done: true });
  const d = new Date(); d.setDate(d.getDate() - 411);
  db.call(ME, 'set_pad', { p_pad: pad, p_key: 'since', p_value: d.toISOString().slice(0, 10) });
  const r = db.call(BOT, 'open_round', { p_pad: pad, p_kind: 'picks', p_questions: ['c:tot:1', 'c:tot:0', 'c:tot:15', 'c:tot:21', 'c:tot:13'] });
  db.call(BOT, 'answer_round', { p_round: r, p_value: ['0', '1', '1', '0', '0'] });
  const g = db.call(BOT, 'start_game', { p_pad: pad, p_kind: 'ttt', p_payload: {} });
  db.call(BOT, 'move_game', { p_game: g, p_move: { i: 4 } });
  return pad;
}

/** One reply from Robin, if there is anything to reply to. Returns true when something changed. */
export function robinActs(db: DemoDb, pad: string): boolean {
  const s = db.call(BOT, 'pad_snapshot', { p_pad: pad }) as Snapshot;
  const r = s.rounds.find((x) => !x.mine && x.theyAnswered);
  if (r) {
    db.call(BOT, 'answer_round', { p_round: r.id, p_value: r.questions.map((q) => (q.startsWith('c:') ? String(Math.random() < 0.6 ? 0 : 1) : 'Honestly? The walk we took on Sunday, and that you saved me the last biscuit.')) });
    return true;
  }
  const g = s.games.find((x) => x.status === 'active' && x.turn === BOT);
  if (g) {
    if (g.kind === 'ttt') { const free = [...g.state.b!].flatMap((c, i) => (c === '-' ? [i] : [])); db.call(BOT, 'move_game', { p_game: g.id, p_move: { i: free[Math.floor(Math.random() * free.length)] } }); }
    else if (g.kind === 'chain') {
      const used = g.state.words!.map((x) => x.w); const l = used[used.length - 1].slice(-1); const w = WORDS.find((x) => x[0] === l && !used.includes(x));
      db.call(BOT, 'move_game', { p_game: g.id, p_move: w ? { w } : { end: true } });
    } else if (g.kind === 'drawing') db.call(BOT, 'move_game', { p_game: g.id, p_move: { g: g.state.guesses!.length >= 2 ? db.s.pads.find((p) => p.id === pad)!.games.find((x) => x.id === g.id)!.secret! : ['a potato?', 'a very tired potato?'][g.state.guesses!.length] } });
    return true;
  }
  const last = s.blocks.filter((b) => !b.releaseAt).at(-1);
  if (last && last.author === ME && last.kind !== 'check' && !last.id.startsWith('seed')) {
    const lines = ['Reading this on the bus and smiling.', 'Yes. Always yes.', 'I showed this to my plant. It approves.'];
    db.call(BOT, 'add_block', { p_pad: pad, p_id: `robin-${Date.now()}`, p_kind: 'text', p_text: lines[s.blocks.length % 3] });
    return true;
  }
  return false;
}
