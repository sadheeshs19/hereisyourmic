// A pad on a coloured desk, written in two inks: "mine" and "theirs".
// The widget has its own copy of these colours in targets/widget/Look.swift.
export type Theme = { id: string; name: string; premium: boolean; dark: boolean; desk: string; text: string; dim: string; accent: string; onAccent: string; paper: string; ink: string; rule: string; mine: string; theirs: string };
export const THEMES: Theme[] = [
  { id: 'rose', name: 'Rose', premium: false, dark: false, desk: '#F6CCD6', text: '#45102B', dim: '#783C57', accent: '#A3174F', onAccent: '#FFFFFF', paper: '#FFFFFF', ink: '#45102B', rule: '#F6DCE3', mine: '#A3174F', theirs: '#0F5E73' },
  { id: 'fig', name: 'Fig at night', premium: true, dark: true, desk: '#2A1430', text: '#FBE6F0', dim: '#D0AFC8', accent: '#F07BA9', onAccent: '#2A1430', paper: '#3D2246', ink: '#FBE6F0', rule: '#553360', mine: '#FF9CC0', theirs: '#8ED9E6' },
  { id: 'hydrangea', name: 'Hydrangea', premium: true, dark: false, desk: '#CCD6F7', text: '#1E2154', dim: '#474B82', accent: '#4A3FB0', onAccent: '#FFFFFF', paper: '#FFFFFF', ink: '#1E2154', rule: '#DDE3F9', mine: '#4A3FB0', theirs: '#B0326B' },
  { id: 'marmalade', name: 'Marmalade', premium: true, dark: false, desk: '#FFCF94', text: '#4A2205', dim: '#74431A', accent: '#A83A08', onAccent: '#FFFFFF', paper: '#FFFFFF', ink: '#4A2205', rule: '#FBE4C9', mine: '#B5400C', theirs: '#1D5F4E' },
  { id: 'pistachio', name: 'Pistachio', premium: true, dark: false, desk: '#D3E4B8', text: '#1F3215', dim: '#45593A', accent: '#3A671C', onAccent: '#FFFFFF', paper: '#FFFFFF', ink: '#1F3215', rule: '#E2EDD1', mine: '#3A671C', theirs: '#8A2C6B' },
];
export const themeOf = (id: string) => THEMES.find((t) => t.id === id) ?? THEMES[0];

export const FONTS = [
  { id: 'hand', name: 'Handwritten', premium: false, family: 'Gaegu_700Bold', size: 24 },
  { id: 'fountain', name: 'Fountain pen', premium: true, family: 'Kalam_400Regular', size: 20 },
  { id: 'typed', name: 'Typewriter', premium: true, family: 'CutiveMono_400Regular', size: 18 },
  { id: 'neat', name: 'Neat', premium: true, family: 'Gabarito_500Medium', size: 20 },
];
export const fontOf = (id: string) => FONTS.find((f) => f.id === id) ?? FONTS[0];
export const PAPERS = [
  { id: 'ruled', name: 'Ruled', premium: false },
  { id: 'plain', name: 'Plain', premium: true },
  { id: 'grid', name: 'Grid', premium: true },
  { id: 'dots', name: 'Dots', premium: true },
];
export const LOCKS = [
  { id: 'note', name: 'Latest note', premium: false },
  { id: 'days', name: 'Days together', premium: true },
  { id: 'game', name: 'Whose turn', premium: true },
];
/** Game boards: which pieces are drawn, and in what colours. */
export const BOARDS = [
  { id: 'ink', name: 'Ink', premium: false, x: '✕', o: '◯' },
  { id: 'picnic', name: 'Picnic', premium: true, x: '🍓', o: '🍋' },
  { id: 'garden', name: 'Garden', premium: true, x: '🌷', o: '🐝' },
  { id: 'night', name: 'Night sky', premium: true, x: '🌙', o: '⭐️' },
];
export const boardOf = (id: string) => BOARDS.find((b) => b.id === id) ?? BOARDS[0];
export const UI = { body: 'Gabarito_400Regular', semi: 'Gabarito_600SemiBold', bold: 'Gabarito_800ExtraBold' };
export const ROW = 36;
