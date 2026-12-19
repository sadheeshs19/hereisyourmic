// The looks a woman can try. Each has the words the AI gets and the words to show a stylist.
export type Group = 'cuts' | 'bangs' | 'colour' | 'texture';

export type Style = {
  id: string;
  group: Group;
  name: string;
  blurb: string;
  prompt: string; // what the hair should become
  ask: string; // what to ask the stylist for
  swatch: [string, string];
};

export const GROUPS: { id: Group; label: string }[] = [
  { id: 'cuts', label: 'Cuts' },
  { id: 'bangs', label: 'Bangs' },
  { id: 'colour', label: 'Colour' },
  { id: 'texture', label: 'Waves & styling' },
];

const cut = '#E9D6CC';
const cut2 = '#D9B9AB';

export const STYLES: Style[] = [
  // Cuts
  { id: 'pixie', group: 'cuts', name: 'Pixie cut', blurb: 'Short, soft and easy', prompt: 'a soft feminine pixie cut, short around the ears and nape with longer textured pieces on top', ask: 'A soft pixie: short at the nape and around the ears, longer piecey texture on top, side-swept fringe.', swatch: [cut, cut2] },
  { id: 'bixie', group: 'cuts', name: 'Bixie', blurb: 'Between a bob and a pixie', prompt: 'a bixie haircut, a shaggy cross between a pixie and a short bob, ear length with soft texture', ask: 'A bixie: ear-length, shaggy layers, longer than a pixie, shorter than a bob, textured ends.', swatch: [cut, cut2] },
  { id: 'french-bob', group: 'cuts', name: 'French bob', blurb: 'Jaw length with attitude', prompt: 'a chic French bob cut at the jawline with a slightly undone texture', ask: 'A French bob at the jawline (or just above), blunt but soft, worn a little undone.', swatch: [cut, cut2] },
  { id: 'bob', group: 'cuts', name: 'Classic bob', blurb: 'Clean, chin length', prompt: 'a sleek classic chin-length bob with a clean blunt line', ask: 'A classic bob at the chin with a blunt, even line all round.', swatch: [cut, cut2] },
  { id: 'lob', group: 'cuts', name: 'Lob', blurb: 'Long bob, just above the shoulders', prompt: 'a long bob (lob) that falls just above the shoulders with soft movement', ask: 'A lob that sits just above the shoulders, slightly longer at the front, soft movement at the ends.', swatch: [cut, cut2] },
  { id: 'butterfly', group: 'cuts', name: 'Butterfly cut', blurb: 'Bouncy face-framing layers', prompt: 'a voluminous butterfly haircut with short face-framing layers and long bouncy layers, blow-dried', ask: 'A butterfly cut: short face-framing layers from the cheekbones, long layers underneath, keep my length.', swatch: [cut, cut2] },
  { id: 'wolf', group: 'cuts', name: 'Wolf cut', blurb: 'Shaggy and choppy', prompt: 'a feminine wolf cut with choppy shaggy layers, volume at the crown and wispy ends', ask: 'A wolf cut: choppy layers with volume at the crown, wispy ends, curtain-style fringe.', swatch: [cut, cut2] },
  { id: 'shag', group: 'cuts', name: 'Shag', blurb: 'Seventies layers', prompt: 'a modern shag haircut with lots of feathered layers and texture', ask: 'A modern shag: lots of feathered layers through the top and sides, textured ends.', swatch: [cut, cut2] },
  { id: 'long-layers', group: 'cuts', name: 'Long layers', blurb: 'Keep the length, add movement', prompt: 'long hair with long soft layers, past the shoulders, with movement', ask: 'Long layers: keep my length, add soft layers from the chin down for movement.', swatch: [cut, cut2] },
  { id: 'face-frame', group: 'cuts', name: 'Face-framing layers', blurb: 'Pieces that frame your face', prompt: 'long hair with face-framing layers starting at the cheekbones', ask: 'Face-framing layers starting at the cheekbones, blended into my length.', swatch: [cut, cut2] },
  { id: 'blunt-long', group: 'cuts', name: 'Blunt long cut', blurb: 'One length, glossy', prompt: 'long one-length hair with a sharp blunt line, sleek and glossy', ask: 'One length, a sharp blunt line, no layers, finished sleek.', swatch: [cut, cut2] },
  { id: 'hime', group: 'cuts', name: 'Hime cut', blurb: 'Cheek-length side pieces', prompt: 'a hime cut, long straight hair with blunt cheek-length side sections and blunt bangs', ask: 'A hime cut: blunt cheek-length side panels, blunt bangs, long straight length at the back.', swatch: [cut, cut2] },

  // Bangs
  { id: 'curtain', group: 'bangs', name: 'Curtain bangs', blurb: 'Parted in the middle', prompt: 'add soft curtain bangs parted in the middle, longest at the cheekbones, blending into the rest of the hair', ask: 'Curtain bangs parted in the middle, shortest at the brows, longest at the cheekbones, blended in.', swatch: ['#EFD9CF', '#D8B3A5'] },
  { id: 'wispy', group: 'bangs', name: 'Wispy bangs', blurb: 'Light and see-through', prompt: 'add light wispy see-through bangs at eyebrow length', ask: 'Wispy, see-through bangs at eyebrow length, thinned out so they stay light.', swatch: ['#EFD9CF', '#D8B3A5'] },
  { id: 'blunt-bangs', group: 'bangs', name: 'Blunt bangs', blurb: 'Bold and straight across', prompt: 'add full blunt bangs cut straight across at the eyebrows', ask: 'Full blunt bangs straight across, sitting just at the brows.', swatch: ['#EFD9CF', '#D8B3A5'] },
  { id: 'side-bangs', group: 'bangs', name: 'Side-swept bangs', blurb: 'Soft sweep to one side', prompt: 'add long side-swept bangs that sweep to one side', ask: 'Long side-swept bangs, cut on an angle so they sweep to one side.', swatch: ['#EFD9CF', '#D8B3A5'] },
  { id: 'bottleneck', group: 'bangs', name: 'Bottleneck bangs', blurb: 'Short centre, longer sides', prompt: 'add bottleneck bangs, short and narrow in the centre then curving longer around the eyes', ask: 'Bottleneck bangs: short and narrow in the middle, curving longer around the eyes.', swatch: ['#EFD9CF', '#D8B3A5'] },

  // Colour
  { id: 'honey-blonde', group: 'colour', name: 'Honey blonde', blurb: 'Warm golden blonde', prompt: 'warm honey blonde hair colour', ask: 'Warm honey blonde, golden tones, soft root.', swatch: ['#E6BE7E', '#B98A45'] },
  { id: 'platinum', group: 'colour', name: 'Platinum', blurb: 'Icy, almost white', prompt: 'icy platinum blonde hair colour', ask: 'Icy platinum blonde, toned to remove yellow.', swatch: ['#F3EFE6', '#CFC8BA'] },
  { id: 'copper', group: 'colour', name: 'Copper', blurb: 'Bright, warm red-orange', prompt: 'rich copper hair colour', ask: 'Rich copper, warm and bright.', swatch: ['#D9814A', '#A4502A'] },
  { id: 'auburn', group: 'colour', name: 'Auburn', blurb: 'Deep red-brown', prompt: 'deep auburn hair colour', ask: 'Deep auburn, a red-brown base.', swatch: ['#9A4630', '#62281C'] },
  { id: 'chocolate', group: 'colour', name: 'Chocolate brown', blurb: 'Glossy mid brown', prompt: 'glossy chocolate brown hair colour', ask: 'Glossy chocolate brown, a neutral to warm mid brown.', swatch: ['#6E4632', '#43291D'] },
  { id: 'espresso', group: 'colour', name: 'Espresso', blurb: 'Rich deep brown-black', prompt: 'rich espresso dark brown hair colour', ask: 'Espresso brown, a deep brown that reads almost black.', swatch: ['#3D2A22', '#1E1512'] },
  { id: 'jet-black', group: 'colour', name: 'Jet black', blurb: 'Glossy blue-black', prompt: 'glossy jet black hair colour', ask: 'Glossy jet black.', swatch: ['#2A2A30', '#0D0D10'] },
  { id: 'balayage', group: 'colour', name: 'Balayage', blurb: 'Hand-painted lighter ends', prompt: 'a natural caramel balayage, darker at the roots melting to lighter caramel ends', ask: 'Caramel balayage: keep my roots, hand-painted lighter pieces through the mid-lengths and ends.', swatch: ['#C99A63', '#5C3D2A'] },
  { id: 'babylights', group: 'colour', name: 'Babylights', blurb: 'Fine, soft highlights', prompt: 'fine subtle babylights, soft natural highlights through the hair', ask: 'Fine babylights all over, subtle and soft, blended at the root.', swatch: ['#D9B98A', '#8A6448'] },
  { id: 'money-piece', group: 'colour', name: 'Money piece', blurb: 'Bright pieces at the front', prompt: 'a bright blonde money piece, lighter face-framing strands at the front', ask: 'A money piece: two bright blonde face-framing sections at the front.', swatch: ['#EBD3A2', '#6B4A35'] },
  { id: 'mushroom', group: 'colour', name: 'Mushroom brown', blurb: 'Cool ashy brown', prompt: 'cool ashy mushroom brown hair colour', ask: 'Mushroom brown: a cool, ashy light brown with no warmth.', swatch: ['#A08E80', '#6D5E54'] },
  { id: 'rose-gold', group: 'colour', name: 'Rose gold', blurb: 'Soft pink blonde', prompt: 'soft rose gold pink blonde hair colour', ask: 'Rose gold: a soft pink over a light blonde base.', swatch: ['#E7B3A6', '#C47E73'] },

  // Waves & styling
  { id: 'beach-waves', group: 'texture', name: 'Beach waves', blurb: 'Loose, undone waves', prompt: 'styled in loose undone beach waves', ask: 'Loose beach waves with a large curling iron, ends left straight, brushed out.', swatch: ['#EADFD6', '#CDBBAE'] },
  { id: 'curls', group: 'texture', name: 'Soft curls', blurb: 'Defined bouncy curls', prompt: 'styled in soft defined bouncy curls', ask: 'Soft defined curls, set and brushed lightly.', swatch: ['#EADFD6', '#CDBBAE'] },
  { id: 'blowout', group: 'texture', name: 'Bouncy blowout', blurb: 'Big, glossy volume', prompt: 'styled in a voluminous bouncy salon blowout with curled-under ends', ask: 'A bouncy round-brush blowout, volume at the root, ends curled under.', swatch: ['#EADFD6', '#CDBBAE'] },
  { id: 'sleek', group: 'texture', name: 'Sleek straight', blurb: 'Glass-smooth', prompt: 'styled sleek, straight and glossy', ask: 'Sleek and straight, smoothed and finished with shine.', swatch: ['#EADFD6', '#CDBBAE'] },
  { id: 'bun', group: 'texture', name: 'Sleek bun', blurb: 'Polished up-do', prompt: 'styled in a polished sleek low bun', ask: 'A sleek low bun, polished, centre or side part.', swatch: ['#EADFD6', '#CDBBAE'] },
  { id: 'ponytail', group: 'texture', name: 'High ponytail', blurb: 'Lifted and long', prompt: 'styled in a sleek high ponytail', ask: 'A sleek high ponytail with a wrapped base.', swatch: ['#EADFD6', '#CDBBAE'] },
];

export function styleById(id?: string | null) {
  return STYLES.find(s => s.id === id);
}

// Turns a pick (a cut, bang or styling look, plus an optional colour) into a title, an AI prompt and stylist notes.
export function describe(shapeId?: string | null, colourId?: string | null) {
  const shape = styleById(shapeId);
  const colour = styleById(colourId);
  const title = [shape?.name, colour?.name].filter(Boolean).join(' · ') || 'New look';
  const change = [shape?.prompt, colour ? `with ${colour.prompt}` : null].filter(Boolean).join(', ');
  const prompt =
    `Edit this photo so the woman's hair becomes ${change}. ` +
    'Change only the hair. Keep the same person: identical face, features, skin, makeup, expression, head angle, clothing, background, lighting and framing. ' +
    'Make it look like a real photo taken right after a salon visit, with a natural hairline and realistic strands.';
  const ask = [shape?.ask, colour?.ask].filter(Boolean);
  return { title, prompt, ask };
}
