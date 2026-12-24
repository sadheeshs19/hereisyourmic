// The quiz answers and the plan they lead to. Habit ideas only: no medical claims, no promised results.
export type NeedId = 'unwind' | 'reward' | 'connect' | 'rest' | 'fill' | 'habit';
export type MomentId = 'work' | 'cooking' | 'evening' | 'social' | 'weekend' | 'hardday';

export const MOMENTS: { id: MomentId; label: string; when: string }[] = [
  { id: 'work', label: 'Right after work', when: 'When work ends' },
  { id: 'cooking', label: 'While I’m cooking', when: 'When you start cooking' },
  { id: 'evening', label: 'Once the house is quiet', when: 'When the house goes quiet' },
  { id: 'social', label: 'Out with friends', when: 'Before you order' },
  { id: 'weekend', label: 'Weekends', when: 'When the weekend starts' },
  { id: 'hardday', label: 'After a hard day', when: 'After a hard day' },
];

export type Need = {
  id: NeedId;
  label: string;
  plan: string;
  line: string;
  swap: string; // finishes "When work ends, ..."
  lessons: number[];
  recipe: string;
};

export const NEEDS: Need[] = [
  { id: 'unwind', label: 'A way to switch off', plan: 'Soft Landing', line: 'A gentler way to step out of the day.', swap: 'change into something comfy and pour something cold with ice.', lessons: [4, 12, 26], recipe: 'Lavender Lemonade' },
  { id: 'reward', label: 'A little treat for me', plan: 'Little Luxuries', line: 'You still get the treat. It just changes shape.', swap: 'use your nicest glass for something alcohol-free.', lessons: [9, 17, 18], recipe: 'Faux Spritz' },
  { id: 'connect', label: 'Feeling part of things', plan: 'Good Company', line: 'All of the people, on your own terms.', swap: 'decide your first drink of the night, and make it alcohol-free.', lessons: [10, 19, 22], recipe: 'Virgin Paloma' },
  { id: 'rest', label: 'Winding down for bed', plan: 'Quiet Evenings', line: 'A slower, softer end to the day.', swap: 'make a warm mug and dim one light.', lessons: [11, 18, 4], recipe: 'Apple Cinnamon Warmer' },
  { id: 'fill', label: 'Something to do', plan: 'Fuller Evenings', line: 'Evenings with something in them for you.', swap: 'start one small thing you enjoy before you open the fridge.', lessons: [20, 9, 28], recipe: 'Berry Basil Smash' },
  { id: 'habit', label: 'Honestly, it’s just habit', plan: 'Gentle Swap', line: 'Same moment, same glass, something new in it.', swap: 'keep the glass and swap what goes in it.', lessons: [8, 25, 4], recipe: 'Rosemary Grapefruit Spritz' },
];

export function needById(id?: string): Need | undefined {
  return NEEDS.find(n => n.id === id);
}

export function tinyPlan(need: Need, moments: string[]): { when: string; then: string } {
  const m = MOMENTS.find(x => moments.includes(x.id));
  return { when: m?.when ?? 'When you’d usually pour a drink', then: need.swap };
}

// ---------- Dew ----------
// Dew grows with check-ins, whatever the number was. It never wilts and never goes backwards for a drink.
export const DEW_STAGES = [
  { at: 0, name: 'A new sprout' },
  { at: 3, name: 'Two leaves' },
  { at: 7, name: 'Reaching up' },
  { at: 14, name: 'In bud' },
  { at: 30, name: 'In bloom' },
];

export function dewStage(checkIns: number): { stage: number; name: string; toNext: number | null } {
  let stage = 0;
  DEW_STAGES.forEach((s, i) => {
    if (checkIns >= s.at) stage = i;
  });
  const next = DEW_STAGES[stage + 1];
  return { stage, name: DEW_STAGES[stage].name, toNext: next ? next.at - checkIns : null };
}

export function dewLine(p: { logged: boolean; drinks: number; hour: number; checkIns: number }): string {
  if (p.logged) return p.drinks === 0 ? 'An alcohol-free day. How lovely.' : 'Thank you for being honest with me.';
  if (p.checkIns === 0) return 'Hello, I’m Dew. I grow when you check in.';
  if (p.hour < 12) return 'A fresh morning. No rush.';
  if (p.hour < 17) return 'I’m here whenever you’re ready.';
  return 'How was today? Any answer is fine.';
}
