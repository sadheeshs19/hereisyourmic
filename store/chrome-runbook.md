# Posora setup runbook (Chrome)

Do the parts in order. Do not submit to App Review.

Rules for whoever runs this
- Never press Add for Review, Submit for Review or Submit to App Review. Save only.
- Never type, read aloud, screenshot or paste into chat any password, 2FA code, .p8 file or key. The owner does those.
- Refer to the RevenueCat key only as EXPO_PUBLIC_RC_IOS_KEY. Use the copy button and paste it only into Expo.
- If a name, bundle ID or product ID is refused, stop and ask. Product IDs cannot be changed or reused.

## 1. Netlify
1. Unzip posora-site.zip. app.netlify.com > Add new project > Deploy manually. Upload the folder that holds index.html.
2. Project configuration > Change project name > posora-app.
3. Open https://posora-app.netlify.app/ , /privacy.html and /terms.html. All three must load.
Name taken? Stop and report the name you got. The app has these links in its code.

## 2. Apple Developer
developer.apple.com/account > Identifiers > + > App IDs > App
- Description: Posora
- Bundle ID: Explicit, com.snowpark.posora
- Leave the default capabilities. Register.

## 3. App Store Connect: app record
Apps > + > New App
- Platform iOS. Name: Posora: Pose Guide Camera. Language: English (U.S.)
- Bundle ID com.snowpark.posora. SKU posora-ios. Full Access. Create.
App Information
- Subtitle: Photo poses and selfie timer
- Category: Photo & Video. Secondary: Lifestyle. Save.
- Copy the Apple ID number under General Information. (Report item A)
Pricing and Availability: price $0.00. Save.
App Privacy: policy URL https://posora-app.netlify.app/privacy.html

## 4. App Store Connect: subscriptions
Monetization > Subscriptions > + . Group reference name: Posora Pro
| | Yearly | Weekly |
|---|---|---|
| Reference name | Posora Pro Yearly | Posora Pro Weekly |
| Product ID | com.snowpark.posora.pro.yearly | com.snowpark.posora.pro.weekly |
| Duration | 1 year | 1 week |
| Availability | all countries | all countries |
| Price (United States) | 29.99 USD | 3.99 USD |
| Display name | Posora Pro Yearly | Posora Pro Weekly |
| Description | All 40 poses for one year | All 40 poses, billed weekly |
| Introductory offer | all countries, start today, no end date, Free, 3 days | none |
Keep Apple's suggested prices for other countries. Put both subscriptions on level 1.
Group localization, English (U.S.): Posora Pro, use the app name.
"Missing Metadata" is expected until the review screenshot is added later.

## 5. RevenueCat
Project "Poselle" > Project settings > rename to Posora.
Apps > Posora (App Store). Bundle ID must read com.snowpark.posora.
- OWNER: In-app purchase key configuration: upload the .p8, Key ID, Issuer ID. Save.
- OWNER: App Store Connect API: upload the .p8, Key ID, Issuer ID, vendor number. Save.
Check Product catalog: offering "default" is current, with Yearly = com.snowpark.posora.pro.yearly and Weekly = com.snowpark.posora.pro.weekly. Both unlock "pro".

## 6. Expo
1. expo.dev, account vishhhhhh8 > Create a project. Name Posora, slug posora. Copy the project ID. (Report item B)
2. Project settings > Environment variables > Add Variables
   - Name EXPO_PUBLIC_RC_IOS_KEY. Value: paste from RevenueCat > API keys > Posora (App Store) public key.
   - Environment: production only. Visibility: Sensitive. Save.
3. Project settings > GitHub: install the Expo GitHub App and link sadheeshs19/hereisyourmic. Base directory stays at the root.

## 7. Hand back
Report A (Apple ID number), B (Expo project ID), and any name that was refused. Neither ID is secret.
They go into eas.json (submit.production.ios.ascAppId) and app.json (extra.eas.projectId) before the build.

## 8. OWNER, PowerShell: first build
    git clone -b posely-app --single-branch https://github.com/sadheeshs19/hereisyourmic posora
    cd posora
    npm install
    npx eas-cli@latest login
    npx eas-cli@latest build --platform ios --profile production --auto-submit
Sign in to Apple when asked and accept new signing credentials. Let it set up an App Store Connect API key for submissions. This uploads to TestFlight only.

## 9. Later builds, from Chrome
expo.dev > Posora > Builds > Build from GitHub: ref posely-app, iOS, production. Or run the workflow "Posora iOS to TestFlight".
