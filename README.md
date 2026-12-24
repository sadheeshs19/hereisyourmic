# Waqtara

Prayer times, qibla, dhikr, daily verse and Ramadan countdown for iPhone. Expo SDK 58, RevenueCat. Branch `noorly-app`.

- [Setup steps](docs/SETUP.md): App Store Connect, RevenueCat, site and EAS, in order
- [Launch plan](docs/LAUNCH.md): name, prices, store listing, screenshots, accuracy
- [App Review pack](docs/APP-REVIEW.md): notes, recording shot list, checklist
- `site/`: help, privacy and terms pages, ready to host

## Work on it

```
npm ci
npm test            # times, qibla, Hijri dates and every city
npm run typecheck
```

## Build with EAS

```
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_RC_IOS_KEY --visibility sensitive
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios --profile production --latest
```

`env:create` asks for the value; use the RevenueCat public App Store key. Never commit it. A production build stops if it is missing. `submit` uploads to TestFlight only and does not send the app to App Review.

`EXPO_PUBLIC_DEMO_STORE=1` shows test prices on a development server only.

## Credits

- Prayer times and test timetables (`scripts/fixtures`): [Adhan](https://github.com/batoulapps/adhan-js), MIT, Batoul Apps
- Arabic: Tanzil Quran Text, Copyright (C) 2007-2025 Tanzil Project, CC BY 3.0, unchanged
- English: Marmaduke Pickthall, 1930
- Cities: city-timezones, MIT
- Fonts: Reem Kufi, Figtree, Amiri Quran, SIL Open Font License
