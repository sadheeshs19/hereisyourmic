# Roomlark launch file

Checked 24 December 2026. Nothing here has been submitted to App Review.

## 1. Name and IDs
| | |
|---|---|
| Name | Roomlark (Roomly is already used by several room-design apps) |
| Bundle ID | `com.snowpark.roomlark` |
| Yearly product | `com.snowpark.roomlark.pro.yearly` |
| Weekly product | `com.snowpark.roomlark.pro.weekly` |
| RevenueCat | Project Roomlark, entitlement `pro`, offering `default` |

The name had no match in a US App Store search or a web search. That is not a trademark check: search USPTO and EUIPO before paying for ads.

## 2. Setup, in order
1. **First TestFlight build.** On the laptop, in Command Prompt:
   `cd /d C:\Users\sadhe && git clone -b roomly-app https://github.com/sadheeshs19/hereisyourmic roomlark && cd roomlark && npm ci && npx eas-cli@latest build -p ios --profile testflight --auto-submit`
   Say yes to creating the Expo project and the signing keys. Then commit the `projectId` that Expo adds to `app.json`.
2. **fal.** Make an account at fal.ai, add a small prepaid balance, leave auto top-up off, and create an API key.
3. **RevenueCat secret key.** In project Roomlark, create a **v1** secret API key.
4. **Netlify.** New site from this repo, branch `roomly-app`, base directory `server`, site name `roomlark`. Add the variables `FAL_KEY`, `RC_SECRET_KEY` and `IP_SALT` (any long random text). Deploy.
5. **Connect the app.** Add `"EXPO_PUBLIC_API_URL": "https://<your site>.netlify.app"` to `build.production.env` and `build.testflight.env` in `eas.json`. If the site isn't `roomlark.netlify.app`, use its real address everywhere below too.
6. **RevenueCat to Apple.** Upload the In-App Purchase key and an App Store Connect API key in the Roomlark app settings.
7. **Create both subscriptions** in App Store Connect with the IDs above and the prices in section 4, in one subscription group.
8. **Test** on a real iPhone: a redesign in each style, a sandbox purchase, restore, no connection.
9. `npx eas-cli@latest build -p ios --profile production --auto-submit` (uploads to TestFlight; it does not send the app to App Review)

## 3. What a redesign costs
The app uses FLUX.2 [klein] 4B edit on fal. List price: $0.014 for the first megapixel, $0.001 for each extra one.

| Render | Size | fal klein (default) | Gemini Nano Banana 2.1 |
|---|---|---|---|
| Free | about 1 MP | $0.014 | about $0.034 |
| Pro | about 3 MP | $0.016 | about $0.050 (2K) |

To switch to Gemini, set `IMAGE_PROVIDER=gemini` and `GEMINI_API_KEY`. The app's permission screen and `privacy.html` name fal, so change both before switching. **Neither route has been tested with a real key**, so judge quality on 10 real rooms before launch.

### Limits already in the server
| Limit | Default | Worst case on fal |
|---|---|---|
| Free AI redesigns per install, for life | 1 | $0.014 |
| Free redesigns per network a day | 3 | $0.042 |
| All free redesigns a day | 200 | $2.80 a day |
| Trial user | 10 a day | $0.48 over 3 days |
| Pro user | 30 a day, 300 a month | $4.80 a month |
| Everyone, all renders a day | 1,500 | $24 a day |

Each one is a Netlify variable (`FREE_RENDERS`, `IP_FREE_DAILY`, `FREE_DAILY_TOTAL`, `TRIAL_DAILY`, `PRO_DAILY`, `PRO_MONTHLY`, `TOTAL_DAILY`). If you change a Pro or trial limit, change the paywall note and `terms.html` too. Raise `TOTAL_DAILY` as paying users grow, or they will be told the app is busy.

A yearly subscriber who used all 300 every month would cost about $58 a year, more than you would earn from them. Break-even is about 177 redesigns a month at Apple's 15% rate.

## 4. Prices to set in App Store Connect
| Plan | US price | Trial | You keep at 15% / 30% |
|---|---|---|---|
| Yearly | $39.99 | 3 days free, new subscribers | $33.99 / $27.99 |
| Weekly | $5.99 | none | $5.09 / $4.19 |

These are proposals. The paywall has no typed-in prices: it shows the App Store's own price, period and trial for the user's country, and offers a trial only to people who can get one. If prices don't load, buying is switched off. **Before launch, compare the paywall with App Store Connect on a real iPhone.**

## 5. Store listing
- **Name** (28): Roomlark: AI Interior Design
- **Subtitle** (25): Home, House & Room Design
- **Keywords** (95): `decor,makeover,remodel,bedroom,kitchen,bathroom,living,furniture,decorate,boho,paint,renovation`
- **Promotional text**: See your room in a new style before you buy anything. Take one photo, pick a look, and slide between before and after.
- **Category**: Lifestyle. Second: Graphics & Design.
- **Copyright**: 2026 Snow Park Interactive

