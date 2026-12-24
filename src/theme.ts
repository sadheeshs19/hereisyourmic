import type { PrayerId } from './lib/times';

export type Theme = {
  id: string;
  dark: boolean;
  page: string;
  panel: string;
  ink: string;
  soft: string;
  line: string;
  accent: string;
  onAccent: string;
  sky: [string, string, string];
  sun: string;
};

// The free theme: colours follow the real sky over the chosen place.
const day = { dark: false, page: '#F1F5FA', panel: '#FFFFFF', ink: '#14213D', soft: '#54617C', line: '#D9E1EC', accent: '#1F5C99', onAccent: '#FFFFFF', sun: '#FFE9A8' };
const night = { dark: true, page: '#10183A', panel: '#1B2550', ink: '#EEF2FF', soft: '#AAB5DA', line: '#2B3768', accent: '#F2B880', onAccent: '#2A1836', sun: '#FFD9A0' };
const SKY: Record<PrayerId, Omit<Theme, 'id'>> = {
  fajr: { ...night, sky: ['#1A2456', '#5A5F9E', '#E9A98F'] },
  sunrise: { ...day, sky: ['#33689C', '#7FAED0', '#F3D7AE'] },
  dhuhr: { ...day, sky: ['#1F639F', '#4F97CB', '#B9DDF0'] },
  asr: { ...day, sky: ['#2C5F92', '#6C9CC4', '#E9D3B4'] },
  maghrib: { ...night, sky: ['#33265E', '#A3476F', '#F2A06A'] },
  isha: { ...night, sky: ['#090F2B', '#141D4A', '#2F3C7C'] },
};

export const THEMES: { id: string; name: string; premium: boolean; theme?: Omit<Theme, 'id'> }[] = [
  { id: 'sky', name: 'Sky', premium: false },
  { id: 'tilework', name: 'Tilework', premium: true, theme: { dark: false, page: '#E9F4F3', panel: '#FAFEFD', ink: '#0F3038', soft: '#48686E', line: '#C9E0DE', accent: '#0C6473', onAccent: '#FFFFFF', sky: ['#0A4660', '#1A828C', '#9AD6CC'], sun: '#FFE7A3' } },
  { id: 'pomegranate', name: 'Pomegranate', premium: true, theme: { dark: false, page: '#FAEFEE', panel: '#FFFBFA', ink: '#3A1420', soft: '#77505B', line: '#EDD5D3', accent: '#9C2140', onAccent: '#FFFFFF', sky: ['#4F0F2C', '#A9344B', '#F0A890'], sun: '#FFDDB0' } },
  { id: 'cedar', name: 'Cedar', premium: true, theme: { dark: false, page: '#EFF2E8', panel: '#FCFDF8', ink: '#1F2E1C', soft: '#56654F', line: '#D6DEC9', accent: '#41602C', onAccent: '#FFFFFF', sky: ['#213A27', '#587944', '#D6D59E'], sun: '#FFF0B5' } },
  { id: 'midnight', name: 'Midnight', premium: true, theme: { dark: true, page: '#000000', panel: '#141720', ink: '#ECEFF8', soft: '#A0A8BF', line: '#262B3A', accent: '#A9BCF5', onAccent: '#0B1230', sky: ['#000000', '#0B1130', '#26356F'], sun: '#E8EDFF' } },
];

export function themeFor(id: string, period: PrayerId, isPremium: boolean): Theme {
  const t = THEMES.find((x) => x.id === id);
  if (t?.theme && isPremium) return { id: t.id, ...t.theme };
  return { id: 'sky', ...SKY[period] };
}

export const FONT = {
  display: 'ReemKufi_500Medium',
  displayBold: 'ReemKufi_600SemiBold',
  body: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  bold: 'Figtree_700Bold',
  quran: 'AmiriQuran_400Regular',
};
