import type { Ref } from './quran';

// Stories of women in the Quran. Each journey is a set of passages, read in order.
// Short introductions are plain summaries of what the verses describe.
export type Journey = { id: string; title: string; who: string; intro: string; passages: { ref: Ref; note: string }[]; free?: boolean };

export const JOURNEYS: Journey[] = [
  {
    id: 'maryam',
    title: 'Maryam',
    who: 'The mother of Isa, chosen above the women of the worlds',
    intro: 'Maryam is the only woman named in the Quran, and a whole surah carries her name. These passages follow her from her mother\u2019s prayer to the birth of her son.',
    free: true,
    passages: [
      { ref: { s: 3, from: 35, to: 37 }, note: 'Her mother dedicates the child in her womb to Allah, and Maryam is raised in His care.' },
      { ref: { s: 3, from: 42, to: 47 }, note: 'The angels tell Maryam she has been chosen, and give her news of a son.' },
      { ref: { s: 19, from: 16, to: 26 }, note: 'She withdraws, the angel comes to her, and she gives birth beneath the palm tree.' },
      { ref: { s: 19, from: 27, to: 34 }, note: 'She returns to her people with her child, and the baby speaks.' },
      { ref: { s: 66, from: 12 }, note: 'Maryam is held up as an example for all believers.' },
    ],
  },
  {
    id: 'asiyah',
    title: 'The wife of Pharaoh',
    who: 'Faith inside the palace of a tyrant',
    intro: 'Married to the man who claimed to be a god, she took the baby Musa into her home and asked Allah for a house near Him in Paradise.',
    passages: [
      { ref: { s: 28, from: 8, to: 9 }, note: 'She asks Pharaoh to spare the baby found in the river.' },
      { ref: { s: 66, from: 11 }, note: 'Her prayer, held up as an example for all believers.' },
    ],
  },
  {
    id: 'musa-mother',
    title: 'The mother of Musa',
    who: 'Trusting Allah with what she loved most',
    intro: 'Told to place her baby in the river, she obeyed, and Allah returned him to her arms.',
    passages: [
      { ref: { s: 28, from: 7 }, note: 'Allah inspires her to nurse him, and to put him in the river if she fears for him.' },
      { ref: { s: 28, from: 10, to: 13 }, note: 'Her heart empty with worry, her daughter follows the baby, and he is returned to her.' },
      { ref: { s: 20, from: 38, to: 40 }, note: 'Allah reminds Musa of this mercy shown to his mother.' },
    ],
  },
  {
    id: 'madyan',
    title: 'The daughters of Madyan',
    who: 'Two sisters at the well',
    intro: 'Two sisters waited to water their flock until the shepherds had gone. Musa helped them, and one of them came to him walking with modesty.',
    passages: [
      { ref: { s: 28, from: 23, to: 28 }, note: 'At the well of Madyan, and the advice one sister gives her father.' },
    ],
  },
  {
    id: 'sheba',
    title: 'The Queen of Sheba',
    who: 'A wise ruler who sought the truth',
    intro: 'She consulted her advisers, answered a king\u2019s letter with care, and in the end submitted with Sulayman to the Lord of the worlds.',
    passages: [
      { ref: { s: 27, from: 22, to: 26 }, note: 'The hoopoe brings news of a queen and her people.' },
      { ref: { s: 27, from: 29, to: 35 }, note: 'She reads the letter and consults her advisers.' },
      { ref: { s: 27, from: 38, to: 44 }, note: 'She comes to Sulayman, and submits to Allah.' },
    ],
  },
  {
    id: 'pleaded',
    title: 'The woman who pleaded',
    who: 'Allah heard her',
    intro: 'A woman came to the Prophet about her husband, and complained to Allah. A surah opens with the words that Allah heard her.',
    passages: [{ ref: { s: 58, from: 1, to: 4 }, note: 'Allah answers her complaint.' }],
  },
  {
    id: 'equal',
    title: 'Equal in reward',
    who: 'Verses that speak to women and men together',
    intro: 'Again and again, the Quran promises the same reward to believing women and believing men.',
    passages: [
      { ref: { s: 33, from: 35 }, note: 'Ten qualities, named for men and for women.' },
      { ref: { s: 3, from: 195 }, note: 'Allah does not let the work of any of you be lost, male or female.' },
      { ref: { s: 16, from: 97 }, note: 'Whoever does good, male or female, and believes.' },
      { ref: { s: 9, from: 71 }, note: 'Believing men and women are allies of one another.' },
      { ref: { s: 4, from: 124 }, note: 'Whoever does righteous deeds, male or female.' },
    ],
  },
];

