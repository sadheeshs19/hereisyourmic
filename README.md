# Quillbill

Invoice and estimate maker (Expo SDK 58, TypeScript). Everything is saved on the phone (AsyncStorage); no server.

- Free: make invoices and estimates, preview, mark paid, clients.
- Pro (paywall): sending the PDF, printing, unlimited invoices. Plans: yearly with 3-day trial, weekly (sample prices until RevenueCat is set up).
- Purchases: RevenueCat (react-native-purchases). Set EXPO_PUBLIC_RC_IOS_KEY / EXPO_PUBLIC_RC_ANDROID_KEY. EXPO_PUBLIC_TEST_PURCHASES=1 unlocks Pro locally for testing.
- Bundle id: com.snowpark.quillbill

Run: `npm install`, then `EXPO_OFFLINE=1 npx expo start`.
Checks done: `npx tsc --noEmit` clean; web and Android bundles export. Not yet run on a device.
