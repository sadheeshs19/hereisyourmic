# Waqtara setup, in order

Nothing here sends the app to App Review.

## 1. Decide the prices

Proposal: $24.99 a year with 7 days free, $2.99 a week with no trial. See LAUNCH.md.

## 2. Put the support site online

1. In Netlify, add a new site by dragging in the `site` folder.
2. Rename it to `waqtara`. The address did not load on 24 Dec 2026, so it looks free; Netlify confirms it when you rename.
3. Open these on a phone: `/`, `/privacy.html`, `/terms.html`.
4. If you end up with another address, change `SITE` in `src/legal.ts` and the two links in LAUNCH.md before building.

## 3. App Store Connect record

1. developer.apple.com, Identifiers, +, App IDs, App. Explicit bundle ID `com.snowpark.waqtara`. In-App Purchase is on by default. Push Notifications is not needed.
2. App Store Connect, Apps, +, New App: iOS, name `Waqtara: Prayer Times & Qibla`, English (U.S.), the bundle ID above, SKU `waqtara`.
3. Check Business: the Paid Apps Agreement, tax and bank details must be Active.
4. App Information: privacy policy URL `https://waqtara.netlify.app/privacy.html`, category Lifestyle, second category Reference.
5. Version 1.0: support URL `https://waqtara.netlify.app/`. Put the terms link in the description.
6. Copy the Apple ID number from App Information. Add it to `eas.json` as `submit.production.ios.ascAppId`.

## 4. Subscriptions, with your final prices

1. Monetization, Subscriptions, new group `Waqtara Premium`. Both plans at the same level, since they unlock the same things.
2. Create `waqtara_premium_yearly` (1 year) and `waqtara_premium_weekly` (1 week). Product IDs cannot be reused, so check the spelling.
3. For each: price, all countries, English name and description, review screenshot of the paywall.
4. Yearly, Introductory Offer, Free, 1 week, new subscribers, if you keep the trial.
5. Add an English name for the group too.

## 5. RevenueCat

1. New project `Waqtara`, add an App Store app with bundle ID `com.snowpark.waqtara`.
2. Upload the In-App Purchase key (.p8), Key ID and Issuer ID. The key used for your other apps on the same Apple account works.
3. Add the App Store Connect API key too, so products can be imported.
4. Import the two products.
5. Entitlement with the identifier `premium` exactly. Attach both products.
6. Offering `default`, set as current: yearly in the Annual package (`$rc_annual`), weekly in the Weekly package (`$rc_weekly`).
7. Copy the public App Store key (starts with `appl_`). Do not paste it in chat or commit it.

## 6. EAS build

```
npm ci
npm test
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_RC_IOS_KEY --visibility sensitive
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios --profile production --latest
```

- `init` writes the Expo project ID into `app.json`. Commit that change.
- The build stops if the key is missing or is not an App Store key.
- `submit` uploads to TestFlight only.

## 7. Prove the prices match

On TestFlight, with a sandbox Apple Account, compare the paywall with App Store Connect:

| Plan | Country | App Store Connect | Paywall | Apple's purchase sheet |
|---|---|---|---|---|
| Yearly | US | | | |
| Weekly | US | | | |
| Yearly | UK | | | |
| Weekly | UK | | | |

Then work through the checklist in APP-REVIEW.md. Stop there: do not press Submit for Review.
