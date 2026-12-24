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

// Habits that speak to each quiz answer. Keys match the quiz in src/quiz.ts.
const HABITS_FOR: Record<string, string[]> = {
  'Steadier energy': ['h-protein', 'h-daylight', 'h-stand', 'h-water', 'h-caffeine'],
  'Fewer cravings': ['h-protein', 'h-veg-first', 'h-sweet', 'h-fibre', 'h-plate'],
  'Understand my cycle': ['h-kind', 'h-bedtime', 'h-water', 'h-breathe'],
  'Feel at home in my body': ['h-kind', 'h-breathe', 'h-stand', 'h-daylight'],
  'A calmer mood': ['h-breathe', 'h-screens', 'h-bedtime', 'h-daylight', 'h-caffeine'],
  'Simple, healthy meals': ['h-plate', 'h-prep', 'h-veg-first', 'h-fibre', 'h-protein'],
};

function habitsFor(s: State): Habit[] {
  if (s.quizV < 2) return HABITS;
  const ids = new Set(s.goals.flatMap((g) => HABITS_FOR[g] ?? []));
  const list = HABITS.filter((h) => ids.has(h.id));
  return list.length >= 3 ? list : HABITS;
}

// Keeps a filtered list only if it still leaves some variety.
const enough = <T,>(list: T[], fallback: T[]) => (list.length >= 3 ? list : fallback);

export function planFor(s: State, day: string): DayPlan {
  const swaps = s.swaps[day] ?? {};
  const quiz = s.quizV >= 2;
  const meals = {} as Record<Slot, Meal>;
  for (const slot of SLOTS) {
    const options = MEALS.filter((m) => m.slot === slot && suits(m, s.diet));
    let list = options.length ? options : MEALS.filter((m) => m.slot === slot);
    if (quiz && (s.hard === 'time' || s.hard === 'tired')) {
      const limit = slot === 'dinner' ? 25 : 12;
      list = enough(list.filter((m) => m.mins <= limit), list);
    }
    meals[slot] = pick(list, `${s.seed}:${day}:${slot}`, swaps[slot] ?? 0);
  }
  // Weekends get the longer walks; low-energy days can be swapped by the user.
  const weekend = [0, 6].includes(fromKey(day).getDay());
  let fit = MOVES.filter((m) => m.level <= s.level && (weekend || m.mins <= 20));
  if (quiz && (s.hard === 'time' || s.hard === 'tired')) fit = enough(fit.filter((m) => m.mins <= 12), fit);
  const move = pick(fit.length ? fit : MOVES, `${s.seed}:${day}:move`, swaps.move ?? 0);
  const habit = pick(habitsFor(s), `${s.seed}:${day}:habit`, swaps.habit ?? 0);
  return { meals, move, habit };
}

// Ids used for the day's checklist.
export const PLAN_ITEMS = ['breakfast', 'lunch', 'dinner', 'snack', 'move', 'habit'] as const;
export const FREE_ITEMS = ['breakfast', 'habit'];
