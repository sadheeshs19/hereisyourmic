import arData from './ar.json';
import enData from './en.generated.json';
import surahList from './surahs.json';

export type Surah = { n: number; ar: string; tr: string; en: string; type: string; ayas: number };
export type Ref = { s: number; from: number; to?: number };

export const SURAHS = surahList as Surah[];
const AR = (arData as { verses: string[][] }).verses;
const EN = (enData as { name: string; verses: string[][] }).verses;
export const TRANSLATION_NAME = (enData as { name: string }).name;
export const HAS_ENGLISH = EN.length === 114;
export const TOTAL_VERSES = 6236;
export const ARABIC_SOURCE = arData as { source: string; version: string; copyright: string; license: string };

const START: number[] = [];
{
  let i = 0;
  for (const s of SURAHS) {
    START.push(i);
    i += s.ayas;
  }
}

export function surah(n: number) {
  return SURAHS[n - 1];
}
export function arabic(s: number, a: number) {
  return AR[s - 1]?.[a - 1] ?? '';
}
export function english(s: number, a: number) {
  return EN[s - 1]?.[a - 1] ?? '';
}
export function globalIndex(s: number, a: number) {
  return START[s - 1] + a - 1;
}
export function fromGlobal(i: number) {
  let s = 1;
  while (s < 114 && START[s] <= i) s++;
  return { s, a: i - START[s - 1] + 1 };
}
export function verses(ref: Ref) {
  const out: { s: number; a: number }[] = [];
  for (let a = ref.from; a <= (ref.to ?? ref.from); a++) out.push({ s: ref.s, a });
  return out;
}
export function refLabel(ref: Ref) {
  const name = surah(ref.s).tr;
  return ref.to && ref.to !== ref.from ? `${name} ${ref.s}:${ref.from}\u2013${ref.to}` : `${name} ${ref.s}:${ref.from}`;
}

const AR_DIGITS = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
export function arabicNumber(n: number) {
  return String(n)
    .split('')
    .map((d) => AR_DIGITS[Number(d)])
    .join('');
}
// The basmala is shown above every surah except Al-Fatiha (where it is verse 1) and At-Tawba.
export const BASMALA = AR[0][0];
export function showBasmala(n: number) {
  return n !== 1 && n !== 9;
}
