# Maneva: Hairstyle Try On (test version)

Women add a selfie and try cuts, bangs, colours and styling on their own face before a salon visit.
Each look comes with a salon card (the look plus what to ask the stylist for) to share with the salon.

- Expo SDK 58, Expo Router, RevenueCat (entitlement `pro`, offering with `annual` + `weekly`).
- Free: 2 looks. Pro: unlimited (fair-use daily limit on the server). Planned prices $39.99/yr with 3 days free, $7.99/wk (not set anywhere yet).
- AI: fal.ai `fal-ai/nano-banana/edit` (about $0.04 a look), called only from `server/` so the key never ships in the app.

## Test build (no AI, no payments)
With no `EXPO_PUBLIC_API_URL` the app runs in demo mode: the whole flow works and a look shows your own photo.
`eas build -p android --profile preview` makes an APK where the paywall unlocks Pro without paying.

## Going live
1. fal.ai account with credit, key in Netlify as `FAL_KEY`.
2. Deploy `server/` to Netlify (base directory `server`). Set `FAL_KEY` and `RC_SECRET_KEY` (RevenueCat secret key).
3. App env: `EXPO_PUBLIC_API_URL` (the Netlify site), `EXPO_PUBLIC_RC_IOS_KEY`, `EXPO_PUBLIC_PRIVACY_URL`, `EXPO_PUBLIC_SUPPORT_EMAIL`.
4. After editing `src/lib/styles.ts`, run `node --experimental-strip-types scripts/sync-server-styles.mjs` so the server knows the new looks.
