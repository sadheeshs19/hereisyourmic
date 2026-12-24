// Questions and words. Saved answers point at these by position, so only ever add to the END of a list.
// Everything here is suitable for all ages.

type Q = string | [prompt: string, a: string, b: string];
export type Pack = { id: string; name: string; about: string; premium: boolean; questions: Q[] };

export const PACKS: Pack[] = [
  { id: 'everyday', name: 'Everyday', about: 'Small questions for ordinary days', premium: false, questions: [
    'What made you smile today?', ['A free evening together', 'Stay in', 'Go out'], 'What is something I do that makes your day easier?', 'What are you looking forward to this week?',
    ['Dinner tonight', 'Cook together', 'Order in'], 'Which song feels like us right now?', 'What was the best thing you ate this week?', ['Your ideal morning', 'Slow and quiet', 'Up and out'],
    'What would you like more of in our week?', 'What is a small win you had lately?', ['When you are tired, you want', 'A long talk', 'Quiet company'], 'What smell reminds you of home?',
    'Which of my jokes is actually funny?', ['On a rainy day', 'Film and blanket', 'Walk in the rain'], 'What did you learn recently?', 'What is one thing you are proud of this month?',
    ['A surprise should be', 'Big and planned', 'Small and sudden'], 'What would make tomorrow a good day?', 'Who made you laugh most this week, apart from me?', ['Saying sorry works best with', 'Words', 'A hug'],
    'What is your favourite spot in our home, or your home?', 'What should we never stop doing?', ['Weekend plans', 'Made on Monday', 'Made on Saturday'], 'What is a habit of mine you secretly like?',
    'What could we cook that we have never tried?', ['You feel most loved when I', 'Say it', 'Show it'], 'What would you do with one extra hour a day?', 'What is something kind a stranger did for you?',
    ['Photos of us', 'Posed and pretty', 'Blurry and real'], 'What is your comfort film?',
  ] },
  { id: 'faraway', name: 'Far apart', about: 'For when there are miles between you', premium: true, questions: [
    'What will be the first thing we do when we see each other?', ['Tonight, a call or', 'A long voice note', 'A handwritten letter'], 'What did you see today that you wanted to show me?', 'What do you miss that you did not expect to miss?',
    ['When we meet again', 'At your place', 'Somewhere new'], 'Describe the view from where you are.', 'Which of my things would you like to have with you?', ['Watching a film apart', 'Press play together', 'Wait until we meet'],
    'What part of your day would you like me to be there for?', 'Where should we meet in the middle?', ['Airport hello', 'Running hug', 'Slow smile'], 'What is a small ritual we could keep every day?',
    'What does your street sound like at night?', ['Goodnight messages', 'Every night', 'When it feels right'], 'What has this distance taught you about us?',
  ] },
  { id: 'memories', name: 'Remember when', about: 'Look back together', premium: true, questions: [
    'What did you think when we first met?', 'What were you wearing on our first date?', ['Our best days are', 'Planned', 'Accidental'], 'Which trip would you do again tomorrow?', 'When did you first know?',
    ['Our first date was', 'Nervous', 'Easy'], 'What is a tiny moment with me you still think about?', 'What was the hardest we ever laughed?', ['Who said it first?', 'You', 'Me'], 'What did your friends say about me at first?',
    'Which photo of us is your favourite, and why?', ['Better memory for dates', 'Me', 'You'], 'What meal reminds you of our early days?', 'What is something we got through together?', 'What would you tell us on day one?',
  ] },
  { id: 'dreams', name: 'Someday', about: 'Plans, places and what comes next', premium: true, questions: [
    'Where would we live if money did not matter?', ['Home one day', 'By the sea', 'Near the mountains'], 'What would you like us to learn together?', 'What does a perfect Sunday look like in ten years?', ['A year off to', 'Travel', 'Build something'],
    'Which tradition should we start?', 'What is one thing on your list we could do this year?', ['Our garden', 'Vegetables', 'Wild flowers'], 'Who would we invite to our dream dinner?', 'What would our shop or café be called?',
    ['A big party or', 'Yes, everyone', 'Just us two'], 'What would you like to be known for?', 'Which skill of mine would you like to have?', ['The dream trip', 'One long one', 'Many short ones'], 'What do you hope never changes about us?',
  ] },
  { id: 'silly', name: 'Very serious matters', about: 'Not serious at all', premium: true, questions: [
    'If we were a snack, which snack?', ['A pet name for the car', 'Obviously', 'Absolutely not'], 'What would our reality show be called?', 'Which animal am I before breakfast?', ['Who survives longer on a desert island?', 'Me', 'You'],
    'What is the worst haircut you ever had?', 'Write the headline for our week.', ['Socks in bed', 'Yes', 'Never'], 'What is your most useless talent?', 'Which kitchen tool are you?', ['Pineapple on pizza', 'Yes please', 'No thank you'],
    'What would you name a boat?', 'What is my theme tune when I walk into a room?', ['The last slice belongs to', 'Whoever asks', 'Whoever is fastest'], 'What rule would you add to our house?',
  ] },
];

