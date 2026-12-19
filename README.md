# Ovella: a daily plan for PCOS

A wellness app for women with PCOS. Each day it gives a plan (breakfast, lunch, dinner,
a snack, gentle movement and one small habit), a quick check-in (period flow, energy,
mood, sleep, symptoms, a note), a cycle record, and 12 short lessons. Everything is
stored on the phone. No account, no server, no AI costs.

Wellness only: no diagnosis, no treatment claims, no period or fertility predictions.
The app says so in onboarding, on the paywall, in lessons and on the You tab, and
suggests seeing a doctor where it fits (for example after 90 days without a logged period).

## Free and Ovella Plus
- Free: today's breakfast, the daily habit, water, check-ins for the last 7 days,
  cycle record, 3 lessons, Blush theme.
- Plus: lunch, dinner, snack and movement, meal swaps, 14-day history, patterns from
  your own logs, all 12 lessons, 4 themes.
- Paywall shows after onboarding and whenever a locked item is tapped.
  Suggested prices: yearly $49.99 with a 7-day free trial, monthly $12.99.
  (The top PCOS app charges about EUR 79.99 a year or EUR 22.99 a month.)

## Payments (not set up yet)
RevenueCat, entitlement `plus`, current offering with an ANNUAL package (7-day trial)
and a MONTHLY package. Keys go in the EAS environment as EXPO_PUBLIC_REVENUECAT_IOS_KEY
and EXPO_PUBLIC_REVENUECAT_ANDROID_KEY. With no key (test builds), the paywall button
unlocks Plus on that phone only and charges nothing.

## Run and build
- `npm ci`, then `npx expo start`.
- Android test .apk on EAS: `npx eas-cli@latest build -p android --profile test-apk`
  (first run asks to create the EAS project).
- `.github/workflows/android-test-build.yml` builds an .apk on push to `ovella-app`
  when GitHub Actions is available.
- Store builds wait on the App Store Connect / Play / RevenueCat setup.

## Content
`src/data/`: meals (31, with vegetarian, vegan and dairy-free flags), movement (11),
habits (14) and lessons (12), all written for this app. `src/plan.ts` picks each day's
plan from them, the same every time that day is opened.
