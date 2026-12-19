# Wagling (working name)

A 90-day plan for new puppy owners: potty timer sized to age, a 13-week plan, vaccine and worming reminders, and a socialising checklist.

- Expo SDK 58, expo-router, local notifications (expo-notifications), RevenueCat (react-native-purchases 11.1.1, entitlement `pro`).
- Free: Today screen, potty log, plan week 0 and 1, the People list of the socialising checklist, today's log.
- Wagling Plus: weeks 2 to 13, potty and health reminders, all socialising groups, 2-week log history.
- Planned prices (not created anywhere yet): $39.99 a year with 7 days free, or $4.99 a week.
- Test build: `npx eas-cli build -p android --profile preview` makes an APK where the paywall unlocks Plus without paying (`EXPO_PUBLIC_TEST_UNLOCK=1`).
- Before the store: real privacy link in `src/lib/legal.ts`, Expo project id, App Store Connect app, RevenueCat project and key.
