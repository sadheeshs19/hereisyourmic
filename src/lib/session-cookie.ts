// Name of the httpOnly cookie holding the Firebase session. Kept in its own
// file so the middleware can read it without pulling in firebase-admin.
export const SESSION_COOKIE = 'session'

// Firebase allows session cookies to last up to 14 days.
export const SESSION_MAX_AGE_SECONDS = 14 * 24 * 60 * 60
