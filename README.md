# Quillbill

Invoice and estimate maker (Expo SDK 58, TypeScript). Everything is saved on the phone (AsyncStorage); no server.

- Free: unlimited invoices and estimates, sending and printing in the Clean design, logo, colors, clients, paid and late tracking.
- Pro: five more designs, payment reminders, no "Made with Quillbill" line. `src/lib/designs.ts` decides which designs are paid.
- Plans: yearly (3-day trial) and weekly. Prices and trial length are always read from the App Store. If it sends none, the plans screen says so and offers Try again.
- Purchases: RevenueCat (react-native-purchases). Set EXPO_PUBLIC_RC_IOS_KEY / EXPO_PUBLIC_RC_ANDROID_KEY. EXPO_PUBLIC_TEST_PURCHASES=1 unlocks Pro locally for testing.
- Bundle id: com.snowpark.quillbill

Run: `npm install`, then `EXPO_OFFLINE=1 npx expo start`.
The 1.1 design notes, icon options and App Store screenshots are in `design/`.
PDF layouts live in `src/lib/html.ts`; the small drawings of them in `src/components/invoice-art.tsx`. Change both together.
