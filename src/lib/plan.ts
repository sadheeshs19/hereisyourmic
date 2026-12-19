// The 90-day plan. Week 0 is for the days before the puppy comes home.
// Weeks count from the day the puppy came home, not from its birthday.

export type Week = {
  n: number;
  title: string;
  goal: string;
  tasks: string[];
  tip: string;
};

export const WEEKS: Week[] = [
  {
    n: 0,
    title: 'Getting ready',
    goal: 'Have the home set up before the first night, so day one is calm.',
    tasks: [
      'Choose the crate spot: a quiet corner near where you sleep',
      'Pick one outdoor potty spot and the word you will say there',
      'Buy the same food the breeder or shelter used',
      'Puppy-proof one room: cables, shoes, plants and small things off the floor',
      'Book the first vet check for the first 3 days',
      'Agree house rules with everyone at home: sofa, bedroom, feeding',
    ],
    tip: 'Ask the breeder or shelter for a blanket that smells of the litter. It helps the first nights a lot.',
  },
  {
    n: 1,
    title: 'Settling in',
    goal: 'Help your puppy feel safe, and start the potty routine from the first hour.',
    tasks: [
      'Take them to the potty spot on arrival and after every sleep, meal and play',
      'Feed meals in the crate with the door open, so it becomes a good place',
      'Keep the crate next to your bed for the first nights',
      'Play the name game: say their name, give a treat when they look',
      'Keep visitors away this week; let them explore one room at a time',
      'First vet check, and bring any papers from the breeder or shelter',
    ],
    tip: 'Night cries in the first week are normal. Take them out to potty, calmly and with no play, then straight back to bed.',
  },
  {
    n: 2,
    title: 'Routine and potty',
    goal: 'Make the day predictable. Puppies learn fastest when every day looks the same.',
    tasks: [
      'Follow the same wake, meal and bed times every day',
      'Reward within 3 seconds of finishing outside, every single time',
      'Short crate rests with the door closed while you are in the room',
      'Teach "sit" with a treat held above the nose',
      'Give a chew toy whenever they settle, so chewing goes to the right thing',
      'Touch paws, ears and mouth for one second, then treat',
    ],
    tip: 'An accident is information, not a failure. Clean it with an enzyme cleaner and shorten the gap between potty trips.',
  },
  {
    n: 3,
    title: 'Gentle mouths',
    goal: 'Teach that teeth on skin ends the game, and that toys are for biting.',
    tasks: [
      'When teeth touch skin, say "ouch" softly and pause play for 10 seconds',
      'Swap your hand for a tug toy every time they grab at you',
      'Play the trade game: give a treat when they drop a toy',
      'Leave them alone in the crate for 5 to 10 minutes while you are home',
      'Wear the collar and a light lead indoors for a few minutes a day',
      'Walk them on 3 new surfaces at home: tiles, a mat, a towel',
    ],
    tip: 'Over-tired puppies bite more. If the biting gets wild, it is usually nap time.',
  },
  {
    n: 4,
    title: 'Coming when called',
    goal: 'Make their name and "come" the best words they know.',
    tasks: [
      'Call "come" only when you are sure they will run to you, then party',
      'Play recall between two people across a room',
      'Ask for a sit before the food bowl goes down',
      'Carry them outside to see the street, if they are not fully vaccinated yet',
      'Two short car rides around the block',
      'Practise a calm settle on a mat while you sit nearby',
    ],
    tip: 'Never call them to you for something they dislike, like a bath. Go and get them instead.',
  },
  {
    n: 5,
    title: 'Calm and settle',
    goal: 'Teach that quiet time is good time, not only play.',
    tasks: [
      'Reward them for lying down calmly, without asking for it',
      'Start "leave it" with a treat in your closed hand',
      'Brush them for one minute, with treats',
      'Play doorbell sounds quietly, and treat while it plays',
      'Build crate time to 30 minutes while you are home',
      'Have one calm, vaccinated adult dog meet them, if your vet agrees',
    ],
    tip: 'Puppies need 18 to 20 hours of sleep a day. A busy puppy is often a puppy who needs a nap.',
  },
  {
    n: 6,
    title: 'First walks',
    goal: 'Short, happy walks once your vet says it is safe to go out.',
    tasks: [
      'Walks of about 5 minutes for every month of age, twice a day',
      'Treat at your side when the lead is loose',
      'Teach "watch me": treat when they look at your face',
      'Let them watch traffic from a quiet spot, with treats',
      'Ask visitors to greet only when all four paws are on the floor',
      'Let them sniff: sniffing is exercise for the brain',
    ],
    tip: 'If they freeze or pull back, do not drag them. Step back, let them watch, and try again from further away.',
  },
  {
    n: 7,
    title: 'Teething and alone time',
    goal: 'Help with sore teeth, and build up time alone.',
    tasks: [
      'Offer frozen chew toys or a wet frozen cloth for sore gums',
      'Build alone time slowly toward 1 hour',
      'Leave a food puzzle when you go out',
      'Teach "down" from a sit',
      'Start "stay" for 2 seconds, then 5, then 10',
      'Keep shoes and cables out of reach: teething chews everything',
    ],
    tip: 'Leave and come back without a fuss. Big goodbyes make being alone feel like a big deal.',
  },
  {
    n: 8,
    title: 'Good manners',
    goal: 'Polite habits at doors, bowls and with people.',
    tasks: [
      'Wait at the door until you say "OK"',
      'Wait for a second before the bowl goes down',
      'Turn away when they jump up, and reward four paws on the floor',
      'Practise "drop it" with a trade',
      'Practise greetings with friends on the lead',
      'One puppy class or a meet-up with a known, gentle dog',
    ],
    tip: 'Everyone at home should use the same words. "Down" cannot mean both "lie down" and "off the sofa".',
  },
  {
    n: 9,
    title: 'Out in the world',
    goal: 'Take the training to new places, one step at a time.',
    tasks: [
      'Recall on a long line in a quiet park',
      'Sit at a café patio for 10 minutes with a chew',
      'Walk past a busy street from a comfortable distance',
      'Practise sit and down in 3 new places',
      'Visit the vet just for treats and a weigh-in',
      'Handle paws and ears in a new place',
    ],
    tip: 'Training in a new place is like starting again. Make it easy, and use better treats.',
  },
  {
    n: 10,
    title: 'Proofing',
    goal: 'Make the cues work with distractions, not just in the kitchen.',
    tasks: [
      'Stay with you one step away, then two',
      'Recall when another person is playing nearby',
      'Leave it with a toy on the floor',
      'Settle on the mat while people eat',
      'Trim one nail, with a treat after each',
      'A calm visit to a friend’s home',
    ],
    tip: 'Add only one hard thing at a time: more distance, or more distraction, or more time. Never all three.',
  },
  {
    n: 11,
    title: 'Confidence',
    goal: 'Help them meet new things with curiosity instead of worry.',
    tasks: [
      'Walk over a wobbly cushion or a low bridge',
      'Meet a person in a hat, a hood and sunglasses',
      'Hear an umbrella open, a pram roll and a bike bell',
      'A longer car ride to a new park',
      'Let them choose to approach: never push them toward a scary thing',
      'Practise a vet-style check: lift, look in ears, open mouth',
    ],
    tip: 'Your puppy watches you. If you stay relaxed around a new thing, they learn it is safe.',
  },
  {
    n: 12,
    title: 'Independence',
    goal: 'A puppy who can relax when you are busy or away.',
    tasks: [
      'Alone time of 2 hours, with a chew or puzzle',
      'Settle under a table at a café or a friend’s home',
      'Meet a calm child under close supervision',
      'Walk on a loose lead for one whole street',
      'Recall from play with another dog',
      'Bath time, kept short and happy',
    ],
    tip: 'Around 4 to 6 months many puppies seem to forget everything. It passes. Keep it simple and keep going.',
  },
  {
    n: 13,
    title: 'Graduation',
    goal: 'Look back at the 90 days and plan the next months.',
    tasks: [
      'Run through sit, down, stay, come, leave it and drop it in one session',
      'Finish the last items on your socialising checklist',
      'Check the vaccine and worming list with your vet',
      'Ask your vet about spay or neuter timing',
      'Pick the next skill to learn, like a trick or loose-lead walking in town',
      'Take a "then and now" photo',
    ],
    tip: 'The teenage months, about 6 to 18 months, test every habit. The routine you built now is what carries you through.',
  },
];

// How many plan weeks are free. Week 0 and week 1 are free; later weeks need Plus.
export const FREE_WEEKS = 1;
