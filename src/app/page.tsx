import Link from 'next/link'
import SpeechCoachDemo from '@/components/landing/SpeechCoachDemo'
import TopicSpinner from '@/components/landing/TopicSpinner'
import FaqAccordion from '@/components/landing/FaqAccordion'
import TestimonialsMasonry from '@/components/landing/TestimonialsMasonry'
import FounderSection from '@/components/landing/FounderSection'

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
          <a href="#how-it-works" className="nav-link" style={{ fontSize: 14, color: 'rgba(245,240,232,0.5)', textDecoration: 'none' }}>How It Works</a>
          <a href="#topics" className="nav-link" style={{ fontSize: 14, color: 'rgba(245,240,232,0.5)', textDecoration: 'none' }}>Topics</a>
          <a href="#feedback" className="nav-link" style={{ fontSize: 14, color: 'rgba(245,240,232,0.5)', textDecoration: 'none' }}>Feedback</a>
          <a href="#faq" className="nav-link" style={{ fontSize: 14, color: 'rgba(245,240,232,0.5)', textDecoration: 'none' }}>FAQ</a>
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
        <div className="day-progression-grid" style={{ textAlign: 'center' }}>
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
        <div className="how-it-works-grid">

          {/* Card 1: Speak Daily */}
          <div style={{
            background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
            borderRadius: 24, padding: 28,
            boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
            display: 'flex', flexDirection: 'column', minHeight: 440,
          }}>
            <div style={{
              background: 'rgba(26,23,20,0.8)', border: '1px solid rgba(245,240,232,0.05)',
              borderRadius: 16, height: 128, display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 12, marginBottom: 24,
            }}>
              <div style={{
                width: 12, height: 12, borderRadius: '50%', background: '#E85D5D',
                animation: 'record-pulse 1.2s ease-in-out infinite',
              }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 32 }}>
                {[0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.48, 0.56, 0.64, 0.72].map((delay, i) => (
                  <div key={i} style={{
                    width: 3, background: '#C9A4E8', borderRadius: 3,
                    animation: `waveform-bar 0.9s ease-in-out ${delay}s infinite`,
                    transformOrigin: 'center',
                  }} />
                ))}
              </div>
            </div>
            <div style={{
              width: 44, height: 44, borderRadius: '50%', border: '2px solid rgba(201,164,232,0.5)',
              background: '#1A1714', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic',
              color: '#C9A4E8', fontSize: 16, marginBottom: 16,
            }}>01</div>
            <h3 style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 24, fontWeight: 700, marginBottom: 10,
            }}>Speak daily</h3>
            <p style={{ color: 'rgba(245,240,232,0.45)', fontSize: 15, lineHeight: 1.6, flex: 1, marginBottom: 16 }}>
              60 seconds. One prompt. No script, no retakes. Just open the app, hit record, and riff.
            </p>
            <span style={{
              fontSize: 11, color: 'rgba(245,240,232,0.3)', textTransform: 'uppercase',
              letterSpacing: '0.22em', fontWeight: 600,
            }}>60 seconds / day</span>
          </div>

          {/* Card 2: Analysis - offset down */}
          <div className="how-it-works-card-offset" style={{
            background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
            borderRadius: 24, padding: 28,
            boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
            display: 'flex', flexDirection: 'column', minHeight: 440,
          }}>
            <div style={{
              background: 'rgba(26,23,20,0.8)', border: '1px solid rgba(245,240,232,0.05)',
              borderRadius: 16, height: 128, display: 'flex', flexDirection: 'column',
              justifyContent: 'center', gap: 10, padding: '0 20px', marginBottom: 24,
            }}>
              {[
                { label: 'Clarity', color: '#C9A4E8', val: '82', fill: '82%', delay: '0s' },
                { label: 'Confidence', color: '#F2C94C', val: '74', fill: '74%', delay: '0.25s' },
                { label: 'Filler', color: '#60A5FA', val: '68', fill: '68%', delay: '0.5s' },
              ].map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11 }}>
                  <span style={{ color: 'rgba(245,240,232,0.7)', width: 68, fontWeight: 500 }}>{s.label}</span>
                  <div style={{ flex: 1, height: 6, background: 'rgba(245,240,232,0.08)', borderRadius: 6, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', background: s.color, borderRadius: 6,
                      animation: `progress-fill 3.2s ease-in-out ${s.delay} infinite`,
                      '--fill': s.fill,
                    } as any} />
                  </div>
                  <span style={{ color: '#F5F0E8', fontWeight: 700, width: 20, textAlign: 'right' as const }}>{s.val}</span>
                </div>
              ))}
            </div>
            <div style={{
              width: 44, height: 44, borderRadius: '50%', border: '2px solid rgba(201,164,232,0.5)',
              background: '#1A1714', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic',
              color: '#C9A4E8', fontSize: 16, marginBottom: 16,
            }}>02</div>
            <h3 style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 24, fontWeight: 700, marginBottom: 10,
            }}>Get a detailed analysis</h3>
            <p style={{ color: 'rgba(245,240,232,0.45)', fontSize: 15, lineHeight: 1.6, flex: 1, marginBottom: 16 }}>
              Every recording gets broken down — filler words, pauses, WPM, clarity, confidence. Know exactly what to fix.
            </p>
            <span style={{
              fontSize: 11, color: 'rgba(245,240,232,0.3)', textTransform: 'uppercase',
              letterSpacing: '0.22em', fontWeight: 600,
            }}>Instant Feedback</span>
          </div>

          {/* Card 3: Cash Out */}
          <div style={{
            background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
            borderRadius: 24, padding: 28,
            boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
            display: 'flex', flexDirection: 'column', minHeight: 440,
          }}>
            <div style={{
              background: 'rgba(26,23,20,0.8)', border: '1px solid rgba(245,240,232,0.05)',
              borderRadius: 16, height: 128, position: 'relative', overflow: 'hidden',
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24,
            }}>
              <div style={{
                position: 'absolute', top: '14%', left: '18%', width: 22, height: 22,
                borderRadius: '50%', background: '#F2C94C', color: '#1A1714', fontWeight: 700,
                fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(242,201,76,0.4)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                animation: 'coin-float 2.2s ease-in-out 0s infinite',
                '--tx': '-4px', '--ty': '-6px', '--tr': '-12deg',
              } as any}>$</div>
              <div style={{
                position: 'absolute', top: '58%', left: '10%', width: 18, height: 18,
                borderRadius: '50%', background: '#F2C94C', color: '#1A1714', fontWeight: 700,
                fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(242,201,76,0.4)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                animation: 'coin-float 2.5s ease-in-out 0.3s infinite',
                '--tx': '5px', '--ty': '5px', '--tr': '10deg',
              } as any}>$</div>
              <div style={{
                position: 'absolute', top: '18%', right: '14%', width: 20, height: 20,
                borderRadius: '50%', background: '#F2C94C', color: '#1A1714', fontWeight: 700,
                fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(242,201,76,0.4)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                animation: 'coin-float 2.8s ease-in-out 0.15s infinite',
                '--tx': '5px', '--ty': '-4px', '--tr': '14deg',
              } as any}>$</div>
              <div style={{
                position: 'absolute', top: '60%', right: '20%', width: 24, height: 24,
                borderRadius: '50%', background: '#F2C94C', color: '#1A1714', fontWeight: 700,
                fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid rgba(242,201,76,0.4)', boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                animation: 'coin-float 3.1s ease-in-out 0.45s infinite',
                '--tx': '-5px', '--ty': '6px', '--tr': '-10deg',
              } as any}>$</div>
              <div style={{
                position: 'relative', zIndex: 2, background: '#C9A4E8', color: '#1A1714',
                fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, fontStyle: 'italic',
                fontSize: 20, padding: '6px 20px', borderRadius: 50,
                boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                animation: 'cash-pop 2s ease-in-out infinite',
              }}>+$7</div>
            </div>
            <div style={{
              width: 44, height: 44, borderRadius: '50%', border: '2px solid rgba(201,164,232,0.5)',
              background: '#1A1714', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic',
              color: '#C9A4E8', fontSize: 16, marginBottom: 16,
            }}>03</div>
            <h3 style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 24, fontWeight: 700, marginBottom: 10,
            }}>Cash out</h3>
            <p style={{ color: 'rgba(245,240,232,0.45)', fontSize: 15, lineHeight: 1.6, flex: 1, marginBottom: 16 }}>
              Finish every day and $1/day comes back to you. 7 days → $7. 14 days → $14.
            </p>
            <span style={{
              fontSize: 11, color: 'rgba(245,240,232,0.3)', textTransform: 'uppercase',
              letterSpacing: '0.22em', fontWeight: 600,
            }}>End of Challenge</span>
          </div>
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
        <SpeechCoachDemo />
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
        <TopicSpinner />
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding: '80px 32px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 32,
        }}>
          See the <span style={{ fontStyle: 'italic', color: '#C9A4E8' }}>proof</span>
        </h2>
        <TestimonialsMasonry />
      </section>

      {/* FAQ */}
      <section id="faq" style={{ padding: '80px 32px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 40,
        }}>
          Frequently asked <span style={{ fontStyle: 'italic', color: '#C9A4E8' }}>questions</span>
        </h2>
        <FaqAccordion />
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

      <FounderSection />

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