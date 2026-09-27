import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { safeNext } from '@/lib/safe-next'

// Google (via Supabase) redirects here with a one-time ?code after the user
// approves sign-in. Trade it for a session cookie, then continue to ?next.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  const next = safeNext(searchParams.get('next'))

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(new URL(next, origin))
  }

  // Cancelled at Google, or the code was invalid/expired.
  const back = new URL('/auth', origin)
  back.searchParams.set('error', 'google')
  back.searchParams.set('next', next)
  return NextResponse.redirect(back)
}
