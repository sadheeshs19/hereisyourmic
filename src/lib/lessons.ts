// The 30-day program. Plain, warm, non-medical. Days 1 to 3 are free.
export type Lesson = { day: number; title: string; read: string; body: string[]; try: string };

export const FREE_LESSONS = 3;

export const LESSONS: Lesson[] = [
  {
    day: 1,
    title: 'You are not broken',
    read: '2 min',
    body: [
      'Wanting to drink less doesn’t mean something is wrong with you. Alcohol is poured at birthdays, work drinks, book clubs and Tuesday nights after a long day. It would be strange if it hadn’t become a habit.',
      'Many women who download an app like this aren’t in crisis. They just notice that a glass most nights has turned into two, that mornings feel heavier, or that they’d like to feel more in charge.',
      'Sundew isn’t about labels or rules. It’s about noticing, choosing, and being kind to yourself while you do it.',
    ],
    try: 'Write one sentence about why you’re here today. Keep it somewhere you’ll see it.',
  },
  {
    day: 2,
    title: 'Notice before you change',
    read: '2 min',
    body: [
      'The fastest way to drink less is often to simply notice. When you log a drink, you pause, and that pause is where choice lives.',
      'For the next few days, don’t try to be perfect. Just check in each evening: alcohol-free day, or how many drinks. No judgement either way.',
      'Patterns will show up on their own. Maybe it’s Friday at 6, the hour the kids go to bed, or the moment you open your work laptop again at night.',
    ],
    try: 'Check in tonight, whatever the number is.',
  },
  {
    day: 3,
    title: 'Your why is your anchor',
    read: '2 min',
    body: [
      'When a craving arrives, logic often leaves the room. That’s why it helps to have your reasons written down before you need them.',
      'Good reasons are personal and specific. “Be healthier” is fine, but “wake up on Saturday ready for the park” is stronger. “Save money” becomes “put the wine money toward a weekend away.”',
      'Sundew keeps your reasons on the craving screen, so they’re there in the moment you need them most.',
    ],
    try: 'Open Settings and make one of your reasons more specific.',
  },
  {
    day: 4,
    title: 'The wine o’clock wave',
    read: '3 min',
    body: [
      'For many women the strongest pull comes at a set time: the end of the workday, dinner prep, or once the house goes quiet.',
      'That urge is often less about alcohol and more about a switch. A signal that says: you’re off duty now. The drink is doing a job.',
      'If you can find another way to flip that switch, the pull gets weaker. A shower, a walk round the block, changing into soft clothes, a special alcohol-free drink in a nice glass.',
    ],
    try: 'Pick one “off duty” signal to try at your usual drinking time this week.',
  },
  {
    day: 5,
    title: 'Cravings rise and fall',
    read: '2 min',
    body: [
      'A craving feels like it will grow until you give in. In practice, most urges peak and then fade, often within 15 to 20 minutes.',
      'Think of it as a wave. You don’t have to fight it or obey it. You can ride it: notice it, breathe, and wait for it to pass.',
      'Every time you ride one out, the next one tends to be a little easier.',
    ],
    try: 'Next time you feel the pull, open “I want a drink” and stay with the breathing for 3 minutes.',
  },
  {
    day: 6,
    title: 'HALT before you pour',
    read: '2 min',
    body: [
      'A simple check many people find useful: am I Hungry, Angry, Lonely or Tired?',
      'Often the urge for a drink is really one of those four asking for attention. A snack, a text to a friend, ten minutes alone or an early night may meet the need better.',
      'You don’t have to fix the feeling. Just name it.',
    ],
    try: 'Before your next drink, ask the four HALT questions.',
  },
  {
    day: 7,
    title: 'One week in',
    read: '2 min',
    body: [
      'Look back at your week. Not to grade yourself, but to learn.',
      'Which day was easiest? Which was hardest? What was happening around the drinks you did have?',
      'Whatever your numbers say, you’ve spent a week paying attention. That is the foundation everything else is built on.',
    ],
    try: 'Open Progress and find your easiest and hardest day this week.',
  },
  {
    day: 8,
    title: 'The first-drink decision',
    read: '2 min',
    body: [
      'The second and third drinks are rarely decided on their own. Once the first one is in, it gets much easier to say yes again.',
      'So the most powerful moment is before the first drink. That’s where your plan does its work.',
      'Try deciding in the morning: tonight is an alcohol-free night, or tonight I’ll have one glass with dinner. Then let the decision stand.',
    ],
    try: 'Decide tonight’s plan before lunch today.',
  },
  {
    day: 9,
    title: 'Make the other drink special',
    read: '2 min',
    body: [
      'Part of what we love about a drink is the ritual: the glass, the clink, the sense of a treat.',
      'Keep the ritual and change what’s in it. A stemmed glass, ice, a slice of citrus, sparkling water with bitters or a good alcohol-free wine or beer.',
      'It isn’t about missing out. It’s about keeping the parts you enjoy.',
    ],
    try: 'Buy one alcohol-free drink you’re curious about.',
  },
  {
    day: 10,
    title: 'Saying no, nicely',
    read: '3 min',
    body: [
      'Social pressure is real, especially in groups of friends where wine is part of how you connect.',
      'You don’t owe anyone a speech. Short and warm works best: “I’m not drinking tonight, but I’ll have a soda with lime.” “I’m doing a little challenge this month.” “Driving!”',
      'Most people care far less than we fear. And often someone else in the room is quietly glad you said it.',
    ],
    try: 'Choose your go-to line and say it out loud once.',
  },
  {
    day: 11,
    title: 'Alcohol and sleep',
    read: '2 min',
    body: [
      'Many people find a drink helps them fall asleep, but later in the night they wake more, sleep more lightly, or wake feeling flat.',
      'Lots of women who cut back say better sleep is the first thing they notice. It can take a little while, so give it a couple of weeks.',
      'Try noting how you feel on mornings after alcohol-free nights compared with others.',
    ],
    try: 'Add a mood to tomorrow morning’s check-in and compare it over the week.',
  },
  {
    day: 12,
    title: 'Stress has other doors',
    read: '3 min',
    body: [
      'A drink can feel like the quickest way to turn stress down. It’s fast, it’s easy, and it works for a while.',
      'Other things work too, they just ask a little more of you at first: moving your body, breathing slowly, talking it through, writing it down, a bath, music, being outside.',
      'You don’t need all of them. Find two that work for you, and make them as easy to reach as the wine.',
    ],
    try: 'Write down two non-drink ways you’ll unwind this week.',
  },
  {
    day: 13,
    title: 'Plan the tricky nights',
    read: '2 min',
    body: [
      'Some evenings are predictably harder: parties, dates, family dinners, holidays, a big work win or a hard day.',
      'Plan them ahead. How many drinks, if any? What will you drink instead? When will you leave? Who can you text if it gets hard?',
      'A plan made with a clear head is much easier to follow than a decision made in the moment.',
    ],
    try: 'Name your next tricky night and write a three-line plan for it.',
  },
  {
    day: 14,
    title: 'Two weeks of data',
    read: '2 min',
    body: [
      'You now have two weeks of check-ins. That’s enough to see a real pattern.',
      'Look at Insights for your hardest day of the week. That’s where a small change will make the biggest difference.',
      'Remember that progress isn’t a straight line. A heavier day doesn’t erase the good ones.',
    ],
    try: 'Make one small plan for your hardest weekday.',
  },
  {
    day: 15,
    title: 'Kindness works better than shame',
    read: '2 min',
    body: [
      'If you drank more than you planned, you might hear a harsh voice the next morning. It feels like it should motivate you. Usually it does the opposite.',
      'Shame tends to make us want to escape, and escape often looks like another drink.',
      'Try talking to yourself the way you’d talk to a friend: that was a hard night, what would help next time?',
    ],
    try: 'Write one kind sentence to yourself about a night that didn’t go to plan.',
  },
  {
    day: 16,
    title: 'Your body, your rhythm',
    read: '2 min',
    body: [
      'Many women notice their cravings and mood shift over the month, with some weeks harder than others.',
      'If you track your cycle, it can help to look at your drinking alongside it. You may find a week where you need more support and gentler plans.',
      'Knowing it’s coming takes away some of its power.',
    ],
    try: 'Use the note on your check-ins to mark anything that might affect your mood.',
  },
  {
    day: 17,
    title: 'The money adds up',
    read: '2 min',
    body: [
      'A bottle here and a round there doesn’t feel like much. Over a year it often adds up to a holiday.',
      'Sundew shows what you haven’t spent compared with your usual week. Giving that money a job makes it more motivating.',
      'Some women move it to a savings pot each week. Others plan a treat at day 30.',
    ],
    try: 'Decide what your saved money is for.',
  },
  {
    day: 18,
    title: 'Mornings back',
    read: '2 min',
    body: [
      'One of the quiet gifts of drinking less is the morning. Clearer, earlier, less rushed.',
      'Use some of it on purpose. A walk, a coffee on your own, ten minutes with a book.',
      'When mornings feel good, evenings matter less.',
    ],
    try: 'Plan one small morning treat for tomorrow.',
  },
  {
    day: 19,
    title: 'People who get it',
    read: '3 min',
    body: [
      'Changing a habit is easier with company. That could be a friend doing it with you, a partner who keeps wine out of the house, or a group of people on the same path.',
      'There are free groups online and in person, from mindful drinking communities to well-known support programmes.',
      'You don’t have to share everything. Telling one person can make it feel lighter.',
    ],
    try: 'Tell one person what you’re working on.',
  },
  {
    day: 20,
    title: 'Boredom and the empty evening',
    read: '2 min',
    body: [
      'For some women, the drink fills a gap. The evening stretches out and wine makes it feel like something.',
      'Filling that time on purpose helps: a class, a hobby you dropped years ago, a series you only watch with tea, a puzzle, a phone call.',
      'It doesn’t have to be impressive. It just has to be yours.',
    ],
    try: 'Pick one evening activity to try this week.',
  },
  {
    day: 21,
    title: 'Three weeks',
    read: '2 min',
    body: [
      'Three weeks of noticing, planning and choosing. Habits are starting to bend.',
      'Look back at Day 1. Is your reason still the same, or has a new one appeared?',
      'Many women find their reasons get more personal as they go. That’s a good sign.',
    ],
    try: 'Add a new reason to your list if one has appeared.',
  },
  {
    day: 22,
    title: 'Holidays and celebrations',
    read: '3 min',
    body: [
      'Celebrations come wrapped in alcohol. Toasts, gifts, special bottles.',
      'You can still celebrate fully. Bring a drink you love, take the first glass as something alcohol-free so you have it in hand, and find your favourite person to talk to.',
      'Leaving a little earlier is allowed. So is being the one who remembers the whole night.',
    ],
    try: 'Plan what you’ll drink at your next celebration.',
  },
  {
    day: 23,
    title: 'When you slip',
    read: '2 min',
    body: [
      'A night that goes off plan is part of the process, not the end of it.',
      'Log it honestly, then ask: what was happening before the first drink? What would I do differently? Then put it down.',
      'The goal isn’t a perfect record. It’s a better relationship with alcohol over time.',
    ],
    try: 'If you’ve had a harder night, write one lesson from it in your note.',
  },
  {
    day: 24,
    title: 'Who you are becoming',
    read: '2 min',
    body: [
      'Change sticks better when it becomes part of how you see yourself. Not “I’m not allowed”, but “I’m someone who chooses.”',
      'Notice small proofs: the night you said no and enjoyed it, the morning you felt clear, the money you didn’t spend.',
      'Each one is a vote for the person you want to be.',
    ],
    try: 'Finish this sentence: I’m becoming someone who…',
  },
  {
    day: 25,
    title: 'Your home, your rules',
    read: '2 min',
    body: [
      'What’s in the house matters. If wine is always in the fridge, every evening starts with a decision.',
      'Some women keep none at home and only drink out. Others buy single bottles instead of cases, or keep it out of sight.',
      'Make the easy choice the one you actually want.',
    ],
    try: 'Make one small change to what’s in your fridge this week.',
  },
  {
    day: 26,
    title: 'Feelings without the filter',
    read: '3 min',
    body: [
      'With less alcohol, some feelings get louder for a while. Sadness, worry, anger, restlessness.',
      'That’s often a sign the drink was muffling them. They deserve attention, not punishment.',
      'If feelings become heavy or don’t lift, please talk to someone: a friend, your doctor, or a counsellor. The Get support page in Sundew lists free helplines.',
    ],
    try: 'Name one feeling you noticed this week and what it needed.',
  },
  {
    day: 27,
    title: 'Your next 30 days',
    read: '2 min',
    body: [
      'You’re nearly at the end of the program. Now is a good time to think about what comes next.',
      'Keep the same goal? Lower your weekly limit? Try a full month alcohol-free? Or simply keep checking in.',
      'There’s no wrong answer, as long as it’s your choice.',
    ],
    try: 'Decide what your next 30 days will look like.',
  },
  {
    day: 28,
    title: 'The small wins list',
    read: '2 min',
    body: [
      'Make a list of everything that’s better than a month ago. Sleep, skin, mood, money, patience, energy, a conversation you remember.',
      'Read it on hard days. It’s easy to forget how far you’ve come.',
      'Small wins are still wins.',
    ],
    try: 'Write five small wins in tonight’s note.',
  },
  {
    day: 29,
    title: 'Keep the tools close',
    read: '2 min',
    body: [
      'You now have a set of tools: your reasons, the craving wave, HALT, planning tricky nights, special alcohol-free drinks and a kind inner voice.',
      'You don’t need all of them every day. Keep the two or three that work best within easy reach.',
      'Sundew will be here whenever you want to check in.',
    ],
    try: 'Pick your top three tools and write them down.',
  },
  {
    day: 30,
    title: 'Thirty days',
    read: '2 min',
    body: [
      'You did it. Thirty days of paying attention to something most people never look at.',
      'Whatever your numbers say, you’ve learned what pulls you toward a drink and what helps you choose differently.',
      'Celebrate in a way that feels good to you. You’ve earned it.',
    ],
    try: 'Plan your day-30 treat, then set your next goal.',
  },
];
