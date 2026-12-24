// Daily plan from the onboarding answers (Mifflin-St Jeor with an activity factor).
export type Goal = 'lose' | 'keep' | 'gain';
export type Sex = 'female' | 'male';
export type Activity = 'low' | 'some' | 'active' | 'very';

export type Profile = {
  goal: Goal;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  targetKg: number;
  activity: Activity;
};

export type Plan = { kcal: number; protein: number; carbs: number; fat: number };

export type Item = { name: string; portion: string; grams: number; kcal: number; protein: number; carbs: number; fat: number };

export type MealResult = { dish: string; items: Item[]; healthScore: number; confidence: 'alta' | 'media' | 'baja'; tip: string; manual?: boolean };

const FACTOR: Record<Activity, number> = { low: 1.2, some: 1.375, active: 1.55, very: 1.725 };

export function makePlan(p: Profile): Plan {
  const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161);
  let kcal = bmr * FACTOR[p.activity];
  if (p.goal === 'lose') kcal -= 450;
  if (p.goal === 'gain') kcal += 300;
  const floor = p.sex === 'male' ? 1500 : 1200;
  kcal = Math.max(floor, Math.round(kcal / 10) * 10);
  const protein = Math.round(Math.min(2.2, p.goal === 'keep' ? 1.4 : 1.8) * p.weightKg);
  const fat = Math.round((kcal * 0.28) / 9);
  const carbs = Math.max(50, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, carbs, fat };
}

export function totals(items: { kcal: number; protein: number; carbs: number; fat: number }[], factor = 1) {
  return items.reduce(
    (a, it) => ({
      kcal: a.kcal + it.kcal * factor,
      protein: a.protein + it.protein * factor,
      carbs: a.carbs + it.carbs * factor,
      fat: a.fat + it.fat * factor,
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

// Weeks to reach the target at a steady 0.5 kg a week (0.25 when gaining).
export function weeksToTarget(p: Profile) {
  const diff = Math.abs(p.weightKg - p.targetKg);
  if (diff < 0.5 || p.goal === 'keep') return 0;
  return Math.ceil(diff / (p.goal === 'gain' ? 0.25 : 0.5));
}

export const dayKey = (d = new Date()) => {
  const z = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};

export const fmt = (n: number) => Math.round(n).toLocaleString('es');
