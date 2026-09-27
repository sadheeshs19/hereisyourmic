'use client'

import { useState } from 'react'
import { TOPICS, CATEGORIES, CATEGORY_COLOR, type Topic } from './topics'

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
      <div role="group" aria-label="Filter topics by category" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleFilter(cat)}
            aria-pressed={active === cat}
            style={{
              background: active === cat ? 'var(--heading)' : 'transparent',
              border: `1px solid ${active === cat ? 'var(--heading)' : 'var(--hairline)'}`,
              color: active === cat ? '#ffffff' : 'var(--body)',
              borderRadius: 999, padding: '8px 16px', fontSize: 14, fontWeight: 500,
              cursor: 'pointer', transition: 'all 0.2s',
            }}
          >{cat}</button>
        ))}
      </div>

      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center',
        margin: '0 0 24px', padding: 'clamp(24px, 5vw, 56px)',
        background: 'var(--surface)', border: '1px solid var(--hairline)', borderRadius: 28,
        boxShadow: 'var(--shadow-soft)',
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
                fontWeight: isCurrent ? 650 : 500,
                color: isCurrent ? '#ffffff' : 'var(--heading)',
                background: isCurrent ? 'var(--heading)' : 'var(--bg)',
                border: `1px solid ${isCurrent ? 'var(--heading)' : 'var(--hairline)'}`,
                boxShadow: isCurrent ? '0 0 0 6px rgba(125, 211, 252, 0.35)' : undefined,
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
          className="btn btn-lg btn-ink"
          style={{ border: 'none', cursor: spinning ? 'wait' : 'pointer', opacity: spinning ? 0.7 : 1 }}
        >{spinning ? 'Drawing…' : 'Draw a topic'}</button>
      </div>
    </div>
  )
}
