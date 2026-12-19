// Meals written for Ovella. Simple, everyday food built around protein, fibre and
// slow carbs. Wellness ideas only, not a medical diet.
// Flags say who a meal suits: veg = vegetarian, vegan, df = dairy-free.

export type Slot = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type Diet = 'any' | 'vegetarian' | 'vegan' | 'dairyfree';

export type Meal = {
  id: string;
  slot: Slot;
  name: string;
  why: string;
  mins: number;
  items: string[];
  steps: string[];
  veg?: boolean;
  vegan?: boolean;
  df?: boolean;
};

export const MEALS: Meal[] = [
  // Breakfast
  {
    id: 'b-yogurt', slot: 'breakfast', name: 'Greek yogurt berry bowl', mins: 5, veg: true,
    why: 'Protein and fibre first thing help many women feel full until lunch.',
    items: ['200 g plain Greek yogurt', 'A handful of berries', '1 tbsp chia seeds', 'A few walnuts', 'Pinch of cinnamon'],
    steps: ['Spoon the yogurt into a bowl.', 'Top with berries, chia and walnuts.', 'Finish with cinnamon.'],
  },
  {
    id: 'b-omelette', slot: 'breakfast', name: 'Spinach and feta omelette', mins: 10, veg: true,
    why: 'Eggs and greens give a savoury, protein-rich start with almost no sugar.',
    items: ['2 or 3 eggs', 'A big handful of spinach', '30 g feta', '1 tsp olive oil', 'Slice of wholegrain toast (optional)'],
    steps: ['Wilt the spinach in the oil.', 'Pour in the beaten eggs and cook gently.', 'Crumble feta on top, fold and serve.'],
  },
  {
    id: 'b-chia', slot: 'breakfast', name: 'Overnight chia pudding', mins: 5, veg: true, vegan: true, df: true,
    why: 'Chia seeds are rich in fibre, and you make it the night before.',
    items: ['3 tbsp chia seeds', '200 ml unsweetened soy milk', '1 tbsp nut butter', 'A handful of berries'],
    steps: ['Stir chia into the milk and leave overnight.', 'In the morning, stir again.', 'Top with nut butter and berries.'],
  },
  {
    id: 'b-tofu', slot: 'breakfast', name: 'Tofu scramble with peppers', mins: 12, veg: true, vegan: true, df: true,
    why: 'A plant-based breakfast with plenty of protein.',
    items: ['150 g firm tofu', 'Half a red pepper, diced', 'A handful of spinach', 'Pinch of turmeric and black pepper', '1 tsp olive oil'],
    steps: ['Soften the pepper in the oil.', 'Crumble in the tofu with the spices.', 'Stir in spinach until it wilts.'],
  },
  {
    id: 'b-oats', slot: 'breakfast', name: 'Protein overnight oats', mins: 5, veg: true, vegan: true, df: true,
    why: 'Oats bring slow carbs, and the nut butter and seeds add protein and fat to slow them down.',
    items: ['40 g rolled oats', '150 ml unsweetened soy milk', '1 tbsp ground flaxseed', '1 tbsp peanut butter', 'Half a grated apple'],
    steps: ['Mix everything in a jar.', 'Leave in the fridge overnight.', 'Eat cold or warmed.'],
  },
  {
    id: 'b-salmon', slot: 'breakfast', name: 'Smoked salmon and avocado toast', mins: 5, df: true,
    why: 'Omega-3 fats and protein on a wholegrain base.',
    items: ['1 slice of rye or wholegrain bread', 'Half an avocado', '60 g smoked salmon', 'Lemon and black pepper'],
    steps: ['Toast the bread.', 'Mash the avocado on top.', 'Add salmon, lemon and pepper.'],
  },
  {
    id: 'b-eggs', slot: 'breakfast', name: 'Eggs and avocado on rye', mins: 10, veg: true, df: true,
    why: 'Simple, filling and easy to make on busy mornings.',
    items: ['2 eggs, boiled or poached', '1 slice of rye bread', 'Half an avocado', 'Cherry tomatoes'],
    steps: ['Cook the eggs how you like them.', 'Toast the rye and spread the avocado.', 'Top with the eggs and tomatoes.'],
  },
  {
    id: 'b-cottage', slot: 'breakfast', name: 'Cottage cheese, pear and cinnamon', mins: 3, veg: true,
    why: 'A no-cook breakfast that is high in protein.',
    items: ['150 g cottage cheese', '1 small pear, sliced', '1 tbsp pumpkin seeds', 'Cinnamon'],
    steps: ['Spoon the cottage cheese into a bowl.', 'Add pear and seeds.', 'Dust with cinnamon.'],
  },
  {
    id: 'b-smoothie', slot: 'breakfast', name: 'Green peanut butter smoothie', mins: 5, veg: true, vegan: true, df: true,
    why: 'Greens and protein blended so it drinks like a treat.',
    items: ['250 ml unsweetened soy milk', 'Half a frozen banana', 'A handful of spinach', '1 tbsp peanut butter', '1 tbsp hemp or chia seeds'],
    steps: ['Put everything in a blender.', 'Blend until smooth.', 'Drink with a meal, not on its own between meals.'],
  },

  // Lunch
  {
    id: 'l-quinoa', slot: 'lunch', name: 'Chicken and quinoa bowl', mins: 20, df: true,
    why: 'Lean protein, whole grains and lots of colour on one plate.',
    items: ['120 g cooked chicken', '80 g cooked quinoa', 'Cucumber, tomato and leaves', 'Olive oil and lemon dressing'],
    steps: ['Fill half the bowl with vegetables.', 'Add quinoa and chicken.', 'Dress with oil and lemon.'],
  },
  {
    id: 'l-chickpea', slot: 'lunch', name: 'Chickpea, cucumber and herb salad', mins: 10, veg: true, vegan: true, df: true,
    why: 'Chickpeas give both protein and fibre.',
    items: ['1 tin chickpeas, drained', 'Cucumber and red onion', 'Parsley and mint', 'Olive oil, lemon, salt'],
    steps: ['Chop the vegetables and herbs.', 'Mix with the chickpeas.', 'Dress and leave 5 minutes before eating.'],
  },
  {
    id: 'l-lentil', slot: 'lunch', name: 'Lentil and vegetable soup', mins: 30, veg: true, vegan: true, df: true,
    why: 'A warm, filling bowl that keeps well for several lunches.',
    items: ['100 g red lentils', 'Carrot, celery and onion', '800 ml vegetable stock', 'Cumin and smoked paprika'],
    steps: ['Soften the vegetables in a little oil.', 'Add lentils, spices and stock.', 'Simmer 20 minutes and blend if you like.'],
  },
  {
    id: 'l-tuna', slot: 'lunch', name: 'Tuna, white bean and rocket salad', mins: 10, df: true,
    why: 'Pantry staples that come together fast and keep you going.',
    items: ['1 tin tuna', 'Half a tin of white beans', 'Rocket and cherry tomatoes', 'Olive oil and red wine vinegar'],
    steps: ['Drain the tuna and beans.', 'Toss with the rocket and tomatoes.', 'Dress and season.'],
  },
  {
    id: 'l-wrap', slot: 'lunch', name: 'Turkey and hummus wholegrain wrap', mins: 5, df: true,
    why: 'Easy to pack, with protein in every bite.',
    items: ['1 wholegrain wrap', '2 tbsp hummus', '80 g sliced turkey', 'Grated carrot and leaves'],
    steps: ['Spread hummus over the wrap.', 'Layer turkey and vegetables.', 'Roll up tightly and cut in half.'],
  },
  {
    id: 'l-beans', slot: 'lunch', name: 'Black bean and corn bowl', mins: 15, veg: true, vegan: true, df: true,
    why: 'Beans are one of the best sources of fibre you can buy.',
    items: ['Half a tin of black beans', '2 tbsp sweetcorn', 'Lettuce, tomato and red onion', 'Half an avocado', 'Lime and salsa'],
    steps: ['Warm the beans with a pinch of cumin.', 'Build the bowl on the lettuce.', 'Top with avocado, salsa and lime.'],
  },
  {
    id: 'l-egg', slot: 'lunch', name: 'Egg, feta and roast veg salad', mins: 15, veg: true,
    why: 'Uses up leftover roast vegetables and adds protein.',
    items: ['2 boiled eggs', 'Leftover roast vegetables', 'Mixed leaves', '30 g feta', 'Balsamic and olive oil'],
    steps: ['Halve the eggs.', 'Pile vegetables on the leaves.', 'Add eggs and feta, then dress.'],
  },
  {
    id: 'l-soba', slot: 'lunch', name: 'Tofu and edamame noodle salad', mins: 15, veg: true, vegan: true, df: true,
    why: 'A fresh noodle lunch with two kinds of soy protein.',
    items: ['60 g buckwheat soba noodles', '100 g tofu', 'A handful of edamame', 'Shredded cabbage and carrot', 'Soy, sesame oil and lime'],
    steps: ['Cook and rinse the noodles.', 'Toss with vegetables, tofu and edamame.', 'Dress with soy, sesame and lime.'],
  },

  // Dinner
  {
    id: 'd-salmon', slot: 'dinner', name: 'Baked salmon, broccoli and sweet potato', mins: 30, df: true,
    why: 'Oily fish twice a week is a habit many women with PCOS like to build.',
    items: ['1 salmon fillet', 'Broccoli florets', '1 small sweet potato, in wedges', 'Olive oil, lemon and garlic'],
    steps: ['Roast the sweet potato for 15 minutes.', 'Add broccoli and salmon to the tray.', 'Roast 12 more minutes, then add lemon.'],
  },
  {
    id: 'd-stirfry', slot: 'dinner', name: 'Chicken and vegetable stir-fry', mins: 20, df: true,
    why: 'Mostly vegetables, with a small portion of brown rice.',
    items: ['120 g chicken strips', 'Peppers, broccoli and snap peas', 'Ginger and garlic', 'Soy sauce', '60 g brown rice (cooked weight 150 g)'],
    steps: ['Cook the rice.', 'Stir-fry the chicken, then the vegetables.', 'Add ginger, garlic and soy and serve over rice.'],
  },
  {
    id: 'd-chilli', slot: 'dinner', name: 'Turkey and bean chilli', mins: 35, df: true,
    why: 'A big batch for the week, packed with fibre from beans.',
    items: ['250 g turkey mince', '1 tin kidney beans', '1 tin chopped tomatoes', 'Onion, pepper and garlic', 'Chilli, cumin and paprika'],
    steps: ['Brown the mince with the onion.', 'Add pepper, garlic and spices.', 'Add tomatoes and beans and simmer 20 minutes.'],
  },
  {
    id: 'd-curry', slot: 'dinner', name: 'Tofu and vegetable coconut curry', mins: 25, veg: true, vegan: true, df: true,
    why: 'Served over cauliflower rice for a lighter, veg-heavy plate.',
    items: ['200 g firm tofu', 'Courgette, pepper and spinach', '200 ml light coconut milk', 'Curry paste', 'Cauliflower rice'],
    steps: ['Fry the curry paste for a minute.', 'Add vegetables, tofu and coconut milk.', 'Simmer 10 minutes and serve over cauliflower rice.'],
  },
  {
    id: 'd-chicken', slot: 'dinner', name: 'Lemon herb chicken traybake', mins: 35, df: true,
    why: 'One tray, very little washing up.',
    items: ['2 chicken thighs', 'Red onion, courgette and cherry tomatoes', 'A handful of new potatoes, halved', 'Lemon, thyme and olive oil'],
    steps: ['Toss everything with oil, lemon and thyme.', 'Roast at 200\u00B0C for 30 minutes.', 'Serve with leaves.'],
  },
  {
    id: 'd-bolognese', slot: 'dinner', name: 'Lentil bolognese', mins: 30, veg: true, vegan: true, df: true,
    why: 'Lentils make it rich and filling, with plenty of fibre.',
    items: ['1 tin green lentils', '1 tin chopped tomatoes', 'Onion, carrot and garlic', '60 g wholewheat pasta', 'Oregano'],
    steps: ['Soften the onion and carrot.', 'Add garlic, tomatoes, lentils and oregano.', 'Simmer 15 minutes and serve over the pasta.'],
  },
  {
    id: 'd-prawn', slot: 'dinner', name: 'Garlic prawn and courgette pasta', mins: 20, df: true,
    why: 'Half pasta, half courgette ribbons, so it stays light.',
    items: ['150 g prawns', '50 g wholewheat spaghetti', '1 courgette, in ribbons', 'Garlic, chilli and lemon'],
    steps: ['Cook the pasta.', 'Fry garlic and chilli, then the prawns.', 'Toss in courgette and pasta with lemon.'],
  },
  {
    id: 'd-halloumi', slot: 'dinner', name: 'Halloumi and chickpea traybake', mins: 30, veg: true,
    why: 'Vegetarian protein from two sources in one tray.',
    items: ['100 g halloumi', 'Half a tin of chickpeas', 'Peppers, red onion and aubergine', 'Olive oil and smoked paprika'],
    steps: ['Roast vegetables and chickpeas for 20 minutes.', 'Add sliced halloumi.', 'Roast 8 more minutes until golden.'],
  },
  {
    id: 'd-peppers', slot: 'dinner', name: 'Bean-stuffed peppers', mins: 35, veg: true, vegan: true, df: true,
    why: 'A colourful, filling plate that freezes well.',
    items: ['2 large peppers, halved', 'Half a tin of black beans', '60 g cooked quinoa', 'Tomato, onion and cumin'],
    steps: ['Mix beans, quinoa, tomato, onion and cumin.', 'Fill the pepper halves.', 'Bake at 190\u00B0C for 25 minutes.'],
  },

  // Snacks
  {
    id: 's-apple', slot: 'snack', name: 'Apple with almond butter', mins: 2, veg: true, vegan: true, df: true,
    why: 'Pairing fruit with fat and protein makes it more filling.',
    items: ['1 apple, sliced', '1 tbsp almond butter'], steps: ['Slice the apple.', 'Dip and enjoy.'],
  },
  {
    id: 's-hummus', slot: 'snack', name: 'Hummus and veg sticks', mins: 3, veg: true, vegan: true, df: true,
    why: 'Crunchy, savoury and full of fibre.',
    items: ['3 tbsp hummus', 'Carrot, cucumber and pepper sticks'], steps: ['Cut the vegetables.', 'Serve with the hummus.'],
  },
  {
    id: 's-nuts', slot: 'snack', name: 'Nuts and a few berries', mins: 1, veg: true, vegan: true, df: true,
    why: 'Easy to keep in a bag for busy days.',
    items: ['A small handful of mixed nuts', 'A few berries'], steps: ['Portion into a small pot so it stays a snack.'],
  },
  {
    id: 's-eggs', slot: 'snack', name: 'Two boiled eggs', mins: 10, veg: true, df: true,
    why: 'Pure protein, ready in the fridge.',
    items: ['2 eggs', 'Salt and pepper'], steps: ['Boil for 8 minutes.', 'Cool, peel and season.'],
  },
  {
    id: 's-chickpeas', slot: 'snack', name: 'Crispy roasted chickpeas', mins: 25, veg: true, vegan: true, df: true,
    why: 'A crunchy swap for crisps.',
    items: ['1 tin chickpeas, dried well', 'Olive oil and smoked paprika'], steps: ['Toss with oil and paprika.', 'Roast at 200\u00B0C for 20 minutes.'],
  },
  {
    id: 's-yogurt', slot: 'snack', name: 'Yogurt with cinnamon and seeds', mins: 2, veg: true,
    why: 'Creamy and sweet-tasting without added sugar.',
    items: ['150 g plain Greek yogurt', 'Cinnamon', '1 tbsp pumpkin seeds'], steps: ['Stir cinnamon into the yogurt.', 'Top with seeds.'],
  },
  {
    id: 's-choc', slot: 'snack', name: 'Dark chocolate and walnuts', mins: 1, veg: true, df: true,
    why: 'For a sweet craving, without guilt.',
    items: ['2 squares of 70% dark chocolate', 'A few walnuts'], steps: ['Eat slowly, after a meal if you can.'],
  },
];

export function suits(m: Meal, diet: Diet) {
  if (diet === 'vegetarian') return Boolean(m.veg);
  if (diet === 'vegan') return Boolean(m.vegan);
  if (diet === 'dairyfree') return Boolean(m.df);
  return true;
}

export const MEAL_BY_ID: Record<string, Meal> = Object.fromEntries(MEALS.map((m) => [m.id, m]));
