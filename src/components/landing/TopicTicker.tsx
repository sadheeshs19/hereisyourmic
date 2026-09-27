'use client'

import { useEffect, useState } from 'react'
import { TOPICS, CATEGORY_COLOR } from './topics'

// Cycles through sample prompts under the hero CTA so visitors feel the
// "surprise topic" before they scroll.
export default function TopicTicker() {
  const [i, setI] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % TOPICS.length), 2800)
    return () => clearInterval(t)
  }, [])

  const topic = TOPICS[i]
  const color = CATEGORY_COLOR[topic.category] ?? 'var(--accent)'

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 12, maxWidth: '100%',
      background: 'rgba(var(--ink-rgb), 0.03)', border: '1px solid var(--hairline)',
      borderRadius: 999, padding: '8px 18px 8px 8px',
    }}>
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0,
        background: 'rgba(220, 38, 38, 0.12)', color: '#DC2626',
        fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase',
        padding: '5px 10px', borderRadius: 999,
      }}>
        <span style={{
          width: 7, height: 7, borderRadius: '50%', background: '#DC2626',
          animation: 'record-pulse 1.2s ease-in-out infinite',
        }} />
        Live prompt
      </span>
      <span
        key={i}
        style={{
          fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15,
          color: 'var(--heading)', textAlign: 'left',
          animation: 'ticker-in 0.5s ease both',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}
      >
        <span style={{ color, marginRight: 8 }}>●</span>
        {topic.text}
      </span>
    </div>
  )
}
