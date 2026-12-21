# Bocado: Contador de Calorías (test version)

A Spanish-language calorie counter for Spain and Latin America: take a photo of a meal and get the dish, portions, calories and macros. Knows local dishes (tacos al pastor, chilaquiles, paella, tortilla de patatas, arepas, empanadas...).

- Expo SDK 58, Expo Router, RevenueCat (entitlement `pro`, offering with `annual` + `weekly`).
- Free: 3 photo or text scans. Pro: unlimited (fair use 30 a day, 10 a day during the free trial).
- Suggested prices (not okayed yet): $29.99/yr with 3 days free, $3.99/wk; Mexico MXN 349/yr, MXN 49/wk.
- AI: Claude through `server/` (Netlify), so the key never ships in the app. Model set by `BOCADO_MODEL` (default `claude-opus-5-5`, about 2 US cents a photo; `claude-haiku-5-5` is about 0.05 cents). Server-side refusal fallback is on.
- The diary, profile and weights are stored only on the phone. Photos are deleted from the server after each analysis.

## Test build (no AI, no payments)
With no `EXPO_PUBLIC_API_URL` the app runs in demo mode with sample results.
`eas build -p android --profile preview` makes an APK where the paywall unlocks Pro without paying.

## Going live
1. Claude API account with credit (console.anthropic.com), API key.
2. Deploy `server/` to Netlify as site `bocado-calorias` (base directory `server`). Set `ANTHROPIC_API_KEY` and `RC_SECRET_KEY`. Optional: `BOCADO_MODEL`, `INTERNAL_SECRET`, `FREE_SCANS`.
3. Support email is snowparkinteractive@gmail.com (already in `server/public/index.html` and the app).
4. App env: `EXPO_PUBLIC_RC_IOS_KEY` (GitHub secret `BOCADO_RC_IOS_KEY`), `EXPO_PUBLIC_SUPPORT_EMAIL`.
5. Push to `bocado-ios-test` to check the iPhone build, `bocado-ios-build` to upload to TestFlight.
