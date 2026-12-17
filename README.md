# Lexora: learn words daily

A vocabulary app: a few hand-picked words a day as swipeable cards, with pronunciation,
saving, a daily streak, quick quizzes and a daily reminder. Everything is stored on the
phone. No account, no server, no AI costs.

## Free and Premium
- Free: Everyday words topic, 5 new words a day, 1 practice round a day, Paper theme.
- Premium: all 7 topics (210 words), no daily limit, unlimited practice, 4 themes.
- Paywall shows after onboarding and whenever a free limit is hit.
  Suggested prices: yearly $29.99 with a 3-day free trial, weekly $3.99.

## Payments (not set up yet)
RevenueCat, entitlement `premium`, current offering with an ANNUAL package (3-day trial)
and a WEEKLY package. Put the keys in the build env as EXPO_PUBLIC_REVENUECAT_IOS_KEY and
EXPO_PUBLIC_REVENUECAT_ANDROID_KEY. With no key (test builds), the paywall button unlocks
Premium on that phone only and charges nothing.

## Run and build
- `npm ci`, then `npx expo start`.
- Android test .apk: GitHub Actions -> "Android test build" (also runs on every push to main).
- Store builds still need an EAS project and the store listings, which wait on the owner's yes.

## Words
`src/data/words1.ts` and `words2.ts`: [word, how to say it, part of speech, meaning, example].
Written for this app. Add rows to grow a topic.
