'use client'

import { useState } from 'react'

type Topic = { category: string; text: string }

const CATEGORIES = ['All Topics', 'Technology', 'Business', 'Culture', 'Philosophy', 'Hot Takes']

const CATEGORY_COLOR: Record<string, string> = {
  Technology: '#60A5FA',
  Business: '#34D399',
  Culture: '#F472B6',
  Philosophy: '#A78BFA',
  'Hot Takes': '#F59E0B',
}

const TOPICS: Topic[] = [
  { category: 'Technology', text: 'Is AI making us worse thinkers?' },
  { category: 'Technology', text: "The app you'd delete from everyone's phone." },
  { category: 'Business', text: 'The meeting that should have been an email.' },
  { category: 'Business', text: 'Defend or destroy hustle culture in 60 seconds.' },
  { category: 'Culture', text: 'Roast the middle seat on an airplane.' },
  { category: 'Culture', text: "A trend you're embarrassed you followed." },
  { category: 'Philosophy', text: 'Is free will an illusion?' },
  { category: 'Philosophy', text: 'What do we actually owe strangers?' },
  { category: 'Hot Takes', text: 'Cereal is a soup. Defend it.' },
  { category: 'Hot Takes', text: 'Remote work made us worse colleagues.' },
]

// Deterministic pseudo-random size tier per pill so the cloud has visual
// rhythm without reshuffling layout on every render.
function sizeTier(i: number): 'sm' | 'md' | 'lg' {
  const v = (i * 7 + 3) % 5
  if (v < 2) return 'sm'
  if (v < 4) return 'md'
  return 'lg'
}

const TIER_STYLE = {
  sm: { fontSize: 13, padding: '10px 16px' },
  md: { fontSize: 15, padding: '13px 20px' },
  lg: { fontSize: 17, padding: '16px 24px' },
}

// Module-scope, not component-scope, since it's genuinely impure (Math.random) —
// only ever called from the handleSpin click handler, never during render.
function pickRandomTopic(pool: Topic[], exclude: Topic): Topic {
  const options = pool.filter((t) => t !== exclude)
  const source = options.length ? options : pool
  return source[Math.floor(Math.random() * source.length)]
}

export default function TopicSpinner() {
  const [active, setActive] = useState('All Topics')
  const [current, setCurrent] = useState<Topic>(TOPICS[0])
  const [pulseKey, setPulseKey] = useState(0)
  const [spinning, setSpinning] = useState(false)

  const pool = active === 'All Topics' ? TOPICS : TOPICS.filter((t) => t.category === active)

  const handleFilter = (cat: string) => {
    setActive(cat)
    const next = cat === 'All Topics' ? TOPICS[0] : TOPICS.find((t) => t.category === cat) ?? TOPICS[0]
    setCurrent(next)
  }

  const handleSpin = () => {
    if (spinning) return
    setSpinning(true)
    const target = pickRandomTopic(pool, current)
    setTimeout(() => {
      setCurrent(target)
      setPulseKey((k) => k + 1)
      setSpinning(false)
    }, 420)
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 28 }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleFilter(cat)}
            style={{
              background: active === cat ? 'rgba(245,158,11,0.15)' : 'transparent',
              border: `1px solid ${active === cat ? 'rgba(245,158,11,0.4)' : 'var(--hairline)'}`,
              color: active === cat ? 'var(--accent)' : 'var(--body)',
              borderRadius: 999, padding: '8px 16px', fontSize: 13, fontWeight: 600,
              cursor: 'pointer', transition: 'all 0.2s',
            }}
          >{cat}</button>
        ))}
      </div>

      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center',
        maxWidth: 760, margin: '0 auto 28px', padding: '32px',
        background: 'var(--surface)', border: '1px solid var(--hairline)', borderRadius: 24,
      }}>
        {pool.map((t, i) => {
          const isCurrent = t.text === current.text
          const tier = TIER_STYLE[sizeTier(i)]
          const color = CATEGORY_COLOR[t.category] ?? 'var(--accent)'
          return (
            <span
              key={isCurrent ? `${t.text}-${pulseKey}` : t.text}
              style={{
                ...tier,
                borderRadius: 999,
                fontFamily: 'var(--font-display)',
                fontWeight: isCurrent ? 700 : 500,
                color: isCurrent ? 'var(--accent-ink)' : 'var(--heading)',
                background: isCurrent ? 'var(--accent)' : 'rgba(250,250,249,0.04)',
                border: `1px solid ${isCurrent ? 'var(--accent)' : 'var(--hairline)'}`,
                display: 'inline-flex', alignItems: 'center', gap: 8,
                animation: isCurrent ? 'cloud-pulse 0.6s ease' : undefined,
              }}
            >
              {!isCurrent && (
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0 }} />
              )}
              {t.text}
            </span>
          )
        })}
      </div>

      <div style={{ textAlign: 'center' }}>
        <button
          onClick={handleSpin}
          disabled={spinning}
          style={{
            background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 700, fontSize: 15,
            padding: '14px 36px', borderRadius: 999, border: 'none',
            cursor: spinning ? 'wait' : 'pointer', opacity: spinning ? 0.7 : 1,
          }}
        >{spinning ? 'Shuffling…' : 'Shuffle →'}</button>
      </div>
    </div>
  )
}
