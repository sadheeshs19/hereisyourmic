'use client'

import { useEffect, useState } from 'react'
import { TOPICS } from './topics'

// Cycles through sample prompts under the hero so visitors meet the
// "surprise topic" before they scroll.
export default function TopicTicker() {
  const [i, setI] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % TOPICS.length), 3400)
    return () => clearInterval(t)
  }, [])

  return (
    <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)', minHeight: '1.6em' }}>
      Try this one:{' '}
      <span
        key={i}
        style={{
          display: 'inline-block', color: 'var(--heading)', fontWeight: 600,
          animation: 'ticker-in 0.5s ease both',
        }}
      >
        “{TOPICS[i].text}”
      </span>
    </p>
  )
}
