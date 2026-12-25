# Build and upload with Codemagic

Workflow `ios-release` ("Sprechprobe iOS release") in `codemagic.yaml`. It starts only by hand. It builds, checks the finished app and uploads it to App Store Connect. It does not send anything to App Review or beta review.

## Set up once

| What | Where in Codemagic | Value |
|---|---|---|
| App Store Connect API key | Integrations, Developer Portal | Must be named `codemagic-asc`, the same one Wagling uses |
| Distribution certificate | Code signing identities, iOS certificates | The Apple Distribution certificate (.p12) that Wagling already uses |
| Provisioning profile | Code signing identities, iOS provisioning profiles | New: type App Store, app ID `com.snowpark.sprechprobe`, made with that same certificate. Suggested reference name: `sprechprobe_app_store` |

Create the profile at developer.apple.com, Certificates, Identifiers & Profiles, Profiles, "+", App Store Connect. The certificate and profile are matched by bundle ID, so the reference names are free to choose.

No environment variables or groups are needed. `EXPO_PUBLIC_RC_IOS_KEY` (RevenueCat's public iOS key) is read from `eas.json`. To use another value, add a variable with that name in Codemagic.

## Every build

1. In Codemagic, start a new build: branch `sprechprobe-app`, workflow `ios-release`.
2. Wait for the email from App Store Connect. The build then appears under TestFlight.

Build numbers are 100 plus Codemagic's own counter, so the first is at least 101 (builds 1 and 2 came from Expo). After the first upload, don't go back to `eas build`: its counter continues at 3, which Apple would refuse for version 1.0.0.

Before the upload, `scripts/ios_release.py` stops the build if a permission text is missing (ITMS-90683), the build number is wrong or the RevenueCat key is not in the app.

Cost: Codemagic gives a personal account 500 free macOS minutes a month. Teams don't get them. Leave billing switched off to be sure that nothing is charged.
