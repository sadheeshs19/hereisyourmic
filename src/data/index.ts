import { everyday, confidence, work, feelings, type Row } from './words1';
import { beautiful, people, smarter } from './words2';

export type Word = {
  id: string;
  word: string;
  say: string;
  pos: string;
  meaning: string;
  example: string;
  category: string;
};

export type Category = {
  id: string;
  title: string;
  blurb: string;
  glyph: string;
  free: boolean;
  tint: string;
};

export const CATEGORIES: Category[] = [
  { id: 'everyday', title: 'Everyday words', blurb: 'Useful words for daily life', glyph: 'Aa', free: true, tint: '#E9DCC4' },
  { id: 'confidence', title: 'Speak with confidence', blurb: 'Sound clear and sure of yourself', glyph: '\u201C', free: false, tint: '#F0C9B8' },
  { id: 'work', title: 'At work', blurb: 'Words for meetings and email', glyph: '\u2116', free: false, tint: '#C9D6C2' },
  { id: 'feelings', title: 'Name your feelings', blurb: 'Say exactly how you feel', glyph: '\u2661', free: false, tint: '#E8C7CF' },
  { id: 'beautiful', title: 'Beautiful words', blurb: 'Rare words that sound lovely', glyph: '\u2727', free: false, tint: '#CFCBE6' },
  { id: 'people', title: 'Describe people', blurb: 'Capture anyone in one word', glyph: '\u263A', free: false, tint: '#F1DDA9' },
  { id: 'smarter', title: 'Sound smarter', blurb: 'Words that impress, used right', glyph: '\u2234', free: false, tint: '#BFD3DC' },
];

const sources: Record<string, Row[]> = { everyday, confidence, work, feelings, beautiful, people, smarter };

export const WORDS: Word[] = CATEGORIES.flatMap((c) =>
  sources[c.id].map(([word, say, pos, meaning, example]) => ({
    id: `${c.id}:${word}`,
    word,
    say,
    pos,
    meaning,
    example,
    category: c.id,
  })),
);

export const WORD_BY_ID: Record<string, Word> = Object.fromEntries(WORDS.map((w) => [w.id, w]));

export function categoryOf(id: string) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

// A stable shuffle so each person gets their own order that does not change between launches.
export function seededShuffle<T>(items: T[], seed: number): T[] {
  const out = items.slice();
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
