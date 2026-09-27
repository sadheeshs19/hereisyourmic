import Link from 'next/link'
import Logo from '@/components/Logo'
import SpeechCoachDemo from '@/components/landing/SpeechCoachDemo'
import TopicSpinner from '@/components/landing/TopicSpinner'
import FaqAccordion from '@/components/landing/FaqAccordion'
import FounderSection from '@/components/landing/FounderSection'
import TopicTicker from '@/components/landing/TopicTicker'
import Snowfall from '@/components/landing/Snowfall'
import MountainHero from '@/components/landing/MountainHero'
import MountainScene from '@/components/landing/MountainScene'
import SmoothScroll from '@/components/landing/SmoothScroll'
import HeroPhoto from '@/components/landing/HeroPhoto'
import StepVisual from '@/components/landing/StepVisual'

const STEPS = [
  { title: 'Draw a surprise topic', text: 'A fresh prompt every session. Nothing to prepare, nothing to rehearse.' },
  { title: 'Speak for sixty seconds', text: 'No script and no retakes. Hit record and answer out loud.' },
  { title: 'Read your feedback', text: 'Filler words, pauses, pace, clarity and confidence, the moment you stop talking.' },
  { title: 'Come back tomorrow', text: 'A new topic every day. Your streak and past takes show how far you’ve come.' },
]

const WEEK = [
  { day: 1, note: 'Rambling, lots of filler', color: '#DC2626' },
  { day: 2 },
  { day: 3, note: 'Finding a rhythm', color: '#D97706' },
  { day: 4 },
  { day: 5, note: 'Clearer structure', color: '#D97706' },
  { day: 6 },
  { day: 7, note: 'A confident opening', color: '#059669' },
]

const INCLUDED = [
  'A new impromptu topic every day',
  'Unlimited takes for 30 days',
  'Filler word and pause analysis',
  'Clarity and confidence coaching',
  'Your streak and full take history',
]

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function HomePage() {
  return (
    <div style={{ minHeight: '100vh' }}>
      <SmoothScroll />

      <header className="site-nav">
        <nav className="wrap site-nav-inner">
          <Link href="/" aria-label="Here Is Your Mic home">
            <Logo height={44} preload />
          </Link>
          <div className="nav-links">
            <a href="#how-it-works" className="nav-link">How it works</a>
            <a href="#topics" className="nav-link">Topics</a>
            <a href="#pricing" className="nav-link">Pricing</a>
            <a href="#faq" className="nav-link">FAQ</a>
            <Link href="/auth" className="btn btn-sm btn-line">Sign in</Link>
          </div>
        </nav>
      </header>

      <main>
        <div className="hero-shell">
          <section className="hero-copy">
            <h1 className="hero-title rise">Become dangerously articulate.</h1>
            <p className="hero-kicker rise rise-1">One minute a day.</p>
            <p className="hero-lede rise rise-1">
              One surprise topic, answered out loud with no script, then feedback on your
              clarity, filler words and confidence.
            </p>
            <div className="hero-actions rise rise-2">
              <Link href="/record" className="btn btn-lg btn-ink btn-go"><span className="btn-go-label">Take your first minute</span></Link>
              <a href="#feedback" className="btn btn-lg btn-line">See how feedback works</a>
            </div>
            <p className="hero-note rise rise-2">Your first take is free, and you don’t need an account.</p>
          </section>
        </div>

        <section id="how-it-works" className="section section-after-hero">
          <div className="wrap">
            <div className="section-head">
              <h2 className="h2">How it works</h2>
              <p className="lede">
                Impromptu speaking is a skill you build by doing it. Each day takes about two minutes.
              </p>
            </div>
            <ol className="steps" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {STEPS.map((s, i) => (
                <li key={s.title} className="step">
                  <StepVisual step={i as 0 | 1 | 2 | 3} />
                  <span className="step-num">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section" aria-label="The room you’re practising for">
          <div className="wrap">
            <HeroPhoto />
            <div className="hero-ticker">
              <TopicTicker />
            </div>
          </div>
        </section>

        <section id="feedback" className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="h2">Feedback the moment you stop talking</h2>
              <p className="lede">
                Your take is transcribed as you speak, then scored. You see exactly which words
                slowed you down and one thing to try tomorrow.
              </p>
            </div>
            <SpeechCoachDemo />
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="h2">What your first week looks like</h2>
              <p className="lede">One take a day. Most people hear the difference by day seven.</p>
            </div>
            <div className="week">
              {WEEK.map((w) => (
                <div key={w.day} className="week-day">
                  <div className="d">Day {w.day}</div>
                  {w.note ? (
                    <div className="n"><span className="dot" style={{ background: w.color }} />{w.note}</div>
                  ) : (
                    <div className="n" style={{ color: 'var(--muted)', fontWeight: 400 }} aria-hidden>&nbsp;</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="topics" className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="h2">Topics you can’t prepare for</h2>
              <p className="lede">
                Six categories, from technology to hot takes, shuffled fresh every session.
                Try a few.
              </p>
            </div>
            <TopicSpinner />
          </div>
        </section>

        <section id="pricing" className="section">
          <div className="wrap">
            <div className="section-head">
              <h2 className="h2">One plan, paid once</h2>
              <p className="lede">No subscription, and nothing renews automatically.</p>
            </div>
            <div className="price-panel">
              <div className="price-main">
                <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--heading)', margin: '0 0 20px' }}>Monthly plan</p>
                <p className="price-figure">₹399</p>
                <p style={{ fontSize: 15, margin: '0 0 32px' }}>
                  30 days of access, about ₹13 a day.
                </p>
                <Link href="/challenge/pick" className="btn btn-lg btn-ink" style={{ width: '100%' }}>
                  Start the monthly plan
                </Link>
              </div>
              <ul className="price-list">
                {INCLUDED.map((line) => (
                  <li key={line}><Check />{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="faq" className="section">
          <div className="wrap faq-grid">
            <h2 className="h2">Questions</h2>
            <FaqAccordion />
          </div>
        </section>

        <FounderSection />

        <section className="closing-scene">
          <MountainScene>
            <Snowfall />
            <MountainHero />
          </MountainScene>
          <div className="wrap closing">
            <h2 className="h2">One take. One minute.<br />No retakes.</h2>
            <Link href="/record" className="btn btn-lg btn-ink btn-go"><span className="btn-go-label">Take your first minute</span></Link>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <span style={{ fontWeight: 600, color: 'var(--heading)' }}>Here Is Your Mic</span>
          <div className="footer-links">
            <a href="#how-it-works">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