US search popularity out of 100 (ASOWorld): house design 65, ai home design 51, room design 48, interior design 46, ai room design 45, ai interior design 44, decor 44, furniture 43, decorate 42, remodel 34, kitchen design 33, room makeover 30. "Room planner" scores 51 but is left out, because Roomlark doesn't draw floor plans.

**Description**

> Take a photo of your room and see it in a new style.
>
> Pick Scandinavian, modern, boho or luxury. Choose whether to keep your furniture or change it. Then drag the slider to compare before and after.
>
> FREE
> - One AI redesign of your own room
> - Colour previews on your photos, made on your iPhone
> - A sample room to try in every style
> - A short quiz that finds your style
> - Saved designs with colours and pieces to look for
>
> ROOMLARK PRO
> - Unlimited AI redesigns (fair use: 30 a day, 300 a month, 10 a day during a free trial)
> - High-resolution images
>
> No account needed. Your photo is sent to our AI provider only when you ask for a redesign and agree to it.
>
> Roomlark Pro is an automatically renewing subscription. Payment is charged to your Apple Account. It renews unless you cancel at least 24 hours before the period ends. Manage it in your account settings.
>
> Terms: https://roomlark.netlify.app/terms.html
> Privacy: https://roomlark.netlify.app/privacy.html

## 6. Screenshots (6.9-inch, 1320 x 2868)
Use real redesigns made by the live app, from room photos you own. No people, names or papers in view. Don't use the drawn sample room as if it were an AI result.

| # | Headline | Screen |
|---|---|---|
| 1 | See your room in a new style | Living room, slider in the middle, Scandinavian |
| 2 | One photo is all it takes | Photo and style chips |
| 3 | Four styles, same room | One photo in all four styles |
| 4 | Keep your furniture, or don't | The two furniture choices with a result |
| 5 | Find your style in five questions | Quiz result with its colours |
| 6 | Save it and share it | Design page with colours and pieces |

## 7. App privacy answers
| Data | Why | Linked to the user | Tracking |
|---|---|---|---|
| Photos | App functionality | No | No |
| User ID (random app ID) | App functionality | No | No |
| Purchase history (RevenueCat) | App functionality | No | No |

The policy, terms and support pages are drafts in `server/public/`. Have someone qualified read the policy and terms if you can.

## 8. App Review notes (Guideline 2.1)
Paste into App Review Information once every line is true. Fill in every [bracket].

> Roomlark shows a user's room in a new interior style from one photo. It is for people planning to decorate. It is free to use, with an optional automatically renewing subscription.
>
> No account or login is needed.
>
> To test: 1) Open the app and take or skip the quiz. 2) Tap Redesign a room and choose a room photo (one is attached). 3) Pick a room and style. 4) Tap Redesign with AI, then Allow and continue. It takes up to a minute. 5) Drag the slider. The design is saved on the home screen.
>
> Free without paying: one AI redesign, unlimited colour previews made on the device, the sample room, the quiz and saved designs.
>
> Subscription: tap Roomlark Pro on the home screen, or start a second AI redesign. Products: com.snowpark.roomlark.pro.yearly, com.snowpark.roomlark.pro.weekly. Restore is on the paywall and in Settings.
>
> External services: fal (runs the AI image model), Netlify (our server), RevenueCat (subscription status), Apple In-App Purchase. Permission is asked before a photo is first sent, naming fal. Our server does not store photos.
>
> Images are private to the user; there is no public sharing or social feature. Users can report an image from the design page.
>
> The app works the same in all regions. It is not in a regulated industry. The sample room is our own drawing.
>
> Tested on: [iPhone model, iOS version], [second device].
> Screen recording from a physical iPhone: attached.

Before sending: server live, spare fal balance for the review, both subscriptions attached to this version with a paywall screenshot each, all links open.

## 9. Recording shot list
On a real iPhone, screen recording, one take, about 2 minutes. Turn on Do Not Disturb. The free count survives a reinstall, so use a phone that hasn't used its free redesign yet.

1. Home Screen, tap the Roomlark icon.
2. Welcome screen, all five quiz questions, the match.
3. Try it on my room, Take a photo, the camera permission prompt, take the photo.
4. Pick room, style, furniture and feel.
5. Redesign with AI, read the permission screen slowly, Allow and continue.
6. Wait for the result without cutting. Drag the slider both ways.
7. Save or share, Save Image.
8. Back to Home: the design is saved. Open it again.
9. Try another look, then Make a free colour preview: works without paying.
10. Start another AI redesign: the paywall. Hold 5 seconds on both prices, the trial and the renewal text. Open Terms and Privacy.
11. Buy yearly with a sandbox account, then make a high-resolution redesign.
12. Settings: Restore purchases, Manage subscription, How the AI uses your photo, Delete all designs.
