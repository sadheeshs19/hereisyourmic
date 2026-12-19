import { Avoid, Focus, MOVE, MOVES, Move } from '../data/moves';

export type Goal = 'core' | 'posture' | 'back' | 'glutes' | 'energy';
export type Level = 1 | 2 | 3;
export type Profile = {
  goal: Goal;
  minutes: number;
  slot: 'morning' | 'lunch' | 'nap' | 'evening';
  level: Level;
  avoid: Avoid[];
};

export type Item = { moveId: string; secs: number; side?: 'Left side' | 'Right side' };
export type Session = { key: string; title: string; subtitle: string; items: Item[]; rest: number; totalSecs: number; focus: Focus | 'mix' };

export type PlanDay = { day: number; title: string; focus: Focus | 'mix'; note: string };

const WEEK: { title: string; focus: Focus | 'mix'; note: string }[] = [
  { title: 'Wake up your core', focus: 'core', note: 'Find your deep belly muscles and breathe.' },
  { title: 'Glutes and legs', focus: 'glutes', note: 'Quiet strength for the back of your body.' },
  { title: 'Stand taller', focus: 'posture', note: 'Undo a day of sitting and carrying.' },
  { title: 'Full body flow', focus: 'mix', note: 'A little of everything, start to finish.' },
  { title: 'Core and breath', focus: 'core', note: 'Control over speed. Every rep counts.' },
  { title: 'Wall Pilates', focus: 'wall', note: 'Use any wall at home for support.' },
  { title: 'Stretch and reset', focus: 'stretch', note: 'Slow, easy, and good for sleep.' },
];

export const PLAN: PlanDay[] = Array.from({ length: 28 }, (_, i) => {
  const w = WEEK[i % 7];
  return { day: i + 1, ...w };
});

export const FREE_DAYS = 3;

function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function allowed(m: Move, p: Profile, week: number) {
  // New starters get gentle moves in week one, then one step harder.
  if (m.level > p.level + (week >= 1 ? 1 : 0)) return false;
  if (m.avoid?.some(a => p.avoid.includes(a))) return false;
  return true;
}

function goalFocus(g: Goal): Focus {
  return g === 'core' ? 'core' : g === 'glutes' ? 'glutes' : g === 'back' || g === 'posture' ? 'posture' : 'core';
}

/** Seconds of work per move: grows a little each week of the plan. */
function workSecs(p: Profile, week: number) {
  const base = p.level === 1 ? 30 : p.level === 2 ? 35 : 40;
  return base + Math.min(week, 3) * 5;
}

export function buildSession(p: Profile, opts: { focus: Focus | 'mix'; minutes: number; seed: number; title: string; subtitle: string; key: string; week?: number }): Session {
  const r = rng(opts.seed * 7919 + opts.minutes);
  const work = workSecs(p, opts.week ?? 0);
  const rest = p.level === 1 ? 12 : 10;
  const target = opts.minutes * 60;
  const week = opts.week ?? 0;
  const pool = MOVES.filter(m => allowed(m, p, week));
  const pick = (list: Move[]) => list[Math.floor(r() * list.length)];

  const want: Focus[] = opts.focus === 'mix' ? ['core', 'glutes', 'posture', goalFocus(p.goal)] : [opts.focus];
  const stretchy = opts.focus === 'stretch';
  const main = stretchy
    ? pool.filter(m => m.level === 1 && (m.focus.some(f => f === 'stretch' || f === 'posture') || ['leg_lift', 'side_leg_lift', 'pelvic_curl', 'wall_bridge'].includes(m.id)))
    : pool.filter(m => !m.cool && m.focus.some(f => want.includes(f)));
  const extra = pool.filter(m => !m.cool && !m.warm);
  const warm = pool.filter(m => m.warm);
  const cool = pool.filter(m => m.cool);

  const items: Item[] = [];
  let used = 0;
  const seen = new Set<string>();
  let budget = target + 20;
  const add = (m: Move | undefined, force = false): boolean | 'dup' => {
    if (!m) return false;
    const n = m.sided ? 2 : 1;
    const cost = n * work + n * rest;
    if (!force && used + cost > budget) return false;
    if (items.length && items[items.length - 1].moveId === m.id) return 'dup';
    seen.add(m.id);
    if (m.sided) {
      items.push({ moveId: m.id, secs: work, side: 'Left side' });
      items.push({ moveId: m.id, secs: work, side: 'Right side' });
    } else items.push({ moveId: m.id, secs: work });
    used += cost;
    return true;
  };

  if (opts.focus !== 'stretch') add(pick(warm));
  const coolMove = pick(cool.filter(m => !seen.has(m.id)));
  const coolCost = coolMove ? work + rest : 0;
  budget = target + 20 - coolCost;
  let guard = 0;
  while (used + coolCost < target - 15 && guard++ < 80) {
    const fresh = main.filter(m => !seen.has(m.id));
    const freshExtra = extra.filter(m => !seen.has(m.id));
    const src = fresh.length ? fresh : stretchy ? main : freshExtra.length ? freshExtra : main;
    const m = pick(src);
    if (!m) break;
    const r = add(m);
    if (r === 'dup') continue;
    if (!r) {
      // try one-sided moves to fill the end
      const single = src.concat(extra).filter(x => !x.sided);
      let ok = false;
      for (let k = 0; k < 4 && !ok; k++) ok = add(pick(single)) === true;
      if (!ok) break;
    }
  }
  add(coolMove, true);
  const totalSecs = items.reduce((a, it) => a + it.secs + rest, 0);
  return { key: opts.key, title: opts.title, subtitle: opts.subtitle, items, rest, totalSecs, focus: opts.focus };
}

export function planSession(p: Profile, day: number): Session {
  const d = PLAN[day - 1];
  return buildSession(p, { focus: d.focus, minutes: p.minutes, seed: day * 31 + p.level, title: d.title, subtitle: `Day ${day} of 28`, key: `plan-${day}`, week: Math.floor((day - 1) / 7) });
}

export function quickSession(p: Profile, dateKey: string): Session {
  const seed = Number(dateKey.replace(/-/g, '')) || 1;
  return buildSession(p, { focus: 'mix', minutes: 5, seed, title: 'Five-minute reset', subtitle: 'Free every day', key: `quick-${dateKey}` });
}

export function customSession(p: Profile, focus: Focus | 'mix', minutes: number, seed: number): Session {
  const names: Record<string, string> = { core: 'Core', glutes: 'Glutes and legs', posture: 'Posture and back', stretch: 'Stretch', wall: 'Wall Pilates', mix: 'Full body' };
  return buildSession(p, { focus, minutes, seed, title: names[focus], subtitle: `${minutes} minutes`, key: `custom-${focus}-${minutes}-${seed}` });
}

export function sessionFromKey(p: Profile, key: string): Session | null {
  const parts = key.split('-');
  if (parts[0] === 'plan') return planSession(p, Number(parts[1]));
  if (parts[0] === 'quick') return quickSession(p, parts.slice(1).join('-'));
  if (parts[0] === 'custom') return customSession(p, parts[1] as Focus, Number(parts[2]), Number(parts[3]));
  return null;
}

export function moveCount(s: Session) {
  return new Set(s.items.map(i => i.moveId)).size;
}

export function fmtMin(secs: number) {
  return `${Math.max(1, Math.round(secs / 60))} min`;
}

export function moveOf(i: Item) {
  return MOVE[i.moveId];
}
