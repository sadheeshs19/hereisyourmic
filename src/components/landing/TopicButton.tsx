'use client'

import Link from 'next/link'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { TOPICS, CATEGORY_COLOR } from './topics'

const REDUCED = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(REDUCED)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

// "Topic: …" button under the hero message. Sample topics roll past one by
// one like a slot machine; clicking starts a take, where a real surprise
// topic is drawn. Holds still for reduced-motion users.
export default function TopicButton() {
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(REDUCED).matches, () => true)
  const [i, setI] = useState(0)

  useEffect(() => {
    if (reduced) return
    const t = setInterval(() => setI((n) => (n + 1) % TOPICS.length), 2400)
    return () => clearInterval(t)
  }, [reduced])

  const topic = TOPICS[i]

  return (
    <Link href="/record" className="topic-button" aria-label="Start a take with a surprise topic">
      <span className="topic-button-label">Topic:</span>
      <span className="topic-button-window" aria-hidden>
        <span key={i} className="topic-button-text">
          <span className="topic-button-dot" style={{ background: CATEGORY_COLOR[topic.category] }} />
          <span className="topic-button-copy">{topic.text}</span>
        </span>
      </span>
      <svg className="topic-button-go" width="18" height="18" viewBox="0 0 18 18" aria-hidden>
        <path d="M6 3.5v11l8.5-5.5z" fill="currentColor" />
      </svg>
    </Link>
  )
}
