import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

const DAY_MS = 24 * 60 * 60 * 1000

function toDateStr(d: Date) {
  return d.toISOString().slice(0, 10)
}

function totalDaysFor(type: string) {
  return type === '14-day' ? 14 : 7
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
  const { data: todaysRecords } = await supabase
    .from('daily_records')
    .select('id, completed_at')
    .eq('user_id', user.id)

  const alreadyCountedToday = (todaysRecords ?? []).some((r) => toDateStr(new Date(r.completed_at)) === todayStr)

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
  const withinChallenge = challenge
    && challenge.status === 'active'
    && dayNumber !== null && dayNumber >= 1 && dayNumber <= totalDaysFor(challenge.type)

  if (!alreadyCountedToday && withinChallenge && challenge) {
    const { data } = await supabase
      .from('challenges')
      .update({ cashback_earned: (challenge.cashback_earned || 0) + 100 })
      .eq('id', challenge.id)
      .select()
      .single()
    updatedChallenge = data
  }

  return NextResponse.json({ success: true, record, challenge: updatedChallenge })
}
