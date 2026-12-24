# App Review pack

Product IDs in point 4 are proposed. Update them if the final ones differ.

## Notes to paste into App Store Connect (App Review Information)

Fill in the two brackets in point 10 after testing on a real iPhone. 1909 of 4,000 characters.

```
1. PURPOSE: Noorvia shows the five daily Muslim prayer times for the user's place, the qibla direction, a dhikr (remembrance) counter, a daily Quran verse and dua, and a Ramadan countdown.
2. ACCESS: No account or login. Tap "Set my place", then "Use my location" or search for a city, then "These look right". All features are reachable from the five tabs.
3. FREE: Prayer times, a reminder at each prayer, qibla, dhikr counter, daily verse and Ramadan countdown need no purchase. The app has no ads for anyone.
4. PREMIUM: Settings > See Premium. Two auto-renewable subscriptions, noorvia_premium_weekly and noorvia_premium_yearly (free trial for eligible users where offered). They unlock early, Suhoor, Friday and daily-verse reminders, four themes, a 30-day timetable, and custom dhikr with history. Prices are read from the App Store. "Continue with free" and the X close the screen. Restore purchases is on that screen and in Settings.
5. LOCATION: Used only while the app is open, to calculate times and qibla on the device. It is not sent to us. If refused, the user picks a city. The live compass needs location access for true north; without it the bearing in degrees is shown.
6. COMPASS: Needs an iPhone with a magnetometer. Where there is none, the app shows the bearing and says so.
7. SERVICES: Apple geocoding (town name) and RevenueCat (subscription status). Prayer times use the open-source Adhan library on the device. No AI service and no server of ours.
8. CONTENT: Arabic Quran text from the Tanzil Project, unchanged, CC BY 3.0. English translation by Marmaduke Pickthall, 1930. The app says its times are calculated estimates, not religious rulings (Settings > Sources and accuracy).
9. REGIONS: Features are the same everywhere. The suggested calculation method depends on the country and can be changed.
10. TESTED ON: [iPhone model, iOS version]. Screen recording attached: [file or link].
```

## Screen recording, on a real iPhone (about 2 minutes, one take)

Delete the app first so the permission prompts appear. Use a sandbox Apple Account.

| # | Show | What must be visible |
|---|---|---|
| 1 | Home Screen, open Noorvia | App icon, launch screen, welcome |
| 2 | Set my place, Use my location | The location prompt with our sentence, tap Allow While Using |
| 3 | Today's times, Calculation, Change, Done, These look right | The method list and both Asr choices |
| 4 | Turn on reminders | The notification prompt, tap Allow |
| 5 | Premium screen appears, tap Continue with free | Both prices, trial terms, Restore, Terms, Privacy, and that it closes |
| 6 | Today, scroll to the bottom | Sun path, times, Ramadan countdown, verse |
| 7 | Qibla, turn slowly until it says you are facing the qibla | Live compass movement |
| 8 | Dhikr, tap about 10 times, undo, reset | Counter works without paying |
| 9 | Verse, save one | Arabic, translation, reference |
| 10 | Settings, Sources and accuracy | Accuracy limits and "not a religious ruling" |
| 11 | Settings, See Premium, tap Privacy and Terms | Both pages open |
| 12 | Buy Yearly in sandbox | Apple's sheet with the same price and trial |
| 13 | Choose Tilework, set a 15-minute early Fajr reminder, open the timetable | What Premium unlocks |
| 14 | Settings, Manage subscription, back, Restore purchases | Both work |

## Check before anyone presses Submit

- [ ] The three pages on the support site open on a phone
- [ ] Both subscriptions are Ready to Submit, with a review screenshot, and are attached to version 1.0
- [ ] Paid Apps Agreement, tax and bank details are Active in App Store Connect
- [ ] Prices on the paywall equal App Store Connect for US, UK and one euro country (sandbox accounts)
- [ ] Weekly buy, yearly trial, cancel, decline and restore all tried in sandbox
- [ ] Location refused: city search and bearing still work
- [ ] Airplane mode: times still show, the paywall says prices did not load
- [ ] A prayer reminder arrived with the phone locked
- [ ] Qibla compared with a known direction or a mosque
- [ ] Today's times compared with two local mosques
- [ ] Description includes the Terms and Privacy links
