'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'

const MountainScene3D = dynamic(() => import('./MountainScene3D'), { ssr: false })

// Shows the SVG mountain (children) first, then swaps in the three.js scene
// once it is near the viewport and WebGL is available. Reduced-motion users
// and browsers without WebGL keep the SVG. The canvas stops rendering while
// it is off screen.
export default function MountainScene({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [load3D, setLoad3D] = useState(false)
  const [inView, setInView] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const probe = document.createElement('canvas')
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
        if (entry.isIntersecting) setLoad3D(true)
      },
      { rootMargin: '400px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`mountain-scene${ready ? ' is-3d' : ''}`}>
      <div className="mountain-fallback">{children}</div>
      {load3D && (
        <div className="mountain-hero mountain-3d">
          <MountainScene3D active={inView} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  )
}
