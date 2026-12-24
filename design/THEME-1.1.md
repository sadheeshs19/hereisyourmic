# Sundew 1.1: Soft dawn

## Palette (src/lib/theme.ts)
| Token | Hex | Use |
|---|---|---|
| bg | #FFF9F6 | page |
| text | #3A2742 | plum ink |
| dim / faint | #6E5A76 / #7E6A86 | secondary text |
| plum | #6A3A66 | main buttons, selection |
| dew / dewSoft | #29705F / #DDF0EC | alcohol-free, calm confirmations |
| sun / sunSoft | #F2A65A / #FFE9D6 | days with a drink, plan cards |
| lilac / lilacSoft | #DCD3EC / #F3EEF9 | sky, selected cards |
| blush / blushSoft | #E58F8A / #FBE3E1 | urgent help only |

A day with a drink is warm apricot, never red. Drink numbers are shown as well as colour.
Skies: Soft dawn (free), Lavender hour, Rose garden, Moonlit (Plus). A sky also tints Dew.

## Type
Rosarivo for headings and Dew's voice. Figtree for everything else, and for every number (Rosarivo's old-style 1 looks like an I).

## Dew
Droplet with a sprout. Grows with check-ins, whatever the number: 0 sprout, 3 two leaves, 7 taller, 14 bud, 30 bloom.
Never wilts, never looks sad, never reacts badly to a drink.

## Icon
design/icon/icon-1.1.svg. The 1.0 icon is kept at design/icon/icon-1.0.png; copy it over assets/icon.png to go back.

## Store screenshots (design/screenshots, 1320 x 2868), in order
1. Drink less, gently
2. A plan shaped around your evenings
3. Any answer is a good answer
4. Three calm minutes when you want a drink
5. See your weeks, without the guilt
6. A kind letter every Sunday (says "With Plus")
7. No account. Just you and Dew.

No prices, health claims or promised results in any of them.

## Prices
All prices and trials come from the App Store through RevenueCat (src/lib/plans.ts). Nothing is hardcoded in a store build.
If the store can't be reached the paywall says so and offers "Try again". `npm run test:plans` checks this.
As of Dec 24, 2026 App Store Connect has $39.99/year (7-day trial) and $9.99/month (no trial).
The 1.1 target is $49.99/year. Change it in App Store Connect only after 1.0 is approved.
The sample prices in src/lib/pro.tsx appear only in test builds without a store key.
