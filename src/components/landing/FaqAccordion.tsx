'use client'

import { useState } from 'react'

const FAQS = [
  {
    q: 'What are the two plans?',
    a: "A 14-Day Challenge (₹899) — a fixed 14-day run where you bank a growing share of your fee back, up to 50% (₹450), if you finish every day. Or a Monthly Plan (₹399) — unlimited daily takes for 30 days, no cashback, just reps.",
  },
  {
    q: 'How does the 50% cashback work?',
    a: "On the 14-day challenge, each day you complete banks a slice of your ₹899 back. Do all 14 days and those slices add up to exactly 50% — ₹450. Miss a day and you simply don't earn that day's slice; there's no penalty beyond that.",
  },
  {
    q: 'How does the payment work?',
    a: 'Checkout runs on Razorpay — cards, UPI, netbanking, and wallets all work. You pay once upfront (₹899 for the 14-day challenge or ₹399 for the monthly plan) and any cashback is tracked automatically as you complete each day.',
  },
  {
    q: 'What happens if I miss a day?',
    a: "The challenge doesn't cancel — keep going and you still bank cashback for every day you do show up. You just forfeit that missed day's slice, since it's earned one day at a time.",
  },
  {
    q: 'Can I practice more than once a day?',
    a: "Yes — record as many extra takes as you want. Only your first recording of the day counts toward your streak and that day's cashback (if you're on the challenge), so the rest are pure practice with no pressure.",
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
