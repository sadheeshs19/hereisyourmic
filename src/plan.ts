import { HABITS, type Habit } from './data/habits';
import { MEALS, suits, type Meal, type Slot } from './data/meals';
import { MOVES, type Move } from './data/moves';
import { fromKey, type State } from './store';

// A small, stable hash so each day gets the same plan every time it is opened.
function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pick<T>(list: T[], key: string, offset = 0): T {
  return list[(hash(key) + offset) % list.length];
}

export type DayPlan = { meals: Record<Slot, Meal>; move: Move; habit: Habit };

export const SLOTS: Slot[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export function planFor(s: State, day: string): DayPlan {
  const swaps = s.swaps[day] ?? {};
  const meals = {} as Record<Slot, Meal>;
  for (const slot of SLOTS) {
    const options = MEALS.filter((m) => m.slot === slot && suits(m, s.diet));
    const list = options.length ? options : MEALS.filter((m) => m.slot === slot);
    meals[slot] = pick(list, `${s.seed}:${day}:${slot}`, swaps[slot] ?? 0);
  }
  // Weekends get the longer walks; low-energy days can be swapped by the user.
  const weekend = [0, 6].includes(fromKey(day).getDay());
  const fit = MOVES.filter((m) => m.level <= s.level && (weekend || m.mins <= 20));
  const move = pick(fit.length ? fit : MOVES, `${s.seed}:${day}:move`, swaps.move ?? 0);
  const habit = pick(HABITS, `${s.seed}:${day}:habit`, swaps.habit ?? 0);
  return { meals, move, habit };
}

// Ids used for the day's checklist.
export const PLAN_ITEMS = ['breakfast', 'lunch', 'dinner', 'snack', 'move', 'habit'] as const;
export const FREE_ITEMS = ['breakfast', 'habit'];
