# Matlet

Short, quiet at-home Pilates for busy women. Expo SDK 58 + expo-router + RevenueCat (entitlement `pro`).

- `src/data/moves.ts` — 25 moves with cues, focus, level and "go easy on" flags.
- `src/data/poses.json` — figure poses (made by `scripts/poses.py`, which also renders PNG previews).
- `src/lib/session.ts` — builds the 28-day plan, the free daily 5-minute reset and custom sessions.
- Free: plan days 1-3 and the 5-minute reset. Pro: days 4-28, custom sessions (any focus, 5-20 min).
- Fallback prices (until the stores answer): $39.99/year with 3 days free, $5.99/week.

## Try it
- Web preview: `EXPO_PUBLIC_TEST_UNLOCK=1 npx expo export -p web` then `python3 scripts/web-preview.py dist fonts.css out.html`.
- Android test APK (EAS cloud, from a PC): `npx eas-cli init` once, then `npx eas-cli build -p android --profile test`.
  The `test` profile sets EXPO_PUBLIC_TEST_UNLOCK=1, so the paywall unlocks Pro without paying.

## Before the store
- Real privacy page in `src/lib/legal.ts`.
- App Store Connect app + subscriptions, RevenueCat project, EXPO_PUBLIC_RC_IOS_KEY in EAS production env, ascAppId in eas.json.
