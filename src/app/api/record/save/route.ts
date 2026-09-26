import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email/resend'
import { challengeCompleteEmail, streakMilestoneEmail } from '@/lib/email/templates'
import { CHALLENGE_CASHBACK_TARGET, CHALLENGE_DAYS } from '@/lib/payout'

const DAY_MS = 24 * 60 * 60 * 1000
const STREAK_MILESTONES = [3, 7, 14]

function toDateStr(d: Date) {
  return d.toISOString().slice(0, 10)
}

function totalDaysFor(type: string) {
  return type === 'monthly' ? 30 : 14
}

// 14-day challenge: ~50% of the ₹899 fee paid back across the 14 days, but only
// if every day is actually recorded — no top-up if a day is missed. Rounded up
// to a clean ₹450 (45000 paise) so it matches the "50% back" marketing copy
// exactly once displayed as whole rupees (true 50% of 89900 is 44950 — 449.5).
const DAILY_CASHBACK_BASE = Math.floor(CHALLENGE_CASHBACK_TARGET / CHALLENGE_DAYS)
const FINAL_DAY_CASHBACK = CHALLENGE_CASHBACK_TARGET - DAILY_CASHBACK_BASE * (CHALLENGE_DAYS - 1)

function computeStreak(completedDates: Set<string>, today: Date): number {
  let cursor = new Date(today)
  let streak = 0
  while (completedDates.has(toDateStr(cursor))) {
    streak++
    cursor = new Date(cursor.getTime() - DAY_MS)
  }
  return streak
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const body = await request.json()
  const {
    topic, transcript, duration_seconds, word_count, wpm,
    clarity_score, confidence_score, filler_score, structure_score,
    feedback, tip, filler_words, grammar_issues, challengeId,
  } = body

  if (!topic || !transcript) {
    return NextResponse.json({ error: 'Missing topic or transcript' }, { status: 400 })
  }

  const todayStr = toDateStr(new Date())

  // A day only "counts" toward streak/cashback once — extra takes are practice.
  const { data: existingRecords } = await supabase
    .from('daily_records')
    .select('id, completed_at')
    .eq('user_id', user.id)

  const alreadyCountedToday = (existingRecords ?? []).some((r) => toDateStr(new Date(r.completed_at)) === todayStr)

  let challenge: { id: string; type: string; status: string; start_date: string; cashback_earned: number } | null = null
  let dayNumber: number | null = null

  if (challengeId) {
    const { data } = await supabase
      .from('challenges')
      .select('id, type, status, start_date, cashback_earned')
      .eq('id', challengeId)
      .eq('user_id', user.id)
      .single()
    challenge = data
    if (challenge) {
      dayNumber = Math.floor(
        (new Date(`${todayStr}T00:00:00Z`).getTime() - new Date(`${challenge.start_date}T00:00:00Z`).getTime()) / DAY_MS
      ) + 1
    }
  }

  const { data: record, error } = await supabase
    .from('daily_records')
    .insert({
      user_id: user.id,
      challenge_id: challenge?.id ?? null,
      day_number: dayNumber,
      topic,
      transcript,
      duration_seconds,
      word_count,
      wpm,
      clarity_score,
      confidence_score,
      filler_score,
      structure_score,
      feedback,
      tip,
      filler_words: filler_words ?? [],
      grammar_issues: grammar_issues ?? [],
      completed_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    console.error('Record save error:', error)
    return NextResponse.json({ error: 'Failed to save recording' }, { status: 500 })
  }

  let updatedChallenge = null
  const totalDays = challenge ? totalDaysFor(challenge.type) : 0
  const withinChallenge = challenge
    && challenge.status === 'active'
    && dayNumber !== null && dayNumber >= 1 && dayNumber <= totalDays
  const isFinalDay = withinChallenge && dayNumber === totalDays

  const isCashbackChallenge = challenge?.type === '14-day'

  if (!alreadyCountedToday && withinChallenge && challenge && isCashbackChallenge) {
    const dayCashback = isFinalDay ? FINAL_DAY_CASHBACK : DAILY_CASHBACK_BASE
    const { data } = await supabase
      .from('challenges')
      .update({
        cashback_earned: (challenge.cashback_earned || 0) + dayCashback,
        ...(isFinalDay ? { status: 'completed' } : {}),
      })
      .eq('id', challenge.id)
      .select()
      .single()
    updatedChallenge = data

    if (user.email && updatedChallenge) {
      if (isFinalDay) {
        const { subject, html } = challengeCompleteEmail({
          type: challenge.type,
          cashbackEarned: Math.floor(updatedChallenge.cashback_earned / 100),
        })
        void sendEmail(user.email, subject, html)
      } else {
        const completedDates = new Set((existingRecords ?? []).map((r) => toDateStr(new Date(r.completed_at))))
        completedDates.add(todayStr)
        const streak = computeStreak(completedDates, new Date())
        if (STREAK_MILESTONES.includes(streak)) {
          const { subject, html } = streakMilestoneEmail({ streak })
          void sendEmail(user.email, subject, html)
        }
      }
    }
  }

  return NextResponse.json({ success: true, record, challenge: updatedChallenge })
}
