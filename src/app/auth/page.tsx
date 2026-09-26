'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      })
      if (error) { setError(error.message); setLoading(false); return }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) { setError(error.message); setLoading(false); return }
    }

    router.push('/dashboard')
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 24,
      fontFamily: 'var(--font-body)',
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link href="/" style={{
            fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700,
            color: 'var(--heading)', textDecoration: 'none',
          }}>
            Here Is Your <span style={{ color: 'var(--accent)' }}>Mic</span>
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
            <p style={{ color: '#F87171', fontSize: 13, margin: 0, textAlign: 'center' }}>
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
