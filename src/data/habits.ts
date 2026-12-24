// One small habit a day.

export type Habit = { id: string; text: string; why: string };

export const HABITS: Habit[] = [
  { id: 'h-protein', text: 'Eat protein at breakfast', why: 'It sets up steadier energy for the rest of the day.' },
  { id: 'h-veg-first', text: 'Eat your vegetables first at dinner', why: 'Starting with fibre slows down how fast the meal hits.' },
  { id: 'h-water', text: 'Drink a glass of water before each meal', why: 'Thirst often feels like hunger.' },
  { id: 'h-screens', text: 'Put your phone away 30 minutes before bed', why: 'Better sleep makes cravings easier the next day.' },
  { id: 'h-daylight', text: 'Get 10 minutes of daylight before noon', why: 'Morning light helps set your body clock.' },
  { id: 'h-breathe', text: 'Take 5 slow breaths when you feel stressed', why: 'Breathing out slowly calms your body quickly.' },
  { id: 'h-plate', text: 'Build one half-veg plate today', why: 'Half vegetables, a quarter protein, a quarter slow carbs.' },
  { id: 'h-bedtime', text: 'Go to bed at the same time as yesterday', why: 'A steady bedtime is a kind thing to do for tomorrow you.' },
  { id: 'h-sweet', text: 'Have something sweet after a meal, not alone', why: 'Pairing it with a meal softens the sugar rise.' },
  { id: 'h-stand', text: 'Stand up and move every hour', why: 'A little movement breaks up a long day of sitting.' },
  { id: 'h-kind', text: 'Write one kind thing about your body', why: 'How you talk to yourself matters on hard days.' },
  { id: 'h-prep', text: 'Prep one healthy lunch for tomorrow', why: 'Future you will thank you at 1 PM.' },
  { id: 'h-caffeine', text: 'No caffeine after 2 PM', why: 'It can stay in your body long enough to affect sleep.' },
  { id: 'h-fibre', text: 'Add a spoon of seeds to one meal', why: 'An easy way to add fibre.' },
];
