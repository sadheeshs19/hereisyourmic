# Setting up TwoPad

Everything here needs your own accounts. Nothing on this list has been done yet. The app already runs without any of it in demo mode, with Robin, a pretend partner.

## A. See it on your iPhone first (no server, no store)

1. Create the Expo project. This adds a `projectId` to `app.json`; commit that change.
```bash
npx eas-cli@latest init
```
2. Make a private test build. Expo asks you to sign in to Apple and register your iPhone. Say yes when it offers to create the App Group and the three identifiers: `com.snowpark.twopad`, `com.snowpark.twopad.widget` and `com.snowpark.twopad.notify`.
```bash
npx eas-cli@latest build --platform ios --profile demo
```
3. Install it, go through the welcome, choose the demo, add the widget. Settings has a "preview Premium" switch in builds without a store key.

All three identifiers must have the App Group `group.com.snowpark.twopad`, and the first two need Push Notifications. If signing fails, check these at developer.apple.com under Identifiers.

## B. Server: Supabase

1. Create a project at supabase.com. The free plan is enough to test.
2. Authentication, Sign In / Providers: turn on **Allow anonymous sign-ins**. Without this nobody can start a pad.
3. SQL Editor: run `supabase/migrations/0001_twopad.sql`, then `supabase/migrations/0002_push_and_schedule.sql`. If the second stops at an extension, turn on `pg_net` and `pg_cron` under Database, Extensions, and run it again.
4. Project Settings, API Keys: copy the project URL and the **publishable** (or `anon`) key. Never use the secret or `service_role` key in the app.
5. Save both in Expo, environment **production**, visibility plain text or sensitive (not secret, because the app has to contain them):
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_KEY`
6. Before launch, read Authentication, Rate Limits: anonymous sign-ins are limited per hour for each network. Consider turning on a CAPTCHA only if abuse appears; the app does not support one yet.

**Free plan limits to know:** a project pauses after a week without activity, and allows 500 MB of database, 1 GB of photos and 200 people with the app open at once. A paused project means no pad works, so plan for the paid plan at launch. That is your decision; nothing has been bought.

## C. Alerts

`eas credentials` creates the Apple push key (choose iOS, production, Push Notifications). Nothing else: the database sends alerts through Expo's free push service.

Optional, for a fresher widget on iOS 26 and later even when alerts are off:
1. At developer.apple.com, Keys, create an APNs key. Keep the `.p8` file private.
2. Set these four Supabase secrets under Edge Functions, Secrets: `WIDGET_PUSH_SECRET` (any long random text), `APNS_KEY_P8`, `APNS_KEY_ID`, `APPLE_TEAM_ID`.
3. Deploy the function:
```bash
npx supabase functions deploy widget-push --no-verify-jwt
```
4. In the SQL Editor add two rows to `app.config`: `widget_push_url` (the function's address) and `widget_push_secret` (the same random text).

## D. Subscriptions

The prices below are approved. The products have not been created yet.

1. App Store Connect: sign the Paid Apps agreement, create the app (`TwoPad: Couples Shared Notepad`, `com.snowpark.twopad`), and one subscription group with:
   - `twopad_weekly`, 1 week, $3.99, no trial
   - `twopad_yearly`, 1 year, $24.99, introductory offer: 7 days free for new subscribers
2. RevenueCat: the project, App Store app, entitlement `premium`, both products and the current offering `default` (packages `$rc_annual` and `$rc_weekly`) exist. Still to do: upload the In-App Purchase key (`.p8`) in the app's settings there.
3. Save the App Store public key (starts with `appl_`) in Expo's production environment as `EXPO_PUBLIC_RC_IOS_KEY`.

The app shows whatever price and trial the App Store returns, so no price is written in the code.

## E. Web pages

The app links to `https://twopad.netlify.app`. Whether that address is free has not been checked. If you use another one, change `SITE` in `src/lib/legal.ts`.

1. Create a Netlify site from the `site` folder.
2. Read the privacy policy and terms. They are drafts, not legal advice.
3. Make sure `snowparkinteractive@gmail.com` is read daily: the terms promise a look at reports within 24 hours.

## F. Looking after reports

Reports are in Supabase, Table Editor, `reports`, with a copy of the reported note. Add a daily reminder to look. To remove an account, delete the person under Authentication, Users, then their pad in the `pads` table.

## G. Store build, when you decide

```bash
npx eas-cli@latest build --platform ios --profile production
```
It stops with a plain message if a key from B or D is missing or is a secret key. It does not submit anything.

## Known limits

- There is no password. A new iPhone keeps the pad only through a direct transfer or an encrypted backup. Sign in with Apple could be added later.
- iOS decides when widgets redraw. New notes ask for a refresh, but it can take a while.
- Premium is checked on the phone, not on the server. Each person's subscription is their own, but the other person can see and play whatever a subscriber starts.
- iPhone only, iOS 16.4 or later, English.
