import Link from 'next/link'

export default function HomePage() {
  return (
    <div style={{
      minHeight: '100vh', background: '#1A1714', color: '#F5F0E8',
      fontFamily: "'DM Sans', system-ui, sans-serif",
    }}>

      {/* NAV */}
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '20px 32px', maxWidth: 1100, margin: '0 auto',
      }}>
        <div style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 20, fontWeight: 700, fontStyle: 'italic',
        }}>
          Here Is Your <span style={{ color: '#C9A4E8' }}>Mic</span>
        </div>
        <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <a href="#how-it-works" style={{ fontSize: 14, color: 'rgba(245,240,232,0.5)', textDecoration: 'none' }}>How It Works</a>
          <a href="#topics" style={{ fontSize: 14, color: 'rgba(245,240,232,0.5)', textDecoration: 'none' }}>Topics</a>
          <a href="#feedback" style={{ fontSize: 14, color: 'rgba(245,240,232,0.5)', textDecoration: 'none' }}>Feedback</a>
          <Link href="/auth" style={{
            background: 'rgba(245,240,232,0.08)', border: '1px solid rgba(245,240,232,0.12)',
            borderRadius: 8, padding: '9px 20px', fontSize: 14, fontWeight: 600,
            color: 'rgba(245,240,232,0.7)', textDecoration: 'none',
          }}>Sign In</Link>
        </div>
      </nav>

      {/* HERO */}
      <section style={{
        textAlign: 'center', padding: '68px 32px 52px',
        maxWidth: 780, margin: '0 auto',
      }}>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 28 }}>
          {['1) Draw a surprise prompt', '2) Talk for 60 seconds', '3) Get scored by AI'].map((s, i) => (
            <span key={i} style={{
              background: i === 0 ? 'rgba(201,164,232,0.1)' : 'rgba(245,240,232,0.03)',
              border: `1px solid ${i === 0 ? 'rgba(201,164,232,0.22)' : 'rgba(245,240,232,0.07)'}`,
              borderRadius: 20, padding: '6px 14px', fontSize: 13, fontWeight: 600,
              color: i === 0 ? '#C9A4E8' : 'rgba(245,240,232,0.45)',
            }}>{s}</span>
          ))}
        </div>
        <h1 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 'clamp(34px, 5.5vw, 56px)', fontWeight: 700,
          lineHeight: 1.1, margin: '0 0 20px', letterSpacing: '-0.02em',
        }}>
          Become dangerously{' '}
          <span style={{ fontStyle: 'italic', color: '#C9A4E8' }}>articulate</span>
        </h1>
        <p style={{
          fontSize: 18, color: 'rgba(245,240,232,0.45)', lineHeight: 1.65,
          maxWidth: 480, margin: '0 auto 36px',
        }}>
          An <span style={{ color: '#F5F0E8', fontWeight: 600 }}>impromptu speaking</span> challenge
          that trains you to think on your feet and speak with{' '}
          <span style={{ color: '#C9A4E8', fontWeight: 600 }}>confidence</span>.
        </p>
        <Link href="/record" style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: '#F5F0E8', color: '#1A1714', fontWeight: 600, fontSize: 16,
          padding: '14px 32px', borderRadius: 50, textDecoration: 'none',
          boxShadow: '0 4px 20px rgba(245,240,232,0.15)',
        }}>
          Take your first one →
        </Link>
        <p style={{ fontSize: 13, color: 'rgba(245,240,232,0.22)', marginTop: 12 }}>
          Free · No signup needed for your first take
        </p>
      </section>

      {/* DAY PROGRESSION */}
      <section style={{ padding: '16px 32px 80px', maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, textAlign: 'center' }}>
          {[
            { day: 'Day 1', topic: 'Quiet People', emoji: '😬', tags: ['Not confident', 'Rambling', 'Too many fillers'], tagColor: '#E85D5D' },
            { day: 'Day 7', topic: 'The Word "Later"', emoji: '🤔', tags: ['Better structure', 'Clearer points', 'Good flow'], tagColor: '#F2C94C' },
            { day: 'Day 14', topic: 'Airplane Mode', emoji: '😎', tags: ['Strong opening', 'Clear points', 'Confident'], tagColor: '#34D399' },
          ].map((d, i) => (
            <div key={i} style={{
              transform: i === 0 ? 'rotate(-2deg) translateY(10px)' : i === 1 ? 'rotate(1.5deg) translateY(-8px)' : 'rotate(-1deg) translateY(12px)',
            }}>
              <p style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: 28, fontWeight: 700, fontStyle: 'italic', margin: '0 0 2px',
              }}>{d.day}</p>
              <p style={{ fontSize: 12, color: 'rgba(245,240,232,0.4)', margin: '0 0 12px' }}>
                Topic: <span style={{ color: '#F5F0E8' }}>{d.topic}</span>
              </p>
              <div style={{
                width: '100%', aspectRatio: '3/4', borderRadius: 16,
                border: `2px solid ${d.tagColor}35`, background: '#242018',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 64, marginBottom: 14,
              }}>{d.emoji}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
                {d.tags.map((t, j) => (
                  <span key={j} style={{
                    fontSize: 11, fontWeight: 500, padding: '4px 10px', borderRadius: 20,
                    background: `${d.tagColor}18`, color: d.tagColor,
                  }}>{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" style={{ padding: '80px 32px', maxWidth: 1000, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 48,
        }}>
          How it <span style={{ fontStyle: 'italic', color: '#C9A4E8' }}>works</span>
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {[
            { n: '01', title: 'Speak daily', desc: '60 seconds. One prompt. No script, no retakes. Just open the app, hit record, and riff.', label: '60 seconds / day' },
            { n: '02', title: 'Get a detailed analysis', desc: "Every recording gets broken down — filler words, pauses, WPM, clarity, confidence. Know exactly what to fix.", label: 'Instant Feedback' },
            { n: '03', title: 'Cash out', desc: 'Finish every day and $1/day comes back to you. 7 days → $7. 14 days → $14.', label: 'End of Challenge' },
          ].map((s, i) => (
            <div key={i} style={{
              background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
              borderRadius: 24, padding: '28px', marginTop: i === 1 ? 80 : 0,
              boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: '50%', border: '2px solid rgba(201,164,232,0.5)',
                background: '#1A1714', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic',
                color: '#C9A4E8', fontSize: 16, marginBottom: 16,
              }}>{s.n}</div>
              <h3 style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontSize: 24, fontWeight: 700, marginBottom: 10,
              }}>{s.title}</h3>
              <p style={{ color: 'rgba(245,240,232,0.45)', fontSize: 15, lineHeight: 1.6, marginBottom: 16 }}>
                {s.desc}
              </p>
              <span style={{
                fontSize: 11, color: 'rgba(245,240,232,0.3)', textTransform: 'uppercase',
                letterSpacing: '0.22em', fontWeight: 600,
              }}>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* SPEECH COACH DEMO */}
      <section id="feedback" style={{ padding: '80px 32px', maxWidth: 1000, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 16,
        }}>
          Your personal <span style={{ fontStyle: 'italic', color: '#C9A4E8' }}>speech coach</span>
        </h2>
        <p style={{
          textAlign: 'center', color: 'rgba(245,240,232,0.45)', maxWidth: 520,
          margin: '0 auto 48px', fontSize: 16, lineHeight: 1.6,
        }}>
          Watch the analysis unfold as the recording plays. No dashboards to dig through — feedback finds you.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>
          {/* Transcript */}
          <div style={{
            background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
            borderRadius: 16, padding: '28px 32px', boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
              <span style={{
                fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic',
                color: '#C9A4E8', fontWeight: 600, fontSize: 14,
              }}>Day 3 · Airplane mode</span>
              <span style={{
                fontSize: 10, color: 'rgba(245,240,232,0.3)', textTransform: 'uppercase',
                letterSpacing: '0.2em', background: '#1A1714', padding: '4px 12px',
                borderRadius: 20, border: '1px solid rgba(245,240,232,0.06)',
              }}>Transcribing</span>
            </div>
            <div style={{ borderTop: '1px dashed rgba(245,240,232,0.06)', marginBottom: 20 }} />
            <p style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 32, fontWeight: 700, color: 'rgba(245,240,232,0.35)',
              letterSpacing: 2, marginBottom: 20,
            }}>
              00:34 <span style={{ color: 'rgba(245,240,232,0.2)' }}>/</span> 01:00
            </p>
            <div style={{ fontSize: 17, lineHeight: 1.85, color: 'rgba(245,240,232,0.5)' }}>
              So{' '}
              <span style={{ color: '#E85D5D', fontStyle: 'italic', textDecoration: 'underline wavy #E85D5D', textUnderlineOffset: 3 }}>um</span>
              , airplane mode is actually{' '}
              <span style={{ color: '#F2C94C', fontStyle: 'italic' }}>kind of</span>
              {' '}my favorite setting because it{' '}
              <span style={{ color: '#C9A4E8', fontWeight: 700 }}>forces</span>
              {' '}me to be present.{' '}
              <span style={{ color: '#E85D5D', fontStyle: 'italic', textDecoration: 'underline wavy #E85D5D', textUnderlineOffset: 3 }}>Like</span>
              , you can&apos;t reach for your phone, you can&apos;t{' '}
              <span style={{ color: '#E85D5D', fontStyle: 'italic', textDecoration: 'underline wavy #E85D5D', textUnderlineOffset: 3 }}>you know</span>
              {' '}scroll, and suddenly the flight becomes this{' '}
              <span style={{
                display: 'inline-block', width: 2, height: '1.1em',
                background: '#C9A4E8', verticalAlign: 'text-bottom', marginLeft: 1,
                animation: 'blink 1s steps(1) infinite',
              }} />
            </div>
            <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
          </div>

          {/* Scores */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[
              { label: 'Clarity', score: 66, color: '#C9A4E8', note: 'Strong opening premise, but the middle loses shape.' },
              { label: 'Filler Rate · 4 Flagged', score: 59, color: '#F2C94C', note: '"um," "like," "you know" cluster around your transitions. Replace with a half-second pause.' },
              { label: 'Confidence', score: 54, color: '#60A5FA', note: 'Hedges ("kind of," "I guess") soften the closer.' },
            ].map((s, i) => (
              <div key={i} style={{
                background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
                borderRadius: 16, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{
                    fontSize: 10, color: 'rgba(245,240,232,0.3)', textTransform: 'uppercase',
                    letterSpacing: '0.22em', fontWeight: 600,
                  }}>{s.label}</span>
                  <span style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.score}</span>
                </div>
                <div style={{
                  height: 8, background: 'rgba(245,240,232,0.06)', borderRadius: 8,
                  overflow: 'hidden', marginBottom: 14,
                }}>
                  <div style={{
                    height: '100%', width: `${s.score}%`, background: s.color, borderRadius: 8,
                  }} />
                </div>
                <p style={{ fontSize: 13, color: 'rgba(245,240,232,0.45)', lineHeight: 1.5 }}>
                  {s.note}
                </p>
              </div>
            ))}
            <div style={{
              background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
              borderRadius: 16, padding: '20px 24px', opacity: 0.4,
            }}>
              <span style={{
                fontSize: 10, color: 'rgba(245,240,232,0.3)', textTransform: 'uppercase',
                letterSpacing: '0.22em', fontWeight: 600,
              }}>Biggest room for improvement</span>
              <blockquote style={{
                borderLeft: '2px solid #C9A4E8', paddingLeft: 16, marginTop: 10,
                fontStyle: 'italic', color: 'rgba(245,240,232,0.85)', fontSize: 14, lineHeight: 1.6,
              }}>
                &ldquo;Great image — &lsquo;a quiet pocket.&rsquo; Try opening with it instead of burying it in the middle.&rdquo;
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* TOPICS */}
      <section id="topics" style={{ padding: '80px 32px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 12,
        }}>
          Topics the wheel <span style={{ fontStyle: 'italic', color: '#C9A4E8' }}>spits out</span>
        </h2>
        <p style={{ textAlign: 'center', color: 'rgba(245,240,232,0.35)', marginBottom: 32, fontSize: 14 }}>
          7 categories · refreshed every session
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12 }}>
          {[
            { emoji: '🛋️', cat: 'Comfort', topic: 'A small lie I\'m glad I told.' },
            { emoji: '💼', cat: 'Work', topic: 'The meeting that should have been an email.' },
            { emoji: '✈️', cat: 'Travel', topic: 'Roast the middle seat on an airplane.' },
            { emoji: '🔥', cat: 'Hot Takes', topic: 'Hustle culture is a scam.' },
            { emoji: '📚', cat: 'Stories', topic: 'The moment I realized I was wrong.' },
            { emoji: '🧠', cat: 'Philosophy', topic: 'Is free will an illusion?' },
          ].map((c, i) => (
            <div key={i} style={{
              background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
              borderRadius: 12, padding: '16px 18px',
            }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'rgba(245,240,232,0.45)' }}>
                {c.emoji} {c.cat}
              </span>
              <p style={{
                margin: '8px 0 0', fontSize: 15, fontWeight: 600,
                color: 'rgba(245,240,232,0.7)', fontStyle: 'italic', lineHeight: 1.4,
              }}>
                &ldquo;{c.topic}&rdquo;
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding: '80px 32px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 32,
        }}>
          See the <span style={{ fontStyle: 'italic', color: '#C9A4E8' }}>proof</span>
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
          {[
            { text: "By day four I stopped padding every sentence with qualifiers. By day ten I was saying things I actually believed.", name: 'Maya', color: '#C9A4E8' },
            { text: "I can actually speak up at work now without stuttering. The daily practice changed everything.", name: 'Arjun', color: '#60A5FA' },
            { text: "Day 1 and Day 14 are two different people. My filler words are basically gone.", name: 'Nina', color: '#A78BFA' },
            { text: "The wheel killed my hesitation — there's nothing to prepare for, so you just go.", name: 'Jake', color: '#F2C94C' },
            { text: "Cheaper than a speaking coach and you can do it in your pajamas.", name: 'Lauren', color: '#FB923C' },
            { text: "I see myself speaking up more at work, sharing ideas I would've kept to myself before.", name: 'Sanjana', color: '#F472B6' },
          ].map((q, i) => (
            <div key={i} style={{
              background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
              borderRadius: 16, padding: '22px', boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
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
                  fontSize: 14, fontWeight: 800, color: '#1A1714',
                }}>{q.name[0]}</div>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{q.name}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{
        textAlign: 'center', padding: '64px 32px 40px',
        maxWidth: 560, margin: '0 auto',
      }}>
        <h2 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 32, fontWeight: 700, lineHeight: 1.15, margin: '0 0 12px',
        }}>
          One take. One minute.<br />
          <span style={{ fontStyle: 'italic', color: '#C9A4E8' }}>No retakes.</span>
        </h2>
        <p style={{ fontSize: 15, color: 'rgba(245,240,232,0.4)', margin: '0 0 28px' }}>
          Tomorrow morning — a topic, a microphone, and you.
        </p>
        <Link href="/record" style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: '#F5F0E8', color: '#1A1714', fontWeight: 600, fontSize: 17,
          padding: '16px 44px', borderRadius: 50, textDecoration: 'none',
          boxShadow: '0 8px 32px rgba(245,240,232,0.12)',
        }}>
          Take your first one →
        </Link>
      </section>

      {/* FOOTER */}
      <footer style={{
        borderTop: '1px solid rgba(245,240,232,0.06)',
        padding: '20px 32px', maxWidth: 900, margin: '0 auto',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: 16, fontWeight: 700, fontStyle: 'italic',
          }}>
            Here Is Your <span style={{ color: '#C9A4E8' }}>Mic</span>
          </span>
          <div style={{ display: 'flex', gap: 20 }}>
            <a href="#" style={{ fontSize: 12, color: 'rgba(245,240,232,0.25)', textDecoration: 'none' }}>Privacy</a>
            <a href="#" style={{ fontSize: 12, color: 'rgba(245,240,232,0.25)', textDecoration: 'none' }}>Terms</a>
          </div>
        </div>
      </footer>
    </div>
  )
}