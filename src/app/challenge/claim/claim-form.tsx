'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { UPI_ID_PATTERN } from '@/lib/payout'

export default function ClaimForm({ savedUpiId }: { savedUpiId: string }) {
  const [upiId, setUpiId] = useState(savedUpiId)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = upiId.trim()
    if (!UPI_ID_PATTERN.test(trimmed)) {
      setError('Enter a valid UPI ID, like yourname@upi')
      return
    }

    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/payout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ upiId: trimmed }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Something went wrong. Please try again.')
      router.push('/dashboard')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
      <label htmlFor="upi-id" style={{
        display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--muted)',
        textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8,
      }}>
        UPI ID
      </label>
      <input
        id="upi-id"
        type="text"
        inputMode="email"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="yourname@upi"
        value={upiId}
        onChange={(e) => setUpiId(e.target.value)}
        disabled={loading}
        style={{
          width: '100%', boxSizing: 'border-box', padding: '15px 18px', borderRadius: 14,
          background: 'var(--surface)', color: 'var(--heading)', fontSize: 16,
          border: `1px solid ${error ? 'rgba(248,113,113,0.6)' : 'var(--hairline)'}`,
          outline: 'none', fontFamily: 'inherit',
        }}
      />
      {error && (
        <p role="alert" style={{ margin: '8px 0 0', fontSize: 13, color: '#F87171' }}>{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{
          width: '100%', padding: 16, borderRadius: 999, border: 'none',
          background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 700, fontSize: 16,
          cursor: loading ? 'wait' : 'pointer', marginTop: 20,
        }}
      >
        {loading ? 'Sending...' : 'Send My Cashback'}
      </button>

      <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--muted)', margin: '14px 0 0' }}>
        Money will be sent within 24 hours
      </p>
    </form>
  )
}
