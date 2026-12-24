// Rooms, styles and quiz answers. The keys must match server/lib/prompt.mjs.
export type RoomId = 'living' | 'bedroom' | 'kitchen' | 'dining' | 'bathroom' | 'office' | 'kids' | 'hallway';
export type StyleId = 'scandinavian' | 'modern' | 'boho' | 'luxury';
export type ChangeId = 'refresh' | 'restyle';
export type ToneId = 'light' | 'warm' | 'dark' | 'colour';

export const ROOMS: { id: RoomId; name: string }[] = [
  { id: 'living', name: 'Living room' },
  { id: 'bedroom', name: 'Bedroom' },
  { id: 'kitchen', name: 'Kitchen' },
  { id: 'dining', name: 'Dining room' },
  { id: 'bathroom', name: 'Bathroom' },
  { id: 'office', name: 'Home office' },
  { id: 'kids', name: 'Kids’ room' },
  { id: 'hallway', name: 'Hallway' },
];

export type Swatch = { name: string; hex: string };
export type Style = {
  id: StyleId;
  name: string;
  line: string;
  swatches: Swatch[];
  pieces: string[];
  // Colour preview: tint over the user's photo, made on the phone.
  mood: { tint: string; tintOpacity: number; light: string; lightOpacity: number };
};

export const STYLES: Style[] = [
  {
    id: 'scandinavian',
    name: 'Scandinavian',
    line: 'Pale wood, soft light, nothing extra',
    swatches: [
      { name: 'Fresh linen', hex: '#F4F1EA' },
      { name: 'Birch', hex: '#D9BE97' },
      { name: 'Fjord', hex: '#9DB2B8' },
      { name: 'Moss', hex: '#7B8C6A' },
      { name: 'Slate', hex: '#46525A' },
    ],
    pieces: ['A low sofa on tapered oak legs', 'A paper or opal glass pendant', 'Undyed linen curtains', 'A flat-weave wool rug'],
    mood: { tint: '#C9D3CF', tintOpacity: 0.42, light: '#FFF9EC', lightOpacity: 0.5 },
  },
  {
    id: 'modern',
    name: 'Modern',
    line: 'Straight lines and calm surfaces',
    swatches: [
      { name: 'Gallery', hex: '#EFEDE8' },
      { name: 'Concrete', hex: '#B7B4AD' },
      { name: 'Clay red', hex: '#C4512F' },
      { name: 'Graphite', hex: '#4A4B4D' },
      { name: 'Ink', hex: '#1E1F21' },
    ],
    pieces: ['A long low sofa in charcoal', 'One oversized artwork', 'A slim black arc or track lamp', 'Closed storage at floor level'],
    mood: { tint: '#8F9294', tintOpacity: 0.55, light: '#F3F3F1', lightOpacity: 0.3 },
  },
  {
    id: 'boho',
    name: 'Boho',
    line: 'Layered, collected, full of plants',
    swatches: [
      { name: 'Sand', hex: '#EBD9BC' },
      { name: 'Turmeric', hex: '#D9982F' },
      { name: 'Rust', hex: '#B4552D' },
      { name: 'Olive', hex: '#6F7238' },
      { name: 'Walnut', hex: '#5A3B26' },
    ],
    pieces: ['A patterned rug layered over jute', 'A rattan chair or pendant', 'Three plants at three heights', 'Cushions in rust and olive'],
    mood: { tint: '#C98842', tintOpacity: 0.46, light: '#FFE3AF', lightOpacity: 0.42 },
  },
  {
    id: 'luxury',
    name: 'Luxury',
    line: 'Velvet, marble and a glint of brass',
    swatches: [
      { name: 'Pearl', hex: '#E9E3DA' },
      { name: 'Brass', hex: '#B9924A' },
      { name: 'Peacock', hex: '#1F5560' },
      { name: 'Plum', hex: '#4B2A3F' },
      { name: 'Midnight', hex: '#17202E' },
    ],
    pieces: ['A velvet sofa in one deep colour', 'Full-length curtains hung high', 'A marble side table', 'Brass lamps in pairs'],
    mood: { tint: '#2D5560', tintOpacity: 0.5, light: '#E8C98A', lightOpacity: 0.28 },
  },
];

export const CHANGES: { id: ChangeId; name: string; line: string }[] = [
  { id: 'restyle', name: 'New furniture', line: 'Swap furniture, fabrics and lighting' },
  { id: 'refresh', name: 'Keep my furniture', line: 'Change walls, fabrics and decor only' },
];

export const TONES: { id: ToneId; name: string }[] = [
  { id: 'light', name: 'Light and airy' },
  { id: 'warm', name: 'Warm and cosy' },
  { id: 'dark', name: 'Deep and moody' },
  { id: 'colour', name: 'One bold colour' },
];

export const BUGS: { id: StyleId; name: string }[] = [
  { id: 'modern', name: 'It’s cluttered' },
  { id: 'scandinavian', name: 'It feels dark or small' },
  { id: 'boho', name: 'It has no personality' },
  { id: 'luxury', name: 'It looks unfinished' },
];

export const styleOf = (id: StyleId) => STYLES.find(s => s.id === id) ?? STYLES[0];
export const roomName = (id: RoomId) => ROOMS.find(r => r.id === id)?.name ?? 'Room';

export type Quiz = { room: RoomId; look: StyleId; bug: StyleId; tone: ToneId; change: ChangeId };

// The look they point at counts most; the other answers settle close calls.
export function matchStyle(q: Quiz): StyleId {
  const score: Record<StyleId, number> = { scandinavian: 0, modern: 0, boho: 0, luxury: 0 };
  score[q.look] += 3;
  score[q.bug] += 2;
  const byTone: Record<ToneId, StyleId[]> = { light: ['scandinavian', 'modern'], warm: ['boho', 'scandinavian'], dark: ['luxury', 'modern'], colour: ['boho', 'luxury'] };
  byTone[q.tone].forEach((s, i) => (score[s] += i === 0 ? 2 : 1));
  return (Object.keys(score) as StyleId[]).sort((a, b) => score[b] - score[a] || (a === q.look ? -1 : b === q.look ? 1 : 0))[0];
}
