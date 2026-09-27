'use client'

import 'lenis/dist/lenis.css'
import { ReactLenis } from 'lenis/react'
import { useSyncExternalStore } from 'react'

const REDUCED = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(REDUCED)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

// Lenis smooth scrolling for the landing page. In-page links (#pricing etc.)
// glide to their section and stop below the sticky nav. Skipped entirely for
// people who ask for reduced motion.
export default function SmoothScroll() {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED).matches,
    () => true,
  )
  if (reduced) return null

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.09,
        wheelMultiplier: 1,
        // Anchor targets already carry scroll-margin-top for the sticky nav.
        anchors: true,
        autoRaf: true,
      }}
    />
  )
}
