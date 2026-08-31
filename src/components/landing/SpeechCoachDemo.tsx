'use client'

import { useEffect, useRef, useState } from 'react'

type Tok = { w: string; style?: 'filler' | 'hedge' | 'emphasis' }

const TOKENS: Tok[] = [
  { w: 'So' },
  { w: 'um,', style: 'filler' },
  { w: 'airplane' }, { w: 'mode' }, { w: 'is' }, { w: 'actually' },
  { w: 'kind', style: 'hedge' }, { w: 'of', style: 'hedge' },
  { w: 'my' }, { w: 'favorite' }, { w: 'setting' }, { w: 'because' }, { w: 'it' },
  { w: 'forces', style: 'emphasis' },
  { w: 'me' }, { w: 'to' }, { w: 'be' }, { w: 'present.' },
  { w: 'Like,', style: 'filler' },
  { w: 'you' }, { w: "can't" }, { w: 'reach' }, { w: 'for' }, { w: 'your' }, { w: 'phone,' },
  { w: 'you' }, { w: "can't" },
  { w: 'you', style: 'filler' }, { w: 'know', style: 'filler' },
  { w: 'scroll,' }, { w: 'and' }, { w: 'suddenly' }, { w: 'the' }, { w: 'flight' },
  { w: 'becomes' }, { w: 'this' }, { w: 'quiet' }, { w: 'pocket.' },
]

const STYLE_COLOR: Record<string, string> = {
  filler: '#E85D5D',
  hedge: '#F2C94C',
  emphasis: '#C9A4E8',
}

const SCORES = [
  { label: 'Clarity', score: 66, color: '#C9A4E8', note: 'Strong opening premise, but the middle loses shape.' },
  { label: 'Filler Rate · 4 Flagged', score: 59, color: '#F2C94C', note: '"um," "like," "you know" cluster around your transitions. Replace with a half-second pause.' },
  { label: 'Confidence', score: 54, color: '#60A5FA', note: 'Hedges ("kind of," "I guess") soften the closer.' },
]

const TOTAL_SECONDS = 47

export default function SpeechCoachDemo() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [revealed, setRevealed] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.35 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || revealed >= TOKENS.length) return
    const t = setTimeout(() => setRevealed((r) => r + 1), 90)
    return () => clearTimeout(t)
  }, [visible, revealed])

  const done = revealed >= TOKENS.length

  useEffect(() => {
    if (!done) return
    let raf: number
    const duration = 1100
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      setProgress(p)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [done])

  const elapsed = Math.round((revealed / TOKENS.length) * TOTAL_SECONDS)

  return (
    <div ref={ref} className="landing-two-col" style={{ alignItems: 'start' }}>
      <div style={{
        background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
        borderRadius: 16, padding: '28px 32px', boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <span style={{
            fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic',
            color: '#C9A4E8', fontWeight: 600, fontSize: 14,
          }}>Day 3 · Airplane mode</span>
          <span style={{
            fontSize: 10, color: done ? '#34D399' : 'rgba(245,240,232,0.3)', textTransform: 'uppercase',
            letterSpacing: '0.2em', background: '#1A1714', padding: '4px 12px',
            borderRadius: 20, border: '1px solid rgba(245,240,232,0.06)',
            transition: 'color 0.4s',
          }}>{done ? 'Analyzed' : 'Transcribing'}</span>
        </div>
        <div style={{ borderTop: '1px dashed rgba(245,240,232,0.06)', marginBottom: 20 }} />
        <p style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 32, fontWeight: 700, color: 'rgba(245,240,232,0.35)',
          letterSpacing: 2, marginBottom: 20,
        }}>
          00:{String(elapsed).padStart(2, '0')} <span style={{ color: 'rgba(245,240,232,0.2)' }}>/</span> 01:00
        </p>
        <div style={{ fontSize: 17, lineHeight: 1.85, color: 'rgba(245,240,232,0.5)', minHeight: '5.6em' }}>
          {TOKENS.slice(0, revealed).map((t, i) => (
            <span
              key={i}
              style={{
                color: t.style ? STYLE_COLOR[t.style] : undefined,
                fontStyle: t.style === 'filler' || t.style === 'hedge' ? 'italic' : undefined,
                fontWeight: t.style === 'emphasis' ? 700 : undefined,
                textDecoration: t.style === 'filler' ? 'underline wavy #E85D5D' : undefined,
                textUnderlineOffset: t.style === 'filler' ? 3 : undefined,
              }}
            >
              {t.w}{' '}
            </span>
          ))}
          <span style={{
            display: 'inline-block', width: 2, height: '1.1em',
            background: '#C9A4E8', verticalAlign: 'text-bottom', marginLeft: 1,
            animation: 'cursor-blink 1s steps(1) infinite',
          }} />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {SCORES.map((s, i) => {
          const value = done ? Math.round(s.score * progress) : 0
          return (
            <div key={i} style={{
              background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
              borderRadius: 16, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{
                  fontSize: 10, color: 'rgba(245,240,232,0.3)', textTransform: 'uppercase',
                  letterSpacing: '0.22em', fontWeight: 600,
                }}>{s.label}</span>
                <span style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{value}</span>
              </div>
              <div style={{
                height: 8, background: 'rgba(245,240,232,0.06)', borderRadius: 8,
                overflow: 'hidden', marginBottom: 14,
              }}>
                <div style={{
                  height: '100%', width: `${value}%`, background: s.color, borderRadius: 8,
                }} />
              </div>
              <p style={{ fontSize: 13, color: 'rgba(245,240,232,0.45)', lineHeight: 1.5 }}>
                {s.note}
              </p>
            </div>
          )
        })}
        <div style={{
          background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
          borderRadius: 16, padding: '20px 24px', opacity: done ? 1 : 0.4,
          transition: 'opacity 0.6s ease 0.4s',
        }}>
          <span style={{
            fontSize: 10, color: 'rgba(245,240,232,0.3)', textTransform: 'uppercase',
            letterSpacing: '0.22em', fontWeight: 600,
          }}>Biggest room for improvement</span>
          <blockquote style={{
            borderLeft: '2px solid #C9A4E8', paddingLeft: 16, marginTop: 10,
            fontStyle: 'italic', color: 'rgba(245,240,232,0.85)', fontSize: 14, lineHeight: 1.6,
          }}>
            &ldquo;Great image — &lsquo;a quiet pocket.&rsquo; Try opening with it instead of burying it in the middle.&rdquo;
          </blockquote>
        </div>
      </div>
    </div>
  )
}
