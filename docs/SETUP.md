# Setting up TwoPad

Everything here needs your own accounts. Done so far: the bundle ID `com.snowpark.twopad` with Push Notifications, the App Store Connect record 6852042692, the Expo project, and the Firebase project `twopad-ce705` (Spark plan, Mumbai) with anonymous sign-in and the rules published. The app runs without any of it in demo mode, with Robin, a pretend partner.

## A. See it on your iPhone first (no server, no store)

1. The Expo project exists: `@vishhhhhh8/twopad`. Its `projectId` is in `app.json`.
2. Make a private test build. Expo asks you to sign in to Apple and register your iPhone. Say yes when it offers to create the App Group and the three identifiers: `com.snowpark.twopad`, `com.snowpark.twopad.widget` and `com.snowpark.twopad.notify`.
```bash
npx eas-cli@latest build --platform ios --profile demo
```
3. Install it, go through the welcome, choose the demo, add the widget.

All three identifiers must have the App Group `group.com.snowpark.twopad`, and the first two need Push Notifications. If signing fails, check these at developer.apple.com under Identifiers.

## B. Server: Google Firebase, free Spark plan

TwoPad uses two Firebase products: anonymous sign-in and the Firestore database. No card, no billing account, no server code. About 10 minutes.

1. Go to console.firebase.google.com and sign in with the Google account that should own TwoPad. Create a project named `TwoPad`. Turn Google Analytics **off**. Stay on the **Spark** plan: never press Upgrade.
2. Build, Authentication, Get started, Sign-in method, **Anonymous**: Enable, Save. Without this nobody can start a pad. If the page offers an upgrade to Identity Platform, leave it.
3. Build, Firestore Database, Create database:
   - Edition: Standard. Database ID: leave `(default)`. The free quota covers only one database, and the app looks only for this one.
   - Location: the region nearest most of your users. **It can never be changed.**
   - Start in **production mode**.
4. Firestore Database, **Rules**: delete what is there, paste all of `firebase/firestore.rules` from this repository, Publish. Until this is done the app cannot save anything. No indexes are needed.
5. Project settings (the gear), General, Your apps: add a **Web** app (`</>`), nickname `TwoPad`, without Hosting. It shows a few values. You need two: `projectId` and `apiKey`. Choose Web even though TwoPad is an iPhone app, because the app uses Firebase's JavaScript library.
6. Save both in Expo: the TwoPad project, Environment variables, environment **production**, visibility plain text (they are public by design and end up inside the app):
   - `EXPO_PUBLIC_FIREBASE_PROJECT_ID`
   - `EXPO_PUBLIC_FIREBASE_API_KEY`

Do not paste them in chat or commit them. Never create or upload a "service account" key: the app does not need one.

Do not add restrictions to the API key in Google Cloud. An iOS or website restriction would stop the app or the widget.

**Free limits, for all users together:** 1 GiB stored, 50,000 document reads and 20,000 writes a day. The count starts again around midnight Pacific time. Rough estimates, not measured on real phones:
- A note or a move is 2 to 4 writes and a few reads.
- A widget can read up to about 24 times a day for each phone, so reads run out first, somewhere around 1,000 to 2,000 active phones.
- A photo takes up to 0.4 MB, so 1 GiB holds at least 2,500 photos.

Without billing, Google should refuse requests over the limit until the next day. The app then says that nothing can be saved. Look at Firestore Database, Usage once a week after launch. Unlike Supabase's free plan, we found no rule that pauses an idle project.

## C. Alerts

`eas build` or `eas credentials` creates the Apple push key (choose iOS, production, Push Notifications). Nothing else: each iPhone sends alerts through Expo's free push service.

In Expo, leave **enhanced push security** off. With it on, alerts need a secret that an app must not contain.

## D. App Store record

Created: Apple ID 6852042692, `TwoPad: Couples Shared Notepad`, bundle ID `com.snowpark.twopad`, SKU `twopad`, free, China mainland excluded. The number is in `eas.json`. No in-app purchases and no subscriptions.

## E. Web pages

The app links to `https://twopad.netlify.app`, which is live. If you ever use another address, change `SITE` in `src/lib/legal.ts`.

1. Done: Netlify publishes the `site` folder from its production branch, `twopad-app`.
2. Read the privacy policy and terms. They are drafts, not legal advice.
3. Make sure `snowparkinteractive@gmail.com` is read daily: the terms promise a look at reports within 24 hours.

## F. Looking after reports

Reports are in Firebase, Firestore Database, Data, `reports`, with a copy of the reported note. Nothing alerts you, so add a daily reminder to look.

To remove someone: copy `target` from the report. In `pads`, delete the pad with the ID in the report, together with its subcollections. Then delete that ID under Authentication, Users, and in `people`.

## G. Store build and internal TestFlight

```bash
npx eas-cli@latest build --platform ios --profile production --auto-submit
```
Before building, Expo plays two people and a stranger on your real Firebase project: pairing, sync, the daily reveal, every game, widget data, block, unpair and delete. If anything fails, the build stops and says which step in B to fix. So a store build without a working backend cannot be made. The test people are erased afterwards.

To run the same check on its own, with the values saved in Expo:
```bash
npx eas-cli@latest env:exec production 'npm run check:live'
```

The build also stops if a Firebase value from B is missing. The upload goes to TestFlight only. It does not submit the app to App Review. Then, in App Store Connect, TestFlight, add an **internal** group with yourself and the second tester.

## Known limits

- There is no password. A new iPhone keeps the pad only through a direct transfer or an encrypted backup. Sign in with Apple could be added later.
- iOS decides when widgets redraw. New notes ask for a refresh, but it can take a while.
- A note for later shows once either person opens TwoPad after its time. The partner's iPhone plans its own alert, if TwoPad was open there after the note was written.
- There is no server code. The security rules decide who can read and write, including hidden answers and notes for later. Word filtering, and grouping of alerts, happen in the app only.
- Someone who takes the app apart could create junk data and use up the free limits. Google's App Check can reduce this later.
- iPhone only, iOS 16.4 or later, English.
