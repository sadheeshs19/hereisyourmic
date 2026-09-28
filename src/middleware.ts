import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE } from '@/lib/session-cookie'

const PROTECTED = ['/dashboard', '/record', '/challenge', '/settings']

// Quick check only: send people without a session cookie to sign in. The
// pages and APIs verify the cookie itself with Firebase before using it.
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (PROTECTED.some((p) => pathname.startsWith(p)) && !request.cookies.get(SESSION_COOKIE)) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth'
    url.search = ''
    // Bring people back to where they were headed once they've signed in.
    url.searchParams.set('next', pathname + search)
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
