# App Review

**Do not submit yet.** Sadheesh's latest instruction is to stop before App Review. Version 1.0 is prepared as free, with no in-app purchases, China mainland excluded. Submit only when Sadheesh says so.

## Order

1. Finish `docs/SETUP.md` and get the build into internal TestFlight.
2. Verify that build on two iPhones: do everything in the recording list below. Compare the screenshots with it.
3. Open the three web pages and the invite link on a phone. They must be live.
4. Check Firebase: the published rules match `firebase/firestore.rules`, Usage is far below the daily limits, and a test report shows in `reports`.
5. Fill in the App Store page from `docs/submission-pack`: text, ten screenshots, and review notes. "Sign-in required" stays off.
6. Answer the declarations. The account holder settles the open ones first.
7. Check: price Free, China mainland off, no in-app purchases, the right build attached.
8. Add for Review, then Submit.

### The gate: nothing is submitted until every row is ticked

The submitted app is the real one, working for two people. The pretend partner is only an extra for someone holding one phone.

| Feature | Real Firebase project (`npm run check:live`, passed 25 December 2026) | Two iPhones, TestFlight |
|---|---|---|
| Pairing by code, wrong and used codes | [x] | [ ] |
| Notes, lists, doodles, photos on both phones | [x] | [ ] |
| Daily question stays hidden, then opens for both | [x] | [ ] |
| This or That, Would You Rather, tic-tac-toe, word chain, drawing, quiz | [x], Would You Rather only through the code it shares with This or That | [ ] |
| Note for later opens at its time | [x] | [ ] |
| Home and Lock Screen widgets show the partner's note | data only [x] | [ ] |
| Alerts arrive with the app closed, and open the right screen | cannot be checked | [ ] |
| Report arrives in Firebase | cannot be checked | [ ] |
| Unpair, block, delete account, on both phones | [x] | [ ] |

## Declarations and notes to paste

Both are in [submission-pack](submission-pack/README.md). What is still open is in its [BLOCKERS.md](submission-pack/BLOCKERS.md).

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
- **Regulated industry or protected material:** none that we know of; see content rights in the declarations.
- **Devices tested:** fill in the iPhone models and iOS versions really used.
