// Everything here comes from the build settings in eas.json. No secret ever goes in the app.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, '');
// A test build may open the Pro screen before the render server exists.
export const TEST_BUILD = process.env.EXPO_PUBLIC_TEST_BUILD === '1';
const SITE = API_URL || 'https://roomlark.netlify.app';
export const LINKS = {
  privacy: `${SITE}/privacy.html`,
  terms: `${SITE}/terms.html`,
  support: `${SITE}/`,
};
export const SUPPORT_EMAIL = 'snowparkinteractive@gmail.com';
