# Bocado: Contador de Calorías (test version)

A Spanish-language calorie counter for Spain and Latin America: take a photo of a meal and get the dish, portions, calories and macros. Knows local dishes (tacos al pastor, chilaquiles, paella, tortilla de patatas, arepas, empanadas...).

- Expo SDK 58, Expo Router, RevenueCat (entitlement `pro`, offering with `annual` + `weekly`).
- Free: 3 AI analyses in total. Pro: up to 30 a day, 10 a day during the free trial. Adding a meal by hand is free and has no limit.
- Prices already set in App Store Connect: USD 29.99 a year with 3 days free, USD 3.99 a week; Mexico MXN 349 and MXN 49. Waiting for the owner's final okay.
- AI: Claude through `server/` (Netlify), so the key never ships in the app. **Not approved or switched on yet.** Costs and options are below.
- The diary, profile and weights are stored only on the phone. Photos are deleted from the server after each analysis, results after about a day.
- App Store texts, privacy answers and screenshots: `store/ASC-es-MX.md`. **China is excluded.**

## AI cost (decision needed)
Estimates from Anthropic's list prices (December 2026) for about 3,500 tokens in and 900 out per analysis. Not measured with real photos yet.

| `BOCADO_MODEL` | Per photo | Per 1,000 |
|---|---|---|
| `claude-haiku-5-5` | $0.0008 | $0.80 |
| `claude-sonnet-5-6` | $0.016 | $16 |
| `claude-opus-5-5` (code default) | $0.032 | $32 |

A yearly subscriber who scans 3 meals a day makes about 1,095 analyses: about $35 on Opus, more than the $29.99 they pay; $17.50 on Sonnet; $0.90 on Haiku. Set `BOCADO_MODEL` on purpose, use prepaid credit with auto-reload off, and keep `MAX_DAILY_SCANS` low at first.

## Test build (no AI, no payments)
With no `EXPO_PUBLIC_API_URL` the app runs in demo mode with sample results.
`eas build -p android --profile preview` makes an APK where the paywall unlocks Pro without paying.

## Going live
1. Owner approves the AI cost. Claude API account with prepaid credit (console.anthropic.com), API key.
2. Deploy `server/` to Netlify as site `snowpark-bocado` (base directory `server`). **Claim this site name before building the app.** If it is taken, choose another and replace it in `eas.json`, `src/lib/legal.ts` and `store/ASC-es-MX.md`. Never use `bocado-calorias.netlify.app`: it belongs to a different app, and builds pointed there would send it people's photos. The team must be on a credit-based plan (Free is enough): the analysis runs in a background function, which the older Free, Starter and Pro plans do not have.
3. Netlify environment variables: `ANTHROPIC_API_KEY`, `BOCADO_MODEL`, `RC_SECRET_KEY` (RevenueCat secret key, v1; without it paying users are treated as free). Optional: `MAX_DAILY_SCANS` (500), `INTERNAL_SECRET`, `FREE_SCANS`, `PRO_DAILY_LIMIT`, `TRIAL_DAILY_LIMIT`, `IP_FREE_DAILY`.
4. Without `ANTHROPIC_API_KEY` the legal pages still work, and the app answers "El análisis no está disponible ahora" and offers adding by hand. Do not submit to review in that state.
5. TestFlight, signed in to Expo as the project owner: `eas init` once (it writes the project ID to `app.json`, commit it), then `eas build -p ios --profile production --auto-submit`. The RevenueCat public key is already in `eas.json`.

The GitHub workflow in `.github/workflows` is not used for releases.

## Checks
`npx tsc --noEmit`, `node server/test.mjs`, `node store/check.mjs`. Screenshots: see `store/tools/shots.mjs`.
