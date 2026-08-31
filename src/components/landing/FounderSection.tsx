export default function FounderSection() {
  return (
    <section style={{ padding: '64px 32px', maxWidth: 900, margin: '0 auto' }}>
      <div className="founder-grid">
        <div style={{
          width: 160, height: 160, borderRadius: '50%', background: '#242018',
          border: '2px solid rgba(201,164,232,0.25)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', fontSize: 64,
          margin: '0 auto', boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        }}>🎙️</div>
        <div>
          <h2 style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: 'clamp(24px, 3.4vw, 34px)', fontWeight: 700, marginBottom: 18,
          }}>
            Hey, it&apos;s <span style={{ fontStyle: 'italic', color: '#C9A4E8' }}>Here Is Your Mic</span>.
          </h2>
          <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: 15, lineHeight: 1.75, marginBottom: 14 }}>
            <span style={{ color: '#F5F0E8', fontWeight: 600 }}>A few months ago</span>, I got
            tired of rehearsing what I&apos;d say in meetings and never actually saying it. So I
            built a small daily ritual: one surprise topic, sixty seconds, no script, no retakes.
          </p>
          <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: 15, lineHeight: 1.75, marginBottom: 14 }}>
            <span style={{ color: '#F5F0E8', fontWeight: 600 }}>Day one</span> was rough — I
            hedged every sentence and lost my thread twice.{' '}
            <span style={{ color: '#F5F0E8', fontWeight: 600 }}>Two weeks later</span>, I was
            answering faster, cutting the filler words, and finishing my point before anyone
            could interrupt.
          </p>
          <p style={{ color: 'rgba(245,240,232,0.5)', fontSize: 15, lineHeight: 1.75 }}>
            I&apos;m sharing it for anyone else who&apos;s ready to stop sounding unsure of
            themselves. <span style={{ color: '#F5F0E8', fontWeight: 700, fontStyle: 'italic' }}>Hit record.</span> 🎙️
          </p>
        </div>
      </div>
    </section>
  )
}
