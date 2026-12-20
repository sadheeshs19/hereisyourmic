export const WHYS = [
  'Better sleep',
  'More energy',
  'Clearer skin',
  'Calmer mood',
  'Save money',
  'Be present for my family',
  'Feel in control',
  'Fewer hangovers',
  'Health',
  'Lose the wine belly',
  'Sharper at work',
  'Be a role model',
];

export const SWAPS = [
  'Pour a sparkling water with lime into your favourite glass',
  'Make a cup of tea and drink it slowly',
  'Step outside for five minutes of fresh air',
  'Text a friend, just to say hi',
  'Have a snack: you might just be hungry',
  'Run a bath or take a hot shower',
  'Change into something comfy: you’re off duty',
  'Put on one song you love',
  'Go to bed 30 minutes early',
  'Write down what you’re feeling right now',
];

export type Recipe = { name: string; vibe: string; ingredients: string[]; method: string };

export const RECIPES: Recipe[] = [
  {
    name: 'Rosemary Grapefruit Spritz',
    vibe: 'Bright, a little bitter, very grown-up',
    ingredients: ['Half a grapefruit, juiced', '1 sprig rosemary', '1 tsp honey', 'Sparkling water', 'Ice'],
    method: 'Stir the honey into the grapefruit juice, add ice and the rosemary, top with sparkling water.',
  },
  {
    name: 'Cucumber Mint Cooler',
    vibe: 'Fresh and spa-like',
    ingredients: ['4 slices cucumber', 'Handful of mint', 'Juice of half a lime', 'Tonic water', 'Ice'],
    method: 'Lightly crush the cucumber and mint in a glass, add lime and ice, top with tonic.',
  },
  {
    name: 'Ginger Pear Fizz',
    vibe: 'Warm, cosy, autumnal',
    ingredients: ['100 ml pear juice', 'Thin slices of fresh ginger', 'Squeeze of lemon', 'Ginger beer', 'Ice'],
    method: 'Add pear juice, ginger and lemon to ice, top with ginger beer and stir once.',
  },
  {
    name: 'Berry Basil Smash',
    vibe: 'Fruity and pink',
    ingredients: ['A few raspberries', '3 basil leaves', '1 tsp maple syrup', 'Soda water', 'Ice'],
    method: 'Crush the berries, basil and syrup, add ice, top with soda water.',
  },
  {
    name: 'Faux Spritz',
    vibe: 'Golden-hour terrace energy',
    ingredients: ['50 ml alcohol-free bitter aperitif', '100 ml alcohol-free sparkling wine', 'Splash of soda', 'Orange slice', 'Ice'],
    method: 'Build over ice in a wine glass and finish with the orange slice.',
  },
  {
    name: 'Hibiscus Iced Tea',
    vibe: 'Deep red, tart, wine-like',
    ingredients: ['2 hibiscus tea bags', '300 ml hot water', '1 tsp honey', 'Lemon slice', 'Ice'],
    method: 'Steep the tea for 5 minutes, stir in honey, cool, pour over ice with lemon.',
  },
  {
    name: 'Virgin Paloma',
    vibe: 'Salty rim, holiday feeling',
    ingredients: ['Grapefruit soda', 'Juice of half a lime', 'Pinch of salt', 'Ice'],
    method: 'Salt the rim of the glass, add lime and ice, top with grapefruit soda.',
  },
  {
    name: 'Apple Cinnamon Warmer',
    vibe: 'A hug in a mug',
    ingredients: ['250 ml cloudy apple juice', '1 cinnamon stick', '2 cloves', 'Orange peel'],
    method: 'Warm everything gently in a pan for 5 minutes. Don’t boil. Pour into a mug.',
  },
  {
    name: 'Lavender Lemonade',
    vibe: 'Soft and calming for evenings',
    ingredients: ['Juice of 1 lemon', '1 tsp lavender syrup', 'Still or sparkling water', 'Ice'],
    method: 'Stir lemon and syrup together, add ice, top with water.',
  },
  {
    name: 'Kombucha Mule',
    vibe: 'Tangy, gut-friendly, fizzy',
    ingredients: ['150 ml ginger kombucha', 'Juice of half a lime', 'Mint sprig', 'Ice'],
    method: 'Pour over ice in a tumbler, squeeze in lime, add mint.',
  },
  {
    name: 'Peach Iced Rooibos',
    vibe: 'Summer evening, no caffeine',
    ingredients: ['1 rooibos tea bag', '200 ml hot water', '100 ml peach juice', 'Ice'],
    method: 'Brew and cool the tea, mix with peach juice and pour over ice.',
  },
  {
    name: 'Chocolate Orange Hot Chocolate',
    vibe: 'Dessert in a mug',
    ingredients: ['Hot chocolate made your way', 'Zest of half an orange', 'Pinch of sea salt'],
    method: 'Stir the zest and salt into the hot chocolate and let it sit for a minute.',
  },
];
