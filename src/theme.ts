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
  gold: string;
  line: string;
  wash: string;
  dark: boolean;
};

export const THEMES: Theme[] = [
  { id: 'pearl', name: 'Pearl', premium: false, paper: '#F7F1EC', card: '#FDFAF7', ink: '#2B2030', soft: '#685B68', faint: '#A3949F', accent: '#8C3F66', accentInk: '#FFF7FA', gold: '#B98A4E', line: '#E8DCD4', wash: '#F1E3E3', dark: false },
  { id: 'night', name: 'Night', premium: true, paper: '#16131D', card: '#201C29', ink: '#F3ECE6', soft: '#BDB2BE', faint: '#7E7484', accent: '#E3A6C0', accentInk: '#1F1420', gold: '#D7B278', line: '#2F2A39', wash: '#2A2232', dark: true },
  { id: 'sage', name: 'Sage', premium: true, paper: '#E9EDE4', card: '#F5F7F1', ink: '#1F2A24', soft: '#506055', faint: '#8E9C92', accent: '#3E6E58', accentInk: '#F2F6EF', gold: '#A98A4F', line: '#D2DACB', wash: '#DCE6D9', dark: false },
  { id: 'rose', name: 'Rose', premium: true, paper: '#F6E7E6', card: '#FCF4F3', ink: '#2E1C22', soft: '#6E525A', faint: '#AA8D95', accent: '#B04A64', accentInk: '#FFF4F6', gold: '#B4834E', line: '#EBD3D0', wash: '#F0DADA', dark: false },
];

export const FONTS = {
  display: 'CormorantGaramond_600SemiBold',
  displayItalic: 'CormorantGaramond_500Medium_Italic',
  body: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  bold: 'DMSans_700Bold',
  arabic: 'AmiriQuran_400Regular',
};
