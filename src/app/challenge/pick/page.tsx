'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

type RazorpayPaymentResponse = {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

type RazorpayOptions = {
  key: string
  amount: number
  currency: string
  order_id: string
  name: string
  description: string
  theme: { color: string }
  handler: (response: RazorpayPaymentResponse) => void | Promise<void>
  modal: { ondismiss: () => void }
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => { open: () => void }
  }
}

type PlanType = '14-day' | 'monthly'

export default function PickChallengePage() {
  const [loading, setLoading] = useState<PlanType | null>(null)
  const router = useRouter()

  const handlePurchase = async (type: PlanType) => {
    setLoading(type)

    try {
      // Create order
      const res = await fetch('/api/challenge/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      })
      const order = await res.json()
      if (order.error) throw new Error(order.error)

      // Load Razorpay script
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      document.body.appendChild(script)

      await new Promise((resolve) => { script.onload = resolve })

      // Open Razorpay checkout
      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: 'Here Is Your Mic',
        description: type === 'monthly' ? 'Monthly Plan' : '14-Day Speaking Challenge',
        theme: { color: '#F59E0B' },
        handler: async (response: RazorpayPaymentResponse) => {
          // Verify payment
          const verifyRes = await fetch('/api/challenge/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              challengeType: type,
            }),
          })
          const result = await verifyRes.json()
          if (result.success) {
            router.push('/dashboard?success=true')
          } else {
            alert('Payment verification failed. Please contact support.')
          }
        },
        modal: {
          ondismiss: () => { setLoading(null) },
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err) {
      console.error('Payment error:', err)
      alert('Something went wrong. Please try again.')
      setLoading(null)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)', color: 'var(--heading)',
      fontFamily: 'var(--font-body)',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '18px 24px', maxWidth: 800, margin: '0 auto',
      }}>
        <Link href="/dashboard" style={{
          color: 'var(--muted)', fontSize: 14, textDecoration: 'none',
        }}>← Back</Link>
        <div style={{
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18,
        }}>
          Here Is Your <span style={{ color: 'var(--accent)' }}>Mic</span>
        </div>
        <div style={{ width: 40 }} />
      </div>

      <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px 60px' }}>
        <h1 style={{
          fontFamily: 'var(--font-display)', fontWeight: 700,
          fontSize: 36, textAlign: 'center', marginBottom: 8, color: 'var(--heading)',
        }}>
          Pick your <span style={{ color: 'var(--accent)' }}>plan</span>
        </h1>
        <p style={{
          textAlign: 'center', color: 'var(--body)', marginBottom: 40, fontSize: 15,
        }}>
          Every recording gets a full AI speech analysis, no matter which plan you pick.
        </p>

        <div className="pricing-grid seam-grid" style={{ maxWidth: 720, margin: '0 auto' }}>
          {/* 14-Day Challenge */}
          <div style={{ background: 'var(--surface)', padding: '32px 28px 28px', position: 'relative' }}>
            <div style={{
              position: 'absolute', top: 20, right: 20,
              background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)',
              color: 'var(--accent)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
              letterSpacing: '0.12em', padding: '5px 10px', borderRadius: 999,
            }}>Most popular</div>

            <p style={{
              fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.25em',
              color: 'var(--muted)', marginBottom: 10, fontWeight: 600,
            }}>14-Day Challenge</p>
            <p style={{
              fontFamily: 'var(--font-display)', fontWeight: 700,
              fontSize: 40, color: 'var(--heading)', marginBottom: 4,
            }}>₹899</p>
            <p style={{ fontSize: 13, color: 'var(--body)', marginBottom: 24 }}>one-time · 14 days</p>

            {[
              'Daily impromptu topic',
              'Filler word & pause analysis',
              'Clarity & confidence coaching',
              'A growing % back — every day you show up',
            ].map((line, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'baseline', gap: 8,
                padding: '9px 0', borderTop: '1px solid var(--hairline)',
              }}>
                <span style={{ color: 'var(--accent)', fontSize: 13 }}>+</span>
                <span style={{ fontSize: 14, color: 'var(--body)' }}>{line}</span>
              </div>
            ))}

            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
              padding: '16px 0 4px', borderTop: '1px solid var(--hairline)', marginTop: 4,
            }}>
              <span style={{
                fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.18em', fontWeight: 700,
                color: 'var(--muted)',
              }}>Finish all 14 days</span>
              <span style={{
                fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, color: 'var(--accent)',
              }}>50% back</span>
            </div>

            <button
              onClick={() => handlePurchase('14-day')}
              disabled={loading !== null}
              style={{
                width: '100%', padding: 15, borderRadius: 999, border: 'none',
                background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 700, fontSize: 14,
                cursor: loading ? 'wait' : 'pointer', marginTop: 20,
                opacity: loading === 'monthly' ? 0.5 : 1,
              }}
            >
              {loading === '14-day' ? 'Processing...' : 'Start the 14-day challenge →'}
            </button>
          </div>

          {/* Monthly Plan */}
          <div style={{ background: 'var(--surface)', padding: '32px 28px 28px' }}>
            <p style={{
              fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.25em',
              color: 'var(--muted)', marginBottom: 10, fontWeight: 600,
            }}>Monthly Plan</p>
            <p style={{
              fontFamily: 'var(--font-display)', fontWeight: 700,
              fontSize: 40, color: 'var(--heading)', marginBottom: 4,
            }}>₹399</p>
            <p style={{ fontSize: 13, color: 'var(--body)', marginBottom: 24 }}>one-time · 30 days access</p>

            {[
              'Daily impromptu topic',
              'Filler word & pause analysis',
              'Clarity & confidence coaching',
              'Unlimited takes, every day, for 30 days',
            ].map((line, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'baseline', gap: 8,
                padding: '9px 0', borderTop: '1px solid var(--hairline)',
              }}>
                <span style={{ color: 'var(--accent)', fontSize: 13 }}>+</span>
                <span style={{ fontSize: 14, color: 'var(--body)' }}>{line}</span>
              </div>
            ))}

            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
              padding: '16px 0 4px', borderTop: '1px solid var(--hairline)', marginTop: 4,
            }}>
              <span style={{
                fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.18em', fontWeight: 700,
                color: 'var(--muted)',
              }}>For the committed</span>
              <span style={{
                fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, color: 'var(--heading)',
              }}>No limits</span>
            </div>

            <button
              onClick={() => handlePurchase('monthly')}
              disabled={loading !== null}
              style={{
                width: '100%', padding: 15, borderRadius: 999,
                border: '1px solid var(--hairline)',
                background: 'transparent', color: 'var(--heading)', fontWeight: 700, fontSize: 14,
                cursor: loading ? 'wait' : 'pointer', marginTop: 20,
                opacity: loading === '14-day' ? 0.5 : 1,
              }}
            >
              {loading === 'monthly' ? 'Processing...' : 'Start the monthly plan →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
