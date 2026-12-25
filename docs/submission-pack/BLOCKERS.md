# Before submitting

Not for pasting. Submit only when Sadheesh says so.

## 1. Web pages

- [ ] Read `site/privacy.html` and `site/terms.html`. They are drafts, not legal advice.
- [ ] Deploy them. In Netlify: Add new project, Import an existing project, GitHub, this repository, branch `twopad-app`. `netlify.toml` fills in the rest. Then Project configuration, Change project name, `twopad`. On 25 December 2026 Netlify answered "Not Found" there, so the name looks free. If it is taken, change `SITE` in `src/lib/legal.ts` and the addresses in this pack before building.
- [ ] Open the support, privacy, terms and invite pages on a phone.

## 2. The build

- [ ] A Codemagic build finishes and shows in TestFlight.
- [ ] The three provisioning profiles include the App Group `group.com.snowpark.twopad`: app, `.widget` and `.notify`. The app's profile also includes Push Notifications.
- [ ] The Apple push key is saved in Expo. Without it no alert arrives.
- [ ] Build number: `codemagic.yaml` counts up from the latest App Store build, and there is none yet, so a second upload may be refused for reusing a number. `get-latest-testflight-build-number` should fix it.
- [ ] Internal or external TestFlight: `submit_to_testflight` is still `true`, left unchanged on purpose.

## 3. Two real iPhones

- [ ] Every row of the table in `docs/APP-REVIEW.md`, on the TestFlight build. The real Firebase project has passed. No iPhone has run the app yet.
- [ ] Above all: alerts with the app closed, both kinds of widget, a photo, a note for later, and a report arriving in Firebase.
- [ ] Every step of the review notes, exactly as written.
- [ ] Compare the ten screenshots with the phone.

## 4. Only the account holder can settle

- [ ] EU trader status.
- [ ] Content rights, Dating and relationships, and Contests: confirm the suggested answers in DECLARATIONS.md.
- [ ] Copyright and seller: "Snow Park Interactive" matches the developer account and owns the rights.
- [ ] Reports: name who reads `reports` in Firebase and the support inbox every day. The app promises a look within 24 hours.
- [ ] Deletions the policy promises are not automatic: reports after one year, unused accounts after two.
- [ ] Review contact: enter it in App Store Connect.
