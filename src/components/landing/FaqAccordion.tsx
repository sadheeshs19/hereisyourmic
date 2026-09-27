'use client'

import { useState } from 'react'

const FAQS = [
  {
    q: 'What do I get?',
    a: "The Monthly Plan (₹399) gives you 30 days of access: a fresh impromptu topic every day, unlimited takes, and full AI feedback on every recording — clarity, filler words, pacing, and confidence.",
  },
  {
    q: 'How does the payment work?',
    a: 'Checkout runs on Razorpay — cards, UPI, netbanking, and wallets all work. You pay ₹399 once upfront. No subscription, no auto-renewal.',
  },
  {
    q: 'What happens if I miss a day?',
    a: "Nothing breaks — your plan keeps running and you can pick back up the next day. Your streak resets, but every take you've recorded stays in your history.",
  },
  {
    q: 'Can I practice more than once a day?',
    a: "Yes — record as many extra takes as you want. Only your first recording of the day counts toward your streak, so the rest are pure practice with no pressure.",
  },
  {
    q: 'How does the feedback work?',
    a: "Each recording is analyzed right after you finish — clarity, filler words, pacing, and confidence — so you know exactly what to work on before tomorrow's topic instead of guessing.",
  },
]

export default function FaqAccordion() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <div style={{ borderTop: '1px solid var(--hairline)' }}>
      {FAQS.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={i} style={{ borderBottom: '1px solid var(--hairline)' }}>
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              style={{
                width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: 'transparent', border: 'none', cursor: 'pointer',
                padding: '22px 0', textAlign: 'left', gap: 24,
              }}
            >
              <span style={{
                fontSize: 19, fontWeight: 600, color: 'var(--heading)',
                fontFamily: 'var(--font-display)', letterSpacing: '-0.01em',
              }}>{item.q}</span>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden style={{ flexShrink: 0, color: 'var(--heading)' }}>
                <path d="M3 9h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                <path
                  d="M9 3v12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
                  style={{ transformOrigin: 'center', transform: isOpen ? 'scaleY(0)' : 'scaleY(1)', transition: 'transform 0.25s ease' }}
                />
              </svg>
            </button>
            <div style={{
              display: 'grid',
              gridTemplateRows: isOpen ? '1fr' : '0fr',
              transition: 'grid-template-rows 0.3s ease',
            }}>
              <div style={{ overflow: 'hidden' }}>
                <p style={{
                  margin: 0, padding: '0 40px 24px 0', fontSize: 16, lineHeight: 1.65,
                  color: 'var(--body)', maxWidth: '38em',
                }}>{item.a}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
