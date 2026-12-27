# Melo Piano

Learn piano finger by finger. The next key lights up in the colour of the finger that plays it, two drawn hands show the same finger, and the note line works like a typing tutor: you only move on when you press the right key.

- Expo SDK 58, one screen: a WebView that runs the lessons page offline. No account, no network, no tracking.
- `web/` holds the lessons page in parts: `lessons.js` (Levels 1 and 2), `lessons-more.js` (Level 3 and the song library), `app.js` (practice logic, sound, scoring), `app.css` (colourful theme and phone layout), `app-bridge.js` (saved progress, phone tweaks).
- `node scripts/build-web.mjs` builds `src/page.ts` (what the app loads) and `build/page.html` (to open in a browser).
- Progress is saved on the phone with AsyncStorage.
- Every song is a public-domain tune in our own simple arrangement.
- Sign-in screen (Sign in with Apple, or Skip), learning path that opens lesson by lesson, daily streak.
- Melo Plus (RevenueCat, entitlement `pro`, offering with `$rc_monthly` $9 and `$rc_annual` $89, 1-month free trial set on the App Store products). Free: Level 1 and three songs. Key goes in `EXPO_PUBLIC_RC_IOS_KEY` (eas.json env or Codemagic). Without a key the paywall shows prices but cannot sell.
- iOS builds: see `store/CODEMAGIC.md`. Screenshots: push to `melo-shots` (store/shots.mjs).
