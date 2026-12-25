# TwoPad submission pack

Version 1.0.0, prepared 25 December 2026. **Nothing has been submitted to Apple.**

| File | What it is |
|---|---|
| [METADATA.md](METADATA.md) | Name, subtitle, description, keywords and the other page fields, with counts |
| [REVIEW-NOTES.md](REVIEW-NOTES.md) | The notes for the reviewer |
| [DECLARATIONS.md](DECLARATIONS.md) | App privacy, age rating, encryption, content rights and the rest |
| [BLOCKERS.md](BLOCKERS.md) | What must be done before submitting |
| [screenshots/iphone-6.9](screenshots/iphone-6.9) | Ten pictures |
| [`/site`](../../site), [`/netlify.toml`](../../netlify.toml) | The web pages, live on Netlify |

## Screenshots, in upload order

All are 1320 x 2868 PNG without transparency, the 6.9-inch iPhone size. TwoPad is iPhone only, so no iPad set is needed, and Apple scales these down for smaller iPhones.

| # | File | Pixels | Headline |
|---|---|---|---|
| 1 | `01-shared-pad.png` | 1320 x 2868 | One notepad for the two of you |
| 2 | `02-widget.png` | 1320 x 2868 | Their note, on your Home Screen |
| 3 | `03-daily-question.png` | 1320 x 2868 | Answer in private. Reveal it together |
| 4 | `04-tic-tac-toe.png` | 1320 x 2868 | Take a turn. They take theirs later |
| 5 | `05-guess-my-drawing.png` | 1320 x 2868 | Draw it. Let them guess |
| 6 | `06-this-or-that.png` | 1320 x 2868 | See how alike you choose |
| 7 | `07-days-together.png` | 1320 x 2868 | Count every day together |
| 8 | `08-themes.png` | 1320 x 2868 | Dress up your pad |
| 9 | `09-everything-included.png` | 1320 x 2868 | Every game and theme is included |
| 10 | `10-pairing.png` | 1320 x 2868 | Pair with a code. Just you two |

**These are not photographs of an iPhone.** Screens 1 and 3 to 10 are the real TwoPad code running in a browser at iPhone size, with two made-up people, Ana and Robin, on a local copy of the backend. The widgets in 2 are the real widget code drawn in an iPhone simulator, with sample content. The coloured background and headline were added. On 25 December 2026 the nine browser screens were photographed again from the current code and matched, apart from the random invite code in 10. Compare all ten with the TestFlight build on an iPhone before submitting, and retake any that differ.

## Web pages

| Page | Live address |
|---|---|
| Support | `https://twopad.netlify.app/` |
| Privacy policy | `https://twopad.netlify.app/privacy.html` |
| Terms | `https://twopad.netlify.app/terms.html` |
| Invite link | `https://twopad.netlify.app/join.html` |

All four loaded on 25 December 2026, with the same text as `/site`. `/privacy`, `/terms` and `/join` work too, and `/support` leads to the support page.

Netlify publishes the `site` folder from its production branch, `twopad-app`.
