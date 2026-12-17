# Glint (working name)

A teleprompter that films you with the front camera while your script scrolls by the lens.
Expo SDK 58, Expo Router, RevenueCat (entitlement `pro`, offering with `annual` + `weekly` packages).

- Free: write up to 3 scripts, practise with the scrolling prompter and camera preview.
- Pro: record video while reading, unlimited scripts, save/share in full quality.

Store keys go in the build env: `EXPO_PUBLIC_RC_IOS_KEY`, `EXPO_PUBLIC_RC_ANDROID_KEY`.
With no key the app runs in preview mode; `EXPO_PUBLIC_TEST_UNLOCK=1` lets a test build unlock Pro without paying.

Before a store release: replace the links in `src/lib/legal.ts`, create the app and the two subscriptions in
App Store Connect / Play Console and RevenueCat, then add EAS build/submit workflows like the other apps.
