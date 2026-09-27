import { TOPICS, CATEGORY_COLOR } from './topics'

function Row({ reverse = false }: { reverse?: boolean }) {
  const items = reverse ? [...TOPICS].reverse() : TOPICS
  // Rendered twice so the -50% translate loops seamlessly.
  const doubled = [...items, ...items]
  return (
    <div className="marquee">
      <div className={`marquee-track ${reverse ? 'reverse' : ''}`}>
        {doubled.map((t, i) => (
          <span key={i} aria-hidden={i >= items.length} style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap',
            fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 500,
            color: 'var(--body)', padding: '10px 18px', borderRadius: 999,
            background: 'var(--surface)', border: '1px solid var(--hairline)',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: CATEGORY_COLOR[t.category] }} />
            {t.text}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function TopicMarquee() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '8px 0' }}>
      <Row />
      <Row reverse />
    </div>
  )
}
