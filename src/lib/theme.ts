// Sundew 1.1 "Soft dawn": lilac sky, rose haze, apricot light, dew green, plum ink.
// Text colours (text, dim, faint, dew, plum) all pass 4.5:1 on bg and surface.
export const C = {
  bg: '#FFF9F6',
  surface: '#FFFFFF',
  surface2: '#F7EDEF',
  line: '#ECDDE3',
  text: '#3A2742',
  dim: '#6E5A76',
  faint: '#7E6A86',
  dew: '#29705F',
  dewSoft: '#DDF0EC',
  sun: '#F2A65A',
  sunSoft: '#FFE9D6',
  blush: '#E58F8A',
  blushSoft: '#FBE3E1',
  lilac: '#DCD3EC',
  lilacSoft: '#F3EEF9',
  plum: '#6A3A66',
  white: '#FFFFFF',
};

export const F = {
  serif: 'Rosarivo_400Regular',
  serifItalic: 'Rosarivo_400Regular_Italic',
  body: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  semi: 'Figtree_600SemiBold',
};

export const shadow = {
  shadowColor: '#6A3A66',
  shadowOpacity: 0.07,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 2,
};

// Skies: the home scene and Dew's tint. Dawn is free, the rest come with Plus.
export type SkyId = 'dawn' | 'lavender' | 'rose' | 'moon';
export type SkyTheme = {
  id: SkyId;
  name: string;
  free?: boolean;
  sky: [string, string, string, string]; // top to horizon
  hills: [string, string];
  sun: string;
  ink: string;
  inkDim: string;
  drop: [string, string, string]; // Dew's body, top to bottom
  glow: string;
};

export const SKIES: SkyTheme[] = [
  { id: 'dawn', name: 'Soft dawn', free: true, sky: ['#DCD3EC', '#F0D3DE', '#FFDFCF', '#FFF0E4'], hills: ['#F3C9C4', '#F9DCD0'], sun: '#FFC48F', ink: '#3A2742', inkDim: '#5C4766', drop: ['#EEF9F6', '#A6DDD4', '#7FC7C4'], glow: '#FFC9A3' },
  { id: 'lavender', name: 'Lavender hour', sky: ['#C9C6EC', '#DCD0F0', '#EFDDF0', '#F9EDF5'], hills: ['#C6B4E0', '#DDCFEC'], sun: '#FFE3C2', ink: '#33264A', inkDim: '#544469', drop: ['#F5F1FF', '#C6B9F0', '#A394DC'], glow: '#F8C6DA' },
  { id: 'rose', name: 'Rose garden', sky: ['#F6CBD3', '#FBD5D6', '#FFE2D8', '#FFF1E8'], hills: ['#EFA9AE', '#F8CBC6'], sun: '#FFD9A8', ink: '#4A2338', inkDim: '#6B3F55', drop: ['#FFF3F1', '#F7BFC4', '#E99BA8'], glow: '#FFD8A6' },
  { id: 'moon', name: 'Moonlit', sky: ['#2C2450', '#4B3B75', '#85618F', '#D9A5A6'], hills: ['#6A4C7C', '#A97991'], sun: '#FFF3DC', ink: '#FFFFFF', inkDim: '#EFE4F4', drop: ['#F2F6FF', '#B4C8EE', '#8FA3D8'], glow: '#F3C3D8' },
];

export function skyById(id: string | undefined, isPro: boolean): SkyTheme {
  const s = SKIES.find(x => x.id === id);
  return s && (s.free || isPro) ? s : SKIES[0];
}
