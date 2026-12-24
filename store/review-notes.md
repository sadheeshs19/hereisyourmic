# App Review notes (Guideline 2.1)

Paste this into App Review Information > Notes when you decide to submit. Attach the screen recording.
Fill in the two bracketed lines from your own test first. Do not send the notes with brackets in them.

---
Poselle is a camera app that shows a pose outline over the live camera preview so a person can line up before taking a photo.

1. Account: none. There is no sign-in, so no demo account is needed.
2. What is free: the camera, timer, grid, saved poses and 12 poses (3 in each of 4 categories). They work without a purchase or an internet connection.
3. What is paid: an auto-renewable subscription, Poselle Pro (com.snowpark.poselle.pro.yearly and com.snowpark.poselle.pro.weekly), unlocks the other 28 poses. Prices and trial text on the paywall are read live from StoreKit.
4. How to reach the paywall: Poses > scroll down > "Unlock 28 more poses". Or open any pose with a lock. Restore, Terms, Privacy and Close are on the paywall.
5. Camera permission: used for the live preview and to take the photo.
6. Photos permission: add-only, asked when the user taps "Save to Photos".
7. Microphone: the app takes photos only, never records sound and never asks for the microphone. The purpose text exists because the camera library includes that API.
8. Data: photos are not uploaded and there is no face or body analysis. Outlines are fixed drawings, made by us, and do not use AI. RevenueCat checks subscription status.
9. External services: Apple In-App Purchase and RevenueCat. No ads, analytics or AI services.
10. Regions: the app works the same in every region. It is not in a regulated industry.
11. Tested on: [iPhone model, iOS version, date].
12. Recording: attached, made on [iPhone model, iOS version].

To test: open the app > Find my poses > answer 4 questions > Open my poses > "Weight on one leg" > Use this pose > allow the camera > press the shutter > Save to Photos.
---

## Screen recording shot list

Record on a real iPhone with the TestFlight build, after deleting any older copy. One take, 2 to 3 minutes, no cuts. Turn on Do Not Disturb.

1. Home Screen, tap the Poselle icon.
2. Welcome screen, tap Find my poses, answer all 4 questions, show the six picks, tap Open my poses.
3. Scroll the library. Tap Selfie, Full body, Sitting and Mirror.
4. Open a free pose, read the steps, tap Save. The pencil ring appears.
5. Tap Use this pose. Show the Continue screen, then the iOS camera prompt, and allow it.
6. In the camera: drag, pinch, flip, fade and reset the outline. Turn the grid off and on. Change the timer. Switch cameras.
7. Set 3 seconds, press the shutter, let the countdown finish.
8. Photo screen: tap Save to Photos, show the iOS prompt, allow it, wait for "Saved to Photos".
9. Open the Photos app and show the picture without the outline.
10. Back in Poselle, open the Saved tab.
11. Open a locked pose, tap Unlock. Hold on the paywall for 5 seconds so prices, trial and renewal text are readable.
12. Open Terms and Privacy, and close each one.
13. Buy the yearly plan with a sandbox account. Show the Apple sheet and the pose unlocking. Use the new pose in the camera.
14. Settings: Manage subscription, Restore purchase, Help and contact.

## Before you submit

- [ ] Prices and trial on the paywall match App Store Connect (screenshot both, side by side)
- [ ] Both subscriptions are attached to the 1.0 version, each with a review screenshot
- [ ] All three web pages open from the app
- [ ] Airplane mode: free poses and camera still work, and the paywall shows "Prices did not load"
- [ ] A Restore test on a second install

## Known review risk: Guideline 4.3 (spam)

At least ten pose guide camera apps came up in one US search, and your account has published several apps in a short time. Point to what is Poselle's own: 40 original outlines, posing steps for each, a drag and pinch overlay, and no upload of photos.
