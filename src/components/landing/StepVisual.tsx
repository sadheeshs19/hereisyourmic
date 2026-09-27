// Small looping demos above each "How it works" step. All motion is CSS
// (keyframes in globals.css) and stops for reduced-motion users.

const TOPICS = ['AI?', 'Hustle', 'Airplane mode', 'Free will']

const SCORES = [
  { label: 'Clarity', color: 'var(--accent)', val: 82, delay: '0s' },
  { label: 'Confidence', color: '#D97706', val: 74, delay: '0.25s' },
  { label: 'Filler', color: '#0284C7', val: 68, delay: '0.5s' },
]

export default function StepVisual({ step }: { step: 0 | 1 | 2 | 3 }) {
  if (step === 0) {
    // The highlight hops from chip to chip, like a topic being drawn.
    return (
      <div className="step-visual" aria-hidden style={{ flexWrap: 'wrap', alignContent: 'center', gap: 6, padding: '0 16px' }}>
        {TOPICS.map((t, i) => (
          <span key={t} className="topic-chip" style={{ animationDelay: `${i * 1.1}s` }}>{t}</span>
        ))}
      </div>
    )
  }

  if (step === 1) {
    return (
      <div className="step-visual" aria-hidden style={{ gap: 12 }}>
        <span style={{
          width: 12, height: 12, borderRadius: '50%', background: '#DC2626',
          animation: 'record-pulse 1.2s ease-in-out infinite',
        }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 34 }}>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} style={{
              width: 3, borderRadius: 3, background: 'var(--accent)',
              animation: `waveform-bar 0.9s ease-in-out ${(i * 0.08).toFixed(2)}s infinite`,
            }} />
          ))}
        </div>
        <span style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums', color: 'var(--heading)', fontWeight: 600 }}>0:42</span>
      </div>
    )
  }

  if (step === 2) {
    return (
      <div className="step-visual" aria-hidden style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10, padding: '0 20px' }}>
        {SCORES.map((s) => (
          <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
            <span style={{ width: 72, color: 'var(--body)' }}>{s.label}</span>
            <div style={{ flex: 1, height: 5, background: 'var(--surface-raised)', borderRadius: 5, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 5, background: s.color,
                animation: `progress-fill 3.2s ease-in-out ${s.delay} infinite`,
                '--fill': `${s.val}%`,
              } as React.CSSProperties} />
            </div>
            <span style={{ width: 20, textAlign: 'right', color: 'var(--heading)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{s.val}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="step-visual" aria-hidden style={{ position: 'relative', overflow: 'hidden' }}>
      <span style={{
        position: 'absolute', width: 170, height: 170, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(125, 211, 252, 0.45), transparent 70%)',
      }} />
      <span style={{
        position: 'relative', background: 'var(--heading)', color: '#ffffff',
        fontFamily: 'var(--font-display)', fontWeight: 650, fontSize: 20,
        padding: '8px 20px', borderRadius: 999,
        animation: 'streak-pop 2s ease-in-out infinite',
      }}>🔥 Day 30</span>
    </div>
  )
}
