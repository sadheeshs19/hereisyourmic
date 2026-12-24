import type { Game, GameKind, Line, Round, Snapshot } from './rules.ts';

export const GAME_NAMES: Record<GameKind | Round['kind'], string> = { daily: 'Daily question', picks: 'This or That', ttt: 'Tic-tac-toe', chain: 'Word chain', drawing: 'Guess my drawing', quiz: 'Love quiz' };
export function lineText(l: Line | null, partner: string): string | null {
  if (!l) return null;
  if (l.k === 'turn') return `Your turn: ${GAME_NAMES[l.game]}`;
  if (l.k === 'answered') return l.game === 'daily' ? `${partner} answered today's question` : `${partner} made their picks`;
  return `Waiting for ${partner}: ${GAME_NAMES[l.game]}`;
}
export function gameStatus(g: Game, s: Snapshot): string {
  const them = s.partner?.name ?? 'your partner';
  const mine = g.startedBy === s.me.id;
  if (g.kind === 'quiz') return `${mine ? 'You' : them} got ${g.state.score} of ${g.state.total} right`;
  if (g.status === 'active') return g.turn === s.me.id ? 'Your turn' : `Waiting for ${them}`;
  if (g.kind === 'chain') return `${g.state.words!.length} words together`;
  if (g.kind === 'drawing') return g.winner ? `${g.winner === s.me.id ? 'You' : them} guessed it: ${g.state.word}` : `Not guessed. It was ${g.state.word}`;
  return g.winner ? `${g.winner === s.me.id ? 'You' : them} won` : 'A draw';
}
