# Poselle

Pose guide camera for iPhone. Expo SDK 58, Expo Router, RevenueCat. (Branch name `posely-app` is the working title.)

- Free: camera, timer, grid, saved poses, 12 poses.
- Pro (entitlement `pro`, offering `default`, packages `$rc_annual` and `$rc_weekly`): all 40 poses.
- Prices are never in the code. The paywall shows what the App Store returns.

| Where | What |
|---|---|
| `src/app` | screens |
| `src/data/poses.ts` | names, steps, free or Pro |
| `scripts/pose_specs.py` | the pose drawings, as joint angles. After a change: `pip install shapely`, then `npm run poses` |
| `store/` | listing, screenshot plan, review notes, setup steps |
| `site/` | support, privacy and terms pages |

Build settings: `EXPO_PUBLIC_RC_IOS_KEY` is the RevenueCat public iOS key, set on EAS for the production environment.
The `preview` profile sets `EXPO_PUBLIC_TEST_UNLOCK=1`, which adds a Pro switch for testing. It has no effect once a RevenueCat key is present.
