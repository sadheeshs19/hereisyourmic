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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 720, margin: '0 auto' }}>
      {FAQS.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={i} style={{
            background: 'var(--surface)',
          }}>
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              style={{
                width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: 'transparent', border: 'none', cursor: 'pointer',
                padding: '18px 22px', textAlign: 'left',
              }}
            >
              <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--heading)', fontFamily: 'var(--font-display)' }}>{item.q}</span>
              <span style={{
                display: 'inline-block', color: 'var(--accent)', fontSize: 18, flexShrink: 0, marginLeft: 16,
                transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.25s ease',
              }}>⌄</span>
            </button>
            <div style={{
              display: 'grid',
              gridTemplateRows: isOpen ? '1fr' : '0fr',
              transition: 'grid-template-rows 0.3s ease',
            }}>
              <div style={{ overflow: 'hidden' }}>
                <p style={{
                  margin: 0, padding: '0 22px 20px', fontSize: 14, lineHeight: 1.65,
                  color: 'var(--body)',
                }}>{item.a}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
