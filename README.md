# Sundew: Drink Less for Women

Expo SDK 58 app (expo-router, RevenueCat via react-native-purchases 11.1.1, expo-notifications for a local daily reminder).
Bundle id com.snowpark.sundew. Entitlement "plus" (Sundew Plus). Offering should hold $rc_annual and $rc_monthly.
Prices always come from the store. See design/THEME-1.1.md for the 1.1 theme, Dew, and the planned move to $49.99/year.

Free: onboarding plan, daily check-in and drink log, weekly target, alcohol-free days, streak, money kept, calendar, craving tool, Get support page, reminder, lessons 1-3, 2 recipes.
Plus: lessons 4-30, insights and notes, all 12 recipes, the Sunday letter, three more skies.

Build 1.1: push sundew-theme-1-1 to the sundew-1-1-build branch. It builds on EAS and does not upload to App Store Connect.

## Test build on Android (no store needed)
    npm install
    npx eas-cli init            # creates the Expo project, once
    npx eas-cli build -p android --profile preview
The preview profile sets EXPO_PUBLIC_TEST_UNLOCK=1, so the paywall unlocks Plus without paying.

## Store build
Set EAS env var EXPO_PUBLIC_RC_IOS_KEY (production) to the RevenueCat Sundew App Store public key, then
    npx eas-cli build -p ios --profile production --auto-submit
Before submitting: replace the privacy link in src/lib/legal.ts.

## Web preview
EXPO_PUBLIC_TEST_UNLOCK=1 npx expo export -p web --output-dir ../sundew-web, then python3 preview/build.py ../sundew-web out.html (fonts and JS inlined into one page).
preview/flow.js taps through every screen in jsdom (node flow.js out.html).

## Store setup (done Dec 19, 2026)
- App Store Connect: "Sundew: Drink Less for Women", Apple ID 6849487096, bundle com.snowpark.sundew, SKU sundew-ios.
- Subscription group "Sundew Plus": com.snowpark.sundew.plus.yearly ($39.99, 1 week free) and com.snowpark.sundew.plus.monthly ($9.99).
- RevenueCat project "Sundew": entitlement "plus", offering "default" (current) with $rc_annual and $rc_monthly.
- The iOS public SDK key (starts appl_) is under RevenueCat > Sundew > API keys. Set it as EAS env var EXPO_PUBLIC_RC_IOS_KEY.
- Both subscriptions still need a review screenshot (the paywall) before the first submission.
