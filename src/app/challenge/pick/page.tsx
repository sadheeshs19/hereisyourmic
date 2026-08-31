'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

declare global {
  interface Window {
    Razorpay: any
  }
}

export default function PickChallengePage() {
  const [loading, setLoading] = useState<string | null>(null)
  const router = useRouter()

  const handlePurchase = async (type: '7-day' | '14-day') => {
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
        description: `${type} Speaking Challenge`,
        theme: { color: '#C9A4E8' },
        handler: async (response: any) => {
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
      minHeight: '100vh', background: '#1A1714', color: '#F5F0E8',
      fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '18px 24px', maxWidth: 800, margin: '0 auto',
      }}>
        <Link href="/dashboard" style={{
          color: 'rgba(245,240,232,0.4)', fontSize: 14, textDecoration: 'none',
        }}>← Back</Link>
        <div style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 18, fontWeight: 700, fontStyle: 'italic',
        }}>
          Here Is Your <span style={{ color: '#C9A4E8' }}>Mic</span>
        </div>
        <div style={{ width: 40 }} />
      </div>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '40px 24px 60px' }}>
        <h1 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 36, fontWeight: 700, textAlign: 'center', marginBottom: 8,
        }}>
          Pick a <span style={{ fontStyle: 'italic', color: '#C9A4E8' }}>challenge</span>
        </h1>
        <p style={{
          textAlign: 'center', color: 'rgba(245,240,232,0.45)', marginBottom: 40, fontSize: 15,
        }}>
          Every recording gets a full AI speech analysis. Finish the challenge and earn{' '}
          <span style={{ color: '#F5F0E8', fontWeight: 600 }}>₹1 back per day</span>.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
          {/* 7-Day Card */}
          <div style={{
            background: '#EDE6D0', color: '#1A1714', borderRadius: '16px 16px 0 0',
            overflow: 'hidden',
          }}>
            <div style={{ padding: '32px 28px 24px' }}>
              <p style={{
                fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic',
                fontSize: 24, fontWeight: 700, textAlign: 'center', marginBottom: 4,
              }}>7-day Challenge</p>
              <p style={{
                fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.25em',
                color: 'rgba(26,23,20,0.5)', textAlign: 'center', marginBottom: 20,
              }}>Starter pack</p>

              {[
                { label: 'Challenge fee', value: '₹20' },
                { label: 'Daily impromptu topic', value: 'Incl.' },
                { label: 'Filler word & pause analysis', value: 'Incl.' },
                { label: 'Clarity & confidence coaching', value: 'Incl.' },
              ].map((line, i) => (
                <div key={i} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                  padding: '10px 0', borderTop: '1px dotted rgba(26,23,20,0.25)',
                }}>
                  <span style={{ fontSize: 14 }}>{line.label}</span>
                  <span style={{
                    fontFamily: i === 0 ? "'Playfair Display', Georgia, serif" : 'inherit',
                    fontSize: i === 0 ? 20 : 11, fontWeight: i === 0 ? 700 : 600,
                    color: i === 0 ? '#1A1714' : 'rgba(26,23,20,0.45)',
                    textTransform: i === 0 ? 'none' : 'uppercase',
                    letterSpacing: i === 0 ? '0' : '0.15em',
                  }}>{line.value}</span>
                </div>
              ))}

              <div style={{
                display: 'flex', justifyContent: 'space-between', padding: '10px 0',
                borderTop: '1px dotted rgba(26,23,20,0.25)', color: '#1E7E5A', fontWeight: 600,
              }}>
                <span style={{ fontSize: 14 }}>Earn back · 7 × ₹1</span>
                <span style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: 20, fontWeight: 700,
                }}>−₹7</span>
              </div>

              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                padding: '16px 0', borderTop: '1px solid rgba(26,23,20,0.8)',
              }}>
                <span style={{
                  fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.18em', fontWeight: 700,
                }}>Net if you finish</span>
                <span style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: 40, fontWeight: 700, color: '#C9A4E8',
                }}>₹13</span>
              </div>

              <button
                onClick={() => handlePurchase('7-day')}
                disabled={loading !== null}
                style={{
                  width: '100%', padding: 14, borderRadius: 50, border: 'none',
                  background: '#2A221E', color: '#F5F0E8', fontWeight: 600, fontSize: 14,
                  cursor: loading ? 'wait' : 'pointer', marginTop: 16,
                  opacity: loading === '14-day' ? 0.5 : 1,
                }}
              >
                {loading === '7-day' ? 'Processing...' : 'Start 7-day challenge — ₹20 →'}
              </button>
            </div>
          </div>

          {/* 14-Day Card */}
          <div style={{ position: 'relative' }}>
            <div style={{
              position: 'absolute', top: -12, right: -8, zIndex: 5,
              background: '#E85D5D', color: '#F5F0E8', fontSize: 10, fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.12em', textAlign: 'center',
              padding: '6px 12px', transform: 'rotate(6deg)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)', lineHeight: 1.3,
            }}>Most<br />Popular</div>

            <div style={{
              background: '#EDE6D0', color: '#1A1714', borderRadius: '16px 16px 0 0',
              overflow: 'hidden',
            }}>
              <div style={{ padding: '32px 28px 24px' }}>
                <p style={{
                  fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic',
                  fontSize: 24, fontWeight: 700, textAlign: 'center', marginBottom: 4,
                }}>14-day Challenge</p>
                <p style={{
                  fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.25em',
                  color: 'rgba(26,23,20,0.5)', textAlign: 'center', marginBottom: 20,
                }}>For the committed</p>

                {[
                  { label: 'Challenge fee', value: '₹30' },
                  { label: 'Daily impromptu topic', value: 'Incl.' },
                  { label: 'Filler word & pause analysis', value: 'Incl.' },
                  { label: 'Clarity & confidence coaching', value: 'Incl.' },
                  { label: 'Deeper practice for more growth', value: 'Incl.' },
                ].map((line, i) => (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                    padding: '10px 0', borderTop: '1px dotted rgba(26,23,20,0.25)',
                  }}>
                    <span style={{ fontSize: 14 }}>{line.label}</span>
                    <span style={{
                      fontFamily: i === 0 ? "'Playfair Display', Georgia, serif" : 'inherit',
                      fontSize: i === 0 ? 20 : 11, fontWeight: i === 0 ? 700 : 600,
                      color: i === 0 ? '#1A1714' : 'rgba(26,23,20,0.45)',
                      textTransform: i === 0 ? 'none' : 'uppercase',
                      letterSpacing: i === 0 ? '0' : '0.15em',
                    }}>{line.value}</span>
                  </div>
                ))}

                <div style={{
                  display: 'flex', justifyContent: 'space-between', padding: '10px 0',
                  borderTop: '1px dotted rgba(26,23,20,0.25)', color: '#1E7E5A', fontWeight: 600,
                }}>
                  <span style={{ fontSize: 14 }}>Earn back · 14 × ₹1</span>
                  <span style={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: 20, fontWeight: 700,
                  }}>−₹14</span>
                </div>

                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
                  padding: '16px 0', borderTop: '1px solid rgba(26,23,20,0.8)',
                }}>
                  <span style={{
                    fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.18em', fontWeight: 700,
                  }}>Net if you finish</span>
                  <span style={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: 40, fontWeight: 700, color: '#F2C94C',
                  }}>₹16</span>
                </div>

                <button
                  onClick={() => handlePurchase('14-day')}
                  disabled={loading !== null}
                  style={{
                    width: '100%', padding: 14, borderRadius: 50, border: 'none',
                    background: '#F2C94C', color: '#1A1714', fontWeight: 600, fontSize: 14,
                    cursor: loading ? 'wait' : 'pointer', marginTop: 16,
                    opacity: loading === '7-day' ? 0.5 : 1,
                  }}
                >
                  {loading === '14-day' ? 'Processing...' : 'Start 14-day challenge — ₹30 →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}