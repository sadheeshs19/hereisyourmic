import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import SignOutButton from './sign-out-button'
import { CHALLENGE_CASHBACK_TARGET, SUPPORT_EMAIL, type PayoutStatus } from '@/lib/payout'

const DAY_MS = 24 * 60 * 60 * 1000

type DailyRecord = {
  id: string
  challenge_id: string | null
  day_number: number | null
  topic: string | null
  clarity_score: number | null
  completed_at: string
}

type Challenge = {
  id: string
  type: '14-day' | 'monthly'
  amount_paid: number
  cashback_earned: number
  start_date: string
  end_date: string
  status: string
  payout_status: PayoutStatus
}

function toDateStr(d: Date) {
  return d.toISOString().slice(0, 10)
}

function formatShort(dateStr: string) {
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function totalDaysFor(challenge: Challenge) {
  return challenge.type === 'monthly' ? 30 : 14
}

function computeStreak(completedDates: Set<string>, today: Date): number {
  let cursor = new Date(today)
  if (!completedDates.has(toDateStr(cursor))) {
    cursor = new Date(cursor.getTime() - DAY_MS)
    if (!completedDates.has(toDateStr(cursor))) return 0
  }
  let streak = 0
  while (completedDates.has(toDateStr(cursor))) {
    streak++
    cursor = new Date(cursor.getTime() - DAY_MS)
  }
  return streak
}

type DayCell = { dateStr: string; dayNum: number; isToday: boolean; isFuture: boolean; isCompleted: boolean }

function buildCalendar(challenge: Challenge, completedDates: Set<string>, todayStr: string): DayCell[] {
  const cells: DayCell[] = []
  const start = new Date(`${challenge.start_date}T00:00:00Z`)
  const total = totalDaysFor(challenge)
  for (let i = 0; i < total; i++) {
    const d = new Date(start.getTime() + i * DAY_MS)
    const dateStr = toDateStr(d)
    cells.push({
      dateStr,
      dayNum: i + 1,
      isToday: dateStr === todayStr,
      isFuture: dateStr > todayStr,
      isCompleted: completedDates.has(dateStr),
    })
  }
  return cells
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { success } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: challenge } = await supabase
    .from('challenges')
    .select('*')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .single<Challenge>()

  const { data: completedChallenge } = await supabase
    .from('challenges')
    .select('*')
    .eq('user_id', user.id)
    .eq('type', '14-day')
    .eq('status', 'completed')
    .order('start_date', { ascending: false })
    .limit(1)
    .maybeSingle<Challenge>()

  const { data: records } = await supabase
    .from('daily_records')
    .select('*')
    .eq('user_id', user.id)
    .order('completed_at', { ascending: false })
    .returns<DailyRecord[]>()

  const name = profile?.display_name || user.email?.split('@')[0] || 'Speaker'
  const todayStr = toDateStr(new Date())
  const completedDates = new Set((records ?? []).map((r) => toDateStr(new Date(r.completed_at))))
  const streak = computeStreak(completedDates, new Date())
  const hasRecordedToday = completedDates.has(todayStr)

  const totalDays = challenge ? totalDaysFor(challenge) : 0
  const dayNumber = challenge
    ? Math.floor((new Date(`${todayStr}T00:00:00Z`).getTime() - new Date(`${challenge.start_date}T00:00:00Z`).getTime()) / DAY_MS) + 1
    : 0
  const calendar = challenge ? buildCalendar(challenge, completedDates, todayStr) : []
  const earnedRupees = challenge ? Math.floor((challenge.cashback_earned || 0) / 100) : 0
  const payoutRupees = completedChallenge
    ? Math.floor(Math.min(completedChallenge.cashback_earned || 0, CHALLENGE_CASHBACK_TARGET) / 100)
    : 0

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      fontFamily: 'var(--font-body)', color: 'var(--body)',
    }}>
      {/* Header */}
      <header style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '18px 24px', maxWidth: 700, margin: '0 auto',
      }}>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: 18, fontWeight: 700, color: 'var(--heading)',
        }}>
          Here Is Your <span style={{ color: 'var(--accent)' }}>Mic</span>
        </div>
        <SignOutButton />
      </header>

      <main style={{ maxWidth: 700, margin: '0 auto', padding: '0 24px 60px' }}>

        {/* Success toast */}
        {success === 'true' && (
          <div style={{
            background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.3)',
            borderRadius: 14, padding: '16px 20px', marginTop: 20,
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <span style={{ fontSize: 20 }}>🎉</span>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#34D399' }}>
              Plan started! Day 1 begins tomorrow.
            </p>
          </div>
        )}

        {/* Welcome */}
        <div style={{ padding: '32px 0 24px' }}>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 32, fontWeight: 700, margin: '0 0 4px', color: 'var(--heading)',
          }}>
            Hey, {name} 👋
          </h1>
          <p style={{ color: 'var(--body)', fontSize: 15, margin: 0 }}>
            Ready to sharpen your voice today?
          </p>
        </div>

        {/* Streak */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--hairline)',
          borderRadius: 20, padding: '24px', textAlign: 'center', marginBottom: 20,
        }}>
          <p style={{ fontSize: 48, fontWeight: 800, margin: '0 0 2px', lineHeight: 1, fontFamily: 'var(--font-display)' }}>
            🔥 <span style={{ color: 'var(--accent)' }}>{streak}</span>
          </p>
          <p style={{
            fontSize: 12, color: 'var(--muted)', margin: 0, fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.12em',
          }}>
            Day streak
          </p>
        </div>

        {/* Cashback payout status */}
        {completedChallenge && payoutRupees > 0 && (
          completedChallenge.payout_status === 'pending' ? (
            <Link href="/challenge/claim" style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
              background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)',
              borderRadius: 20, padding: '20px 24px', marginBottom: 20, textDecoration: 'none',
            }}>
              <span style={{ fontSize: 14, color: 'var(--body)' }}>
                Challenge complete · <strong style={{ color: 'var(--heading)' }}>₹{payoutRupees}</strong> earned
              </span>
              <span style={{
                flexShrink: 0, background: 'var(--accent)', color: 'var(--accent-ink)',
                borderRadius: 999, padding: '10px 18px', fontSize: 14, fontWeight: 700,
              }}>
                Claim Cashback
              </span>
            </Link>
          ) : (
            <div style={{
              borderRadius: 20, padding: '18px 24px', marginBottom: 20,
              fontSize: 15, fontWeight: 600, textAlign: 'center',
              ...(completedChallenge.payout_status === 'paid'
                ? { background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.25)', color: '#34D399' }
                : completedChallenge.payout_status === 'failed'
                  ? { background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.3)', color: '#F87171' }
                  : { background: 'var(--surface)', border: '1px solid var(--hairline)', color: 'var(--heading)' }),
            }}>
              {completedChallenge.payout_status === 'paid' && `₹${payoutRupees} sent to your UPI ✓`}
              {completedChallenge.payout_status === 'processing' && 'Cashback on the way! (24 hours)'}
              {completedChallenge.payout_status === 'failed' && (
                <>
                  Payout failed — contact support at{' '}
                  <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: 'inherit' }}>{SUPPORT_EMAIL}</a>
                </>
              )}
            </div>
          )
        )}

        {/* Challenge progress / pick-a-plan */}
        {challenge ? (
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--hairline)',
            borderRadius: 20, padding: '24px', marginBottom: 20,
          }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 6, marginBottom: 4 }}>
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: 20, fontWeight: 700, color: 'var(--heading)',
              }}>
                {challenge.type === 'monthly' ? 'Monthly Plan' : '14-Day Challenge'}
              </span>
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                {formatShort(challenge.start_date)} – {formatShort(challenge.end_date)}
              </span>
            </div>
            <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--body)' }}>
              {dayNumber < 1
                ? `Starts ${formatShort(challenge.start_date)}`
                : dayNumber > totalDays
                  ? `Day ${totalDays} of ${totalDays} · Complete`
                  : `Day ${dayNumber} of ${totalDays}`}
            </p>

            {/* Calendar grid */}
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginBottom: 20,
            }}>
              {calendar.map((cell) => {
                const bg = cell.isCompleted
                  ? 'rgba(52,211,153,0.18)'
                  : cell.isFuture
                    ? 'transparent'
                    : cell.isToday
                      ? 'rgba(245,158,11,0.12)'
                      : 'rgba(248,113,113,0.12)'
                const border = cell.isToday
                  ? '2px solid var(--accent)'
                  : cell.isCompleted
                    ? '1px solid rgba(52,211,153,0.4)'
                    : cell.isFuture
                      ? '1px dashed var(--hairline)'
                      : '1px solid rgba(248,113,113,0.35)'
                const color = cell.isCompleted
                  ? '#34D399'
                  : cell.isFuture
                    ? 'var(--muted)'
                    : cell.isToday
                      ? 'var(--accent)'
                      : '#F87171'
                return (
                  <div key={cell.dateStr} style={{
                    aspectRatio: '1', borderRadius: 10, background: bg, border,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: 700, color,
                  }}>
                    {cell.dayNum}
                  </div>
                )
              })}
            </div>

            {challenge.type !== 'monthly' ? (
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                paddingTop: 16, borderTop: '1px dashed var(--hairline)',
              }}>
                <span style={{ fontSize: 13, color: 'var(--body)' }}>Cashback earned</span>
                <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent)', fontFamily: 'var(--font-display)' }}>
                  ₹{earnedRupees} <span style={{ color: 'var(--muted)', fontWeight: 500 }}>of ₹450</span>
                </span>
              </div>
            ) : (
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                paddingTop: 16, borderTop: '1px dashed var(--hairline)',
              }}>
                <span style={{ fontSize: 13, color: 'var(--body)' }}>Access</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--heading)' }}>
                  Unlimited daily takes until {formatShort(challenge.end_date)}
                </span>
              </div>
            )}
          </div>
        ) : (
          <Link href="/challenge/pick" style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            gap: 6, textAlign: 'center',
            background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)',
            color: 'var(--accent)', borderRadius: 20, padding: '28px 20px',
            textDecoration: 'none', marginBottom: 20,
          }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>
              Pick a Plan
            </span>
            <span style={{ fontSize: 14, color: 'rgba(245,158,11,0.8)' }}>
              14-day challenge · up to 50% back, or go monthly →
            </span>
          </Link>
        )}

        {/* Today's take CTA */}
        {hasRecordedToday ? (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.25)',
            color: '#34D399', borderRadius: 16, padding: '20px',
            fontSize: 16, fontWeight: 700, marginBottom: 28,
          }}>
            Today&apos;s take complete ✓
          </div>
        ) : (
          <Link href="/record" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
            background: 'var(--accent)', color: 'var(--accent-ink)', borderRadius: 999,
            padding: '20px', fontSize: 17, fontWeight: 700, textDecoration: 'none',
            marginBottom: 28,
          }}>
            🎙️ Start Today&apos;s Take
          </Link>
        )}

        {/* Past Takes */}
        {records && records.length > 0 && (
          <div>
            <h2 style={{
              fontSize: 14, fontWeight: 700, textTransform: 'uppercase',
              letterSpacing: '0.1em', color: 'var(--muted)',
              marginBottom: 14,
            }}>
              Past Takes
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {records.map((r) => {
                const score = r.clarity_score ?? 0
                const scoreColor = score >= 70 ? '#34D399' : score >= 50 ? '#FBBF24' : '#F87171'
                return (
                  <div key={r.id} style={{
                    background: 'var(--surface)', border: '1px solid var(--hairline)',
                    borderRadius: 14, padding: '16px 18px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
                  }}>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: '0 0 3px', fontSize: 15, fontWeight: 600, color: 'var(--heading)' }}>
                        {r.topic}
                      </p>
                      <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>
                        Day {r.day_number} · {new Date(r.completed_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div style={{
                      flexShrink: 0,
                      background: `${scoreColor}15`, border: `1px solid ${scoreColor}35`,
                      borderRadius: 8, padding: '4px 10px',
                      fontSize: 14, fontWeight: 800, color: scoreColor,
                    }}>
                      {r.clarity_score ?? '—'}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {(!records || records.length === 0) && (
          <div style={{
            textAlign: 'center', padding: '40px 20px',
            background: 'var(--surface)', border: '1px solid var(--hairline)',
            borderRadius: 16,
          }}>
            <p style={{ fontSize: 36, margin: '0 0 8px' }}>🎙️</p>
            <p style={{ color: 'var(--body)', fontSize: 15, margin: 0 }}>
              No recordings yet. Take your first one!
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
