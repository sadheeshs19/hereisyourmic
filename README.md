# Ayelle: Quran for Women

Expo (SDK 58) app. Arabic text from the Tanzil Project (CC BY 3.0, unchanged); English meaning is
Pickthall (1930, public domain), downloaded by `scripts/fetch-translation.mjs` when you run `npm install`.

## Try it on an Android phone (test build, no store)
1. `npm install` (also downloads the English meaning; check the log says "saved")
2. `npx eas-cli init` (once, makes the Expo project)
3. `npx eas-cli build -p android --profile preview`
4. Open the link EAS gives on the phone and install the .apk.

In preview builds no store is connected, so the paywall unlocks Premium on that phone without charging.

## Prices
The paywall only shows prices the store returns. If they don't load, it says so and offers to try again.
Preview builds have no store and show the US prices from App Store Connect: yearly $39.99, monthly $7.99,
weekly $2.99. The first week is free on yearly and monthly, and only shown to people Apple says can have it.

## iPhone build (EAS cloud)
1. Once: `npx eas-cli env:create --environment production --name EXPO_PUBLIC_REVENUECAT_IOS_KEY --visibility sensitive`
   and paste the RevenueCat public iOS key when asked. Never commit it.
2. `npx eas-cli build -p ios --profile production`. It stops early if the key is missing.
3. `npx eas-cli submit -p ios --latest` uploads to TestFlight. It does not send the app to App Review.

## Before a release
`npm run verify` typechecks, checks every verse reference and text contrast, and looks for old prices.
