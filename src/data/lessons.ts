// Short lessons written for Ovella. General wellness information, not medical advice.

export type Lesson = { id: string; title: string; mins: number; free: boolean; body: string[] };

export const LESSONS: Lesson[] = [
  {
    id: 'what', title: 'PCOS in plain words', mins: 3, free: true,
    body: [
      'PCOS stands for polycystic ovary syndrome. It is common, and it looks different from one woman to the next.',
      'Many women with PCOS notice some of these: cycles that are irregular or far apart, skin or hair changes, cravings, tiredness, or finding weight hard to manage.',
      'Doctors diagnose PCOS, not apps. If you think you might have it, or you have questions about your symptoms, a doctor is the right person to talk to.',
      'What Ovella does is help with the everyday part: meals that keep you full, gentle movement, good sleep, and a simple record of how you feel. Small habits, done most days.',
    ],
  },
  {
    id: 'plate', title: 'Building a steadier plate', mins: 3, free: true,
    body: [
      'A simple way to plan a meal: fill half your plate with vegetables, a quarter with protein, and a quarter with slow carbs like beans, lentils, oats or whole grains.',
      'Protein and fibre slow down how fast a meal is digested. Many women find this helps them stay full and avoid the energy dip after eating.',
      'Add some healthy fat, like olive oil, nuts or avocado. It makes the meal more satisfying.',
      'You do not need to be perfect. One steadier plate a day is a good start.',
    ],
  },
  {
    id: 'breakfast', title: 'Why breakfast protein helps', mins: 2, free: true,
    body: [
      'A sweet breakfast on its own, like toast with jam or a pastry, can leave you hungry again quickly.',
      'Aiming for around 20 to 30 grams of protein in the morning, from eggs, yogurt, tofu or a protein smoothie, helps many people feel full until lunch.',
      'Ovella\u2019s breakfasts are built around that idea. Try it for a week and see how your mornings feel in your log.',
    ],
  },
  {
    id: 'walk', title: 'Moving after meals', mins: 2, free: false,
    body: [
      'Your muscles use energy from food when they work. A short walk after a meal gives them something to do.',
      'Ten minutes is enough. A walk round the block, walking while you take a call, or tidying the kitchen all count.',
      'If you can only fit in one walk a day, after your biggest meal is a good time.',
    ],
  },
  {
    id: 'strength', title: 'Strength training, gently', mins: 3, free: false,
    body: [
      'Muscle is active tissue that uses energy even at rest. Building a little more of it is one of the best long-term habits you can start.',
      'You do not need a gym. Squats, bridges and push-ups against a wall are a real start.',
      'Two or three short sessions a week is plenty. Rest days are part of the plan.',
      'If you have pain, an injury, or a health condition, check with a doctor or physio before starting something new.',
    ],
  },
  {
    id: 'sleep', title: 'Sleep and your hormones', mins: 3, free: false,
    body: [
      'After a short night, most people feel hungrier and crave quick energy the next day.',
      'A steady bedtime, a cool dark room and no screens for the last half hour are simple places to start.',
      'Daylight in the morning helps set your body clock, so you feel sleepy at the right time at night.',
      'If you snore loudly, wake up gasping, or feel exhausted even after a full night, mention it to your doctor.',
    ],
  },
  {
    id: 'stress', title: 'Stress and cravings', mins: 2, free: false,
    body: [
      'Stress can make cravings louder and sleep lighter. That is a normal body response, not a lack of willpower.',
      'Small resets help: five slow breaths, a walk outside, a call with a friend, or writing down what is on your mind.',
      'Log your mood in Ovella. Over a few weeks you may see which days are harder, and plan around them.',
    ],
  },
  {
    id: 'cycle', title: 'Tracking an irregular cycle', mins: 3, free: false,
    body: [
      'With PCOS, cycles can be long, short or hard to predict. That is why Ovella does not guess your next period.',
      'Instead, log the days you bleed. Over time you build a clear record of your own pattern.',
      'That record is useful to bring to a doctor\u2019s appointment.',
      'Ovella is not a contraceptive or a fertility tool, and it should never be used to plan or avoid pregnancy.',
    ],
  },
  {
    id: 'skin', title: 'Skin and hair: what to track', mins: 2, free: false,
    body: [
      'Many women with PCOS notice changes in their skin or hair. These can affect how you feel about yourself, and that matters.',
      'Logging breakouts or hair changes helps you see if anything lines up with your cycle, sleep or stress.',
      'A doctor or dermatologist can talk you through options. Bring your Ovella log along.',
    ],
  },
  {
    id: 'cravings', title: 'Cravings without guilt', mins: 2, free: false,
    body: [
      'Cravings are information, not failure. They are often louder when you are tired, stressed or have gone a long time without eating.',
      'Try eating something sweet straight after a meal rather than on its own, and pair it with protein or fat.',
      'Regular meals with protein are the best way to make cravings quieter over time.',
    ],
  },
  {
    id: 'doctor', title: 'Getting ready for a doctor visit', mins: 3, free: false,
    body: [
      'Bring your cycle log, a list of symptoms, any medicines or supplements you take, and your questions written down.',
      'Questions you might ask: What tests do you suggest? What are my options? What should I watch out for?',
      'See a doctor soon if you have not had a period for three months or more, if bleeding is very heavy, if you have severe pain, or if you feel low most days.',
      'Always check with your doctor before taking a new supplement or changing a medicine.',
    ],
  },
  {
    id: 'long', title: 'Small wins, long game', mins: 2, free: false,
    body: [
      'Change that lasts comes from small habits you can keep on your busiest weeks, not big plans you abandon.',
      'Aim for most days, not every day. A missed day is just a day.',
      'Look back at your Ovella log each month. Notice what has improved, however small.',
    ],
  },
];
