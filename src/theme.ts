export type Theme = {
  id: string;
  name: string;
  premium: boolean;
  paper: string; // page
  card: string;
  ink: string;
  soft: string;
  faint: string; // smallest text, still at least 4.5:1 on paper
  accent: string;
  accentInk: string;
  leaf: string; // ticks and "tended" states
  blood: string; // period days
  line: string;
  hero: string; // the garden bed behind the bloom
  petalQuiet: string; // a day with nothing logged. Always pretty, never grey.
  petalTended: string; // a day with a check-in or something ticked
  petalPeriod: string;
  pollen: string;
  dark: boolean;
};

// Ids are saved on people's phones since 1.0, so they stay the same even though the looks changed.
export const THEMES: Theme[] = [
  { id: 'blush', name: 'Peach', premium: false, paper: '#FFEEE4', card: '#FFFAF6', ink: '#3B1224', soft: '#6F4353', faint: '#8A5F6C', accent: '#BE2D59', accentInk: '#FFF6F1', leaf: '#3F7350', blood: '#B3203F', line: '#F5D3C3', hero: '#FFC0A0', petalQuiet: '#FFE4D8', petalTended: '#FF8364', petalPeriod: '#C42B54', pollen: '#FFD874', dark: false },
  { id: 'sage', name: 'Orchard', premium: true, paper: '#EEF1E2', card: '#FAFBF3', ink: '#1F2A17', soft: '#4C5A41', faint: '#5F6C54', accent: '#3F6B35', accentInk: '#F7FAEF', leaf: '#3F6B35', blood: '#B0353F', line: '#D6DDC2', hero: '#C9DBA6', petalQuiet: '#F3F6E4', petalTended: '#F2A48C', petalPeriod: '#BE3F50', pollen: '#FFE08A', dark: false },
  { id: 'plum', name: 'Fig', premium: true, paper: '#F6E8EE', card: '#FFF9FB', ink: '#2E1026', soft: '#654458', faint: '#7C5C6B', accent: '#7A2458', accentInk: '#FFF5FA', leaf: '#4B7048', blood: '#AE2744', line: '#E9CFDB', hero: '#E9B7CD', petalQuiet: '#FAE6EE', petalTended: '#B9558C', petalPeriod: '#8E1F45', pollen: '#FFD58A', dark: false },
  { id: 'night', name: 'Night', premium: true, paper: '#1E0F18', card: '#2C1824', ink: '#FFEDE4', soft: '#D9B9B8', faint: '#AE8A92', accent: '#FF9B7D', accentInk: '#2A0E1A', leaf: '#9CC79A', blood: '#FF7488', line: '#472A39', hero: '#4A1F35', petalQuiet: '#7A4257', petalTended: '#FF9B7D', petalPeriod: '#EF4E6E', pollen: '#FFD874', dark: true },
];

export const FONTS = {
  display: 'YoungSerif_400Regular',
  body: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  bold: 'Figtree_700Bold',
};
