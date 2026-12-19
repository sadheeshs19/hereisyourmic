// Date maths, potty timing, daily routine and the health schedule.

export const DAY = 24 * 60 * 60 * 1000;
export const WEEK = 7 * DAY;

export type Size = 'toy' | 'small' | 'medium' | 'large' | 'giant';

export type Profile = {
  name: string;
  birth: number; // start of the birth day, local time (estimated from age)
  home: number; // start of the day the puppy came (or comes) home
  size: Size;
  wakeMin: number; // minutes after midnight
  bedMin: number;
};

export function startOfDay(t: number) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function dayKey(t: number) {
  const d = new Date(t);
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function ageWeeks(p: Profile, now = Date.now()) {
  return Math.max(0, (now - p.birth) / WEEK);
}

export function ageLabel(p: Profile, now = Date.now()) {
  const w = Math.floor(ageWeeks(p, now));
  if (w < 26) return `${w} weeks old`;
  const m = Math.floor(w / 4.345);
  return `${m} months old`;
}

/** Day of the plan: 1 on the day they come home. 0 or less before. */
export function planDay(p: Profile, now = Date.now()) {
  return Math.floor((startOfDay(now) - p.home) / DAY) + 1;
}

/** Week of the plan: 0 before home, 1 to 13 after, capped at 13. */
export function planWeek(p: Profile, now = Date.now()) {
  const d = planDay(p, now);
  if (d < 1) return 0;
  return Math.min(13, Math.ceil(d / 7));
}

// --- Potty -------------------------------------------------------------------

/**
 * Usual daytime gap between potty trips, by age. Puppies can hold it roughly
 * one hour per month of age, plus one, and much less right after eating,
 * drinking, sleeping or playing. Small breeds need trips a little more often.
 */
export function pottyGapMinutes(p: Profile, now = Date.now()) {
  const w = ageWeeks(p, now);
  let mins = w < 10 ? 60 : w < 12 ? 90 : w < 16 ? 120 : w < 20 ? 180 : 240;
  if (p.size === 'toy' || p.size === 'small') mins = Math.max(45, mins - 30);
  return mins;
}

/** Night trips: until about 12 weeks most puppies need one at night. */
export function nightTripsLikely(p: Profile, now = Date.now()) {
  return ageWeeks(p, now) < 12;
}

export function mealsPerDay(p: Profile, now = Date.now()) {
  const w = ageWeeks(p, now);
  if (w < 12 && (p.size === 'toy' || p.size === 'small')) return 4;
  if (w < 26) return 3;
  return 2;
}

// --- Daily routine --------------------------------------------------------------

export type RoutineItem = { id: string; min: number; title: string; note?: string; kind: 'potty' | 'meal' | 'train' | 'nap' | 'play' | 'bed' };

export function fmtMin(min: number) {
  const m = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = `${m % 60}`.padStart(2, '0');
  const ap = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mm} ${ap}`;
}

export function fmtTime(t: number) {
  const d = new Date(t);
  return fmtMin(d.getHours() * 60 + d.getMinutes());
}

const round15 = (m: number) => Math.round(m / 15) * 15;

/** A simple day plan built from wake and bed time and the puppy's age. */
export function dailyRoutine(p: Profile, now = Date.now()): RoutineItem[] {
  const wake = p.wakeMin;
  const bed = p.bedMin > wake ? p.bedMin : p.bedMin + 1440;
  const meals = mealsPerDay(p, now);
  const gap = pottyGapMinutes(p, now);
  const items: RoutineItem[] = [];

  items.push({ id: 'wake', min: wake, title: 'Wake up and straight outside', note: 'Carry them if they are small, so there is no accident on the way.', kind: 'potty' });

  // Meals spread evenly, last one at least 3 hours before bed.
  const lastMeal = bed - 180;
  const firstMeal = wake + 15;
  for (let i = 0; i < meals; i++) {
    const min = round15(firstMeal + ((lastMeal - firstMeal) * i) / (meals - 1));
    items.push({ id: `meal${i}`, min, title: i === 0 ? 'Breakfast' : i === meals - 1 ? 'Last meal of the day' : 'Meal', kind: 'meal' });
    items.push({ id: `meal${i}-potty`, min: min + 15, title: 'Potty after eating', kind: 'potty' });
  }

  // Three short training sessions.
  const span = bed - wake;
  [0.12, 0.45, 0.7].forEach((f, i) => {
    items.push({ id: `train${i}`, min: round15(wake + span * f) + 30, title: '5-minute training', note: 'This week’s skill, then a short play.', kind: 'train' });
  });

  // Naps after each training session.
  [0.12, 0.45, 0.7].forEach((f, i) => {
    items.push({ id: `nap${i}`, min: round15(wake + span * f) + 45, title: 'Nap in the crate', note: 'Potty again as soon as they wake.', kind: 'nap' });
  });

  // Regular potty trips between the anchors.
  for (let m = wake + gap; m < bed - 30; m += gap) {
    const near = items.some(it => it.kind === 'potty' && Math.abs(it.min - m) < 30);
    if (!near) items.push({ id: `potty${m}`, min: m, title: 'Potty break', kind: 'potty' });
  }

  items.push({ id: 'bed-potty', min: bed - 15, title: 'Last potty of the day', kind: 'potty' });
  items.push({ id: 'bed', min: bed, title: 'Bedtime in the crate', note: nightTripsLikely(p, now) ? 'Expect one quiet trip outside during the night.' : undefined, kind: 'bed' });

  return items.sort((a, b) => a.min - b.min);
}

// --- Health ---------------------------------------------------------------------

export type HealthItem = {
  id: string;
  title: string;
  note: string;
  fromWeek: number; // age in weeks when it is usually due
  toWeek: number;
  optional?: boolean;
  homeRelative?: boolean; // due from the day they come home
};

export const HEALTH: HealthItem[] = [
  { id: 'vetcheck', title: 'First vet check', note: 'Within 3 days of coming home. Bring the breeder or shelter papers.', fromWeek: 0, toWeek: 0, homeRelative: true },
  { id: 'chip', title: 'Microchip and ID tag', note: 'Often done before they come home. Check the chip is registered to you.', fromWeek: 0, toWeek: 1, homeRelative: true },
  { id: 'core1', title: 'Core vaccine, first dose', note: 'Combined vaccine (often called DHPP or DAPP).', fromWeek: 6, toWeek: 8 },
  { id: 'worm8', title: 'Worming', note: 'Worming every 2 weeks until 12 weeks, then monthly. Your vet sets the product and dose.', fromWeek: 8, toWeek: 8 },
  { id: 'flea', title: 'Start flea, tick and heartworm prevention', note: 'Ask your vet which products suit your area.', fromWeek: 8, toWeek: 9 },
  { id: 'core2', title: 'Core vaccine, second dose', note: 'Usually 3 to 4 weeks after the first.', fromWeek: 10, toWeek: 12 },
  { id: 'worm10', title: 'Worming', note: 'Every 2 weeks until 12 weeks old.', fromWeek: 10, toWeek: 10 },
  { id: 'worm12', title: 'Worming', note: 'Last of the 2-weekly doses.', fromWeek: 12, toWeek: 12 },
  { id: 'extra', title: 'Ask about extra vaccines', note: 'Kennel cough, leptospirosis and others depend on where you live and your plans.', fromWeek: 12, toWeek: 12, optional: true },
  { id: 'rabies', title: 'Rabies vaccine', note: 'Timing and rules depend on the law where you live.', fromWeek: 12, toWeek: 16 },
  { id: 'core3', title: 'Core vaccine, third dose', note: 'Most puppies need a dose at 16 weeks or later to be fully protected.', fromWeek: 14, toWeek: 16 },
  { id: 'worm16', title: 'Monthly worming', note: 'Monthly until 6 months old.', fromWeek: 16, toWeek: 16 },
  { id: 'worm20', title: 'Monthly worming', note: 'Monthly until 6 months old.', fromWeek: 20, toWeek: 20 },
  { id: 'neuter', title: 'Talk about spay or neuter timing', note: 'The best age differs by breed and size. Your vet will advise.', fromWeek: 20, toWeek: 26, optional: true },
  { id: 'worm24', title: 'Monthly worming', note: 'Last puppy dose. After this, follow your vet’s adult plan.', fromWeek: 24, toWeek: 24 },
];

export type HealthStatus = 'done' | 'overdue' | 'due' | 'soon' | 'later' | 'check';

export function healthWindow(item: HealthItem, p: Profile) {
  if (item.homeRelative) {
    return { from: p.home + item.fromWeek * WEEK, to: p.home + item.toWeek * WEEK + 4 * DAY - 1 };
  }
  return { from: p.birth + item.fromWeek * WEEK, to: p.birth + item.toWeek * WEEK + 6 * DAY };
}

export function healthStatus(item: HealthItem, p: Profile, done: boolean, now = Date.now()): HealthStatus {
  if (done) return 'done';
  const { from, to } = healthWindow(item, p);
  // Window opened before the puppy came home: the breeder or shelter may have done it.
  if (!item.homeRelative && from < p.home) return 'check';
  if (now > to) return 'overdue';
  if (now >= from) return 'due';
  if (from - now < 14 * DAY) return 'soon';
  return 'later';
}

export function fmtDate(t: number) {
  const d = new Date(t);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

export function fmtDuration(ms: number) {
  const mins = Math.max(0, Math.round(ms / 60000));
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
