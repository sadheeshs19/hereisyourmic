// Runs on EAS before a build. A store build without its RevenueCat key could never sell
// Premium, so stop it here. Prints variable names only, never values.
const profile = process.env.EAS_BUILD_PROFILE;
const name = process.env.EAS_BUILD_PLATFORM === 'android' ? 'EXPO_PUBLIC_REVENUECAT_ANDROID_KEY' : 'EXPO_PUBLIC_REVENUECAT_IOS_KEY';
if (profile === 'production') {
  if (!process.env[name]) {
    console.error(`${name} is not set in the EAS "production" environment. Add it, then build again.`);
    process.exit(1);
  }
  if (process.env.EXPO_PUBLIC_TEST_UNLOCK) {
    console.error('EXPO_PUBLIC_TEST_UNLOCK must not be set for a production build.');
    process.exit(1);
  }
}
console.log(`Build environment looks right for "${profile ?? 'local'}".`);
