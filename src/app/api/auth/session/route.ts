import { NextResponse, type NextRequest } from 'next/server'
import { adminAuth } from '@/lib/firebase/admin'
import { createAdminClient } from '@/lib/supabase/admin'
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from '@/lib/session-cookie'

// Only accept ID tokens from a sign-in that just happened, so a leaked older
// token can't be turned into a fresh 14-day session.
const RECENT_SIGN_IN_SECONDS = 5 * 60

// POST { idToken }: called by the sign-in page right after Firebase signs
// someone in. Verifies the token, makes sure they have a profile row, and
// sets the httpOnly session cookie the server uses from then on.
export async function POST(request: NextRequest) {
  const { idToken } = await request.json().catch(() => ({}))
  if (typeof idToken !== 'string' || !idToken) {
    return NextResponse.json({ error: 'Missing sign-in token' }, { status: 400 })
  }

  const auth = adminAuth()
  let decoded
  try {
    decoded = await auth.verifyIdToken(idToken, true)
  } catch {
    return NextResponse.json({ error: 'Sign-in could not be verified. Please try again.' }, { status: 401 })
  }
  if (Date.now() / 1000 - decoded.auth_time > RECENT_SIGN_IN_SECONDS) {
    return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 })
  }

  // First sign-in: create their profile. Later sign-ins: keep the email current.
  const supabase = createAdminClient()
  const { data: existing } = await supabase.from('profiles').select('id').eq('id', decoded.uid).maybeSingle()
  const { error: profileError } = existing
    ? await supabase.from('profiles').update({ email: decoded.email ?? null }).eq('id', decoded.uid)
    : await supabase.from('profiles').insert({
        id: decoded.uid,
        email: decoded.email ?? null,
        display_name: typeof decoded.name === 'string' ? decoded.name : null,
      })
  if (profileError) console.error('Profile upsert failed:', profileError)

  const sessionCookie = await auth.createSessionCookie(idToken, { expiresIn: SESSION_MAX_AGE_SECONDS * 1000 })
  const res = NextResponse.json({ ok: true })
  res.cookies.set(SESSION_COOKIE, sessionCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
  return res
}

// DELETE: sign out. Revoke the Firebase session everywhere and clear the cookie.
export async function DELETE(request: NextRequest) {
  const cookie = request.cookies.get(SESSION_COOKIE)?.value
  if (cookie) {
    try {
      const auth = adminAuth()
      const { uid } = await auth.verifySessionCookie(cookie)
      await auth.revokeRefreshTokens(uid)
    } catch {
      // Already invalid; clearing the cookie is enough.
    }
  }
  const res = NextResponse.json({ ok: true })
  res.cookies.set(SESSION_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 })
  return res
}
