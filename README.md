# Melo Piano

Learn piano finger by finger. The next key lights up in the colour of the finger that plays it, two drawn hands show the same finger, and the note line works like a typing tutor: you only move on when you press the right key.

- Expo SDK 58, one screen: a WebView that runs the lessons page offline. No account, no network, no tracking.
- `web/` holds the lessons page in parts: `lessons.js` (Levels 1 and 2), `lessons-more.js` (Level 3 and the song library), `app.js` (practice logic, sound, scoring), `app.css` (colourful theme and phone layout), `app-bridge.js` (saved progress, phone tweaks).
- `node scripts/build-web.mjs` builds `src/page.ts` (what the app loads) and `build/page.html` (to open in a browser).
- Progress is saved on the phone with AsyncStorage.
- Every song is a public-domain tune in our own simple arrangement.
- No paywall yet. iOS builds: see `store/CODEMAGIC.md`.
