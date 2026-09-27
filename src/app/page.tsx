import Link from 'next/link'
import Logo from '@/components/Logo'
import SpeechCoachDemo from '@/components/landing/SpeechCoachDemo'
import TopicSpinner from '@/components/landing/TopicSpinner'
import FaqAccordion from '@/components/landing/FaqAccordion'
import FounderSection from '@/components/landing/FounderSection'
import Reveal from '@/components/landing/Reveal'
import TopicTicker from '@/components/landing/TopicTicker'
import TopicMarquee from '@/components/landing/TopicMarquee'
import Snowfall from '@/components/landing/Snowfall'
import MountainHero from '@/components/landing/MountainHero'

const STATS = [
  { value: '60s', label: 'per take — that\'s it' },
  { value: '5', label: 'things scored, every take' },
  { value: '0', label: 'scripts or retakes' },
  { value: '₹399', label: 'once. No subscription' },
]

const JOURNEY_STOPS = [
  { day: 1, emoji: '😬', label: 'Day 1', tags: ['Rambling', 'Too many fillers'], color: '#DC2626' },
  { day: 3, emoji: '🙂', label: 'Day 3', tags: ['Finding rhythm'], color: '#D97706' },
  { day: 5, emoji: '🤔', label: 'Day 5', tags: ['Clearer structure'], color: '#D97706' },
  { day: 7, emoji: '😎', label: 'Day 7', tags: ['Confident', 'Clear opening'], color: '#059669' },
]

