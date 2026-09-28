import { cert, getApp, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

// Server-side Firebase Admin, for verifying sign-ins and session cookies.
// Credentials come from a Firebase service account; never expose them to the
// browser. Hosting dashboards often store the private key with literal "\n"
// sequences, so those are turned back into newlines.
export function adminAuth() {
  const app = getApps().length
    ? getApp()
    : initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
      })
  return getAuth(app)
}
