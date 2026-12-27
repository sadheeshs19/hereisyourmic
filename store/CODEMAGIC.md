# Build and upload with Codemagic

Workflow `ios-release` ("Melo Piano iOS release") in `codemagic.yaml`. It starts only by hand. It builds, checks the finished app and uploads it to App Store Connect. It does not send anything to App Review or beta review.

## Set up once

| What | Where | Value |
|---|---|---|
| App ID | developer.apple.com, Identifiers | `com.snowpark.melopiano` |
| App record | App Store Connect, Apps, "+" | Name "Melo Piano", bundle ID above, SKU `melopiano-ios` (done: Apple ID 6852838774) |
| Subscriptions | App Store Connect, Melo Piano, Subscriptions | Group "Melo Plus": `com.snowpark.melopiano.plus.monthly` $9 and `com.snowpark.melopiano.plus.yearly` $89, each with a free first month (done) |
| RevenueCat | Project "Melo Piano", app "Melo Piano (App Store)" | Entitlement `pro`, offering `default` with `$rc_monthly` and `$rc_annual` (done). Its public key is in `codemagic.yaml` and `eas.json` |
| App Store Connect API key | Codemagic, Integrations, Developer Portal | The existing `codemagic-asc` key (same as Wagling and Sprechprobe) |
| Distribution certificate | Codemagic, Code signing identities, iOS certificates | The Apple Distribution certificate already used for the other apps |
| Provisioning profile | Codemagic, Code signing identities, iOS provisioning profiles | New: type App Store, app ID `com.snowpark.melopiano`, made with that same certificate. Suggested name: `melopiano_app_store` |

## Every build

1. In Codemagic, start a new build: branch `melo-piano-app`, workflow `ios-release`.
2. Wait for the email from App Store Connect. The build then appears under TestFlight.

The lessons page (`src/page.ts`) is rebuilt from `web/` on every build, so changes to lessons go in `web/`.
