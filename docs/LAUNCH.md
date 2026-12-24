# Waqtara launch plan

## Name and IDs

- Name on the phone: **Waqtara**, from waqt, Arabic for time
- Name in App Store Connect: **Waqtara: Prayer Times & Qibla**
- Checked 24 Dec 2026: no app named Waqtara in App Store searches for the US and UK, or in a US Google Play search. App Store Connect gives the final answer when the record is created. No trademark check has been done.
- Rejected: Sakinly, Noorpath, Noorvia and Noorly (all taken), Fajrly (App Store search treats it as "Fairly")
- Status: new app. No App Store Connect record, subscriptions or RevenueCat project exist yet.
- Bundle ID: `com.snowpark.waqtara`
- Developer: Snow Park Interactive

## Prices: PROPOSAL ONLY, not decided

Nothing below exists in App Store Connect yet. The final prices are the ones set there.

| Proposed product ID | Length | Proposed US price | Proposed trial |
|---|---|---|---|
| `waqtara_premium_yearly` | 1 year | $24.99 | 7 days free |
| `waqtara_premium_weekly` | 1 week | $2.99 | none |

Subscription group: Waqtara Premium. RevenueCat: entitlement `premium`, offering `default` set as current, packages `$rc_annual` and `$rc_weekly`.

**How the paywall always matches:** the app contains no prices, and `npm test` fails if someone types one in. It shows the App Store's own localized price, and shows "Prices did not load" when it has none. Changing a price in App Store Connect changes the paywall with no new build. The trial text appears only when Apple says the person is eligible.

## Store listing (US English)

- Title (29/30): `Waqtara: Prayer Times & Qibla`
- Subtitle (26/30): `Namaz, Tasbih, Dhikr & Dua`
- Keywords (100/100): `athan,azan,muslim,salah,salat,finder,compass,ramadan,islamic,hijri,calendar,zikr,adhkar,counter,fajr`
- Category: Lifestyle first, Reference second. Age rating: answer the questionnaire; expected 4+.
- Promotional text: `Ramadan is expected around 8 February 2027. See the days left, your Fajr and Maghrib times, and a reminder at each prayer.`

Search popularity (0 to 100), AsoWorld, 24 Dec 2026:

| Keyword | US | UK |
|---|---|---|
| qibla finder | 51 | 55 |
| athan | 51 | 42 |
| muslim | 49 | 46 |
| prayer times | 48 | 51 |
| namaz time | 46 | not checked |
| dua | 42 | 44 |
| tasbih | 42 | 41 |
| namaz | 39 | 35 |
| salah | 35 | 36 |
| dhikr | 31 | 35 |

Each of these returns about 250 apps, so they are crowded. "Ramadan countdown" and "daily dua" score 5, so they are not worth title space. The app has no athan audio, so "athan" is only in the hidden keywords, never in visible text.

### Description

```
Waqtara shows prayer times for exactly where you are, and draws them on the path of the sun over your town.

FREE
• Fajr, Sunrise, Dhuhr, Asr, Maghrib and Isha by location or city
• A reminder at each prayer
• Qibla compass, with the bearing in degrees
• Dhikr counter with 33, 100 or no target
• A verse and a dua from the Quran each day, in Arabic and English
• Days left to Ramadan, and your Fajr and Maghrib times during it
• No account and no ads

MADE TO MATCH YOUR MOSQUE
Choose from 12 calculation methods, the earlier or later Asr, and move any time by a few minutes. Times are calculated on your phone, so they work offline.

PREMIUM (OPTIONAL)
• Early reminders, plus Suhoor, Friday prayer and a daily verse
• Four more themes
• A 30-day timetable to share
• Your own dhikr and your last 14 days

Prayer times, qibla and Ramadan dates are calculated estimates, not religious rulings. Please follow your mosque or local authority.

Premium is a weekly or yearly subscription charged to your Apple Account. It renews automatically unless cancelled at least 24 hours before the period ends. Manage it in your Apple Account subscriptions.

Terms: https://waqtara.netlify.app/terms.html
Privacy: https://waqtara.netlify.app/privacy.html
```

## Screenshots (6.9-inch iPhone, 1320 x 2868, taken from the real app)

Use London or New York. No personal names.

| # | Screen | Caption |
|---|---|---|
| 1 | Today, late afternoon | Prayer times on the path of your sun |
| 2 | Qibla, facing | Find the qibla anywhere |
| 3 | Today at night, reminders on | A reminder at each prayer |
| 4 | Dhikr at 21 of 33 | Count your dhikr |
| 5 | Today, Ramadan card | Ready for Ramadan |
| 6 | Verse | A verse and a dua every day |
| 7 | Themes in Settings | Five skies to choose from (note "Premium" on the image) |

## App privacy answers in App Store Connect

- Location: not collected (used on the device, never sent to us)
- Purchases, Purchase History: collected through RevenueCat for app functionality, not used for tracking
- Identifiers, User ID: RevenueCat's random ID. Check RevenueCat's current App Privacy guide for the linked or not linked answer.
- Tracking: no

## Accuracy

Source: Adhan 4.4.6 (Batoul Apps, MIT), run on the phone. `npm test` compares the app with the library's timetables for eight cities.

| City | Times checked | Largest difference |
|---|---|---|
| Doha, London, Makkah, Tehran | 72 each | 1 min |
| Dubai (2026 official timetable) | 900 | 1 min |
| Ankara | 144 | 2 min |
| Kuwait City | 72 | 2 min |
| Singapore | 2,196 | 2 min |

The Tehran comparison is with another calculator, not an official table. The UAE Asr offset is corrected in the app because 4.4.6 is 2 minutes behind the 2026 timetable.

Limits: mosques can round or add margins; Fajr and Isha are estimates at high latitudes; Hijri dates can differ by a day or two; iPhone compasses can be several degrees off.
