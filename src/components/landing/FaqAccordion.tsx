'use client'

import { useState } from 'react'

const FAQS = [
  {
    q: 'How do the 7 and 14 day challenges work?',
    a: "Pick a 7-day or 14-day run and pay the one-time fee. Every day you get a fresh, surprise topic and 60 seconds to speak — no script, no retakes. Finish every scheduled day and the full cashback comes back to you.",
  },
  {
    q: 'How does the payment work?',
    a: 'Checkout runs on Razorpay — cards, UPI, netbanking, and wallets all work. You pay once upfront (₹20 for 7 days, ₹30 for 14 days), and your ₹1/day cashback is tracked automatically as you complete each day.',
  },
  {
    q: 'What happens if I miss a day?',
    a: "The challenge doesn't cancel — you can keep going and still bank cashback for every day you do show up. You just forfeit that missed day's ₹1, since cashback is earned one day at a time.",
  },
  {
    q: 'Can I practice more than once a day?',
    a: "Yes — record as many extra takes as you want. Only your first recording of the day counts toward your streak and that day's cashback, so the rest are pure practice with no pressure.",
  },
  {
    q: 'How does the feedback work?',
    a: "Each recording is analyzed right after you finish — clarity, filler words, pacing, and confidence — so you know exactly what to work on before tomorrow's topic instead of guessing.",
  },
]

export default function FaqAccordion() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 720, margin: '0 auto' }}>
      {FAQS.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={i} style={{
            background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
            borderRadius: 14, overflow: 'hidden',
          }}>
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              style={{
                width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: 'transparent', border: 'none', cursor: 'pointer',
                padding: '18px 22px', textAlign: 'left',
              }}
            >
              <span style={{ fontSize: 15, fontWeight: 700, color: '#F5F0E8' }}>{item.q}</span>
              <span style={{
                display: 'inline-block', color: '#C9A4E8', fontSize: 18, flexShrink: 0, marginLeft: 16,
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
                  color: 'rgba(245,240,232,0.5)',
                }}>{item.a}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
