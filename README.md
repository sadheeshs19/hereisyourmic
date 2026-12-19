# Ayelle: Quran for Women

Expo (SDK 58) app. Arabic text from the Tanzil Project (CC BY 3.0, unchanged); English meaning is
Pickthall (1930, public domain), downloaded by `scripts/fetch-translation.mjs` when you run `npm install`.

## Try it on an Android phone (test build, no store)
1. `npm install` (also downloads the English meaning; check the log says "saved")
2. `npx eas-cli init` (once, makes the Expo project)
3. `npx eas-cli build -p android --profile preview`
4. Open the link EAS gives on the phone and install the .apk.

In this build no store is connected, so the paywall unlocks Premium on that phone without charging.

## Store setup (not done yet)
- Bundle id / package: com.snowpark.ayelle
- RevenueCat entitlement `premium`, current offering with an annual package (3-day free trial) and a weekly package.
- Set EXPO_PUBLIC_REVENUECAT_IOS_KEY / EXPO_PUBLIC_REVENUECAT_ANDROID_KEY in the EAS production environment.
- Set PRIVACY_URL in src/screens/Me.tsx before release.
