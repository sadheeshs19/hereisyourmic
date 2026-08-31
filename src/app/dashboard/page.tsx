import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import SignOutButton from './sign-out-button'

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
  type: '7-day' | '14-day'
  amount_paid: number
  cashback_earned: number
  start_date: string
  end_date: string
  status: string
}

function toDateStr(d: Date) {
  return d.toISOString().slice(0, 10)
}

function formatShort(dateStr: string) {
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function totalDaysFor(challenge: Challenge) {
  return challenge.type === '14-day' ? 14 : 7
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

  return (
    <div style={{
      minHeight: '100vh', background: '#1A1714',
      fontFamily: "'DM Sans', system-ui, sans-serif", color: '#F5F0E8',
    }}>
      {/* Header */}
      <header style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '18px 24px', maxWidth: 700, margin: '0 auto',
      }}>
        <div style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 18, fontWeight: 700, fontStyle: 'italic',
        }}>
          Here Is Your <span style={{ color: '#C9A4E8' }}>Mic</span>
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
              Challenge started! Day 1 begins tomorrow.
            </p>
          </div>
        )}

        {/* Welcome */}
        <div style={{ padding: '32px 0 24px' }}>
          <h1 style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: 32, fontWeight: 700, margin: '0 0 4px',
          }}>
            Hey, {name} 👋
          </h1>
          <p style={{ color: 'rgba(245,240,232,0.45)', fontSize: 15, margin: 0 }}>
            Ready to sharpen your voice today?
          </p>
        </div>

        {/* Streak */}
        <div style={{
          background: '#242018', border: '1px solid rgba(245,240,232,0.08)',
          borderRadius: 20, padding: '24px', textAlign: 'center', marginBottom: 20,
        }}>
          <p style={{ fontSize: 48, fontWeight: 800, margin: '0 0 2px', lineHeight: 1 }}>
            🔥 <span style={{ color: '#C9A4E8' }}>{streak}</span>
          </p>
          <p style={{
            fontSize: 12, color: 'rgba(245,240,232,0.4)', margin: 0, fontWeight: 600,
            textTransform: 'uppercase', letterSpacing: '0.12em',
          }}>
            Day streak
          </p>
        </div>

        {/* Challenge progress / pick-a-challenge */}
        {challenge ? (
          <div style={{
            background: '#242018', border: '1px solid rgba(245,240,232,0.08)',
            borderRadius: 20, padding: '24px', marginBottom: 20,
          }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 6, marginBottom: 4 }}>
              <span style={{
                fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic',
                fontSize: 20, fontWeight: 700, color: '#F5F0E8',
              }}>
                {challenge.type} Challenge
              </span>
              <span style={{ fontSize: 13, color: 'rgba(245,240,232,0.4)' }}>
                {formatShort(challenge.start_date)} – {formatShort(challenge.end_date)}
              </span>
            </div>
            <p style={{ margin: '0 0 20px', fontSize: 14, color: 'rgba(245,240,232,0.5)' }}>
              {dayNumber < 1
                ? `Starts ${formatShort(challenge.start_date)}`
                : dayNumber > totalDays
                  ? `Day ${totalDays} of ${totalDays} · Challenge complete`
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
                      ? 'rgba(201,164,232,0.1)'
                      : 'rgba(232,93,93,0.12)'
                const border = cell.isToday
                  ? '2px solid #C9A4E8'
                  : cell.isCompleted
                    ? '1px solid rgba(52,211,153,0.4)'
                    : cell.isFuture
                      ? '1px dashed rgba(245,240,232,0.15)'
                      : '1px solid rgba(232,93,93,0.35)'
                const color = cell.isCompleted
                  ? '#34D399'
                  : cell.isFuture
                    ? 'rgba(245,240,232,0.3)'
                    : cell.isToday
                      ? '#C9A4E8'
                      : '#E85D5D'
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

            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              paddingTop: 16, borderTop: '1px dashed rgba(245,240,232,0.08)',
            }}>
              <span style={{ fontSize: 13, color: 'rgba(245,240,232,0.45)' }}>Cashback earned</span>
              <span style={{ fontSize: 18, fontWeight: 700, color: '#F2C94C' }}>
                ₹{earnedRupees} <span style={{ color: 'rgba(245,240,232,0.3)', fontWeight: 500 }}>of ₹{totalDays}</span>
              </span>
            </div>
          </div>
        ) : (
          <Link href="/challenge/pick" style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            gap: 6, textAlign: 'center',
            background: 'rgba(201,164,232,0.08)', border: '1px solid rgba(201,164,232,0.22)',
            color: '#C9A4E8', borderRadius: 20, padding: '28px 20px',
            textDecoration: 'none', marginBottom: 20,
          }}>
            <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontStyle: 'italic', fontSize: 20, fontWeight: 700 }}>
              Pick a Challenge
            </span>
            <span style={{ fontSize: 14, color: 'rgba(201,164,232,0.8)' }}>
              Earn ₹1 back per day you finish →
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
            background: '#F5F0E8', color: '#1A1714', borderRadius: 16,
            padding: '20px', fontSize: 17, fontWeight: 700, textDecoration: 'none',
            marginBottom: 28, boxShadow: '0 4px 20px rgba(245,240,232,0.1)',
          }}>
            🎙️ Start Today&apos;s Take
          </Link>
        )}

        {/* Past Takes */}
        {records && records.length > 0 && (
          <div>
            <h2 style={{
              fontSize: 14, fontWeight: 700, textTransform: 'uppercase',
              letterSpacing: '0.1em', color: 'rgba(245,240,232,0.35)',
              marginBottom: 14,
            }}>
              Past Takes
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {records.map((r) => {
                const score = r.clarity_score ?? 0
                const scoreColor = score >= 70 ? '#34D399' : score >= 50 ? '#F2C94C' : '#E85D5D'
                return (
                  <div key={r.id} style={{
                    background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
                    borderRadius: 14, padding: '16px 18px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
                  }}>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: '0 0 3px', fontSize: 15, fontWeight: 600 }}>
                        {r.topic}
                      </p>
                      <p style={{ margin: 0, fontSize: 12, color: 'rgba(245,240,232,0.3)' }}>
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
            background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
            borderRadius: 16,
          }}>
            <p style={{ fontSize: 36, margin: '0 0 8px' }}>🎙️</p>
            <p style={{ color: 'rgba(245,240,232,0.45)', fontSize: 15, margin: 0 }}>
              No recordings yet. Take your first one!
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
