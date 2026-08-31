'use client'

import { useState } from 'react'

type Topic = { category: string; text: string }

const CATEGORIES = ['All Topics', 'Technology', 'Business', 'Culture', 'Philosophy', 'Hot Takes']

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

const ITEM_HEIGHT = 84

export default function TopicSpinner() {
  const [active, setActive] = useState('All Topics')
  const [current, setCurrent] = useState<Topic>(TOPICS[0])
  const [strip, setStrip] = useState<Topic[]>([TOPICS[0]])
  const [offset, setOffset] = useState(0)
  const [animated, setAnimated] = useState(false)
  const [spinning, setSpinning] = useState(false)

  const pool = active === 'All Topics' ? TOPICS : TOPICS.filter((t) => t.category === active)

  const pickRandom = (exclude?: Topic) => {
    const options = pool.filter((t) => t !== exclude)
    const list = options.length ? options : pool
    return list[Math.floor(Math.random() * list.length)]
  }

  const handleFilter = (cat: string) => {
    setActive(cat)
    if (spinning) return
    const next = cat === 'All Topics' ? TOPICS[0] : TOPICS.find((t) => t.category === cat) ?? TOPICS[0]
    setCurrent(next)
    setStrip([next])
    setOffset(0)
    setAnimated(false)
  }

  const handleSpin = () => {
    if (spinning) return
    setSpinning(true)
    const filler = Array.from({ length: 10 }, () => pickRandom())
    const target = pickRandom(current)
    const newStrip = [current, ...filler, target]
    setAnimated(false)
    setStrip(newStrip)
    setOffset(0)
    requestAnimationFrame(() => {
      setAnimated(true)
      setOffset((newStrip.length - 1) * ITEM_HEIGHT)
    })
    setTimeout(() => {
      setSpinning(false)
      setCurrent(target)
      setStrip([target])
      setOffset(0)
      setAnimated(false)
    }, 1450)
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 28 }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleFilter(cat)}
            style={{
              background: active === cat ? 'rgba(201,164,232,0.15)' : 'rgba(245,240,232,0.04)',
              border: `1px solid ${active === cat ? 'rgba(201,164,232,0.4)' : 'rgba(245,240,232,0.08)'}`,
              color: active === cat ? '#C9A4E8' : 'rgba(245,240,232,0.5)',
              borderRadius: 20, padding: '8px 16px', fontSize: 13, fontWeight: 600,
              cursor: 'pointer', transition: 'all 0.2s',
            }}
          >{cat}</button>
        ))}
      </div>

      <div style={{
        position: 'relative', height: ITEM_HEIGHT * 3, overflow: 'hidden',
        background: '#242018', border: '1px solid rgba(245,240,232,0.06)', borderRadius: 20,
        maxWidth: 560, margin: '0 auto 28px',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 28%, black 72%, transparent)',
        maskImage: 'linear-gradient(to bottom, transparent, black 28%, black 72%, transparent)',
      }}>
        <div style={{
          position: 'absolute', top: '50%', left: 0, right: 0, height: ITEM_HEIGHT,
          marginTop: -ITEM_HEIGHT / 2, borderTop: '1px solid rgba(201,164,232,0.25)',
          borderBottom: '1px solid rgba(201,164,232,0.25)', pointerEvents: 'none',
        }} />
        <div style={{
          transform: `translateY(${-offset + ITEM_HEIGHT}px)`,
          transition: animated ? 'transform 1.3s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'none',
        }}>
          {strip.map((t, i) => (
            <div key={i} style={{
              height: ITEM_HEIGHT, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', padding: '0 32px', textAlign: 'center',
            }}>
              <span style={{
                fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase',
                color: 'rgba(245,240,232,0.35)', marginBottom: 6,
              }}>{t.category}</span>
              <p style={{
                fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic',
                fontSize: 18, fontWeight: 600, color: '#F5F0E8', margin: 0,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%',
              }}>&ldquo;{t.text}&rdquo;</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <button
          onClick={handleSpin}
          disabled={spinning}
          style={{
            background: '#C9A4E8', color: '#1A1714', fontWeight: 700, fontSize: 15,
            padding: '14px 36px', borderRadius: 50, border: 'none',
            cursor: spinning ? 'wait' : 'pointer', opacity: spinning ? 0.7 : 1,
            boxShadow: '0 8px 24px rgba(201,164,232,0.25)',
          }}
        >{spinning ? 'Spinning…' : 'Spin →'}</button>
      </div>
    </div>
  )
}
