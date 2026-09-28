'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FirebaseError } from 'firebase/app'
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  type UserCredential,
} from 'firebase/auth'
import { firebaseAuth } from '@/lib/firebase/client'
import Link from 'next/link'
import Logo from '@/components/Logo'

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

// Firebase error codes we expect people to hit, in plain language.
const FRIENDLY_ERRORS: Record<string, string> = {
  'auth/invalid-credential': 'That email and password don’t match. Check them and try again.',
  'auth/user-not-found': 'That email and password don’t match. Check them and try again.',
  'auth/wrong-password': 'That email and password don’t match. Check them and try again.',
  'auth/invalid-email': 'That doesn’t look like a valid email address.',
  'auth/email-already-in-use': 'An account with this email already exists. Sign in instead.',
  'auth/weak-password': 'Use a password with at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Wait a minute, then try again.',
  'auth/network-request-failed': 'Couldn’t reach the sign-in service. Check your connection and try again.',
  'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site and try again.',
  'auth/unauthorized-domain': 'Google sign-in isn’t enabled for this web address yet. Use your email instead.',
  'auth/account-exists-with-different-credential': 'This email already has an account with a different sign-in method. Use that method instead.',
}

function messageFor(err: unknown) {
  if (err instanceof FirebaseError) return FRIENDLY_ERRORS[err.code] ?? 'Sign-in failed. Please try again.'
  return err instanceof Error ? err.message : 'Sign-in failed. Please try again.'
}

export default function AuthForm({ next }: { next: string }) {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const router = useRouter()

  // Firebase has signed them in: trade the ID token for our session cookie,
  // then continue to where they were headed.
  const startSession = async (credential: UserCredential) => {
    const idToken = await credential.user.getIdToken()
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(data.error || 'Sign-in failed. Please try again.')
    }
    router.replace(next)
    router.refresh()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const auth = await firebaseAuth()
      if (isSignUp) {
        const credential = await createUserWithEmailAndPassword(auth, email, password)
        await updateProfile(credential.user, { displayName: name })
        // Refresh so the token carries their name for the new profile.
        await credential.user.getIdToken(true)
        await startSession(credential)
      } else {
        await startSession(await signInWithEmailAndPassword(auth, email, password))
      }
    } catch (err) {
      setError(messageFor(err))
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setError('')
    setGoogleLoading(true)
    try {
      const auth = await firebaseAuth()
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: 'select_account' })
      await startSession(await signInWithPopup(auth, provider))
    } catch (err) {
      // Closing the Google window isn't an error worth showing.
      const closed = err instanceof FirebaseError
        && (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request')
      if (!closed) setError(messageFor(err))
      setGoogleLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 24,
      fontFamily: 'var(--font-body)',
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
          <Link href="/">
            <Logo height={88} preload />
          </Link>
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 28, fontWeight: 700, color: 'var(--heading)',
          textAlign: 'center', marginBottom: 8,
        }}>
          {isSignUp ? 'Create your account' : 'Welcome back'}
        </h1>
        <p style={{
          textAlign: 'center', color: 'var(--body)',
          fontSize: 15, marginBottom: 32,
        }}>
          {isSignUp ? 'Start your speaking journey' : 'Pick up where you left off'}
        </p>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            padding: '13px', background: 'var(--surface)', color: 'var(--heading)',
            border: '1px solid var(--hairline)', borderRadius: 999, fontSize: 16, fontWeight: 600,
            fontFamily: 'inherit', cursor: googleLoading ? 'wait' : 'pointer',
            opacity: googleLoading ? 0.7 : 1, boxShadow: 'var(--shadow-soft)',
          }}
        >
          <GoogleLogo />
          {googleLoading ? 'Opening Google…' : 'Continue with Google'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0', color: 'var(--muted)', fontSize: 13 }}>
          <span style={{ flex: 1, height: 1, background: 'var(--hairline)' }} />
          or use email
          <span style={{ flex: 1, height: 1, background: 'var(--hairline)' }} />
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {isSignUp && (
            <input
              type="text" placeholder="Your name" value={name}
              onChange={e => setName(e.target.value)} required
              style={{
                padding: '14px 16px', background: 'var(--surface)',
                border: '1px solid var(--hairline)', borderRadius: 12,
                color: 'var(--heading)', fontSize: 15, outline: 'none',
                fontFamily: 'inherit',
              }}
            />
          )}
          <input
            type="email" placeholder="Email" value={email}
            onChange={e => setEmail(e.target.value)} required
            style={{
              padding: '14px 16px', background: 'var(--surface)',
              border: '1px solid var(--hairline)', borderRadius: 12,
              color: 'var(--heading)', fontSize: 15, outline: 'none',
              fontFamily: 'inherit',
            }}
          />
          <input
            type="password" placeholder="Password" value={password}
            onChange={e => setPassword(e.target.value)} required minLength={6}
            style={{
              padding: '14px 16px', background: 'var(--surface)',
              border: '1px solid var(--hairline)', borderRadius: 12,
              color: 'var(--heading)', fontSize: 15, outline: 'none',
              fontFamily: 'inherit',
            }}
          />

          {error && (
            <p style={{ color: '#DC2626', fontSize: 13, margin: 0, textAlign: 'center' }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} style={{
            padding: '14px', background: 'var(--accent)', color: 'var(--accent-ink)',
            border: 'none', borderRadius: 999, fontSize: 16, fontWeight: 700,
            cursor: loading ? 'wait' : 'pointer', marginTop: 4,
            opacity: loading ? 0.7 : 1,
          }}>
            {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p style={{
          textAlign: 'center', marginTop: 24, fontSize: 14,
          color: 'var(--muted)',
        }}>
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => { setIsSignUp(!isSignUp); setError('') }}
            style={{
              background: 'none', border: 'none', color: 'var(--accent)',
              fontWeight: 600, cursor: 'pointer', fontSize: 14,
              fontFamily: 'inherit',
            }}
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  )
}
