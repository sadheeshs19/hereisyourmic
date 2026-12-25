// Runs on EAS before the native build. Stops a store build that would have no server.
// Never prints a value.
const env = (k) => process.env[k] ?? '';
const problems = [];
if (process.env.EAS_BUILD_PROFILE === 'production') {
  const project = env('EXPO_PUBLIC_FIREBASE_PROJECT_ID');
  const key = env('EXPO_PUBLIC_FIREBASE_API_KEY');
  if (!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(project)) problems.push('EXPO_PUBLIC_FIREBASE_PROJECT_ID is missing or is not a Firebase project ID (small letters, numbers and dashes).');
  if (!/^AIza[\w-]{35}$/.test(key)) problems.push('EXPO_PUBLIC_FIREBASE_API_KEY is missing or is not a Firebase web API key. It is the apiKey value of the web app in Firebase, Project settings. Never use a service account key.');
  if (env('EXPO_PUBLIC_FIREBASE_EMULATOR')) problems.push('EXPO_PUBLIC_FIREBASE_EMULATOR is only for tests on a computer. Remove it.');
}
if (problems.length) { problems.forEach((p) => console.error(p)); process.exit(1); }
console.log('Build environment looks right.');
