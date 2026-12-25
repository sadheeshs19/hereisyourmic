# TwoPad

A notepad for two people. Both write on the same page, and it shows on both iPhones' Home and Lock Screens. With a daily question and small turn-by-turn games.

Status: built and tested in code. Free, with every feature included and nothing to buy. Not yet run on an iPhone or connected to a server.

- [docs/SETUP.md](docs/SETUP.md): every account, key and step, in order
- [docs/LAUNCH.md](docs/LAUNCH.md): name check, price; the App Store pack is in [docs/submission-pack](docs/submission-pack/README.md)
- [docs/APP-REVIEW.md](docs/APP-REVIEW.md): review notes, demo path, recording shot list
- `src/app`: screens. `src/lib`: rules, content, storage. `src/lib/engine.ts` is what every action does, `src/lib/cloud.ts` keeps it in Firebase
- `targets/widget`, `targets/notify`: the widget and the alert extension (Swift)
- `firebase/firestore.rules`: who may read and write what. `site`: help, privacy, terms and invite pages

```bash
npm ci
```
```bash
npm run typecheck && npm test
```
```bash
npm run test:cloud
```

The last one runs the live app's code and the security rules on Google's local Firestore emulator. It needs Java 21 and no account. GitHub can run all of these too, compile the Swift on a Mac, and save widget pictures on the `twopad-shots` branch. It does so only when someone starts the workflow by hand.
