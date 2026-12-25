// What each action does to a pad. The demo keeps its pads in memory with this, and the live app runs the
// same code inside a database transaction (cloud.ts), so both always behave the same.
import { anyAbusive } from './filter.ts';
import { gameLine, isWord, plain, winLine, type Block, type Game, type Page, type Round, type Snapshot, type Stroke } from './rules.ts';

export type RoundRow = Omit<Round, 'mine' | 'theirs' | 'theyAnswered'> & { answers: Record<string, string[]> };
/** `turned`, `tally` and `tz` are only used by the live app, which keeps old pages in documents of their own. */
export type PadRow = Omit<Snapshot['pad'], 'today'> & { turned?: number; tally?: { same: number; total: number }; tz?: string; members: string[]; tokens: Record<string, string>; pageId: string; closed: Page[]; blocks: Block[]; rounds: RoundRow[]; games: Game[] };
export type State = { names: Record<string, string>; pads: PadRow[]; n: number };
export const emptyState = (): State => ({ names: {}, pads: [], n: 0 });
/** An alert for one person. It never contains what was written. */
export type Alert = { pad: string; to: string; kind: 'joined' | 'note' | 'game'; body: string; url: string };

const fail = (why: string): never => { throw new Error(why); };
/** The date where the pad lives, so two people in different countries share one question a day. */
export function dateIn(tz?: string): string {
  const d = new Date();
  if (tz) try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d).map((x) => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}`;
  } catch { /* not a time zone this phone knows */ }
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export class Engine {
  s: State;
  alerts: Alert[] = [];
  private newId: (() => string) | null;
  constructor(state: State = emptyState(), newId: (() => string) | null = null, last = 0) { this.s = state; this.newId = newId; this.last = last || 0; }
  private last: number;
  private now() { this.last = Math.max(Date.now(), this.last + 1); return new Date(this.last).toISOString(); } // never two equal times
  private id() { if (this.newId) return this.newId(); this.s.n += 1; return `demo-${this.s.n}-${Math.random().toString(36).slice(2, 8)}`; }
  private pad(me: string, id: string): PadRow { return this.s.pads.find((p) => p.id === id && p.members.includes(me)) ?? fail('not_member'); }
  private other(p: PadRow, me: string) { return p.members.find((m) => m !== me) ?? null; }
  private touch(p: PadRow) { p.updatedAt = this.now(); p.rev += 1; }
  private tell(p: PadRow, me: string, kind: Alert['kind'], body: string, url: string) {
    const to = this.other(p, me);
    if (to) this.alerts.push({ pad: p.id, to, kind, body: `${this.s.names[me]} ${body}`, url });
  }
  /** Moves scheduled notes whose time has come onto the page. */
  release(p: PadRow) {
    for (const b of p.blocks) if (b.releaseAt && !b.sealed && Date.parse(b.releaseAt) <= Date.now()) { b.releaseAt = null; b.at = b.updatedAt = this.now(); this.touch(p); }
  }

  call(me: string, fn: string, a: any): any {
    const f = (this as any)[`_${fn}`];
    if (!f) fail(`no_function_${fn}`);
    if (fn !== 'report' && anyAbusive(a)) fail('not_allowed');
    this.alerts = [];
    return structuredCloneish(f.call(this, me, a));
  }

  _set_profile(me: string, a: any) { this.s.names[me] = a.p_name.trim(); return null; }
  _create_pad(me: string, a: any = {}) {
    const id = this.id(); const at = this.now();
    this.s.pads.push({ id, code: 'RBNPAD', since: null, theme: 'rose', font: 'hand', paper: 'ruled', pack: 'everyday', updatedAt: at, rev: 1, ...(a?.p_tz ? { tz: a.p_tz } : {}), members: [me], tokens: { [me]: this.id() }, pageId: this.id(), closed: [], blocks: [], rounds: [], games: [] });
    return id;
  }
  _new_code(me: string, a: any) { const p = this.pad(me, a.p_pad); if (p.members.length > 1) fail('pad_full'); p.code = 'RBNPAD'; return p.code; }
  _join_pad(me: string, a: any) {
    const p = this.s.pads.find((x) => x.code && x.code === a.p_code.toUpperCase().replace(/[^A-Z0-9]/g, ''));
    if (!p) return { ok: false, why: 'bad_code' };
    if (p.members.includes(me)) return { ok: false, why: 'own_pad' };
    if (p.members.length > 1) return { ok: false, why: 'pad_full' };
    p.members.push(me); p.tokens[me] = this.id(); p.code = null; this.touch(p); this.tell(p, me, 'joined', 'joined your pad', '/main');
    return { ok: true, pad: p.id };
  }
  _my_pads(me: string) { return this.s.pads.filter((p) => p.members.includes(me)).map((p) => { const o = this.other(p, me); return { id: p.id, partner: o ? this.s.names[o] : null }; }); }

  _pad_snapshot(me: string, a: any): Snapshot {
    const p = this.pad(me, a.p_pad); const o = this.other(p, me);
    this.release(p);
    const rounds: Round[] = [...p.rounds].sort((x, y) => (x.at < y.at ? 1 : -1)).slice(0, 60).map(({ answers, ...r }) => ({
      ...r, mine: answers[me] ?? null, theirs: answers[me] && o ? answers[o] ?? null : null, theyAnswered: !!(o && answers[o]) }));
    const games = [...p.games].sort((x, y) => (x.updatedAt < y.updatedAt ? 1 : -1)).slice(0, 20).map((g) => ({ ...g, secret: g.startedBy === me ? g.secret : null }));
    const score = { same: 0, total: 0, ...p.tally };
    for (const r of p.rounds) { const m = r.answers[me]; const t = o && r.answers[o]; if (m && t) r.questions.forEach((q, i) => { if (q.startsWith('c:')) { score.total++; if (m[i] === t[i]) score.same++; } }); }
    const who = { id: me, name: this.s.names[me] };
    return {
      pad: { id: p.id, code: p.code, since: p.since, theme: p.theme, font: p.font, paper: p.paper, pack: p.pack, today: dateIn(p.tz), updatedAt: p.updatedAt, rev: p.rev },
      me: who, partner: o ? { id: o, name: this.s.names[o] } : null, widgetToken: p.tokens[me], pageId: p.pageId, pages: (p.turned ?? 0) + p.closed.length + 1,
      blocks: p.blocks.filter((b) => !b.releaseAt || b.author === me).sort((x, y) => (x.at < y.at ? -1 : 1)), rounds, games, score, line: gameLine({ games, rounds, me: who }),
      soon: p.blocks.filter((b) => b.releaseAt && b.author !== me).map((b) => ({ id: b.id, at: b.releaseAt! })),
    };
  }
  _pad_history(me: string, a: any): Page[] { return [...this.pad(me, a.p_pad).closed].reverse().slice(0, a.p_limit); }

  _add_block(me: string, a: any) {
    const p = this.pad(me, a.p_pad);
    if (p.blocks.some((b) => b.id === a.p_id)) return null; // a retry after a lost connection must not write twice
    if (a.p_text.length > 2000) fail('too_big');
    if (p.blocks.length >= 200) fail('page_full');
    if (a.p_release_at && !(Date.parse(a.p_release_at) > Date.now() && Date.parse(a.p_release_at) < Date.now() + 366 * 86400000)) fail('bad_time');
    const at = this.now();
    p.blocks.push({ id: a.p_id, kind: a.p_kind, text: a.p_text.trim(), done: false, data: a.p_data ?? null, author: me, editor: me, rev: 1, at, updatedAt: at, releaseAt: a.p_release_at ?? null });
    this.touch(p); if (!a.p_release_at) this.tell(p, me, 'note', 'left something on your pad', '/main'); return null;
  }
  private block(me: string, id: string): [PadRow, Block] | null {
    for (const p of this.s.pads) { const b = p.blocks.find((x) => x.id === id); if (b) { this.pad(me, p.id); return b.releaseAt && b.author !== me ? null : [p, b]; } }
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
  _set_pad(me: string, a: any) { const p = this.pad(me, a.p_pad); if (!['since', 'theme', 'font', 'paper', 'pack'].includes(a.p_key)) fail('bad_key'); if (a.p_key === 'since' && a.p_value > new Date(Date.now() + 86400000).toISOString().slice(0, 10)) fail('bad_date'); (p as any)[a.p_key] = a.p_value; this.touch(p); return null; }

  _open_round(me: string, a: any) {
    const p = this.pad(me, a.p_pad); const day = a.p_kind === 'daily' ? dateIn(p.tz) : null;
    const old = day && p.rounds.find((r) => r.kind === 'daily' && r.day === day);
    if (old) return old.id;
    const r: RoundRow = { id: this.id(), kind: a.p_kind, day, questions: a.p_questions, startedBy: me, at: this.now(), answers: {} };
    p.rounds.push(r); this.touch(p); return r.id;
  }
  _answer_round(me: string, a: any) {
    const p = this.s.pads.find((x) => x.rounds.some((r) => r.id === a.p_round)) ?? fail('not_member'); this.pad(me, p.id);
    const r = p.rounds.find((x) => x.id === a.p_round)!; const v: string[] = a.p_value;
    if (v.length !== r.questions.length || v.some((x, i) => !x?.trim() || x.length > 500 || (r.questions[i].startsWith('c:') && x !== '0' && x !== '1'))) fail('bad_answer');
    if (!r.answers[me]) {
      const o = this.other(p, me); r.answers[me] = v; this.touch(p);
      this.tell(p, me, 'game', o && r.answers[o] ? 'answered too. See both answers' : r.kind === 'daily' ? "answered today's question. Your turn" : 'made their picks. Your turn', `/round/${r.id}`);
    }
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
    p.games.push(g); this.touch(p);
    if (g.kind === 'chain') this.tell(p, me, 'game', 'started a word chain. Your turn', `/game/${g.id}`);
    if (g.kind === 'drawing') this.tell(p, me, 'game', 'drew something. Can you guess it?', `/game/${g.id}`);
    if (g.kind === 'quiz') this.tell(p, me, 'game', `got ${x.score} of ${x.total} right in the love quiz about you`, '/main');
    return g.id;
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
    g.updatedAt = this.now(); this.touch(p);
    this.tell(p, me, 'game', g.kind === 'drawing' ? (g.status !== 'done' ? 'took a guess at your drawing' : g.winner ? 'guessed your drawing' : 'ran out of guesses for your drawing')
      : g.status === 'done' ? 'finished your game. See how it ended' : 'made a move. Your turn', `/game/${g.id}`);
    return null;
  }
  _unpair(me: string, a: any) { this.pad(me, a.p_pad); this.s.pads = this.s.pads.filter((p) => p.id !== a.p_pad); return null; }
  _block_partner(me: string, a: any) { return this._unpair(me, a); }
  _report() { return null; }
  _delete_account(me: string) { this.s.pads = this.s.pads.filter((p) => !p.members.includes(me)); delete this.s.names[me]; return null; }
}
export const structuredCloneish = (v: unknown) => (v == null ? v : JSON.parse(JSON.stringify(v)));
