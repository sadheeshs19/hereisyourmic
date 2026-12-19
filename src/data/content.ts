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
