# App Review

**Do not submit yet.** Sadheesh's latest instruction is to stop before App Review. Version 1.0 is prepared as free, with no in-app purchases, China mainland excluded. Submit only when Sadheesh says so.

## Order

1. Finish `docs/SETUP.md` and get the build into internal TestFlight.
2. Verify that build on two iPhones: do everything in the recording list below. Compare the screenshots with it.
3. Open the three web pages and the invite link on a phone. They must be live.
4. Check Firebase: the published rules match `firebase/firestore.rules`, Usage is far below the daily limits, and a test report shows in `reports`.
5. Fill in the App Store page from `docs/LAUNCH.md`, upload the ten screenshots, and paste the notes below. "Sign-in required" stays off.
6. Answer the declarations below. The account holder settles the open ones first.
7. Check: price Free, China mainland off, no in-app purchases, the right build attached.
8. Add for Review, then Submit.

### The gate: nothing is submitted until every row is ticked

The submitted app is the real one, working for two people. The pretend partner is only an extra for someone holding one phone.

| Feature | Real Firebase project (`npm run check:live`) | Two iPhones, TestFlight |
|---|---|---|
| Pairing by code, wrong and used codes | [ ] | [ ] |
| Notes, lists, doodles, photos on both phones | [ ] | [ ] |
| Daily question stays hidden, then opens for both | [ ] | [ ] |
| This or That, Would You Rather, tic-tac-toe, word chain, drawing, quiz | [ ] | [ ] |
| Note for later opens at its time | [ ] | [ ] |
| Home and Lock Screen widgets show the partner's note | data only [ ] | [ ] |
| Alerts arrive with the app closed, and open the right screen | cannot be checked | [ ] |
| Report arrives in Firebase | cannot be checked | [ ] |
| Unpair, block, delete account, on both phones | [ ] | [ ] |

## Declarations

### Clear from the code

| Question | Answer | Why |
|---|---|---|
| Messaging and chat | Yes | Two people write to each other |
| Social media | No | No feed and no discovery |
| Unrestricted web access | No | Links open only our own pages, in Safari |
| Advertising | No | None |
| Gambling, simulated gambling, loot boxes | No | None |
| Parental controls | No | None |
| Violence, sexual content, drugs, horror, medical content | None | None in our questions, words or art. What two people write to each other is covered by the messaging answer. |
| Regulated medical device | No | Not a health app |
| Encryption | Only what iOS provides (HTTPS and the keychain) | Already set in the build as exempt |
| Tracking | No | No ads, analytics or tracking code |

**App privacy.** All linked to the person, all for app functionality, none for tracking:

- Name: the name they type
- Emails or Text Messages: notes to a partner. Apple asks for this when an app has private messaging.
- Photos or Videos
- Gameplay Content: moves, drawings and scores
- Other User Content: lists, doodles, answers and the anniversary date
- User ID: the random account number
- Device ID: the notification address. Apple does not name this case; declaring it is the careful choice.

### Decided and still open

Sadheesh accepted the answers proposed here, so rows with a suggestion are settled. Rows 8 and 9 also need a named person and a read of the texts. Rows 1, 2, 4 and 10 have no suggestion, because only the account holder can answer them.

| # | Question | What is unclear | Suggestion |
|---|---|---|---|
| 1 | EU trader status (Digital Services Act) | Apple says only the developer can decide. A trader's address, phone and email appear on the EU page. | None. Use the status that is true for this account. |
| 2 | Content rights: does the app contain, show or access third-party content? | The app uses open-licensed fonts, and people can post photos that are not theirs. Everything else was made for TwoPad. | None. Read Apple's wording on the form. |
| 3 | User-generated content (age rating) | Apple defines it as "broad distribution". A pad reaches one person. | Yes, the careful answer, because the review notes cover guideline 1.2 |
| 4 | Contests (age rating) | Apple's definition includes competing "for rankings, rewards, or the achievement of personal goals". Tic-tac-toe has a winner, but no rankings or rewards. | None. Read the options on the form. |
| 5 | Age assurance (age rating) | People tick "I am 13 or older". Nothing checks it. | No, because nothing confirms the age |
| 6 | Final age rating | The terms say 13 or older. Apple's result may be lower. | If it is, raise it to 13+ to match |
| 7 | Customer Support (app privacy) | A report includes a reason and optional details. | Yes, the careful answer |
| 8 | Reports looked at within 24 hours | The app, terms and notes promise this. | Name who reads them, daily, or change the promise |
| 9 | Privacy policy and terms | They are drafts. Deletion of reports after one year and idle accounts after two years is not automatic. | Read and approve both, and agree to do those deletions |
| 10 | Seller and copyright | The web pages name Snow Park Interactive. | Check that it matches the developer account's legal name |
| 11 | Release after approval | Automatic or manual | Manual |

Accessibility labels on the App Store page are optional for now. Leave them empty until they have been tested on an iPhone.

## Notes to paste

Enter the review contact's name, email and phone directly in App Store Connect. They are not kept here because this repository is public.

