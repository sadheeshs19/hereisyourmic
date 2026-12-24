// EAS runs this before every build. A `production` build (the one meant for the App Store)
// stops here unless the render server is live, so an app that sells redesigns it can't make never ships.
const profile = process.env.EAS_BUILD_PROFILE || process.argv[2];
if (profile !== 'production') {
  console.log(`preflight: skipped for "${profile ?? 'local'}"`);
  process.exit(0);
}
const problems = [];
const api = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, '');
if (!/^appl_/.test(process.env.EXPO_PUBLIC_RC_IOS_KEY || '')) problems.push('EXPO_PUBLIC_RC_IOS_KEY is missing.');
if (process.env.EXPO_PUBLIC_TEST_BUILD === '1') problems.push('EXPO_PUBLIC_TEST_BUILD must not be on.');
if (!/^https:\/\//.test(api)) problems.push('EXPO_PUBLIC_API_URL is missing. Deploy server/ first, then add its address to eas.json.');
else {
  const get = u => fetch(u, { signal: AbortSignal.timeout(20_000) }).catch(() => null);
  const s = await (await get(`${api}/api/redesign?uid=rlk_${'0'.repeat(32)}`))?.json().catch(() => null);
  if (!s?.ready) problems.push('The render server is not ready. Check FAL_KEY and RC_SECRET_KEY in Netlify.');
  for (const p of ['/privacy.html', '/terms.html', '/']) if (!(await get(api + p))?.ok) problems.push(`${p} does not open.`);
}
if (problems.length) {
  console.error('Not ready for a production build:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log('preflight: ready');
