# Roomlark

iPhone app that redesigns a room from one photo. Expo SDK 58, Expo Router, RevenueCat, and a small Netlify render server.

- `src/`: the app. `server/`: the render server and the support, privacy and terms pages.
- `docs/LAUNCH.md`: setup steps, costs, prices, store listing, review notes and shot list.
- `npm test`: server tests and type check.

## What works without a render server
Quiz, sample room, slider, colour previews on the user's own photo, saved designs. AI redesigns show as switched off. The app never fakes one.

## Builds
- `testflight`: for your own testing. Works before the server exists.
- `production`: for the App Store. `scripts/preflight.mjs` stops it until the server is live.

## Secrets
Never in this repo or the app. `FAL_KEY` and `RC_SECRET_KEY` live in Netlify only. The `appl_` key in `eas.json` is RevenueCat's public SDK key.
