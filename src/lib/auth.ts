import { cache } from 'react'
import { cookies } from 'next/headers'
import { adminAuth } from '@/lib/firebase/admin'
import { SESSION_COOKIE } from '@/lib/session-cookie'

export type SessionUser = {
  id: string
  email: string | null
  name: string | null
}

// The signed-in user for this request, or null. Verifies the Firebase session
// cookie (including whether it has been revoked by signing out). Cached so a
// page and the helpers it calls only verify once per request.
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value
  if (!cookie) return null

  const auth = adminAuth()
  try {
    const decoded = await auth.verifySessionCookie(cookie, true)
    return {
      id: decoded.uid,
      email: decoded.email ?? null,
      name: typeof decoded.name === 'string' ? decoded.name : null,
    }
  } catch {
    // Expired, revoked or tampered with: treat as signed out.
    return null
  }
})