export default function HomePage() {
  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)', color: 'var(--body)',
      fontFamily: 'var(--font-body)',
    }}>

      {/* NAV */}
      <header className="site-nav">
      <nav className="site-nav-inner" style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 32px', maxWidth: 1100, margin: '0 auto',
      }}>
        <Link href="/" aria-label="Here Is Your Mic home">
          <Logo height={44} preload />
        </Link>
        <div style={{ display: 'flex', gap: 22, alignItems: 'center' }}>
          <a href="#how-it-works" className="nav-link" style={{ fontSize: 14, color: 'var(--body)', textDecoration: 'none' }}>How It Works</a>
          <a href="#topics" className="nav-link" style={{ fontSize: 14, color: 'var(--body)', textDecoration: 'none' }}>Topics</a>
          <a href="#pricing" className="nav-link" style={{ fontSize: 14, color: 'var(--body)', textDecoration: 'none' }}>Pricing</a>
          <a href="#faq" className="nav-link" style={{ fontSize: 14, color: 'var(--body)', textDecoration: 'none' }}>FAQ</a>
          <Link href="/auth" className="btn-ghost" style={{
            background: 'transparent', border: '1px solid var(--hairline)',
            borderRadius: 999, padding: '9px 20px', fontSize: 14, fontWeight: 600,
            color: 'var(--heading)', textDecoration: 'none',
          }}>Sign In</Link>
        </div>
      </nav>
      </header>

      {/* HERO */}
      <div className="hero-shell">
      <Snowfall />
      <section className="landing-section" style={{
        textAlign: 'center', padding: '72px 32px 0',
        maxWidth: 780, margin: '0 auto',
      }}>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 28 }}>
          {['1) Draw a surprise prompt', '2) Talk for 60 seconds', '3) Get scored by AI'].map((s, i) => (
            <span key={i} style={{
              background: i === 0 ? 'rgba(var(--accent-rgb), 0.1)' : 'rgba(var(--ink-rgb), 0.03)',
              border: `1px solid ${i === 0 ? 'rgba(var(--accent-rgb), 0.3)' : 'var(--hairline)'}`,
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
          <span className="text-shine">articulate</span>
        </h1>
        <p style={{
          fontSize: 18, color: 'var(--body)', lineHeight: 1.65,
          maxWidth: 480, margin: '0 auto 36px',
        }}>
          An <span style={{ color: 'var(--heading)', fontWeight: 600 }}>impromptu speaking</span> challenge
          that trains you to think on your feet and speak with{' '}
          <span style={{ color: 'var(--accent)', fontWeight: 600 }}>confidence</span>.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/record" className="btn-primary" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 700, fontSize: 16,
            padding: '14px 32px', borderRadius: 999, textDecoration: 'none',
          }}>
            Take your first one <span className="arrow">→</span>
          </Link>
          <a href="#feedback" className="btn-ghost" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            border: '1px solid var(--hairline)', color: 'var(--heading)', fontWeight: 600, fontSize: 16,
            padding: '14px 28px', borderRadius: 999, textDecoration: 'none',
          }}>
            See the feedback
          </a>
        </div>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 14, marginBottom: 0 }}>
          Free · No signup needed for your first take
        </p>
      </section>
      <MountainHero />
      <div style={{ display: 'flex', justifyContent: 'center', padding: '0 16px', marginTop: -8, position: 'relative' }}>
        <TopicTicker />
      </div>
      </div>

      {/* TOPIC MARQUEE */}
      <section aria-label="Sample topics" style={{ padding: '24px 0 8px' }}>
        <TopicMarquee />
      </section>

      {/* STATS */}
      <Reveal as="section" className="landing-section" style={{ padding: '56px 32px 0', maxWidth: 1100, margin: '0 auto' }}>
        <div className="seam-grid stats-grid">
          {STATS.map((s) => (
            <div key={s.label} className="seam-card" style={{ background: 'var(--surface)', padding: '28px 24px', textAlign: 'center' }}>
              <p style={{
                fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(30px, 4vw, 42px)',
                color: 'var(--heading)', lineHeight: 1, margin: '0 0 8px',
              }}>{s.value}</p>
              <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </Reveal>

      {/* HOW IT WORKS — 4 steps */}
      <Reveal as="section" id="how-it-works" className="landing-section" style={{ padding: '80px 32px', maxWidth: 1100, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 48,
          color: 'var(--heading)',
        }}>
          How it <span style={{ color: 'var(--accent)' }}>works</span>
        </h2>

        <div className="seam-grid how-it-works-grid">

          {/* Step 1: Draw a topic */}
          <div className="seam-card" style={{ background: 'var(--surface)', padding: 28, display: 'flex', flexDirection: 'column', minHeight: 400 }}>
            <div style={{
              background: 'var(--bg)', border: '1px solid var(--hairline)',
              borderRadius: 16, height: 128, display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 6, marginBottom: 24, flexWrap: 'wrap', padding: '0 16px',
            }}>
              {['AI?', 'Hustle', 'Airplane mode', 'Free will'].map((t, i) => (
                <span key={i} style={{
                  fontSize: 11, fontWeight: 600, padding: '6px 12px', borderRadius: 999,
                  background: i === 2 ? 'var(--accent)' : 'rgba(var(--ink-rgb), 0.05)',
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
          <div className="seam-card" style={{ background: 'var(--surface)', padding: 28, display: 'flex', flexDirection: 'column', minHeight: 400 }}>
            <div style={{
              background: 'var(--bg)', border: '1px solid var(--hairline)',
              borderRadius: 16, height: 128, display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 12, marginBottom: 24,
            }}>
              <div style={{
                width: 12, height: 12, borderRadius: '50%', background: '#DC2626',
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
          <div className="seam-card" style={{ background: 'var(--surface)', padding: 28, display: 'flex', flexDirection: 'column', minHeight: 400 }}>
            <div style={{
              background: 'var(--bg)', border: '1px solid var(--hairline)',
              borderRadius: 16, height: 128, display: 'flex', flexDirection: 'column',
              justifyContent: 'center', gap: 10, padding: '0 20px', marginBottom: 24,
            }}>
              {[
                { label: 'Clarity', color: 'var(--accent)', val: '82', fill: '82%', delay: '0s' },
                { label: 'Confidence', color: '#D97706', val: '74', fill: '74%', delay: '0.25s' },
                { label: 'Filler', color: '#0284C7', val: '68', fill: '68%', delay: '0.5s' },
              ].map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11 }}>
                  <span style={{ color: 'var(--body)', width: 68, fontWeight: 500 }}>{s.label}</span>
                  <div style={{ flex: 1, height: 6, background: 'rgba(var(--ink-rgb), 0.08)', borderRadius: 6, overflow: 'hidden' }}>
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

          {/* Step 4: Build the streak */}
          <div className="seam-card" style={{ background: 'var(--surface)', padding: 28, display: 'flex', flexDirection: 'column', minHeight: 400 }}>
            <div style={{
              background: 'var(--bg)', border: '1px solid var(--hairline)',
              borderRadius: 16, height: 128, display: 'flex', alignItems: 'center',
              justifyContent: 'center', marginBottom: 24, position: 'relative', overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute', width: 160, height: 160, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(var(--accent-rgb), 0.25), transparent 70%)',
              }} />
              <div style={{
                position: 'relative', zIndex: 2, background: 'var(--accent)', color: 'var(--accent-ink)',
                fontFamily: 'var(--font-display)', fontWeight: 700,
                fontSize: 22, padding: '8px 22px', borderRadius: 999,
                animation: 'cash-pop 2s ease-in-out infinite',
              }}>🔥 Day 30</div>
            </div>
            <span style={{
              fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase',
              letterSpacing: '0.22em', fontWeight: 700, marginBottom: 10,
            }}>Step four</span>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 22, fontWeight: 700, marginBottom: 10, color: 'var(--heading)',
            }}>Build the streak</h3>
            <p style={{ color: 'var(--body)', fontSize: 14, lineHeight: 1.6, flex: 1 }}>
              Come back tomorrow for a new topic. Your streak and past takes show how far you&apos;ve come.
            </p>
          </div>
        </div>
      </Reveal>

      {/* SPEECH COACH DEMO */}
      <Reveal as="section" id="feedback" className="landing-section" style={{ padding: '80px 32px', maxWidth: 1000, margin: '0 auto' }}>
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
      </Reveal>

      {/* 7-DAY JOURNEY TIMELINE */}
      <Reveal as="section" className="landing-section" style={{ padding: '80px 32px', maxWidth: 900, margin: '0 auto' }}>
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
      </Reveal>

      {/* TOPIC CLOUD */}
      <Reveal as="section" id="topics" className="landing-section" style={{ padding: '80px 32px', maxWidth: 900, margin: '0 auto' }}>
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
      </Reveal>

      {/* PRICING */}
      <Reveal as="section" id="pricing" className="landing-section" style={{ padding: '80px 32px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 12,
          color: 'var(--heading)',
        }}>
          Simple <span style={{ color: 'var(--accent)' }}>pricing</span>
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--muted)', marginBottom: 44, fontSize: 14 }}>
          One-time payment. No subscriptions, no auto-renewal.
        </p>

        <div className="price-card">
          {/* Monthly Plan */}
          <div style={{ background: 'var(--surface)', padding: '32px 28px 28px', borderRadius: 23 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <p style={{
                fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.25em',
                color: 'var(--muted)', margin: 0, fontWeight: 600,
              }}>Monthly Plan</p>
              <span style={{
                fontSize: 11, fontWeight: 700, color: 'var(--accent)',
                background: 'rgba(var(--accent-rgb), 0.12)', border: '1px solid rgba(var(--accent-rgb), 0.3)',
                padding: '4px 10px', borderRadius: 999,
              }}>≈ ₹13 / day</span>
            </div>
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
              'Streak tracking & your full take history',
            ].map((line, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'baseline', gap: 8,
                padding: '9px 0', borderTop: '1px solid var(--hairline)',
              }}>
                <span style={{ color: 'var(--accent)', fontSize: 13, fontWeight: 700 }}>✓</span>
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
            <Link href="/challenge/pick" className="btn-primary" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '100%', padding: 15, borderRadius: 999, border: 'none',
              background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 700, fontSize: 14,
              marginTop: 20, textDecoration: 'none',
            }}>
              Start the monthly plan <span className="arrow">→</span>
            </Link>
          </div>
        </div>
      </Reveal>

      {/* FAQ */}
      <Reveal as="section" id="faq" className="landing-section" style={{ padding: '80px 32px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 700, textAlign: 'center', marginBottom: 40,
          color: 'var(--heading)',
        }}>
          Frequently asked <span style={{ color: 'var(--accent)' }}>questions</span>
        </h2>
        <FaqAccordion />
      </Reveal>

      {/* FOUNDER */}
      <FounderSection />

      {/* FINAL CTA */}
      <Reveal as="section" className="landing-section" style={{ padding: '48px 32px 72px', maxWidth: 900, margin: '0 auto' }}>
        <div className="cta-panel" style={{ textAlign: 'center', padding: 'clamp(40px, 7vw, 72px) 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, height: 36, marginBottom: 24 }}>
            {Array.from({ length: 24 }, (_, i) => (
              <div key={i} style={{
                width: 3, background: 'var(--accent)', borderRadius: 3, opacity: 0.4 + (i % 5) * 0.12,
                animation: `waveform-bar ${0.7 + (i % 4) * 0.15}s ease-in-out ${(i * 0.06).toFixed(2)}s infinite`,
              }} />
            ))}
          </div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(30px, 5vw, 48px)', fontWeight: 700, lineHeight: 1.1, margin: '0 0 14px',
            color: 'var(--heading)', letterSpacing: '-0.02em',
          }}>
            One take. One minute.<br />
            <span className="text-shine">No retakes.</span>
          </h2>
          <p style={{ fontSize: 16, color: 'var(--body)', margin: '0 0 32px' }}>
            Tomorrow morning — a topic, a microphone, and you.
          </p>
          <Link href="/record" className="btn-primary" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 700, fontSize: 17,
            padding: '16px 44px', borderRadius: 999, textDecoration: 'none',
          }}>
            Here&apos;s your mic <span className="arrow">→</span>
          </Link>
        </div>
      </Reveal>

      {/* FOOTER */}
      <footer style={{
        borderTop: '1px solid var(--hairline)',
        padding: '28px 32px', maxWidth: 1100, margin: '0 auto',
      }}>
        <div className="footer-grid">
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: 16, fontWeight: 700, color: 'var(--heading)',
          }}>
            Here Is Your <span style={{ color: 'var(--accent)' }}>Mic</span>
          </span>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <a className="footer-link" href="#how-it-works" style={{ fontSize: 12, color: 'var(--muted)', textDecoration: 'none' }}>How It Works</a>
            <a className="footer-link" href="#pricing" style={{ fontSize: 12, color: 'var(--muted)', textDecoration: 'none' }}>Pricing</a>
            <a className="footer-link" href="#faq" style={{ fontSize: 12, color: 'var(--muted)', textDecoration: 'none' }}>FAQ</a>
            <a className="footer-link" href="#" style={{ fontSize: 12, color: 'var(--muted)', textDecoration: 'none' }}>Privacy</a>
            <a className="footer-link" href="#" style={{ fontSize: 12, color: 'var(--muted)', textDecoration: 'none' }}>Terms</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
