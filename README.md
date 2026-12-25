# Sprechprobe 34a (working name)

Speaking practice for the oral part of Germany's §34a security guard exam. Questions and answers in German, help in Arabic, Turkish, English or German.

- Expo SDK 58, expo-router, expo-speech (examiner), expo-speech-recognition (learner), RevenueCat.
- Free: a 5-question practice exam. Unlock once (29,99 €, no subscription): all topics and unlimited 15-minute mock orals.
- RevenueCat: entitlement `pro`, current offering with a `lifetime` package (non-consumable).
- Scoring: key words on the phone. Optional AI scoring through `server/` (Netlify), off until the learner turns it on.
- Question bank: `src/lib/questions.ts`. After any edit run `node scripts/check-questions.mjs`; it also rebuilds `server/questions.json`.

## Before the store
1. A §34a trainer reviews every question; native speakers review Arabic and Turkish.
2. App Store Connect app `com.snowpark.sprechprobe`, one-time purchase. Its Apple ID is `ascAppId` in `eas.json`.
3. RevenueCat: project `Sprechprobe 34a` is set up (product `com.snowpark.sprechprobe.full`). It still needs the App Store in-app purchase key.
4. Deploy the web pages in `server/public` to the Netlify site `sprechprobe-34a` (`netlify.toml`), and have the German privacy policy reviewed.
5. For AI scoring: `ANTHROPIC_API_KEY` and `RC_SECRET_KEY` in Netlify, and `EXPO_PUBLIC_API_URL` in the app build.

TestFlight builds: start the `ios-release` workflow by hand in Codemagic, see `store/CODEMAGIC.md`.

Push to `sprechprobe-ios-test` to compile for the simulator. Push to `sprechprobe-ios-build` to build without uploading; uploading needs a manual run with "submit" ticked. Store texts, review notes and the release checklist are in `store/`.
