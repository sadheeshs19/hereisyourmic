# How the screenshots are made

These are the app's own screens, rendered from `src/` with react-native-web at 6.9-inch iPhone size (440 × 956 at 3×) and then framed. They are not iPhone or Simulator captures. `shots.js` adds the phone frame and status bar, and fills in sample progress. `mocks/purchases.js` stands in for the store with the price 29,99 €.

In a throwaway copy of the repo, never in the repo itself:

1. `npm ci && npm i --no-save react-dom@19.3.0 react-native-web`
2. Copy `mocks/` to the root and `metro.config.web.js` to `metro.config.js`. In `src/lib/pro.tsx` change `default: undefined` to `default: 'mock'`.
3. `npx expo export -p web --output-dir webout`
4. `node store/source/shots.js webout node_modules/@expo-google-fonts/readex-pro shots`
