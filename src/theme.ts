export type Part = 'morning' | 'day' | 'evening' | 'night';
type Sky = Record<Part, [string, string, string]>;

export type Theme = {
  id: string;
  name: string;
  premium: boolean;
  paper: string;
  card: string;
  ink: string;
  soft: string;
  faint: string; // still 4.5:1 on paper, so it is safe for small text
  accent: string;
  accentInk: string;
  gold: string; // decoration only: moons, rules, borders
  goldInk: string; // gold that is dark (or light) enough to read as text
  line: string;
  wash: string;
  dark: boolean;
  sky: Sky;
};

// The sky behind the arch on Today. It follows the clock, not the theme setting.
const PLUM_SKY: Sky = {
  morning: ['#4B1C44', '#843F63', '#CF8F78'],
  day: ['#54214C', '#74345F', '#A5627C'],
  evening: ['#351231', '#5E2450', '#A24E62'],
  night: ['#210C20', '#36132F', '#54214C'],
};
const SAGE_SKY: Sky = {
  morning: ['#1F3D33', '#4A7561', '#C2B07F'],
  day: ['#234438', '#3F6B58', '#7E9F85'],
  evening: ['#172E28', '#2F5547', '#8A7F56'],
  night: ['#0F201C', '#1A342C', '#2F5547'],
};
const ROSE_SKY: Sky = {
  morning: ['#5E1F36', '#A1485F', '#E0A48F'],
  day: ['#6B263E', '#94435B', '#C47C85'],
  evening: ['#451528', '#7A2D47', '#BC5F62'],
  night: ['#2B0D1A', '#451528', '#6B263E'],
};

// "pearl" is the id saved on phones that already run 1.0, so it stays as the default's id.
export const THEMES: Theme[] = [
  { id: 'pearl', name: 'Plum', premium: false, paper: '#FBF6EE', card: '#FFFDF9', ink: '#2C1529', soft: '#5F475B', faint: '#756071', accent: '#64274F', accentInk: '#FDF6EA', gold: '#C9A25E', goldInk: '#86601C', line: '#E8DCCB', wash: '#F4E9E2', dark: false, sky: PLUM_SKY },
  { id: 'night', name: 'Night', premium: true, paper: '#1D0C1B', card: '#2A1428', ink: '#F8EFE2', soft: '#D0BCC8', faint: '#A792A1', accent: '#E3BE80', accentInk: '#2C1529', gold: '#D9B373', goldInk: '#E3BE80', line: '#40243C', wash: '#351B32', dark: true, sky: PLUM_SKY },
  { id: 'sage', name: 'Olive', premium: true, paper: '#F3F2E6', card: '#FCFBF4', ink: '#1D2B24', soft: '#47594E', faint: '#5A6958', accent: '#2F5C49', accentInk: '#F6F5EA', gold: '#B99B53', goldInk: '#755A17', line: '#D9DAC5', wash: '#E6E9D8', dark: false, sky: SAGE_SKY },
  { id: 'rose', name: 'Damask', premium: true, paper: '#FBF0EC', card: '#FFFAF8', ink: '#341520', soft: '#684650', faint: '#7C5A63', accent: '#933650', accentInk: '#FFF5F2', gold: '#C99A62', goldInk: '#885A1D', line: '#EED8D1', wash: '#F6E2DD', dark: false, sky: ROSE_SKY },
];

// Titles are carved (Marcellus), verses are bookish (EB Garamond), controls are quiet (Figtree).
export const FONTS = {
  display: 'Marcellus_400Regular',
  verse: 'EBGaramond_400Regular',
  verseItalic: 'EBGaramond_400Regular_Italic',
  body: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  bold: 'Figtree_600SemiBold',
  arabic: 'AmiriQuran_400Regular',
};

// On the sky, text is always this cream, in every theme.
export const CREAM = '#FDF6EA';
export const SKY_GOLD = '#EBCB92';

export function partOfDay(d = new Date()): Part {
  const h = d.getHours();
  if (h >= 4 && h < 11) return 'morning';
  if (h >= 11 && h < 17) return 'day';
  if (h >= 17 && h < 21) return 'evening';
  return 'night';
}
