// Runs on EAS before the native build. Stops a store build that would have an empty paywall or no server.
// Never prints a value.
import { Buffer } from 'node:buffer';
const env = (k) => process.env[k] ?? '';
const problems = [];
if (process.env.EAS_BUILD_PROFILE === 'production') {
  const rc = env('EXPO_PUBLIC_RC_IOS_KEY');
  const url = env('EXPO_PUBLIC_SUPABASE_URL');
  const key = env('EXPO_PUBLIC_SUPABASE_KEY');
  if (!rc) problems.push('EXPO_PUBLIC_RC_IOS_KEY is not set in the EAS "production" environment.');
  else if (!rc.startsWith('appl_')) problems.push('EXPO_PUBLIC_RC_IOS_KEY is not an App Store public key (it should start with appl_).');
  if (!/^https:\/\/.+/.test(url)) problems.push('EXPO_PUBLIC_SUPABASE_URL is missing or does not start with https://.');
  if (!key) problems.push('EXPO_PUBLIC_SUPABASE_KEY is not set.');
  else if (isSecret(key)) problems.push('EXPO_PUBLIC_SUPABASE_KEY is a SECRET key. Use the publishable (anon) key, and replace the secret one in Supabase.');
  if (env('EXPO_PUBLIC_DEMO_STORE')) problems.push('Remove EXPO_PUBLIC_DEMO_STORE from the production environment.');
}
function isSecret(k) {
  if (k.startsWith('sb_secret_')) return true;
  try { return JSON.parse(Buffer.from(k.split('.')[1], 'base64url').toString()).role === 'service_role'; } catch { return false; }
}
if (problems.length) { problems.forEach((p) => console.error(p)); process.exit(1); }
console.log('Build environment looks right.');
