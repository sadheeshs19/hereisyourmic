import Link from 'next/link'
import SpeechCoachDemo from '@/components/landing/SpeechCoachDemo'
import TopicSpinner from '@/components/landing/TopicSpinner'
import FaqAccordion from '@/components/landing/FaqAccordion'
import FounderSection from '@/components/landing/FounderSection'

const JOURNEY_STOPS = [
  { day: 1, emoji: '😬', label: 'Day 1', tags: ['Rambling', 'Too many fillers'], color: '#F87171' },
  { day: 3, emoji: '🙂', label: 'Day 3', tags: ['Finding rhythm'], color: '#FBBF24' },
  { day: 5, emoji: '🤔', label: 'Day 5', tags: ['Clearer structure'], color: '#F59E0B' },
  { day: 7, emoji: '😎', label: 'Day 7', tags: ['Confident', 'Clear opening'], color: '#34D399' },
]

export default function HomePage() {
  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)', color: 'var(--body)',
      fontFamily: 'var(--font-body)',
    }}>

      {/* NAV */}
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '20px 32px', maxWidth: 1100, margin: '0 auto',
      }}>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: 19, fontWeight: 700, color: 'var(--heading)',
        }}>
          Here Is Your <span style={{ color: 'var(--accent)' }}>Mic</span>
        </div>
        <div style={{ display: 'flex', gap: 22, alignItems: 'center' }}>
          <a href="#how-it-works" className="nav-link" style={{ fontSize: 14, color: 'var(--body)', textDecoration: 'none' }}>How It Works</a>
          <a href="#topics" className="nav-link" style={{ fontSize: 14, color: 'var(--body)', textDecoration: 'none' }}>Topics</a>
          <a href="#pricing" className="nav-link" style={{ fontSize: 14, color: 'var(--body)', textDecoration: 'none' }}>Pricing</a>
          <a href="#faq" className="nav-link" style={{ fontSize: 14, color: 'var(--body)', textDecoration: 'none' }}>FAQ</a>
          <Link href="/auth" style={{
            background: 'transparent', border: '1px solid var(--hairline)',
            borderRadius: 999, padding: '9px 20px', fontSize: 14, fontWeight: 600,
            color: 'var(--heading)', textDecoration: 'none',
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
              background: i === 0 ? 'rgba(245,158,11,0.1)' : 'rgba(250,250,249,0.03)',
              border: `1px solid ${i === 0 ? 'rgba(245,158,11,0.3)' : 'var(--hairline)'}`,
              borderRadius: 999, padding: '6px 14px', fontSize: 13, fontWeight: 600,
              color: i === 0 ? 'var(--accent)' : 'var(--muted)',
            }}>{s}</span>
          ))}
        </div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(34px, 5.5vw, 58px)', fontWeight: 700,
          lineHeight: 1.08, margin: '0 0 20px', letterSpacing: '-0.02em', color: 'var(--heading)',
        }}>
          Become dangerously{' '}
          <span style={{ color: 'var(--accent)' }}>articulate</span>
        </h1>
        <p style={{
          fontSize: 18, color: 'var(--body)', lineHeight: 1.65,
          maxWidth: 480, margin: '0 auto 36px',
        }}>
          An <span style={{ color: 'var(--heading)', fontWeight: 600 }}>impromptu speaking</span> challenge
          that trains you to think on your feet and speak with{' '}
          <span style={{ color: 'var(--accent)', fontWeight: 600 }}>confidence</span>.
        </p>
        <Link href="/record" style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 700, fontSize: 16,
          padding: '14px 32px', borderRadius: 999, textDecoration: 'none',
        }}>
          Take your first one →
        </Link>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 12 }}>
          Free · No signup needed for your first take
        </p>
      </section>

      {/* HOW IT WORKS — 4 steps */}
      <section id="how-it-works" style={{ padding: '80px 32px', maxWidth: 1100, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 48,
          color: 'var(--heading)',
        }}>
          How it <span style={{ color: 'var(--accent)' }}>works</span>
        </h2>

        <div className="seam-grid how-it-works-grid">

          {/* Step 1: Draw a topic */}
          <div style={{ background: 'var(--surface)', padding: 28, display: 'flex', flexDirection: 'column', minHeight: 400 }}>
            <div style={{
              background: 'var(--bg)', border: '1px solid var(--hairline)',
              borderRadius: 16, height: 128, display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 6, marginBottom: 24, flexWrap: 'wrap', padding: '0 16px',
            }}>
              {['AI?', 'Hustle', 'Airplane mode', 'Free will'].map((t, i) => (
                <span key={i} style={{
                  fontSize: 11, fontWeight: 600, padding: '6px 12px', borderRadius: 999,
                  background: i === 2 ? 'var(--accent)' : 'rgba(250,250,249,0.05)',
                  color: i === 2 ? 'var(--accent-ink)' : 'var(--muted)',
                  border: i === 2 ? 'none' : '1px solid var(--hairline)',
                }}>{t}</span>
              ))}
            </div>
            <span style={{
              fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase',
              letterSpacing: '0.22em', fontWeight: 700, marginBottom: 10,
            }}>Step one</span>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 22, fontWeight: 700, marginBottom: 10, color: 'var(--heading)',
            }}>Draw a surprise topic</h3>
            <p style={{ color: 'var(--body)', fontSize: 14, lineHeight: 1.6, flex: 1 }}>
              A fresh, random prompt every session — nothing to prepare, nothing to rehearse.
            </p>
          </div>

          {/* Step 2: Speak Daily */}
          <div style={{ background: 'var(--surface)', padding: 28, display: 'flex', flexDirection: 'column', minHeight: 400 }}>
            <div style={{
              background: 'var(--bg)', border: '1px solid var(--hairline)',
              borderRadius: 16, height: 128, display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 12, marginBottom: 24,
            }}>
              <div style={{
                width: 12, height: 12, borderRadius: '50%', background: '#F87171',
                animation: 'record-pulse 1.2s ease-in-out infinite',
              }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 32 }}>
                {[0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.48, 0.56, 0.64, 0.72].map((delay, i) => (
                  <div key={i} style={{
                    width: 3, background: 'var(--accent)', borderRadius: 3,
                    animation: `waveform-bar 0.9s ease-in-out ${delay}s infinite`,
                    transformOrigin: 'center',
                  }} />
                ))}
              </div>
            </div>
            <span style={{
              fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase',
              letterSpacing: '0.22em', fontWeight: 700, marginBottom: 10,
            }}>Step two</span>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 22, fontWeight: 700, marginBottom: 10, color: 'var(--heading)',
            }}>Speak for 60 seconds</h3>
            <p style={{ color: 'var(--body)', fontSize: 14, lineHeight: 1.6, flex: 1 }}>
              No script, no retakes. Just open the app, hit record, and riff.
            </p>
          </div>

          {/* Step 3: Analysis */}
          <div style={{ background: 'var(--surface)', padding: 28, display: 'flex', flexDirection: 'column', minHeight: 400 }}>
            <div style={{
              background: 'var(--bg)', border: '1px solid var(--hairline)',
              borderRadius: 16, height: 128, display: 'flex', flexDirection: 'column',
              justifyContent: 'center', gap: 10, padding: '0 20px', marginBottom: 24,
            }}>
              {[
                { label: 'Clarity', color: 'var(--accent)', val: '82', fill: '82%', delay: '0s' },
                { label: 'Confidence', color: '#FBBF24', val: '74', fill: '74%', delay: '0.25s' },
                { label: 'Filler', color: '#60A5FA', val: '68', fill: '68%', delay: '0.5s' },
              ].map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11 }}>
                  <span style={{ color: 'var(--body)', width: 68, fontWeight: 500 }}>{s.label}</span>
                  <div style={{ flex: 1, height: 6, background: 'rgba(250,250,249,0.08)', borderRadius: 6, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', background: s.color, borderRadius: 6,
                      animation: `progress-fill 3.2s ease-in-out ${s.delay} infinite`,
                      '--fill': s.fill,
                    } as React.CSSProperties} />
                  </div>
                  <span style={{ color: 'var(--heading)', fontWeight: 700, width: 20, textAlign: 'right' as const }}>{s.val}</span>
                </div>
              ))}
            </div>
            <span style={{
              fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase',
              letterSpacing: '0.22em', fontWeight: 700, marginBottom: 10,
            }}>Step three</span>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 22, fontWeight: 700, marginBottom: 10, color: 'var(--heading)',
            }}>Get instant AI analysis</h3>
            <p style={{ color: 'var(--body)', fontSize: 14, lineHeight: 1.6, flex: 1 }}>
              Filler words, pauses, WPM, clarity, confidence — broken down the moment you stop talking.
            </p>
          </div>

          {/* Step 4: Finish, get 50% back */}
          <div style={{ background: 'var(--surface)', padding: 28, display: 'flex', flexDirection: 'column', minHeight: 400 }}>
            <div style={{
              background: 'var(--bg)', border: '1px solid var(--hairline)',
              borderRadius: 16, height: 128, display: 'flex', alignItems: 'center',
              justifyContent: 'center', marginBottom: 24, position: 'relative', overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute', width: 160, height: 160, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(245,158,11,0.25), transparent 70%)',
              }} />
              <div style={{
                position: 'relative', zIndex: 2, background: 'var(--accent)', color: 'var(--accent-ink)',
                fontFamily: 'var(--font-display)', fontWeight: 700,
                fontSize: 22, padding: '8px 22px', borderRadius: 999,
                animation: 'cash-pop 2s ease-in-out infinite',
              }}>50% back</div>
            </div>
            <span style={{
              fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase',
              letterSpacing: '0.22em', fontWeight: 700, marginBottom: 10,
            }}>Step four</span>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 22, fontWeight: 700, marginBottom: 10, color: 'var(--heading)',
            }}>Finish the challenge</h3>
            <p style={{ color: 'var(--body)', fontSize: 14, lineHeight: 1.6, flex: 1 }}>
              Complete all 14 days of the challenge and 50% of your fee comes straight back to you.
            </p>
          </div>
        </div>
      </section>

      {/* SPEECH COACH DEMO */}
      <section id="feedback" style={{ padding: '80px 32px', maxWidth: 1000, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 16,
          color: 'var(--heading)',
        }}>
          Your personal <span style={{ color: 'var(--accent)' }}>speech coach</span>
        </h2>
        <p style={{
          textAlign: 'center', color: 'var(--body)', maxWidth: 520,
          margin: '0 auto 48px', fontSize: 16, lineHeight: 1.6,
        }}>
          Watch the analysis unfold as the recording plays. No dashboards to dig through — feedback finds you.
        </p>
        <SpeechCoachDemo />
      </section>

      {/* 7-DAY JOURNEY TIMELINE */}
      <section style={{ padding: '80px 32px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 12,
          color: 'var(--heading)',
        }}>
          Your first <span style={{ color: 'var(--accent)' }}>7 days</span>
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--muted)', marginBottom: 44, fontSize: 14 }}>
          One take a day. Here&apos;s the shape of week one.
        </p>

        <div className="journey-timeline">
          {Array.from({ length: 7 }, (_, i) => i + 1).map((day) => {
            const stop = JOURNEY_STOPS.find((s) => s.day === day)
            return (
              <div key={day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{
                  width: stop ? 12 : 8, height: stop ? 12 : 8, borderRadius: '50%',
                  background: stop ? stop.color : 'var(--surface)',
                  border: stop ? 'none' : '1px solid var(--hairline)',
                  marginBottom: 14, flexShrink: 0,
                }} />
                <span style={{
                  fontSize: 11, fontWeight: 700, color: stop ? 'var(--heading)' : 'var(--muted)',
                  marginBottom: stop ? 10 : 0,
                }}>Day {day}</span>
                {stop && (
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: 28, margin: '0 0 8px' }}>{stop.emoji}</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
                      {stop.tags.map((t, j) => (
                        <span key={j} style={{
                          fontSize: 10, fontWeight: 600, padding: '3px 9px', borderRadius: 999,
                          background: `${stop.color}18`, color: stop.color, whiteSpace: 'nowrap',
                        }}>{t}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* TOPIC CLOUD */}
      <section id="topics" style={{ padding: '80px 32px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 12,
          color: 'var(--heading)',
        }}>
          A cloud of <span style={{ color: 'var(--accent)' }}>topics</span>
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--muted)', marginBottom: 32, fontSize: 14 }}>
          6 categories · shuffled fresh every session
        </p>
        <TopicSpinner />
      </section>

      {/* PRICING */}
      <section id="pricing" style={{ padding: '80px 32px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 12,
          color: 'var(--heading)',
        }}>
          Pick your <span style={{ color: 'var(--accent)' }}>plan</span>
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--muted)', marginBottom: 44, fontSize: 14 }}>
          One-time payment. No subscriptions, no auto-renewal.
        </p>

        <div className="seam-grid pricing-grid">
          {/* 14-Day Challenge */}
          <div style={{ background: 'var(--surface)', padding: '32px 28px 28px', position: 'relative' }}>
            <div style={{
              position: 'absolute', top: 24, right: 24,
              background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)',
              color: 'var(--accent)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
              letterSpacing: '0.12em', padding: '5px 10px', borderRadius: 999,
            }}>Most popular</div>
            <p style={{
              fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.25em',
              color: 'var(--muted)', marginBottom: 10, fontWeight: 600,
            }}>14-Day Challenge</p>
            <p style={{
              fontFamily: 'var(--font-display)', fontWeight: 700,
              fontSize: 44, color: 'var(--heading)', marginBottom: 4,
            }}>₹899</p>
            <p style={{ fontSize: 13, color: 'var(--body)', marginBottom: 24 }}>one-time · 14 days</p>
            {[
              'Daily impromptu topic',
              'Filler word & pause analysis',
              'Clarity & confidence coaching',
              'A growing % back every day you show up',
            ].map((line, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'baseline', gap: 8,
                padding: '9px 0', borderTop: '1px solid var(--hairline)',
              }}>
                <span style={{ color: 'var(--accent)', fontSize: 13 }}>+</span>
                <span style={{ fontSize: 14, color: 'var(--body)' }}>{line}</span>
              </div>
            ))}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
              padding: '16px 0 4px', borderTop: '1px solid var(--hairline)', marginTop: 4,
            }}>
              <span style={{
                fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.18em', fontWeight: 700,
                color: 'var(--muted)',
              }}>Finish all 14 days</span>
              <span style={{
                fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, color: 'var(--accent)',
              }}>50% back</span>
            </div>
            <Link href="/challenge/pick" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '100%', padding: 15, borderRadius: 999, border: 'none',
              background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 700, fontSize: 14,
              marginTop: 20, textDecoration: 'none',
            }}>
              Start the 14-day challenge →
            </Link>
          </div>

          {/* Monthly Plan */}
          <div style={{ background: 'var(--surface)', padding: '32px 28px 28px' }}>
            <p style={{
              fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.25em',
              color: 'var(--muted)', marginBottom: 10, fontWeight: 600,
            }}>Monthly Plan</p>
            <p style={{
              fontFamily: 'var(--font-display)', fontWeight: 700,
              fontSize: 44, color: 'var(--heading)', marginBottom: 4,
            }}>₹399</p>
            <p style={{ fontSize: 13, color: 'var(--body)', marginBottom: 24 }}>one-time · 30 days access</p>
            {[
              'Daily impromptu topic',
              'Filler word & pause analysis',
              'Clarity & confidence coaching',
              'Unlimited takes, every day, for 30 days',
            ].map((line, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'baseline', gap: 8,
                padding: '9px 0', borderTop: '1px solid var(--hairline)',
              }}>
                <span style={{ color: 'var(--accent)', fontSize: 13 }}>+</span>
                <span style={{ fontSize: 14, color: 'var(--body)' }}>{line}</span>
              </div>
            ))}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
              padding: '16px 0 4px', borderTop: '1px solid var(--hairline)', marginTop: 4,
            }}>
              <span style={{
                fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.18em', fontWeight: 700,
                color: 'var(--muted)',
              }}>For the committed</span>
              <span style={{
                fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, color: 'var(--heading)',
              }}>No limits</span>
            </div>
            <Link href="/challenge/pick" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '100%', padding: 15, borderRadius: 999,
              border: '1px solid var(--hairline)',
              background: 'transparent', color: 'var(--heading)', fontWeight: 700, fontSize: 14,
              marginTop: 20, textDecoration: 'none',
            }}>
              Start the monthly plan →
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ padding: '80px 32px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 40,
          color: 'var(--heading)',
        }}>
          Frequently asked <span style={{ color: 'var(--accent)' }}>questions</span>
        </h2>
        <FaqAccordion />
      </section>

      {/* FOUNDER */}
      <FounderSection />

      {/* FINAL CTA */}
      <section style={{
        textAlign: 'center', padding: '64px 32px 40px',
        maxWidth: 560, margin: '0 auto',
      }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 32, fontWeight: 700, lineHeight: 1.15, margin: '0 0 12px', color: 'var(--heading)',
        }}>
          One take. One minute.<br />
          <span style={{ color: 'var(--accent)' }}>No retakes.</span>
        </h2>
        <p style={{ fontSize: 15, color: 'var(--body)', margin: '0 0 28px' }}>
          Tomorrow morning — a topic, a microphone, and you.
        </p>
        <Link href="/record" style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 700, fontSize: 17,
          padding: '16px 44px', borderRadius: 999, textDecoration: 'none',
        }}>
          Take your first one →
        </Link>
      </section>

      {/* FOOTER */}
      <footer style={{
        borderTop: '1px solid var(--hairline)',
        padding: '20px 32px', maxWidth: 900, margin: '0 auto',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: 16, fontWeight: 700, color: 'var(--heading)',
          }}>
            Here Is Your <span style={{ color: 'var(--accent)' }}>Mic</span>
          </span>
          <div style={{ display: 'flex', gap: 20 }}>
            <a href="#" style={{ fontSize: 12, color: 'var(--muted)', textDecoration: 'none' }}>Privacy</a>
            <a href="#" style={{ fontSize: 12, color: 'var(--muted)', textDecoration: 'none' }}>Terms</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
