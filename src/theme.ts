export type Theme = {
  id: string;
  name: string;
  premium: boolean;
  paper: string;
  card: string;
  ink: string;
  soft: string;
  faint: string;
  accent: string;
  accentInk: string;
  leaf: string; // ticks and "done" states
  blood: string; // period days
  line: string;
  dark: boolean;
};

export const THEMES: Theme[] = [
  { id: 'blush', name: 'Blush', premium: false, paper: '#F7EEE9', card: '#FFF9F6', ink: '#2B1D25', soft: '#6B5560', faint: '#A8939D', accent: '#A8476E', accentInk: '#FFF5F8', leaf: '#5E8A6B', blood: '#C2415B', line: '#EADBD4', dark: false },
  { id: 'sage', name: 'Sage', premium: true, paper: '#E8EDE3', card: '#F4F7F0', ink: '#1F2B23', soft: '#4F5F53', faint: '#8E9C90', accent: '#3E6E55', accentInk: '#F4F7F0', leaf: '#3E6E55', blood: '#B9475C', line: '#D0D9C8', dark: false },
  { id: 'plum', name: 'Plum', premium: true, paper: '#EFE8F1', card: '#FAF6FB', ink: '#271D2C', soft: '#5E5066', faint: '#9C8FA4', accent: '#6E3F86', accentInk: '#FAF6FB', leaf: '#5C8A72', blood: '#B8435E', line: '#DED3E3', dark: false },
  { id: 'night', name: 'Night', premium: true, paper: '#17131A', card: '#211B25', ink: '#F4EBEF', soft: '#C2B4BC', faint: '#7F7179', accent: '#E58FAF', accentInk: '#22141B', leaf: '#86B996', blood: '#E8718A', line: '#33293A', dark: true },
];

export const FONTS = {
  display: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_400Regular_Italic',
  displayBold: 'Fraunces_800ExtraBold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  bold: 'Inter_700Bold',
};
