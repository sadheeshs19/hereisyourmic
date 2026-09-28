import { getApp, getApps, initializeApp } from 'firebase/app'
import { getAuth, inMemoryPersistence, setPersistence } from 'firebase/auth'

// Browser-side Firebase, used only on the sign-in page. Once Firebase has
// signed someone in, we swap their ID token for a server session cookie, so
// the browser doesn't need to keep its own Firebase session around.
export async function firebaseAuth() {
  const app = getApps().length
    ? getApp()
    : initializeApp({
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      })
  const auth = getAuth(app)
  await setPersistence(auth, inMemoryPersistence)
  return auth
}