> TwoPad is a shared notepad for two people who already know each other. It is not a dating app: there is no way to find or contact strangers, and no public content. Two people pair with a 6-character code.
>
> No login is needed. The app creates an anonymous account.
>
> Everything is free. There are no in-app purchases or subscriptions.
>
> TO REVIEW THE APP ON TWO DEVICES
> 1. On device A: open the app, tap Next twice, type any name, accept the terms, tap Next, then Start our pad. A 6-character code appears.
> 2. On device B: go through the welcome and type the code under Join.
> 3. Write on one device while the app is open on the other. The note appears on both. Then try the daily question and the games in the Play tab: each move shows on the other device.
> A code works for one person and expires after 7 days. A pad never has more than two people.
>
> IF YOU HAVE ONLY ONE DEVICE
> 1. Open the app, tap Next twice, type any name, accept the terms, tap Next.
> 2. Tap "Look around first with a pretend partner".
> 3. You are paired with Robin, a scripted partner on the device. A banner at the top says this is a demo. Robin replies to notes, answers the daily question and plays games a few seconds after you do. Nothing is sent to a server.
> 4. Skip the alerts and widget steps with Next, then tap Open our pad. The Play tab has the daily question and games. The Us tab has the day counter. Tap a note from Robin to see Hide and Report.
> 5. Add the widget: touch and hold the Home Screen, Edit, Add Widget, TwoPad.
> 6. To go on to a real pad: Settings, Your pads and invite code, Leave the demo and share a real pad.
>
> WIDGETS: the app asks iOS to refresh when a note arrives, but iOS decides when. The app and its texts say so.
>
> USER CONTENT (1.2): people accept rules that forbid abusive content before they start. Tap a partner's note to hide or report it. Settings, Safety has Report, Unpair and Block. The app refuses threats, abuse and slurs before they are posted, in names, notes, answers and games. Reports are looked at within 24 hours. Contact: snowparkinteractive@gmail.com.
>
> ACCOUNT DELETION (5.1.1): Settings, Delete my account and shared history. It is immediate.
>
> GAMES have no prizes, stakes or currency. The compatibility score is labelled as just for fun.

Check every step against the final build before pasting.

## Recording for Guideline 2.1

Record this on the TestFlight build before submitting, so it is ready if Apple asks. Use two real iPhones on a current iOS, phone A and phone B, with TwoPad deleted from both and widgets removed. On each phone, first delete any earlier test account in Settings, because the sign-in survives deleting the app. Turn on Do Not Disturb exceptions for TwoPad and hide anything personal. Screen-record phone A, and film both phones together with a third camera for the shots marked **both**. No cuts inside a shot. About six minutes.

| # | Phone | Do | Must be visible |
|---|---|---|---|
| 1 | A | Settings, General, About. Then open TwoPad from the Home Screen | iPhone model, iOS version, a fresh launch |
| 2 | A | Welcome, games page, type a name, open Terms and come back, tick the box | The rules are accepted before anything can be posted |
| 3 | A | Tap Start our pad, then Send the invite, then close the share sheet | The 6-character code. No email, password or payment. |
| 4 | **both** | On B, go through the welcome, type the code, tap Join their pad | A shows B's name |
| 5 | A | Next, read the alerts page, Continue, Allow | The explanation, then the iOS prompt |
| 6 | **both** | A writes a note. B adds a list item. A ticks it | Each change arrives on the other phone |
| 7 | A | Add the medium widget from the Home Screen, then a Lock Screen widget | Every step, and the pad on both widgets |
| 8 | **both** | A stays on the Home Screen. B writes a note | The alert without the note's text, then the widget. If it is slow, keep recording: iOS decides when. |
| 9 | **both** | A answers the daily question. B answers | "Now it's up to" B, then both answers open |
| 10 | **both** | Tic-tac-toe, a move each | "Your turn" passing over |
| 11 | **both** | This or That, both pick | The comparison |
| 12 | **both** | Guess my drawing: A draws, B guesses | The drawing and the result |
| 13 | A | Doodle, then a photo, then a note for later | The iOS photo picker, and the scheduled time |
| 14 | A | Us tab, set the day you got together, change the theme | The day counter, and the theme on the pad |
| 15 | A | Try to post "I'll hurt you" | The message that it is not allowed, and nothing posted |
| 16 | A | Tap B's note, Report this, choose a reason, send | The note is hidden and the report is confirmed |
| 17 | A | Settings, from top to bottom | Safety, help, terms. Nothing to buy. |
| 18 | **both** | On B: Settings, Block A, confirm | The pad closes on both phones |
| 19 | A | Settings, Delete my account and shared history, confirm | Back to the welcome |
| 20 | A | Go through the welcome, tap "Look around first with a pretend partner", write a note | The demo banner, and Robin's reply |

### Answers to have ready with it

- **Purpose and audience:** a shared notepad for two people who already know each other, 13 or older.
- **How to use it:** the review notes above. No account or password.
- **Outside services:** Google Firebase (accounts, pads, photos), Expo and Apple (alerts), Netlify (web pages). No AI, analytics, ads or payments.
- **Regions:** the same everywhere. Not offered in China mainland.
- **Regulated industry or protected material:** none that we know of; see open item 2.
- **Devices tested:** fill in the iPhone models and iOS versions really used.
