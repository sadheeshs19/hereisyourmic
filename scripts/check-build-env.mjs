// Runs on EAS before the native build. Stops a store build that would have an empty paywall.
// Never prints the value.
if (process.env.EAS_BUILD_PROFILE === 'production') {
  const k = process.env.EXPO_PUBLIC_RC_IOS_KEY ?? '';
  if (!k) { console.error('EXPO_PUBLIC_RC_IOS_KEY is not set in the EAS "production" environment.'); process.exit(1); }
  if (!k.startsWith('appl_')) { console.error('EXPO_PUBLIC_RC_IOS_KEY is not an App Store public key (it should start with appl_).'); process.exit(1); }
  if (process.env.EXPO_PUBLIC_DEMO_STORE) { console.error('Remove EXPO_PUBLIC_DEMO_STORE from the production environment.'); process.exit(1); }
  console.log('Build environment looks right.');
}
