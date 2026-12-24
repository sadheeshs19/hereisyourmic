import { addDays, bleeding, dayKey, type State } from './store';

// Ovella's voice: an older sister who also has a busy life. Short, warm, specific.
// Never: streaks lost, "you missed", before/after, "fix", weight, or a promise about symptoms.

const NOTES = [
  'Start with the easiest one. The rest can wait.',
  'You don\u2019t have to earn your breakfast.',
  'Ten quiet minutes for you still counts as a plan.',
  'Your cycle keeps its own calendar. That\u2019s allowed.',
  'If today is messy, eat something warm and call it a win.',
  'Nobody does all of this every day. Nobody.',
  'Be as nice to yourself as you\u2019d be to your best friend.',
  'Small and done beats big and planned.',
  'You know your body better than the comments section does.',
  'Rest is on the list too.',
  'Pick one thing for you before you pick five for everyone else.',
  'You came back. That\u2019s the whole habit.',
];

export function sisterNote(s: State, day = dayKey()) {
  if (s.lighter[day]) return 'One small thing today. That\u2019s plenty.';
  if (bleeding(s.logs[day]?.flow)) return 'Period day. Warm food, soft clothes, low bar.';
  const last = s.logs[addDays(day, -1)];
  if (last && (last.mood ?? 5) <= 2) return 'Yesterday sounded heavy. Today can be small.';
  if (last && (last.sleep ?? 5) <= 2) return 'Short night? Take the easy version of everything.';
  const n = Math.abs([...day].reduce((h, c) => h * 31 + c.charCodeAt(0), s.seed) | 0);
  return NOTES[n % NOTES.length];
}

export function greeting(name: string, hour = new Date().getHours()) {
  const g = hour < 5 ? 'Still up' : hour < 12 ? 'Morning' : hour < 18 ? 'Afternoon' : 'Evening';
  return name ? `${g}, ${name}` : hour < 5 ? 'Still up?' : `Good ${g.toLowerCase()}`;
}

export const MOODS: [1 | 2 | 3 | 4 | 5, string][] = [
  [1, 'Heavy'],
  [2, 'Low'],
  [3, 'Okay'],
  [4, 'Good'],
  [5, 'Bright'],
];

export const MOOD_REPLY: Record<number, string> = {
  1: 'Thank you for telling me. Let\u2019s keep today tiny.',
  2: 'Noted, with a hug. Go gently.',
  3: 'Okay is a perfectly good day.',
  4: 'Love that. Enjoy it.',
  5: 'Look at you, wide open.',
};
