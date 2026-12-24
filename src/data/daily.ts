import raw from './verses.json';
export type Passage = { ref: string; surah: string; ar: string[]; en: string[] };
const d = raw as { arabic: { source: string; version: string; copyright: string; license: string }; english: string; verses: Passage[]; duas: Passage[] };
export const SOURCES = { arabic: d.arabic, english: d.english };
export const VERSES = d.verses;
export const DUAS = d.duas;
// Same passage for everyone on a given date; steps through the whole list before repeating.
const pick = (list: Passage[], day: number, step: number) => list[(((day * step) % list.length) + list.length) % list.length];
const coprime = (n: number, from: number) => {
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
  let k = from;
  while (g(k, n) !== 1) k++;
  return k;
};
const vs = coprime(VERSES.length, 29);
const ds = coprime(DUAS.length, 11);
export function dailyFor(ymd: { y: number; m: number; d: number }) {
  const day = Math.floor(Date.UTC(ymd.y, ymd.m - 1, ymd.d) / 86400000);
  return { verse: pick(VERSES, day, vs), dua: pick(DUAS, day, ds) };
}
export const byRef = (ref: string) => [...VERSES, ...DUAS].find((p) => p.ref === ref);
const AR = '٠١٢٣٤٥٦٧٨٩';
export const arabicNumber = (n: number) => `${n}`.split('').map((c) => AR[+c]).join('');
