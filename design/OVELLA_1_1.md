# Ovella 1.1: the cycle garden

Branch `ovella-theme-1-1`. The 1.0 (build 2) review submission is separate and untouched.

## The idea

Most cycle apps draw a 28-day circle and tell you when you are "late". With PCOS that
circle is wrong most of the time. In Ovella every cycle is one flower that grows one
petal a day. It has no full size, so day 45 is simply a bigger bloom than day 24.

| Petal | Means |
|---|---|
| Rose | A period day she logged |
| Coral | A day with a check-in, a tick or some water |
| Blush | A quiet day. Still a petal, never a gap |

Rules: the garden never wilts, never shows a streak, never names a cycle phase and never
predicts anything. Past cycles sit side by side in Check-in as finished flowers.

## Palette (free theme, "Peach")

| Role | Hex | Contrast |
|---|---|---|
| Garden bed (hero) | `#FFC0A0` | text on it 10.3:1 |
| Page | `#FFEEE4` | |
| Card | `#FFFAF6` | |
| Ink | `#3B1224` | 14.3:1 on page |
| Soft text | `#6F4353` | 7.1:1 on page |
| Small text | `#8A5F6C` | 4.7:1 on page |
| Raspberry (actions) | `#BE2D59` | button text 5.3:1 |
| Leaf (done) | `#3F7350` | 4.9:1 on page |
| Petals | `#C42B54`, `#FF8364`, `#FFE4D8` | decorative |
| Pollen | `#FFD874` | decorative |

Plus themes: Orchard, Fig and Night (dark). The saved theme ids from 1.0 are unchanged, so
an update keeps whatever theme someone picked.

## Type

- **Young Serif** for greetings, titles and headlines only. Round and warm, one weight.
- **Figtree** 400, 500 and 700 for everything else. Smallest size is 12 (tab labels), 13 elsewhere.

## Voice: the supportive sister

Short, warm, a bit funny, and specific. She has a busy life too.

- Yes: "Period day. Warm food, soft clothes, low bar." "You came back. That's the whole habit."
- No: streaks, "you missed", before and after, "fix", weight, "balance your hormones",
  "reverse PCOS", or any promise about symptoms.
- When yesterday's mood or sleep was low, today's note says so gently. Those rules are in `src/voice.ts`.

## Icon

- **A, dahlia (recommended, already in this branch).** The app's flower, full. Keeps the
  raspberry and the leaf from the 1.0 icon, and holds its shape at 60 px.
- **B, petal ring.** Closer to the 1.0 ring, but it breaks into pieces at small sizes.

Files in `design/icons/`. To keep the 1.0 icon, copy `icon-1.0-current.png` over `assets/icon.png`.

## Quiz and plan reveal

Welcome, name (can skip), what would feel good, what makes it hard, how you eat, how much
you move, how your periods usually are, when the last one started, the honest health note,
reminder time, then the reveal.

Every answer does something:

| Answer | Effect |
|---|---|
| Feels good | Chooses which small habits come up |
| What makes it hard | "No time" and "so tired" favour quick meals and movement of 12 minutes or less, wherever that still leaves enough variety |
| Food, movement | Filters meals and sets the movement level |
| Last period | Sets how many petals the flower starts with |

The reveal grows her flower, then shows today's real breakfast, habit and movement with the
reason for each, marked Free or Plus. There is no fake "building your plan" percentage.

People updating from 1.0 keep their logs and their current plan. They can take the new quiz
from You, "Retake the quiz".

## Home

1. Garden bed: greeting, sister note, today's flower, cycle day.
2. "How are you, really?" One tap, from a closed bud to wide open.
3. Today's ritual: one list to tick.
4. "Hard day? Make today lighter" cuts the day to one small thing. Free.
5. For free users, one honest card with the names of today's lunch, dinner and movement.
   It replaces four separate padlock cards.

## Paywall

| Plan | Price (US) | Trial |
|---|---|---|
| Yearly | $49.99 | 7 days |
| Monthly | $9.99 | 7 days |

Checked against App Store Connect through RevenueCat on 24 December 2026.

- Store builds show only the prices the store returns, in the local currency. While they
  load, the button is off. If they fail, there is a "Try again". No typed-in price can appear.
- The full price is the biggest number. The monthly equivalent is smaller, and the saving is
  worked out from the two store prices.
- Someone who already used a trial is not shown a trial.
- Close button from the first frame, plus "Stay on the free plan". Restore, Terms and
  Privacy are always on screen.
- The trial reminder now goes out 2 days before the end. In 1.0 it goes out 1 day before, right
  on Apple's 24-hour cancellation limit, so someone could read it too late.
- What is free and what is Plus has not changed from 1.0.

## Store screenshots

1320 x 2868 (6.9-inch), in `design/store-screenshots/`, made from the real app screens.

1. A kind daily plan for life with PCOS
2. Every cycle grows its own flower. *Long, short or irregular. Nothing here says "late".*
3. Breakfast to dinner, already decided. *Full day with Ovella Plus*
4. Hard day? Make it smaller. *One tap leaves you one small thing.*
5. A two-minute quiz, a plan that fits. *No account. Your logs stay on your phone.*
6. The things we wish we'd been told. *3 lessons free, all 12 with Ovella Plus*

The first three carry the search result, so they say what it is, what is different, and
what you get. No prices, no health promises, and Plus features are labelled.

## Before 1.1 goes to review

- [ ] 1.0 is approved and live
- [ ] Try the 1.1 build on a real iPhone: quiz, reminder permission, both plans, restore, cancel
- [ ] Check the paywall prices on the phone against App Store Connect
- [ ] Upload the new screenshots to the 1.1 version only
