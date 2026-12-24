// The demo: a whole pad that lives on this phone, with a scripted partner called Robin.
// It answers the same calls as the server so every screen can be tried without an account or a
// second iPhone. Nothing here is sent anywhere, and the app says so on every screen.
import { anyAbusive } from './filter.ts';
import { gameLine, isWord, plain, winLine, type Block, type Game, type Page, type Round, type Snapshot, type Stroke } from './rules.ts';

type RoundRow = Omit<Round, 'mine' | 'theirs' | 'theyAnswered'> & { answers: Record<string, string[]> };
type PadRow = Snapshot['pad'] & { members: string[]; tokens: Record<string, string>; pageId: string; closed: Page[]; blocks: Block[]; rounds: RoundRow[]; games: Game[] };
export type DemoState = { names: Record<string, string>; pads: PadRow[]; n: number };
export const emptyDemo = (): DemoState => ({ names: {}, pads: [], n: 0 });
export const ME = 'me';
export const BOT = 'robin';

const fail = (why: string): never => { throw new Error(why); };
const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export class DemoDb {
  s: DemoState;
  constructor(state: DemoState = emptyDemo()) { this.s = state; }
  private last = 0;
  private now() { this.last = Math.max(Date.now(), this.last + 1); return new Date(this.last).toISOString(); } // never two equal times
  private id() { this.s.n += 1; return `demo-${this.s.n}-${Math.random().toString(36).slice(2, 8)}`; }
  private pad(me: string, id: string): PadRow { return this.s.pads.find((p) => p.id === id && p.members.includes(me)) ?? fail('not_member'); }
  private other(p: PadRow, me: string) { return p.members.find((m) => m !== me) ?? null; }
  private touch(p: PadRow) { p.updatedAt = this.now(); }

  call(me: string, fn: string, a: any): any {
    const f = (this as any)[`_${fn}`];
    if (!f) fail(`no_function_${fn}`);
    if (fn !== 'report' && anyAbusive(a)) fail('not_allowed');
    return structuredCloneish(f.call(this, me, a));
  }

  _set_profile(me: string, a: any) { this.s.names[me] = a.p_name.trim(); return null; }
  _create_pad(me: string) {
    const id = this.id(); const at = this.now();
    this.s.pads.push({ id, code: 'RBNPAD', since: null, theme: 'rose', font: 'hand', paper: 'ruled', pack: 'everyday', today: today(), updatedAt: at, members: [me], tokens: { [me]: this.id() }, pageId: this.id(), closed: [], blocks: [], rounds: [], games: [] });
    return id;
  }
  _new_code(me: string, a: any) { const p = this.pad(me, a.p_pad); if (p.members.length > 1) fail('pad_full'); p.code = 'RBNPAD'; return p.code; }
  _join_pad(me: string, a: any) {
    const p = this.s.pads.find((x) => x.code && x.code === a.p_code.toUpperCase().replace(/[^A-Z0-9]/g, ''));
    if (!p) return { ok: false, why: 'bad_code' };
    if (p.members.includes(me)) return { ok: false, why: 'own_pad' };
    if (p.members.length > 1) return { ok: false, why: 'pad_full' };
    p.members.push(me); p.tokens[me] = this.id(); p.code = null; this.touch(p);
    return { ok: true, pad: p.id };
  }
  _my_pads(me: string) { return this.s.pads.filter((p) => p.members.includes(me)).map((p) => { const o = this.other(p, me); return { id: p.id, partner: o ? this.s.names[o] : null }; }); }

  _pad_snapshot(me: string, a: any): Snapshot {
    const p = this.pad(me, a.p_pad); const o = this.other(p, me);
    for (const b of p.blocks) if (b.releaseAt && Date.parse(b.releaseAt) <= Date.now()) { b.releaseAt = null; b.at = b.updatedAt = this.now(); this.touch(p); }
    const rounds: Round[] = [...p.rounds].sort((x, y) => (x.at < y.at ? 1 : -1)).slice(0, 60).map(({ answers, ...r }) => ({
      ...r, mine: answers[me] ?? null, theirs: answers[me] && o ? answers[o] ?? null : null, theyAnswered: !!(o && answers[o]) }));
    const games = [...p.games].sort((x, y) => (x.updatedAt < y.updatedAt ? 1 : -1)).slice(0, 20).map((g) => ({ ...g, secret: g.startedBy === me ? g.secret : null }));
    const score = { same: 0, total: 0 };
    for (const r of p.rounds) { const m = r.answers[me]; const t = o && r.answers[o]; if (m && t) r.questions.forEach((q, i) => { if (q.startsWith('c:')) { score.total++; if (m[i] === t[i]) score.same++; } }); }
    const who = { id: me, name: this.s.names[me] };
    return {
      pad: { id: p.id, code: p.code, since: p.since, theme: p.theme, font: p.font, paper: p.paper, pack: p.pack, today: today(), updatedAt: p.updatedAt },
      me: who, partner: o ? { id: o, name: this.s.names[o] } : null, widgetToken: p.tokens[me], pageId: p.pageId, pages: p.closed.length + 1,
      blocks: p.blocks.filter((b) => !b.releaseAt || b.author === me).sort((x, y) => (x.at < y.at ? -1 : 1)), rounds, games, score, line: gameLine({ games, rounds, me: who }),
    };
  }
  _pad_history(me: string, a: any): Page[] { return [...this.pad(me, a.p_pad).closed].reverse().slice(0, a.p_limit); }

  _add_block(me: string, a: any) {
    const p = this.pad(me, a.p_pad);
    if (p.blocks.some((b) => b.id === a.p_id)) return null;
    const at = this.now();
    p.blocks.push({ id: a.p_id, kind: a.p_kind, text: a.p_text.trim(), done: false, data: a.p_data ?? null, author: me, editor: me, rev: 1, at, updatedAt: at, releaseAt: a.p_release_at ?? null });
    this.touch(p); return null;
  }
  private block(me: string, id: string): [PadRow, Block] | null {
    for (const p of this.s.pads) { const b = p.blocks.find((x) => x.id === id); if (b) { this.pad(me, p.id); return [p, b]; } }
    return null;
  }
  _save_block(me: string, a: any) {
    const hit = this.block(me, a.p_id);
    if (!hit) return { ok: false, why: 'gone' };
    const [p, b] = hit; const t = a.p_text.trim();
    if (b.rev !== a.p_rev && b.text !== t) return { ok: false, why: 'changed' };
    Object.assign(b, { text: t, editor: me, rev: b.rev + 1, updatedAt: this.now() }); this.touch(p);
    return { ok: true };
  }
  _check_block(me: string, a: any) { const hit = this.block(me, a.p_id); if (hit && hit[1].kind === 'check') { Object.assign(hit[1], { done: a.p_done, editor: me, updatedAt: this.now() }); this.touch(hit[0]); } return null; }
  _delete_block(me: string, a: any) { const hit = this.block(me, a.p_id); if (hit) { hit[0].blocks = hit[0].blocks.filter((b) => b.id !== a.p_id); this.touch(hit[0]); } return null; }
  _turn_page(me: string, a: any) {
    const p = this.pad(me, a.p_pad); const shown = p.blocks.filter((b) => !b.releaseAt);
    if (!shown.length) return null;
    p.closed.push({ id: p.pageId, closedAt: this.now(), blocks: shown }); p.pageId = this.id(); p.blocks = p.blocks.filter((b) => b.releaseAt); this.touch(p); return null;
  }
  _set_pad(me: string, a: any) { const p = this.pad(me, a.p_pad); if (!['since', 'theme', 'font', 'paper', 'pack'].includes(a.p_key)) fail('bad_key'); (p as any)[a.p_key] = a.p_value; this.touch(p); return null; }

  _open_round(me: string, a: any) {
    const p = this.pad(me, a.p_pad); const day = a.p_kind === 'daily' ? today() : null;
    const old = day && p.rounds.find((r) => r.kind === 'daily' && r.day === day);
    if (old) return old.id;
    const r: RoundRow = { id: this.id(), kind: a.p_kind, day, questions: a.p_questions, startedBy: me, at: this.now(), answers: {} };
    p.rounds.push(r); this.touch(p); return r.id;
  }
  _answer_round(me: string, a: any) {
    const p = this.s.pads.find((x) => x.rounds.some((r) => r.id === a.p_round)) ?? fail('not_member'); this.pad(me, p.id);
    const r = p.rounds.find((x) => x.id === a.p_round)!; const v: string[] = a.p_value;
    if (v.length !== r.questions.length || v.some((x, i) => !x?.trim() || x.length > 500 || (r.questions[i].startsWith('c:') && x !== '0' && x !== '1'))) fail('bad_answer');
    if (!r.answers[me]) { r.answers[me] = v; this.touch(p); }
    return null;
  }
  _start_game(me: string, a: any) {
    const p = this.pad(me, a.p_pad); const o = this.other(p, me) ?? fail('no_partner'); const at = this.now(); const x = a.p_payload;
    const g: Game = { id: this.id(), kind: a.p_kind, status: 'active', turn: o, winner: null, startedBy: me, secret: null, at, updatedAt: at, state: {} };
    if (g.kind === 'ttt') { g.state = { b: '---------' }; g.turn = me; }
    else if (g.kind === 'chain') { const w = (x.w ?? '').trim().toLowerCase(); if (!isWord(w)) fail('bad_word'); g.state = { words: [{ w, by: me }] }; }
    else if (g.kind === 'drawing') { const w = (x.word ?? '').trim().toLowerCase(); if (!/^[a-z][a-z ]{1,23}$/.test(w) || !(x.strokes as Stroke[])?.length) fail('bad_drawing'); g.secret = w; g.state = { strokes: x.strokes, guesses: [], hint: w.replace(/[a-z]/g, '_') }; }
    else if (g.kind === 'quiz') { if (!(x.total >= 1 && x.total <= 10 && x.score >= 0 && x.score <= x.total)) fail('bad_quiz'); g.state = { score: x.score, total: x.total }; g.status = 'done'; g.turn = null; }
    else fail('bad_game');
    p.games.push(g); this.touch(p); return g.id;
  }
  _move_game(me: string, a: any) {
    const p = this.s.pads.find((x) => x.games.some((g) => g.id === a.p_game)) ?? fail('not_member'); this.pad(me, p.id);
    const g = p.games.find((x) => x.id === a.p_game)!; const o = this.other(p, me); const mv = a.p_move;
    if (g.status === 'done') fail('game_over');
    if (g.turn !== me) fail('not_your_turn');
    if (g.kind === 'ttt') {
      const b = g.state.b!; if (!Number.isInteger(mv.i) || b[mv.i] !== '-') fail('bad_move');
      const n = b.slice(0, mv.i) + (g.startedBy === me ? 'x' : 'o') + b.slice(mv.i + 1);
      g.state = { b: n }; if (winLine(n)) { g.status = 'done'; g.winner = me; } else if (!n.includes('-')) g.status = 'done';
    } else if (g.kind === 'chain') {
      if (mv.end) g.status = 'done';
      else {
        const words = g.state.words!; const w = (mv.w ?? '').trim().toLowerCase();
        if (!isWord(w)) fail('bad_word');
        if (w[0] !== words[words.length - 1].w.slice(-1)) fail('wrong_letter');
        if (words.some((e) => e.w === w)) fail('used_word');
        words.push({ w, by: me }); if (words.length >= 100) g.status = 'done';
      }
    } else if (g.kind === 'drawing') {
      const w = (mv.g ?? '').slice(0, 40).trim(); if (!plain(w)) fail('bad_word');
      g.state.guesses!.push(w); const right = plain(w) === plain(g.secret!);
      if (right || g.state.guesses!.length >= 5) { g.status = 'done'; g.winner = right ? me : null; g.state.word = g.secret!; }
    }
    if (g.status === 'done') g.turn = null; else if (g.kind !== 'drawing') g.turn = o;
    g.updatedAt = this.now(); this.touch(p); return null;
  }
  _unpair(me: string, a: any) { this.pad(me, a.p_pad); this.s.pads = this.s.pads.filter((p) => p.id !== a.p_pad); return null; }
  _block_partner(me: string, a: any) { return this._unpair(me, a); }
  _report() { return null; }
  _delete_account(me: string) { this.s.pads = this.s.pads.filter((p) => !p.members.includes(me)); delete this.s.names[me]; return null; }
  _set_push_token() { return null; }
}
const structuredCloneish = (v: unknown) => (v == null ? v : JSON.parse(JSON.stringify(v)));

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
