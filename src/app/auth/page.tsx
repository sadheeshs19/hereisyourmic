'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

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
      minHeight: '100vh', background: '#1A1714', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: 24,
      fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <h1 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 28, fontWeight: 700, color: '#F5F0E8',
          textAlign: 'center', marginBottom: 8,
        }}>
          {isSignUp ? 'Create your account' : 'Welcome back'}
        </h1>
        <p style={{
          textAlign: 'center', color: 'rgba(245,240,232,0.45)',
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
                padding: '14px 16px', background: '#242018',
                border: '1px solid rgba(245,240,232,0.1)', borderRadius: 12,
                color: '#F5F0E8', fontSize: 15, outline: 'none',
                fontFamily: 'inherit',
              }}
            />
          )}
          <input
            type="email" placeholder="Email" value={email}
            onChange={e => setEmail(e.target.value)} required
            style={{
              padding: '14px 16px', background: '#242018',
              border: '1px solid rgba(245,240,232,0.1)', borderRadius: 12,
              color: '#F5F0E8', fontSize: 15, outline: 'none',
              fontFamily: 'inherit',
            }}
          />
          <input
            type="password" placeholder="Password" value={password}
            onChange={e => setPassword(e.target.value)} required minLength={6}
            style={{
              padding: '14px 16px', background: '#242018',
              border: '1px solid rgba(245,240,232,0.1)', borderRadius: 12,
              color: '#F5F0E8', fontSize: 15, outline: 'none',
              fontFamily: 'inherit',
            }}
          />

          {error && (
            <p style={{ color: '#E85D5D', fontSize: 13, margin: 0, textAlign: 'center' }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} style={{
            padding: '14px', background: '#F5F0E8', color: '#1A1714',
            border: 'none', borderRadius: 50, fontSize: 16, fontWeight: 600,
            cursor: loading ? 'wait' : 'pointer', marginTop: 4,
            opacity: loading ? 0.7 : 1,
          }}>
            {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p style={{
          textAlign: 'center', marginTop: 24, fontSize: 14,
          color: 'rgba(245,240,232,0.4)',
        }}>
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => { setIsSignUp(!isSignUp); setError('') }}
            style={{
              background: 'none', border: 'none', color: '#C9A4E8',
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