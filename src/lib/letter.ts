import { addDays, dayKey, startOfWeek, WEEKDAY_LONG } from './dates';
import type { DayLog, Profile } from './store';

export type Letter = { from: Date; to: Date; paragraphs: string[]; question: string };

const QUESTIONS = [
  'What made one evening easier than the others?',
  'What would make next week feel ten percent softer?',
  'Who or what helped you this week?',
  'Which evening would you happily live again?',
];

// Written on the phone from her own check-ins. It is on Sunday that a week's letter appears.
// Says what happened, never grades it.
export function buildLetter(profile: Profile, logs: Record<string, DayLog>, now: Date = new Date()): Letter | null {
  const thisWeek = startOfWeek(now);
  const from = now.getDay() === 0 ? thisWeek : addDays(thisWeek, -7);
  const week = (start: Date) => Array.from({ length: 7 }, (_, i) => ({ i, log: logs[dayKey(addDays(start, i))] })).filter((d): d is { i: number; log: DayLog } => !!d.log);
  const days = week(from);
  if (!days.length) return null;

  const total = days.reduce((n, d) => n + d.log.drinks, 0);
  const free = days.filter(d => d.log.drinks === 0);
  const p: string[] = [];

  p.push(days.length === 7 ? 'You checked in every day this week. That’s seven small moments of paying attention to yourself.' : `You checked in ${days.length === 1 ? 'once' : `${days.length} times`} this week. Each one counts, and so does coming back.`);

  if (free.length) {
    const names = free.map(d => WEEKDAY_LONG[d.i].slice(0, -1));
    const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
    p.push(free.length === 7 ? 'All seven days were alcohol-free.' : `${list} ${names.length > 1 ? 'were' : 'was'} alcohol-free.`);
  }
  if (total > 0) {
    const target = profile.weeklyLimit;
    p.push(
      total <= target
        ? `You logged ${total} drink${total === 1 ? '' : 's'}, inside the ${target} you chose.`
        : `You logged ${total} drink${total === 1 ? '' : 's'}. That’s more than the ${target} you had in mind, and it’s also just information. Nothing is undone.`,
    );
  }

  const before = week(addDays(from, -7));
  if (before.length >= 5 && days.length >= 5) {
    const prev = before.reduce((n, d) => n + d.log.drinks, 0);
    if (total < prev) p.push(`The week before, it was ${prev}.`);
  }

  const best = days.filter(d => d.log.mood).sort((a, b) => (b.log.mood ?? 0) - (a.log.mood ?? 0))[0];
  if (best && (best.log.mood ?? 0) >= 4) p.push(`${WEEKDAY_LONG[best.i].slice(0, -1)} was the day you felt best. It might be worth remembering what was in it.`);

  const n = Math.floor(from.getTime() / (7 * 86400000));
  return { from, to: addDays(from, 6), paragraphs: p, question: QUESTIONS[n % QUESTIONS.length] };
}
