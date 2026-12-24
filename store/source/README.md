# How the store screenshots are made

They are the app's own screens, rendered from `src/` with react-native-web at iPhone 6.9" size (440x956 at 3x), then framed. The store is a stand-in (`mocks/purchases.js`) with the prices copied from App Store Connect; the status bar and phone frame are added by `frame.js`.

In a throwaway copy of the repo (never in the repo itself):

1. `npm ci && npm i --no-save --legacy-peer-deps react-native-web@~0.21.4 react-dom@19.3.0`
2. Copy `mocks/` to the root and `metro.config.web.js` to `metro.config.js`. In `src/lib/pro.tsx` set the `default` key in `Platform.select` to `'mock'` and make the iOS checks there and in `paywall.tsx` true. In `src/tabs/health.tsx` give the Switch `activeThumbColor="#fff"` (web only; iPhones already show it white).
3. `npx expo export --platform web --output-dir <work>/webout`
4. `node capture.js <work>` writes `<work>/raw/`
5. `node frame.js <work>/raw node_modules/@expo-google-fonts <work>/framed`
6. Save as RGB (no alpha channel) before uploading.
