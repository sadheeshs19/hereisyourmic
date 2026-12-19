// Socialising checklist. Each item aims for 3 calm, happy meetings.
export type SocialItem = { id: string; label: string };
export type SocialGroup = { id: string; title: string; hint: string; items: SocialItem[] };

const g = (id: string, title: string, hint: string, labels: string[]): SocialGroup => ({
  id,
  title,
  hint,
  items: labels.map((label, i) => ({ id: `${id}-${i}`, label })),
});

export const SOCIAL: SocialGroup[] = [
  g('people', 'People', 'Let them choose to say hello. Treats come from you, not the stranger.', [
    'A man with a beard',
    'Someone in a hat',
    'Someone in sunglasses',
    'A person in a hood or raincoat',
    'A calm child, with an adult close by',
    'A toddler, from a distance',
    'An older person with a walking stick',
    'Someone in a uniform',
    'A delivery at the door',
    'Someone jogging past',
    'Someone on a bike',
    'A group of people talking',
  ]),
  g('sounds', 'Sounds', 'Start very quiet. Treat while the sound plays, stop treats when it stops.', [
    'Doorbell',
    'Vacuum cleaner',
    'Hair dryer',
    'Thunder (a recording, quiet)',
    'Fireworks (a recording, quiet)',
    'Traffic',
    'Washing machine',
    'A baby crying (a recording)',
    'Pots and pans',
    'A phone ringing',
  ]),
  g('surfaces', 'Surfaces', 'Put treats on the new surface and let them step on in their own time.', [
    'Grass',
    'Wet grass',
    'Gravel',
    'Shiny tiles',
    'A metal grate',
    'A wooden deck or bridge',
    'Sand',
    'A wobbly cushion',
  ]),
  g('places', 'Places', 'Short visits. Leave while they are still happy.', [
    'A car ride',
    'The vet, just for treats',
    'A pet shop',
    'A café patio',
    'A quiet park',
    'A busy street, from a distance',
    'A lift',
    'Stairs',
    'A friend’s home',
    'Outside a school, from a distance',
  ]),
  g('handling', 'Handling', 'One second of touch, then a treat. Build up slowly.', [
    'Paws held',
    'Ears looked in',
    'Mouth and teeth checked',
    'A nail trimmed',
    'Brushing',
    'A bath',
    'Collar gently held',
    'Lifted and carried',
  ]),
  g('animals', 'Animals', 'Only calm, healthy, vaccinated dogs up close. Everything else from a distance.', [
    'A calm adult dog',
    'A puppy of a similar size',
    'A cat, from a distance',
    'Birds',
    'Horses or farm animals, from a distance',
    'Small pets',
  ]),
  g('objects', 'Objects', 'Let them sniff the object still, before it moves.', [
    'An umbrella opening',
    'A pram or wheelchair',
    'A skateboard',
    'Rubbish bags',
    'Balloons',
    'A ladder',
    'A plastic bag blowing',
    'A mirror',
  ]),
];

export const SOCIAL_GOAL = 3;
export const FREE_SOCIAL_GROUPS = 1;
export const SOCIAL_TOTAL = SOCIAL.reduce((n, grp) => n + grp.items.length, 0);
