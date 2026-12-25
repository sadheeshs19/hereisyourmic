# Declarations

Checked against the code on 25 December 2026. "Yours to confirm" marks what code cannot prove. App Store Connect may word a question differently: read it before you choose.

## App Privacy

**Do you or your third-party partners collect data from this app?** Yes

**Is any of it used for tracking?** No, for every type.

Tick these nine. For each one: purpose **App Functionality** only, **linked to the user: Yes**, **tracking: No**.

| Apple's category | Data type | What it is in TwoPad | Where in the code |
|---|---|---|---|
| Contact Info | Name | The name you type. It can be a nickname. | `cloud.ts` setProfile |
| User Content | Emails or Text Messages | Notes to your partner | `cloud.ts` change |
| User Content | Photos or Videos | A photo you choose, with location details removed | `photo.ts`, `cloud.ts` photos |
| User Content | Gameplay Content | Moves, drawings, guesses, picks and scores | `engine.ts` |
| User Content | Customer Support | Reports: a reason, your words, a copy of the note | `cloud.ts` report |
| User Content | Other User Content | Lists, doodles, answers, the anniversary date | `engine.ts` |
| Identifiers | User ID | The random Firebase account number | `live.ts` signIn |
| Identifiers | Device ID | The notification address, sent through Expo | `notify.ts` pushToken |
| Other Data | Other Data Types | The time zone of whoever starts the pad, and who blocked whom | `pairing.tsx` tz, `cloud.ts` block |

Leave every other type unticked. In particular: email, phone, address, contacts, location, health, financial, purchases, browsing, search, advertising data, usage data, diagnostics.

**Yours to confirm:**
- **Device ID.** Apple does not name notification addresses. Declaring it is the careful choice.
- **Internet address.** Google's Firebase sign-in keeps IP addresses for a few weeks for security. TwoPad never reads or stores them, so they are treated here as covered by Device ID. They are not used to find a location.
- **Time zone.** It is a setting such as "Europe/London", used only to change the daily question at midnight. It is declared as Other Data, not as location.

## Tracking

| Question | Answer | Why |
|---|---|---|
| App Tracking Transparency prompt | Not used | No tracking, and `NSPrivacyTracking` is false |
| Advertising identifier (IDFA) | No | No package in the app touches AdSupport or App Tracking Transparency |
| Ads, analytics, attribution | None | None in the code. Firebase's analytics files are in the package but not in the built app. |

## Encryption (export compliance)

| Question | Answer |
|---|---|
| Does the app use encryption? | Only what iOS provides: HTTPS and the keychain |
| Standard question in App Store Connect | None of the algorithms mentioned above |
| Documents to upload | None |

The build already says this (`ITSAppUsesNonExemptEncryption` is false), so the question should not appear. TwoPad has no encryption of its own and makes no end-to-end claim.

## Age rating

Expected result from the answers: 4+. **Then raise it to 13+**, because the terms and the welcome screen say 13 or older.

| Question | Answer | Why |
|---|---|---|
| Parental controls | No | None |
| Age assurance | No | People tick "I am 13 or older". Nothing checks it. |
| Unrestricted web access | No | Links open only TwoPad's own pages, in Safari |
| User-generated content | Yes | Apple means broad distribution, and a pad reaches one person. Yes is the careful answer and does not raise the rating. |
| Social media | No | No feed, no discovery, nothing spread to many people |
| Messaging and chat | Yes | Two people write to each other |
| Advertising | No | None |
| Shared location | No | The app never asks for location |
| Dating and relationships | No | **Yours to confirm.** Yes would mean 18+. Apple's definition is connecting people through profiles, matching or introductions, or a romantic virtual companion. TwoPad has none: people pair by a code they already share. Robin, the demo partner, has a few scripted, affectionate lines and nothing sexual. |
| Profanity or crude humor | None | None in the app's own words |
| Horror or fear themes | None | None |
| Alcohol, tobacco or drug use or references | None | None in any question, card or word |
| Medical or treatment information | None | None |
| Health or wellness topics | No | None |
| Mature or suggestive themes | None | Affection only, such as "Running hug" |
| Sexual content or nudity | None | Forbidden by the rules |
| Graphic sexual content and nudity | None | Forbidden by the rules |
| Cartoon or fantasy violence | None | None |
| Realistic violence | None | None |
| Graphic or sadistic violence | None | None |
| Guns or other weapons | None | None |
| Simulated gambling | None | None |
| Gambling | No | None |
| Loot boxes | No | Nothing to buy |
| Contests | None | **Yours to confirm.** Tic-tac-toe has a winner, but there are no rankings or rewards. If you read Apple's wording more strictly, Infrequent still gives 4+. |
| Made for Kids | No | Not for under 13 |
| Age category override | 13+ | Matches the terms |

These answers cover what TwoPad itself contains. What two people write to each other is covered by the messaging answer.

## Content rights

**Does your app contain, show, or access third-party content?** Suggested: **No**. **Yours to confirm, because this is a legal statement.**

What the code shows:
- Questions, cards, icon and artwork were made for TwoPad. There are no feeds, music, video or licensed characters.
- Four fonts are by other people: Gabarito, Gaegu, Kalam and Cutive Mono. Each carries the SIL Open Font License, which allows use in apps.
- People can add their own photos. The terms forbid private pictures of someone who has not agreed.

If you count the fonts as third-party content, choose **Yes** and confirm that you have the rights.

## Everything else

| Question | Answer |
|---|---|
| Regulated medical device | No |
| Paid apps, tax and banking | Not needed for a free app without purchases |
| Game Center, Sign in with Apple, Apple Pay, HealthKit | Not used |
| Capabilities used | Push Notifications, App Groups |
| Device support | iPhone only, iOS 16.4 or later |
| Accessibility labels on the App Store page | Leave empty. Not tested on an iPhone. |
| EU trader status (Digital Services Act) | **Only you can answer.** If you are a trader, your address, phone and email appear on the EU page. |

Definitions used: [Apple's age ratings](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/), [Apple's privacy details](https://developer.apple.com/app-store/app-privacy-details/), [Google's Firebase privacy page](https://firebase.google.com/support/privacy) (read through search results only).
