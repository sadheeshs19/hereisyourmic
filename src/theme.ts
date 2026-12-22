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
  { id: 'blush', name: 'Pomegranate', premium: false, paper: '#F5EFE7', card: '#FFFCF7', ink: '#231A17', soft: '#5E524C', faint: '#9C9088', accent: '#A8323F', accentInk: '#FFF7F3', leaf: '#4E7A5A', blood: '#C0392F', line: '#E7DDD2', dark: false },
  { id: 'sage', name: 'Sage', premium: true, paper: '#ECEDE4', card: '#F8F8F2', ink: '#1C2219', soft: '#4D5646', faint: '#8B9383', accent: '#45633A', accentInk: '#F8F8F2', leaf: '#45633A', blood: '#A8453E', line: '#D7DACB', dark: false },
  { id: 'plum', name: 'Fig', premium: true, paper: '#F0E9E7', card: '#FBF7F5', ink: '#28191F', soft: '#5C4951', faint: '#9C8990', accent: '#6E2C4B', accentInk: '#FBF5F7', leaf: '#5B7A57', blood: '#A93A46', line: '#E0D3D0', dark: false },
  { id: 'night', name: 'Night', premium: true, paper: '#151211', card: '#1F1B19', ink: '#F2EAE2', soft: '#C1B5AB', faint: '#7E736A', accent: '#E07A6A', accentInk: '#1F120F', leaf: '#93B58A', blood: '#E8685C', line: '#302A26', dark: true },
];

export const FONTS = {
  display: 'InstrumentSerif_400Regular',
  displayItalic: 'InstrumentSerif_400Regular_Italic',
  displayBold: 'InstrumentSerif_400Regular',
  body: 'InstrumentSans_400Regular',
  medium: 'InstrumentSans_500Medium',
  bold: 'InstrumentSans_600SemiBold',
};
