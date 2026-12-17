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
  line: string;
  dark: boolean;
};

export const THEMES: Theme[] = [
  { id: 'paper', name: 'Paper', premium: false, paper: '#F3ECDF', card: '#FBF7EF', ink: '#1E1B2E', soft: '#5B5568', faint: '#9C95A6', accent: '#D4472A', accentInk: '#FFF6EE', line: '#E2D7C4', dark: false },
  { id: 'midnight', name: 'Midnight ink', premium: true, paper: '#14131F', card: '#1D1B2C', ink: '#F2ECDD', soft: '#B9B2C6', faint: '#7A7489', accent: '#F0A35E', accentInk: '#1A1420', line: '#2E2B40', dark: true },
  { id: 'sage', name: 'Sage', premium: true, paper: '#E4E9DC', card: '#F1F4EA', ink: '#1F2A22', soft: '#4F5E52', faint: '#8C9A8E', accent: '#2F6B4F', accentInk: '#F1F4EA', line: '#CBD4C1', dark: false },
  { id: 'rose', name: 'Rosewater', premium: true, paper: '#F4E4E1', card: '#FBF1EF', ink: '#2B1C22', soft: '#6B5158', faint: '#A88E95', accent: '#A23B5A', accentInk: '#FFF3F5', line: '#E6CFCB', dark: false },
];

export const FONTS = {
  display: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_400Regular_Italic',
  displayBold: 'Fraunces_800ExtraBold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  bold: 'Inter_700Bold',
};
