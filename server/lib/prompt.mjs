// The prompt is built only from these fixed choices. The app never sends free text,
// so nobody can use this server to make other kinds of pictures.
export const ROOMS = {
  living: 'living room',
  bedroom: 'bedroom',
  kitchen: 'kitchen',
  dining: 'dining room',
  bathroom: 'bathroom',
  office: 'home office',
  kids: "child's bedroom",
  hallway: 'hallway',
};

export const STYLES = {
  scandinavian:
    'Scandinavian: pale oak wood, white and soft grey walls, simple low furniture with tapered legs, linen and wool textiles, a paper or glass pendant lamp, a few green plants, airy daylight',
  modern:
    'modern: clean straight lines, warm white walls, low furniture in charcoal and stone tones, matte black metal details, one large abstract artwork, hidden or linear lighting, very little clutter',
  boho:
    'bohemian: earthy ochre, rust and olive textiles, a layered patterned rug, rattan and carved wood furniture, woven wall hanging, many leafy plants, warm lamp light',
  luxury:
    'luxury: deep jewel tones, velvet upholstery, marble surfaces, brushed brass details, wall panelling, full-length curtains, a statement chandelier, layered warm lighting',
};

export const CHANGES = {
  refresh: 'Keep the existing large furniture where it is. Change only wall colour, textiles, lighting, decor and small pieces.',
  restyle: 'Replace the furniture, textiles, lighting and decor with pieces that fit the style, in a sensible layout for the space.',
};

export const TONES = {
  light: 'Keep the overall palette light and airy.',
  warm: 'Keep the overall palette warm and cosy.',
  dark: 'Keep the overall palette deep and moody.',
  colour: 'Include one confident accent colour.',
};

const has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
export const validChoices = c => !!c && has(ROOMS, c.room) && has(STYLES, c.style) && has(CHANGES, c.change) && (c.tone == null || has(TONES, c.tone));

export function buildPrompt(c) {
  return [
    `Redesign this ${ROOMS[c.room]} photo in this interior style: ${STYLES[c.style]}.`,
    CHANGES[c.change],
    c.tone ? TONES[c.tone] : '',
    'Keep the same camera position, perspective, room shape, windows, doors, ceiling height and fixed plumbing exactly where they are in the photo.',
    'Photorealistic interior photograph, natural light, realistic scale and shadows. No people, no text, no logos, no watermark.',
  ]
    .filter(Boolean)
    .join(' ');
}
