// These pages are in /site. They must be live before the app is sent for review.
export const SITE = 'https://twopad.netlify.app';
export const PRIVACY_URL = `${SITE}/privacy.html`;
export const TERMS_URL = `${SITE}/terms.html`;
export const SUPPORT_URL = `${SITE}/`;
export const SUPPORT_EMAIL = 'snowparkinteractive@gmail.com';
export const inviteUrl = (code: string) => `${SITE}/join.html?code=${code}`;
