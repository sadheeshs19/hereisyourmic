// Gentle movement written for Ovella. Low-impact, no equipment.

export type Move = {
  id: string;
  name: string;
  mins: number;
  level: 1 | 2 | 3;
  kind: 'Walk' | 'Yoga' | 'Strength' | 'Stretch';
  why: string;
  steps: string[];
};

export const MOVES: Move[] = [
  {
    id: 'm-walk10', name: 'Walk after a meal', mins: 10, level: 1, kind: 'Walk',
    why: 'A short walk after eating is one of the easiest habits to keep.',
    steps: ['Within 30 minutes of lunch or dinner, head out.', 'Walk at a pace where you can still talk.', 'Ten minutes is enough. More is a bonus.'],
  },
  {
    id: 'm-walk20', name: 'Brisk 20-minute walk', mins: 20, level: 2, kind: 'Walk',
    why: 'Steady movement that feels good and clears your head.',
    steps: ['Warm up with 3 easy minutes.', 'Walk briskly for 15 minutes, a little out of breath.', 'Slow down for the last 2 minutes.'],
  },
  {
    id: 'm-yoga-calm', name: 'Calm evening yoga', mins: 12, level: 1, kind: 'Yoga',
    why: 'Slow stretches and long breaths to wind down.',
    steps: ['Child\u2019s pose, 1 minute.', 'Cat and cow, 10 slow rounds.', 'Low lunge, 45 seconds each side.', 'Lying twist, 1 minute each side.', 'Legs up the wall, 3 minutes.'],
  },
  {
    id: 'm-yoga-flow', name: 'Gentle morning flow', mins: 15, level: 2, kind: 'Yoga',
    why: 'Wakes up your whole body without rushing.',
    steps: ['Mountain pose and 5 deep breaths.', 'Forward fold, then halfway lift, 5 times.', 'Downward dog, 5 breaths.', 'Warrior II, 30 seconds each side.', 'Bridge pose, 5 slow lifts.', 'Rest on your back, 2 minutes.'],
  },
  {
    id: 'm-strength1', name: 'Beginner strength', mins: 12, level: 1, kind: 'Strength',
    why: 'Building muscle slowly is kind to your body and your energy.',
    steps: ['Sit-to-stand from a chair, 10 times.', 'Wall push-ups, 10 times.', 'Glute bridges, 12 times.', 'Rest 1 minute and repeat once more.'],
  },
  {
    id: 'm-strength2', name: 'Bodyweight strength', mins: 18, level: 2, kind: 'Strength',
    why: 'Works the big muscles in legs, back and core.',
    steps: ['Squats, 12 times.', 'Knee push-ups, 10 times.', 'Reverse lunges, 8 each leg.', 'Plank, 20 seconds.', 'Rest 1 minute. Do 3 rounds.'],
  },
  {
    id: 'm-strength3', name: 'Stronger circuit', mins: 25, level: 3, kind: 'Strength',
    why: 'For days you have more energy and want a challenge.',
    steps: ['Squats, 15 times.', 'Push-ups, 10 times.', 'Split squats, 10 each leg.', 'Single-leg bridges, 10 each leg.', 'Plank, 40 seconds.', 'Rest 90 seconds. Do 3 rounds.'],
  },
  {
    id: 'm-stretch', name: 'Desk-break stretch', mins: 6, level: 1, kind: 'Stretch',
    why: 'For long sitting days. Do it once in the morning and once after lunch.',
    steps: ['Neck rolls, 5 each way.', 'Shoulder rolls, 10 times.', 'Standing side bend, 5 each side.', 'Hip circles, 10 each way.', 'Calf raises, 15 times.'],
  },
  {
    id: 'm-walk30', name: 'Longer weekend walk', mins: 30, level: 3, kind: 'Walk',
    why: 'Time outside, in daylight, helps with sleep later.',
    steps: ['Pick somewhere green if you can.', 'Walk at an easy-to-brisk pace.', 'Leave your phone in your pocket for the first 10 minutes.'],
  },
  {
    id: 'm-yoga-hips', name: 'Hip-opening yoga', mins: 15, level: 2, kind: 'Yoga',
    why: 'Soothing on days with cramps or a heavy feeling.',
    steps: ['Butterfly pose, 1 minute.', 'Low lunge, 1 minute each side.', 'Happy baby, 1 minute.', 'Pigeon pose, 1 minute each side.', 'Lying down, knees bent, 3 minutes of slow breathing.'],
  },
  {
    id: 'm-walk-rest', name: 'Rest day stroll', mins: 10, level: 1, kind: 'Walk',
    why: 'On low days, a slow walk still counts.',
    steps: ['Walk slowly for 10 minutes.', 'Notice 5 things you can see.', 'That is all. Rest is part of the plan.'],
  },
];

export const MOVE_BY_ID: Record<string, Move> = Object.fromEntries(MOVES.map((m) => [m.id, m]));
