# Store materials for Sprechprobe 34a

Drafts. Nothing here has been entered in App Store Connect.

| Field | File or value |
|---|---|
| Name | Sprechprobe 34a |
| Subtitle, keywords, promotional text, description | `de-DE/`, `en-US/` |
| What's New | `whats_new.txt`. Apple shows this field only from the second version on |
| Category | Education |
| Primary language | German |
| Support URL | https://sprechprobe-34a.netlify.app/support.html |
| Privacy policy URL | https://sprechprobe-34a.netlify.app/privacy.html |
| Terms | The app links to Apple's standard licence agreement. `server/public/terms.html` is an optional addition |
| In-app purchase | `com.snowpark.sprechprobe.full`, non-consumable, planned 29,99 € |
| Review notes, recording, screenshots | `review-notes.md`, `recording-shot-list.md`, `screenshot-plan.md` |

## App Privacy answers (version 1.0, AI scoring not in the build)

- Purchases, purchase history: collected through RevenueCat, for app functionality, not used for tracking.
- Identifiers, user ID: RevenueCat's random ID, for app functionality, not used for tracking.
- Tracking: no.
- Answers and results stay on the phone. Apple handles speech recognition.

Compare these with RevenueCat's current App Privacy guide before you publish them. If a later build sets `EXPO_PUBLIC_API_URL`, answers are sent to our server and to Anthropic: update the privacy policy and these answers first.

## Before release

1. Replace every `[...]` placeholder in `server/public/*.html`, have the texts reviewed, then deploy `server/` to Netlify as `sprechprobe-34a`.
2. Have a §34a trainer check the questions, and native speakers the Arabic and Turkish.
3. Sign the Paid Apps Agreement and complete tax and banking details in App Store Connect.
4. Create the in-app purchase, add its price, texts and review screenshot, and attach it to version 1.0.
5. Add the App Store in-app purchase key in RevenueCat.
6. Build, test a purchase and a restore through TestFlight, record the video, submit.
