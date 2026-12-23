# Softsend (working name, test version)

An iPhone keyboard for shy or anxious texters. Screenshot a dating chat, open the keyboard, and pick one of three calm replies. It never sends anything itself.

- `src/`: setup app (Expo SDK 58). `targets/keyboard/`: the keyboard (Swift). `server/`: AI server (Netlify + Claude).
- The app hands its settings to the keyboard through the app group `group.com.snowpark.softsend`.
- With an empty `EXPO_PUBLIC_API_URL` in `eas.json`, the keyboard shows sample replies and says so.
- No payments yet. The server allows 40 answers a day per install.

## First TestFlight build
1. Create the app in App Store Connect (`com.snowpark.softsend`) and put its Apple ID in `eas.json` as `submit.production.ios.ascAppId`.
2. In this folder run `npm ci`, `npx eas-cli init`, commit the project id, then `npx eas-cli credentials -p ios` and set up signing for both the app and the keyboard.
3. Push to `softsend-ios`.

## Real replies
1. Deploy `server/` to Netlify (base directory `server`) with `ANTHROPIC_API_KEY`. Optional: `SOFTSEND_MODEL`, `DAILY_LIMIT`, `IP_DAILY`.
2. Put the site address in `eas.json` as `EXPO_PUBLIC_API_URL` and build again.
