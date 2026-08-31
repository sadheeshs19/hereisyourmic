type Testimonial = { text: string; name: string; color: string }

const TESTIMONIALS: Testimonial[] = [
  { text: 'By day four I stopped padding every sentence with qualifiers. By day ten I was saying things I actually believed.', name: 'Maya', color: '#C9A4E8' },
  { text: 'I can actually speak up at work now without stuttering.', name: 'Arjun', color: '#60A5FA' },
  { text: 'Day 1 and Day 14 are two different people. My filler words are basically gone, my thoughts come out clearer, and I feel more like myself.', name: 'Nina', color: '#A78BFA' },
  { text: "The wheel killed my hesitation — there's nothing to prepare for, so you just go.", name: 'Jake', color: '#F2C94C' },
  { text: 'Cheaper than a speaking coach and you can do it in your pajamas.', name: 'Lauren', color: '#FB923C' },
  { text: "I see myself speaking up more at work, sharing ideas I would've kept to myself before. People have started coming to me for my opinion.", name: 'Sanjana', color: '#F472B6' },
  { text: 'Such a game-changer for someone who used to freeze up on camera.', name: 'Sam', color: '#34D399' },
  { text: 'Helped me get over my fear of speaking up in meetings — a coworker even noticed and complimented me on it.', name: 'Tara', color: '#E85D5D' },
  { text: "I've wanted to get better at speaking for years and never knew where to start. 100% worth it.", name: 'Alex', color: '#93C5FD' },
]

export default function TestimonialsMasonry() {
  return (
    <div className="testimonial-masonry">
      {TESTIMONIALS.map((q, i) => (
        <div key={i} style={{
          background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
          borderRadius: 16, padding: '22px', boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
          breakInside: 'avoid', marginBottom: 14, display: 'inline-block', width: '100%',
        }}>
          <p style={{
            fontSize: 14, color: 'rgba(245,240,232,0.65)', lineHeight: 1.6,
            fontStyle: 'italic', marginBottom: 14,
          }}>
            &ldquo;{q.text}&rdquo;
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%', background: q.color,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 800, color: '#1A1714', flexShrink: 0,
            }}>{q.name[0]}</div>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{q.name}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