export type Feeling = { id: string; label: string; free?: boolean; refs: Ref[] };

export const FEELINGS: Feeling[] = [
  { id: 'anxious', label: 'Anxious', free: true, refs: [{ s: 13, from: 28 }, { s: 94, from: 5, to: 6 }, { s: 65, from: 2, to: 3 }, { s: 2, from: 286 }] },
  { id: 'sad', label: 'Sad', refs: [{ s: 93, from: 3, to: 5 }, { s: 12, from: 86 }, { s: 9, from: 40 }, { s: 3, from: 139 }] },
  { id: 'tired', label: 'Overwhelmed', refs: [{ s: 2, from: 286 }, { s: 2, from: 45 }, { s: 94, from: 1, to: 8 }] },
  { id: 'lonely', label: 'Lonely', refs: [{ s: 2, from: 186 }, { s: 50, from: 16 }, { s: 20, from: 46 }] },
  { id: 'guilty', label: 'Regretful', refs: [{ s: 39, from: 53 }, { s: 3, from: 135 }, { s: 4, from: 110 }] },
  { id: 'grateful', label: 'Grateful', refs: [{ s: 14, from: 7 }, { s: 2, from: 152 }, { s: 55, from: 13 }] },
  { id: 'grieving', label: 'Grieving', refs: [{ s: 2, from: 155, to: 157 }, { s: 12, from: 87 }] },
  { id: 'hopeful', label: 'Hopeful', refs: [{ s: 39, from: 53 }, { s: 12, from: 87 }, { s: 40, from: 60 }] },
];

// One verse a day, in this order.
export const DAILY: Ref[] = [
  { s: 2, from: 286 }, { s: 13, from: 28 }, { s: 94, from: 5, to: 6 }, { s: 65, from: 3 }, { s: 2, from: 186 },
  { s: 93, from: 3 }, { s: 39, from: 53 }, { s: 33, from: 35 }, { s: 16, from: 97 }, { s: 3, from: 139 },
  { s: 14, from: 7 }, { s: 2, from: 152 }, { s: 50, from: 16 }, { s: 20, from: 46 }, { s: 12, from: 87 },
  { s: 40, from: 60 }, { s: 66, from: 11 }, { s: 3, from: 195 }, { s: 9, from: 40 }, { s: 2, from: 153 },
  { s: 29, from: 69 }, { s: 3, from: 173 }, { s: 8, from: 46 }, { s: 21, from: 87 }, { s: 28, from: 24 },
  { s: 19, from: 25 }, { s: 1, from: 1, to: 7 }, { s: 112, from: 1, to: 4 }, { s: 2, from: 255 }, { s: 59, from: 22, to: 24 },
];

export const INTENTIONS = [
  { id: 'daily', title: 'Read a little every day', sub: 'A gentle, steady habit' },
  { id: 'meaning', title: 'Understand what I read', sub: 'Arabic with the meaning beside it' },
  { id: 'khatm', title: 'Finish the whole Quran', sub: 'With a plan that fits my life' },
  { id: 'comfort', title: 'Find comfort and calm', sub: 'Verses for how I feel' },
];

// Duas in the words of the Quran itself. Every one is a verse, shown with its reference;
// "who" says only what the verse says about who is speaking.
export type Dua = { ref: Ref; who: string };
export type DuaSet = { id: string; title: string; sub: string; free?: boolean; items: Dua[] };

