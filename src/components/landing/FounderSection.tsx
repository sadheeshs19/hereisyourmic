export default function FounderSection() {
  return (
    <section style={{ padding: '64px 32px', maxWidth: 900, margin: '0 auto' }}>
      <div className="founder-grid">
        <div style={{
          width: 160, height: 160, borderRadius: '50%', background: 'var(--surface)',
          border: '2px solid rgba(var(--accent-rgb), 0.3)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', fontSize: 64,
          margin: '0 auto',
        }}>🎙️</div>
        <div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(24px, 3.4vw, 34px)', fontWeight: 700, marginBottom: 18, color: 'var(--heading)',
          }}>
            Hey, it&apos;s <span style={{ color: 'var(--accent)' }}>Here Is Your Mic</span>.
          </h2>
          <p style={{ color: 'var(--body)', fontSize: 15, lineHeight: 1.75, marginBottom: 14 }}>
            <span style={{ color: 'var(--heading)', fontWeight: 600 }}>A few months ago</span>, I got
            tired of rehearsing what I&apos;d say in meetings and never actually saying it. So I
            built a small daily ritual: one surprise topic, sixty seconds, no script, no retakes.
          </p>
          <p style={{ color: 'var(--body)', fontSize: 15, lineHeight: 1.75, marginBottom: 14 }}>
            <span style={{ color: 'var(--heading)', fontWeight: 600 }}>Day one</span> was rough — I
            hedged every sentence and lost my thread twice.{' '}
            <span style={{ color: 'var(--heading)', fontWeight: 600 }}>Two weeks later</span>, I was
            answering faster, cutting the filler words, and finishing my point before anyone
            could interrupt.
          </p>
          <p style={{ color: 'var(--body)', fontSize: 15, lineHeight: 1.75 }}>
            I&apos;m sharing it for anyone else who&apos;s ready to stop sounding unsure of
            themselves. <span style={{ color: 'var(--accent)', fontWeight: 700 }}>Hit record.</span> 🎙️
          </p>
        </div>
      </div>
    </section>
  )
}
