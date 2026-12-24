# TwoPad

A notepad for two people. Both write on the same page, and it shows on both iPhones' Home and Lock Screens. With a daily question and small turn-by-turn games.

Status: built and tested in code. Not yet run on an iPhone, not connected to a server, and nothing has been created in App Store Connect or RevenueCat.

- [docs/SETUP.md](docs/SETUP.md): every account, key and step, in order
- [docs/LAUNCH.md](docs/LAUNCH.md): name check, approved prices, App Store text, screenshot plan
- [docs/APP-REVIEW.md](docs/APP-REVIEW.md): review notes, demo path, recording shot list
- `src/app`: screens. `src/lib`: rules, content, storage, server calls
- `targets/widget`, `targets/notify`: the widget and the alert extension (Swift)
- `supabase`: the backend. `site`: help, privacy, terms and invite pages

```bash
npm ci
```
```bash
npm run typecheck && npm test
```
```bash
tests/postgres.sh
```

The last one needs PostgreSQL installed. GitHub can run all of these too, compile the Swift on a Mac, and save widget pictures on the `twopad-shots` branch. It does so only when someone starts the workflow by hand.
