'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

// "In 30 days, you will…": a line that draws upward when scrolled into view,
// pausing at each milestone and lighting up its statement below. There is no
// score axis on purpose: it illustrates the journey, it doesn't claim data.

export const MILESTONES = [
  { day: 1, text: 'Take your first unscripted minute' },
  { day: 8, text: 'Catch your filler words as you say them' },
  { day: 10, text: 'Open with a clear first sentence' },
  { day: 19, text: 'Keep a structure without notes' },
  { day: 30, text: 'Speak on any topic with confidence' },
]

// Shape of the curve: [day, height 0..1]. Gentle start, steady climb.
const SHAPE: [number, number][] = [
  [1, 0.06], [4, 0.16], [8, 0.33], [10, 0.42], [14, 0.53], [19, 0.7], [24, 0.83], [30, 0.96],
]

const W = 1000
const H = 250
const PAD_X = 28
const PAD_TOP = 36
const PAD_BOTTOM = 28

const xFor = (day: number) => PAD_X + ((day - 1) / 29) * (W - PAD_X * 2)
const yFor = (v: number) => PAD_TOP + (1 - v) * (H - PAD_TOP - PAD_BOTTOM)

function valueAt(day: number) {
  for (let i = 0; i < SHAPE.length - 1; i++) {
    const [d0, v0] = SHAPE[i], [d1, v1] = SHAPE[i + 1]
    if (day >= d0 && day <= d1) {
      const t = (day - d0) / (d1 - d0)
      return v0 + (v1 - v0) * (t * t * (3 - 2 * t))
    }
  }
  return SHAPE[SHAPE.length - 1][1]
}

// Catmull-Rom through the shape points, as cubic Béziers.
function buildPath(points: [number, number][]) {
  let d = `M ${points[0][0]} ${points[0][1]}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${p2[0]} ${p2[1]}`
  }
  return d
}

const SEGMENT_MS = 650
const PAUSE_MS = 420

export default function ProgressChart() {
  const wrap = useRef<HTMLDivElement>(null)
  // Day the line has drawn up to (1..30); starts at 1 until scrolled into view.
  const [day, setDay] = useState(1)

  const { linePath, points } = useMemo(() => {
    const pts = SHAPE.map(([d, v]) => [xFor(d), yFor(v)] as [number, number])
    return { linePath: buildPath(pts), points: pts }
  }, [])

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let timer = 0

    const play = () => {
      if (reduced) {
        setDay(30)
        return
      }
      // Draw from one milestone to the next, pause, repeat.
      const stops = MILESTONES.map((m) => m.day)
      let i = 0
      const runSegment = () => {
        if (i >= stops.length - 1) return
        const from = stops[i], to = stops[i + 1]
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / SEGMENT_MS)
          const eased = 1 - Math.pow(1 - t, 3)
          setDay(from + (to - from) * eased)
          if (t < 1) raf = requestAnimationFrame(tick)
          else {
            i++
            timer = window.setTimeout(runSegment, PAUSE_MS)
          }
        }
        raf = requestAnimationFrame(tick)
      }
      timer = window.setTimeout(runSegment, 250)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect()
          play()
        }
      },
      { threshold: 0.45 }
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
      clearTimeout(timer)
    }
  }, [])

  const tipX = xFor(day)
  const tipY = yFor(valueAt(day))
  const reached = (d: number) => day >= d - 0.01

  return (
    <div ref={wrap}>
      <div className="progress-chart">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A line rising over 30 days, with milestones on days 1, 8, 10, 19 and 30">
          <defs>
            <linearGradient id="pc-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7dd3fc" stopOpacity="0.35" />
              <stop offset="1" stopColor="#7dd3fc" stopOpacity="0" />
            </linearGradient>
            <clipPath id="pc-reveal">
              <rect x="0" y="0" width={tipX} height={H} />
            </clipPath>
          </defs>

          {/* Baseline with week ticks */}
          <line x1={PAD_X} x2={W - PAD_X} y1={H - PAD_BOTTOM} y2={H - PAD_BOTTOM} stroke="var(--hairline)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />

          {/* Faint full path as a guide, then the drawn part on top */}
          <path d={linePath} fill="none" stroke="var(--hairline)" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <g clipPath="url(#pc-reveal)">
            <path d={`${linePath} L ${points[points.length - 1][0]} ${H - PAD_BOTTOM} L ${points[0][0]} ${H - PAD_BOTTOM} Z`} fill="url(#pc-fill)" />
            <path d={linePath} fill="none" stroke="var(--heading)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </g>

          {MILESTONES.map((m) => {
            const x = xFor(m.day), y = yFor(valueAt(m.day))
            const on = reached(m.day)
            return (
              <g key={m.day} style={{ transition: 'opacity 0.4s ease', opacity: on ? 1 : 0.35 }}>
                <circle cx={x} cy={y} r={on ? 7 : 5} fill={on ? 'var(--heading)' : 'var(--surface)'} stroke="var(--heading)" strokeWidth="2" style={{ transition: 'r 0.3s ease' }} />
                <text x={x} y={y - 18} textAnchor={m.day === 1 ? 'start' : m.day === 30 ? 'end' : 'middle'} className="pc-day">Day {m.day}</text>
              </g>
            )
          })}

          {/* Glowing tip while drawing */}
          {day < 30 && (
            <g>
              <circle cx={tipX} cy={tipY} r="14" fill="#7dd3fc" opacity="0.35" />
              <circle cx={tipX} cy={tipY} r="5" fill="var(--heading)" />
            </g>
          )}
        </svg>
      </div>

      <ol className="milestones">
        {MILESTONES.map((m) => (
          <li key={m.day} className={reached(m.day) ? 'is-on' : undefined}>
            <span className="m-day">Day {m.day}</span>
            <span className="m-text">{m.text}</span>
          </li>
        ))}
      </ol>
      <p className="pc-note">With one take a day. Everyone’s pace is different.</p>
    </div>
  )
}
