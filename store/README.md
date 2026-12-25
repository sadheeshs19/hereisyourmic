# Store materials for Sprechprobe 34a

Nothing here has been entered in App Store Connect.

| Field | File or value |
|---|---|
| Name | Sprechprobe 34a |
| Subtitle, keywords, promotional text, description | `de-DE/`, `en-US/` |
| What's New | `whats_new.txt`. Apple shows this field only from the second version on |
| Category | Education |
| Primary language | German |
| Copyright | 2026 Sadheesh Dharmaraj |
| App price | Free |
| Availability | All countries except China mainland |
| Support URL | https://sprechprobe-34a.netlify.app/support.html |
| Privacy policy URL | https://sprechprobe-34a.netlify.app/privacy.html |
| Terms | The app links to Apple's standard licence agreement. `server/public/terms.html` is an optional addition |
| In-app purchase | `com.snowpark.sprechprobe.full`, non-consumable, 29,99 € once, no subscription, no trial |
| Screenshots | `screenshots/`, made as described in `source/README.md` |
| Review notes, recording | `review-notes.md`, `recording-shot-list.md` |
| Build and upload | `CODEMAGIC.md` |

## App Privacy answers (version 1.0, AI scoring not in the build)

- Purchases, purchase history: collected through RevenueCat, for app functionality, not used for tracking.
- Identifiers, user ID: RevenueCat's random ID, for app functionality, not used for tracking.
- Tracking: no.
- Answers and results stay on the phone. Apple handles speech recognition.

Compare these with RevenueCat's current App Privacy guide before you publish them. If a later build sets `EXPO_PUBLIC_API_URL`, answers are sent to our server and to Anthropic: update the privacy policy and these answers first.

## Before release

1. Put the web pages online. In Netlify: Add new project, import `sadheeshs19/hereisyourmic`, branch `sprechprobe-app`, project name `sprechprobe-34a`. `netlify.toml` does the rest. Or drag the folder `server/public` onto Netlify Drop and rename the project to `sprechprobe-34a`. Then open the privacy and support addresses above.
   The pages give no postal address. German law (§ 5 DDG) and Art. 13 GDPR may require one, so have this checked.
2. Have a §34a trainer check the questions, and native speakers the Arabic and Turkish.
3. In App Store Connect, sign the Paid Apps Agreement, complete tax and banking, and complete the EU trader status (Digital Services Act). Without a verified trader status Apple does not offer the app in the EU, and Germany is its main market. Apple asks traders for an address, phone number and email, and shows them on the EU product page.
4. Create the in-app purchase, add its price, texts and review screenshot (`screenshots/in-app-purchase/`), and attach it to version 1.0.
5. Add the App Store in-app purchase key in RevenueCat.
6. Build, test a purchase and a restore through TestFlight, record the video, submit.
