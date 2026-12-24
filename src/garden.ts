import { addDays, bleeding, cycleInfo, dayKey, daysBetween, periodStarts, type State } from './store';

// The cycle garden. Every cycle is one flower and every day adds one petal.
// There is no "full" size, so a long or irregular cycle is simply a bigger bloom.
// Nothing here predicts a period, names a cycle phase or marks a day as late or missed.

export type Petal = 'period' | 'tended' | 'quiet';

const MAX_PETALS = 120;

export function petalFor(s: State, day: string): Petal {
  const log = s.logs[day];
  if (bleeding(log?.flow)) return 'period';
  if (log || (s.done[day] ?? []).length || (s.water[day] ?? 0) > 0) return 'tended';
  return 'quiet';
}

export function petalsBetween(s: State, start: string, end: string): Petal[] {
  const total = Math.max(1, daysBetween(start, end) + 1);
  const first = total > MAX_PETALS ? addDays(end, -(MAX_PETALS - 1)) : start;
  const n = Math.min(total, MAX_PETALS);
  return Array.from({ length: n }, (_, i) => petalFor(s, addDays(first, i)));
}

function firstActiveDay(s: State) {
  return [...Object.keys(s.logs), ...Object.keys(s.done), ...Object.keys(s.water)].sort()[0] ?? null;
}

// Today's flower. Starts at the last logged period, or at the first day she used the app.
export function currentBloom(s: State, today = dayKey()) {
  const cycle = cycleInfo(s, today);
  const first = firstActiveDay(s);
  const start = cycle.lastStart ?? (first && first < today ? first : today);
  const petals = petalsBetween(s, start, today);
  return { petals, day: cycle.day, estimated: cycle.estimated, count: daysBetween(start, today) + 1 };
}

export type PastBloom = { start: string; days: number; petals: Petal[] };

export function pastBlooms(s: State, today = dayKey()): PastBloom[] {
  const starts = periodStarts(s.logs).filter((k) => k <= today);
  const out: PastBloom[] = [];
  for (let i = 1; i < starts.length; i++) {
    out.push({ start: starts[i - 1], days: daysBetween(starts[i - 1], starts[i]), petals: petalsBetween(s, starts[i - 1], addDays(starts[i], -1)) });
  }
  return out.reverse();
}