const TOT: [string, string][] = [
  ['Tea', 'Coffee'], ['Beach', 'Mountains'], ['Early bird', 'Night owl'], ['Sweet', 'Salty'], ['Window seat', 'Aisle seat'], ['Books', 'Films'], ['Summer', 'Winter'], ['Call', 'Text'], ['Cats', 'Dogs'], ['City', 'Countryside'],
  ['Pancakes', 'Waffles'], ['Bath', 'Shower'], ['Cinema', 'Sofa'], ['Plan it', 'Wing it'], ['Spicy', 'Mild'], ['Sunrise', 'Sunset'], ['Board games', 'Video games'], ['Pasta', 'Pizza'], ['Dance floor', 'By the snacks'], ['Handwritten card', 'Funny voice note'],
  ['Train', 'Road trip'], ['Ice cream', 'Cake'], ['Museum', 'Market'], ['Singing in the car', 'Singing in the shower'], ['Jumper', 'T-shirt'], ['Breakfast in bed', 'Midnight snack'], ['Tent', 'Hotel'], ['Old favourites', 'Something new'], ['Rain on the window', 'Sun on your face'], ['Big wedding cake', 'Mountain of doughnuts'],
];
const WYR: [string, string][] = [
  ['Always know what I am thinking', 'Always know what I want for dinner'], ['Relive our first date', 'Skip ahead to our 50th anniversary'], ['Cook every night', 'Wash up every night'], ['Live without music', 'Live without films'], ['Have a home by a lake', 'Have a flat over a bakery'],
  ['Travel to the past', 'Travel to the future'], ['Get a love letter every month', 'Get a surprise trip once a year'], ['Be able to fly', 'Be able to talk to animals'], ['Swap jobs for a day', 'Swap phones for a day'], ['Only whisper', 'Only sing'],
  ['Have breakfast in Paris', 'Have dinner in Tokyo'], ['Never queue again', 'Never lose your keys again'], ['Win at every board game', 'Always pick the best film'], ['Dance in public', 'Sing in public'], ['Have a robot that cooks', 'Have a robot that cleans'],
  ['Read minds for a day', 'Be invisible for a day'], ['Always be ten minutes early', 'Always find a parking space'], ['A year of weekends away', 'One month around the world'], ['Give up chocolate', 'Give up cheese'], ['Live in a treehouse', 'Live on a houseboat'],
];
export const DECKS = {
  tot: { name: 'This or That', prompt: 'This or that?', cards: TOT },
  wyr: { name: 'Would You Rather', prompt: 'Would you rather…', cards: WYR },
} as const;
export type DeckId = keyof typeof DECKS;
export const DRAW_WORDS = ['umbrella', 'sunflower', 'pizza', 'lighthouse', 'sleepy cat', 'hot air balloon', 'cactus', 'penguin', 'campfire', 'bicycle', 'snowman', 'teapot', 'rainbow', 'octopus', 'treehouse', 'birthday cake', 'sailing boat', 'guitar', 'hedgehog', 'moon', 'picnic', 'sandcastle', 'robot', 'love letter', 'toothbrush', 'dragon', 'pancakes', 'telescope', 'mermaid', 'burnt toast', 'jellyfish', 'windmill', 'alarm clock', 'dinosaur', 'ice skates', 'beehive', 'first date', 'road trip', 'our home', 'holding hands'];

export type Question = { id: string; prompt: string; options: [string, string] | null };
export function question(id: string): Question {
  const [, group, n] = id.split(':');
  const deck = DECKS[group as DeckId];
  const card = deck?.cards[Number(n)];
  if (deck && card) return { id, prompt: deck.prompt, options: [card[0], card[1]] };
  const q = PACKS.find((p) => p.id === group)?.questions[Number(n)];
  if (!q) return { id, prompt: 'This question needs a newer version of TwoPad.', options: null };
  return typeof q === 'string' ? { id, prompt: q, options: null } : { id, prompt: q[0], options: [q[1], q[2]] };
}
/** Today's question: the next one in the pack that this pad has not had yet. */
export function dailyId(packId: string, today: string, used: string[]): string {
  const pack = PACKS.find((p) => p.id === packId) ?? PACKS[0];
  const ids = pack.questions.map((q, i) => `${typeof q === 'string' ? 'q' : 'c'}:${pack.id}:${i}`);
  const day = Math.floor(Date.parse(`${today}T00:00:00Z`) / 86400000);
  return ids.find((x) => !used.includes(x)) ?? ids[day % ids.length];
}
/** Five cards this pad has seen least. */
export function dealPicks(deck: DeckId, used: string[]): string[] {
  const count = (id: string) => used.filter((x) => x === id).length;
  return DECKS[deck].cards.map((_, i) => `c:${deck}:${i}`).map((id) => ({ id, n: count(id), r: Math.random() })).sort((a, b) => a.n - b.n || a.r - b.r).slice(0, 5).map((x) => x.id);
}
