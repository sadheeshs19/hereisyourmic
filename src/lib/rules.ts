// Pure rules shared by the app, the demo and the tests. The server has its own copy in
// supabase/migrations/0001_twopad.sql, and tests/contract.test.mjs checks that the two agree.

export type Stroke = { c: string; w: number; p: number[] }; // p = x,y,x,y... on a 1000 x 1000 sheet
export type BlockKind = 'text' | 'check' | 'doodle' | 'photo';
export type Block = {
  id: string; kind: BlockKind; text: string; done: boolean;
  data: { strokes?: Stroke[]; thumb?: string; path?: string } | null;
  author: string; editor: string; rev: number; at: string; updatedAt: string; releaseAt: string | null;
};
export type Round = {
  id: string; kind: 'daily' | 'picks'; day: string | null; questions: string[]; startedBy: string; at: string;
  mine: string[] | null; theirs: string[] | null; theyAnswered: boolean;
};
export type GameKind = 'ttt' | 'chain' | 'drawing' | 'quiz';
export type Game = {
  id: string; kind: GameKind; status: 'active' | 'done'; turn: string | null; winner: string | null; startedBy: string;
  secret: string | null; at: string; updatedAt: string;
  state: { b?: string; words?: { w: string; by: string }[]; strokes?: Stroke[]; guesses?: string[]; hint?: string; word?: string; score?: number; total?: number };
};
export type Line = { k: 'turn' | 'answered' | 'waiting'; game: GameKind | Round['kind'] };
export type Person = { id: string; name: string };
export type Snapshot = {
  pad: { id: string; code: string | null; since: string | null; theme: string; font: string; paper: string; pack: string; today: string; updatedAt: string };
  me: Person; partner: Person | null; widgetToken: string; pageId: string; pages: number;
  blocks: Block[]; rounds: Round[]; games: Game[]; score: { same: number; total: number }; line: Line | null;
};
export type Page = { id: string; closedAt: string; blocks: Block[] };

const WINS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const winLine = (b: string) => WINS.find(([x, y, z]) => b[x] !== '-' && b[x] === b[y] && b[y] === b[z]) ?? null;
export const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
export const isWord = (s: string) => /^[a-z]{3,20}$/.test(s);

export function gameLine(s: Pick<Snapshot, 'games' | 'rounds' | 'me'>): Line | null {
  const mine = s.games.find((g) => g.status === 'active' && g.turn === s.me.id);
  if (mine) return { k: 'turn', game: mine.kind };
  const r = s.rounds.slice(0, 20).find((x) => x.theyAnswered && !x.mine);
  if (r) return { k: 'answered', game: r.kind };
  const g = s.games.find((x) => x.status === 'active');
  return g ? { k: 'waiting', game: g.kind } : null;
}

export type WidgetData = {
  v: 1; partner: string | null; theme: string; font: string; paper: string; since: string | null; updatedAt: string | null; by: string | null;
  lines: { t: string; c: boolean; d: boolean; m: boolean }[];
  art: { k: 'doodle' | 'photo'; strokes: Stroke[] | null; thumb: string | null } | null;
  line: Line | null;
};
export function toWidget(s: Snapshot): WidgetData {
  const b = s.blocks.filter((x) => !x.releaseAt);
  const newest = [...b].sort((x, y) => (x.at < y.at ? 1 : -1));
  const last = [...b].sort((x, y) => (x.updatedAt < y.updatedAt ? 1 : -1))[0];
  const art = newest.find((x) => x.kind === 'doodle' || x.kind === 'photo');
  return {
    v: 1, partner: s.partner?.name ?? null, theme: s.pad.theme, font: s.pad.font, paper: s.pad.paper, since: s.pad.since,
    updatedAt: last?.updatedAt ?? null,
    by: last ? (last.editor === s.me.id ? 'You' : s.partner?.name ?? null) : null,
    lines: newest.filter((x) => x.text !== '' && (x.kind === 'text' || x.kind === 'check')).slice(0, 8)
      .map((x) => ({ t: [...x.text].slice(0, 160).join(''), c: x.kind === 'check', d: x.done, m: x.author === s.me.id })),
    art: art ? { k: art.kind as 'doodle' | 'photo', strokes: art.kind === 'doodle' ? art.data?.strokes ?? null : null, thumb: art.kind === 'photo' ? art.data?.thumb ?? null : null } : null,
    line: s.line,
  };
}

const dayNo = (d: string) => Math.floor(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 86400000);
/** Day 1 is the day you got together. */
export const daysTogether = (since: string, today: string) => dayNo(today) - dayNo(since) + 1;
export function nextAnniversary(since: string, today: string): { years: number; days: number } {
  const [sy, sm, sd] = since.split('-').map(Number);
  for (let y = Number(today.slice(0, 4)); ; y++) {
    // 29 February is kept on 28 February in ordinary years
    const last = new Date(Date.UTC(y, sm, 0)).getUTCDate();
    const at = Math.floor(Date.UTC(y, sm - 1, Math.min(sd, last)) / 86400000);
    if (at >= dayNo(today) && y > sy) return { years: y - sy, days: at - dayNo(today) };
  }
}

/** The free game changes every Monday. Every couple gets the same one. */
export const ROTATION = ['picks', 'ttt', 'drawing', 'chain'] as const;
export type PlayKind = (typeof ROTATION)[number] | 'quiz';
export const freeGame = (today: string): PlayKind => ROTATION[Math.floor((dayNo(today) + 3) / 7) % ROTATION.length];

/** Can this person start a new round? Joining, answering and finishing are always free. */
export function canStart(kind: PlayKind, s: Snapshot, premium: boolean): 'yes' | 'premium' | 'tomorrow' {
  if (premium) return 'yes';
  if (kind !== freeGame(s.pad.today)) return 'premium';
  const day = 20 * 3600 * 1000; // a new round each day, without counting minutes
  const mine = [...s.games.filter((g) => g.kind === kind), ...s.rounds.filter((r) => r.kind === kind)].filter((x) => x.startedBy === s.me.id);
  return mine.some((x) => Date.now() - Date.parse(x.at) < day) ? 'tomorrow' : 'yes';
}

export const FREE_PAGES = 5;
export const MIN_SCORE = 5; // shared choices needed before a score means anything

/** Questions for the love quiz: things your partner picked, from rounds you both finished. */
export function quizFrom(rounds: Round[], rand: () => number = Math.random): { q: string; answer: string }[] {
  const seen = new Set<string>();
  const all: { q: string; answer: string }[] = [];
  for (const r of rounds) r.theirs?.forEach((v, i) => {
    const q = r.questions[i];
    if (q.startsWith('c:') && !seen.has(q)) { seen.add(q); all.push({ q, answer: v }); }
  });
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all.slice(0, 5);
}
