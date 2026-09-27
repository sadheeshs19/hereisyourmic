export default function FounderSection() {
  return (
    <section className="section">
      <div className="wrap faq-grid">
        <h2 className="h2">Why this exists</h2>
        <div style={{ fontSize: 19, lineHeight: 1.7, color: 'var(--heading)', maxWidth: '34em' }}>
          <p style={{ margin: '0 0 20px' }}>
            A few months ago, I got tired of rehearsing what I&apos;d say in meetings and never
            actually saying it. So I built a small daily ritual: one surprise topic, sixty seconds,
            no script, no retakes.
          </p>
          <p style={{ margin: '0 0 20px', color: 'var(--body)' }}>
            Day one was rough. I hedged every sentence and lost my thread twice. Two weeks later I
            was answering faster, cutting the filler words, and finishing my point before anyone
            could interrupt.
          </p>
          <p style={{ margin: 0, color: 'var(--body)' }}>
            I&apos;m sharing it for anyone else who&apos;s ready to stop sounding unsure of
            themselves.
          </p>
        </div>
      </div>
    </section>
  )
}