export const DUAS: DuaSet[] = [
  {
    id: 'women',
    title: 'Prayers women made',
    sub: 'In their own words, in the Quran',
    free: true,
    items: [
      { ref: { s: 66, from: 11 }, who: 'The wife of Pharaoh' },
      { ref: { s: 3, from: 35 }, who: 'The mother of Maryam' },
      { ref: { s: 27, from: 44 }, who: 'The Queen of Sheba' },
      { ref: { s: 7, from: 23 }, who: 'Adam and his wife, together' },
    ],
  },
  {
    id: 'heavy',
    title: 'When it feels heavy',
    sub: 'Musa, Yunus and Ayyub, asking for relief',
    free: true,
    items: [
      { ref: { s: 20, from: 25, to: 28 }, who: 'Musa, before facing Pharaoh' },
      { ref: { s: 21, from: 87 }, who: 'Yunus, in the darkness' },
      { ref: { s: 21, from: 83 }, who: 'Ayyub, in hardship' },
      { ref: { s: 28, from: 24 }, who: 'Musa, resting in the shade at Madyan' },
    ],
  },
  {
    id: 'family',
    title: 'For home and children',
    sub: 'For the people you love',
    items: [
      { ref: { s: 25, from: 74 }, who: 'The servants of the Most Merciful' },
      { ref: { s: 14, from: 40 }, who: 'Ibrahim, for his descendants' },
      { ref: { s: 3, from: 38 }, who: 'Zakariya, asking for a child' },
      { ref: { s: 46, from: 15 }, who: 'One who reaches forty, giving thanks' },
    ],
  },
  {
    id: 'parents',
    title: 'For your parents',
    sub: 'For those who cared for you when you were small',
    items: [
      { ref: { s: 17, from: 24 }, who: 'Taught to every son and daughter' },
      { ref: { s: 14, from: 41 }, who: 'Ibrahim, for his parents and the believers' },
      { ref: { s: 71, from: 28 }, who: 'Nuh, for his parents and his household' },
    ],
  },
  {
    id: 'forgive',
    title: 'Asking forgiveness',
    sub: 'Turning back, as often as you need',
    items: [
      { ref: { s: 23, from: 118 }, who: 'Words to say' },
      { ref: { s: 7, from: 23 }, who: 'Adam and his wife, together' },
      { ref: { s: 3, from: 193 }, who: 'Those who reflect on creation' },
      { ref: { s: 59, from: 10 }, who: 'Those who came after, for those before' },
    ],
  },
  {
    id: 'guidance',
    title: 'Guidance and knowledge',
    sub: 'Before a decision, an exam, a new start',
    items: [
      { ref: { s: 3, from: 8 }, who: 'Those firm in knowledge' },
      { ref: { s: 18, from: 10 }, who: 'The young people of the cave' },
      { ref: { s: 20, from: 114 }, who: 'Words to say' },
      { ref: { s: 26, from: 83 }, who: 'Ibrahim' },
    ],
  },
  {
    id: 'trust',
    title: 'Courage and trust',
    sub: 'When you need steady ground',
    items: [
      { ref: { s: 3, from: 173 }, who: 'Believers who were told to be afraid' },
      { ref: { s: 9, from: 129 }, who: 'Words to say' },
      { ref: { s: 27, from: 19 }, who: 'Sulayman, giving thanks' },
      { ref: { s: 2, from: 201 }, who: 'Those who ask for good in both worlds' },
    ],
  },
];

// One short dua for each morning and each evening, in this order.
export const MORNING_DUAS: Dua[] = [
  { ref: { s: 20, from: 25, to: 28 }, who: 'Musa' },
  { ref: { s: 2, from: 201 }, who: 'Those who ask for good in both worlds' },
  { ref: { s: 18, from: 10 }, who: 'The young people of the cave' },
  { ref: { s: 27, from: 19 }, who: 'Sulayman' },
  { ref: { s: 28, from: 24 }, who: 'Musa' },
];
export const EVENING_DUAS: Dua[] = [
  { ref: { s: 23, from: 118 }, who: 'Words to say' },
  { ref: { s: 3, from: 8 }, who: 'Those firm in knowledge' },
  { ref: { s: 14, from: 41 }, who: 'Ibrahim' },
  { ref: { s: 9, from: 129 }, who: 'Words to say' },
  { ref: { s: 7, from: 23 }, who: 'Adam and his wife, together' },
];

export const MORNING_PROMPTS = [
  'What would you like to carry from this verse into today?',
  'What are you asking Allah for this morning?',
  'Who will you be gentle with today?',
  'What is one small good thing you intend today?',
  'Which word in this verse stayed with you?',
];
export const EVENING_PROMPTS = [
  'What are you grateful for tonight?',
  'What can you put down before you sleep?',
  'Where did you notice mercy today?',
  'What would you like to say to Allah about today?',
  'What did today teach you?',
];

export function dayIndex(day: string) {
  return Math.floor(new Date(`${day}T12:00:00`).getTime() / 86400000);
}
export const pick = <T,>(list: T[], day: string) => list[dayIndex(day) % list.length];

// Where the first plan begins. Comfort starts with Ad-Duhaa, short and kind.
export const START_FOR: Record<string, number> = { daily: 1, meaning: 1, khatm: 1, comfort: 93 };
